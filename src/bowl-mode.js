








































































































































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var C=TC.Config,U=TC.Util;
var PZ=C.PITCH.STRIKER_STUMPS_Z;

function clamp(v,a,b){return v<a?a:v>b?b:v;}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function lerp(a,b,t){return a+(b-a)*t;}
function rnd(rng){return typeof rng==='function'?rng():Math.random();}

function pron(text,p,roles){return TC.Pron&&typeof text==='string'?TC.Pron.fill(text,p,roles):text;}
function gauss(rng,mean,sd){
var u=1-rnd(rng),v=rnd(rng);
return mean+sd*Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);
}
function r2(v){return Math.round(v*100)/100;}
function r3(v){return Math.round(v*1000)/1000;}
function sgn(v){return v<0? -1:1;}
function pickW(rng,pairs){
var total=0,i;
for(i=0;i<pairs.length;i++)total+=Math.max(0,pairs[i][1]);
if(!(total>0))return pairs.length?pairs[0][0]:null;
var x=rnd(rng)*total;
for(i=0;i<pairs.length;i++){x-=Math.max(0,pairs[i][1]);if(x<=0)return pairs[i][0];}
return pairs[pairs.length-1][0];
}
function has(o,k){return!!o&&Object.prototype.hasOwnProperty.call(o,k);}

var TUNING={

perfect:[0.035,0.085],goodK:2.4,okExtra:0.12,center:0.72,overstep:0.97,effortSplit:0.55,
relPerfect:[1,0.92],relGood:[0.92,0.7],relOk:[0.58,0.3],relMissSpan:0.3,relNoTap:0.05,relEffort:[0.9,0.66],


energyBall:0.0075,energyStam:[1.45,0.6],energyEffort:0.8,energyGap:0.012,energyRest:0.08,effortAvg:0.3,
tirePace:0.05,tireZone:0.32,tireScatter:0.6,tireNoBall:0.012,

effortPace:[0.065,0.045],effortScatter:0.8,effortNoBall:[0.7,0.1],effortSwing:0.15,effortTurn:0.3,
effortBounce:0.05,



effortMiss:[0.08,0.3],


sdX:[0.26,0.05],sdL:[1.3,0.28],missX:2.0,missL:2.0,earlyFull:1.4,earlyLeg:0.12,ellipse:1.5,



earlyRamp:0.4,


looseBase:0.12,looseMiss:0.8,looseMissFrom:0.15,looseEffort:0.07,looseMax:0.8,slot:[2.0,3.2],longHop:[8.0,9.3],
spinLongHop:[6.6,7.8],fullToss:0.35,beamer:0.14,tossBeyond:[0.6,2.8],spinTossBeyond:[0.3,1.5],beamerBeyond:[5.6,8.4],



xMin: -0.95,xMax:1.05,distMin:0.5,distMax:11.2,relZ: -9.0,relX:0.3,aroundWide:0.45,

wide:{off:0.9,leg: -0.75,offTest:1.15,legTest: -0.95},waist:1.02,shoulder:1.25,head:2.0,
bouncers:{T10:1,T20:1,ODI:2,TEST:2},


swing:{fast:2.2,medium:3.0},moveK:[0.35,0.9],seam:[0.02,0.11],cut:[0.1,0.08],paceTurnCap:1.0,

wobble:{seam:[0.025,0.12],cond:1},
greenTop:1.08,
spinTurn:2.2,spinK:[0.45,0.75],drift:0.55,spinTurnCap:2.9,reverseYorker:0.8,


conv:[5,22,0.25],revStart:{TEST:32,ODI:17},revFull:{TEST:55,ODI:25},revMax:0.95,
revDry:1.15,revWet:0.8,
seamOld:[8,30,0.5],turnBase:0.85,turnK:0.6,unevenFrom:0.45,unevenP:0.12,

qSkill:0.4,qSpot:0.42,qMove:0.12,qRel:0.18,qVar:[0.4,0.6],qBase: -0.06,

weakSigma:0.45,weakShortSigma:0.85,weakMis:1.0,weakQ:0.07,weakSway:0.36,strongSigma:0.14,strongQ:0.06,moveSigma:0.1,deceive:1.2,

pressureDots:3,pressureMis:0.08,pressureLoft:0.04,loosePunish:0.65,looseLoft:0.65,looseMis:0.45,


looseIntentBy:{T10:1,T20:1,ODI:0.55,TEST:0.35},
setupK:[0.8,0.3],



edgeBall:{sigma:0.3,mis:0.3,q:0.05,full:0.3},backIn:{shoulder:0.3,mis:0.1,q:0.05,full:0.25},



stumpsSigma:0.4,stumpsLine:0.17,stumpsLen:[0.4,7.6],



field:{loftK:0.25,leaveCordon:0.12,leaveOpen:1,intentK:1},






line:{read:[0.55,0.5,0.25,0.94],disguise:0.35,cutRead:0.55,weak:0.55,weakShort:2.2,strong:0.25,setup:0.35,loose:0.4},


revealBalls:3,


diffBat:{T10:1,T20:1,ODI:0.85,TEST:0.55},
















memory:{decay:0.72,spotD:1.1,spotL:0.24,other:0.35,look:0.4,lookSp:0.07,free:0.75,cap:2.6,
w:{stock:0.15,outswing:0.45,inswing:0.45,wobble:0.5},


anySpot:{knuckle:1},knuckleOver:0.6,


kin:{knuckle:'offpace',slower:'offpace'},kinK:0.5,
diff:{rookie:0.5,easy:0.75,normal:1,hard:1},
sigma:0.12,sigmaMin:0.6,mis:0.6,shoulder:0.6,q:0.035,lineK:0.3,intent:0.09,loft:0.04,
yorker:{T10:0.45,T20:0.45,ODI:0.6,TEST:0.85},weakK:0.5,slot:0.3,slotMax:0.6,metFull:1.3,balls:8,partner:0.7,gone:0.3,warn:0.6},





fieldMap:{TEST:{attacking:'test',standard:'attacking'}},




outs:{edgeK:{T10:1.1,T20:1.1,ODI:1.8,TEST:3.5},gateK:{T10:0.8,T20:0.8,ODI:0.85,TEST:0.9},
shoulder:{T10:0.8,T20:0.8,ODI:0.75,TEST:0.6},stumpsMis:{T10:0.9,T20:0.9,ODI:0.9,TEST:0.85},
stumpsSigma:{T10:1,T20:1,ODI:0.97,TEST:0.95},stumps:0.16,
spin:{edgeK:{T10:1.1,T20:1.1,ODI:1.4,TEST:3},gateK:{T10:1,T20:1,ODI:1,TEST:1}}},







charge:{p:{T10:0.12,T20:0.09,ODI:0.045,TEST:0.025},feet:[0.35,1.3],flight:1.8,full:4.6,short:0.4,
intent:1.6,sigma:1.4,loft: -0.4,lineK:2.5,flat:{ids:{quicker:1,arm:1,flipper:1},sigma:1.5,loft:0.3}}
};








var PACE=[
{id:'stock',name:'SEAM UP',short:'SEAM UP',desc:'Upright seam. Hit a length, let the pitch talk.',unlock:0,len:5.8,line:0.2,band:[1.4,10.8],speed:1,swing:0,wob:0.3,seam:'rand',seamK:1,bounce:1,q:0},
{id:'outswing',name:'OUT-SWING',short:'OUTSWING',desc:'Starts straight, leaves {him} late.',unlock:30,len:4.6,line:0.3,band:[1.6,8.2],speed:0.98,swing:1,wob:0,seam:'rand',seamK:0.5,bounce:1,q:0.03},
{id:'inswing',name:'IN-SWING',short:'INSWING',desc:'Tails back into the pads.',unlock:40,len:5.0,line:0.08,band:[1.6,8.2],speed:0.98,swing: -1,wob:0,seam:'rand',seamK:0.5,bounce:1,q:0.03},
{id:'offcutter',name:'OFF-CUTTER',short:'OFF CUT',desc:'Rolled fingers. Grips and jags back.',unlock:50,len:6.2,line:0.08,band:[2,10],speed:0.89,swing:0,wob:0.1,seam:'off',seamK:1,bounce:0.97,q:0.06},
{id:'legcutter',name:'LEG-CUTTER',short:'LEG CUT',desc:'Cut the other way. Hunts the edge.',unlock:60,len:6.2,line:0.24,band:[2,10],speed:0.89,swing:0,wob:0.1,seam:'leg',seamK:1,bounce:0.97,q:0.06},
{id:'slower',name:'SLOWER BALL',short:'SLOWER',desc:'Same arm speed. Much less ball.',unlock:45,len:5.0,line:0.12,band:[1.6,9.5],speed:0.8,swing:0,wob:0.2,seam:'rand',seamK:0.4,bounce:1.02,q:0.07,slower:true},
{id:'yorker',name:'YORKER',short:'YORKER',desc:'At the toes. Miss and it is a gift.',unlock:25,len:1.0,line:0.02,band:[0.5,2.4],speed:1.02,swing:0,wob:0.4,seam:'rand',seamK:0.3,bounce:1,q:0.04,reverse: -1},
{id:'wideyorker',name:'WIDE YORKER',short:'WIDE YK',desc:'Full and wide. Just out of {his} reach.',unlock:62,len:1.2,line:0.66,band:[0.5,2.6],speed:1.01,swing:0,wob:0.3,seam:0,seamK:0,bounce:1,q:0.05},
{id:'bouncer',name:'BOUNCER',short:'BOUNCER',desc:'Into the ribs. Mind the limit an over.',unlock:0,len:9.4,line: -0.08,band:[8,10.6],speed:1.03,swing:0,wob:0.2,seam:'rand',seamK:0.4,bounce:1.07,q:0.04},



{id:'wobble',name:'WOBBLE SEAM',short:'WOBBLE',desc:'The seam wobbles. It nips either way off a green pitch.',unlock:20,len:5.6,line:0.18,band:[1.4,10.4],speed:0.99,swing:0,wob:0.05,seam:'wobble',seamK:1,bounce:1,q:0.02,since:2},
{id:'knuckle',name:'KNUCKLEBALL',short:'KNUCKLE',desc:'Off the knuckles. Slow, no spin, dips late.',unlock:55,len:4.6,line:0.1,band:[1.6,9],speed:0.78,swing:0,wob:0.04,seam:'rand',seamK:0.2,bounce:0.98,q:0.07,slower:true,knuckle:true,since:2}
];
var FINGER=[
{id:'stock',name:'OFF-BREAK',nameL:'LEFT-ARM SPIN',short:'OFF-BREAK',shortL:'ORTHODOX',desc:'Spin it, land it, repeat.',unlock:0,len:4.4,line:0.06,band:[1,8.5],speed:1,turn:1,drift:1,bounce:1,q:0},
{id:'flight',name:'FLIGHTED',short:'FLIGHT',desc:'Above {his} eyes. Dips, grips, turns more.',unlock:15,len:3.6,line:0.08,band:[1,7],speed:0.88,turn:1.22,drift:1.5,bounce:1.03,q:0.03,slower:true},
{id:'arm',name:'ARM BALL',short:'ARM BALL',desc:'Goes on with the arm. Does not turn.',unlock:35,len:4.6,line:0.02,band:[1.2,8.5],speed:1.07,turn:0.04,drift:1.4,bounce:0.93,q:0.06},
{id:'quicker',name:'QUICKER ONE',short:'QUICKER',desc:'Darted in flat at the stumps.',unlock:25,len:5.0,line: -0.02,band:[1.4,8.5],speed:1.13,turn:0.55,drift:0,bounce:0.93,q:0.03},
{id:'carrom',name:'CARROM BALL',short:'CARROM',desc:'Flicked off a finger. Turns the other way.',unlock:60,len:4.4,line:0.1,band:[1,8.5],speed:1.03,turn: -0.8,drift: -0.4,bounce:1,q:0.09}
];
var WRIST=[
{id:'stock',name:'LEG-BREAK',nameL:'WRIST SPIN',short:'LEG-BREAK',shortL:'WRIST',desc:'Ripped out of the back of the hand.',unlock:0,len:4.4,line:0.04,band:[1,8.5],speed:1,turn:1,drift:0.8,bounce:1.02,q:0},
{id:'flight',name:'FLIGHTED',short:'FLIGHT',desc:'Tossed up. Drifts, dips, spits.',unlock:15,len:3.6,line:0.06,band:[1,7],speed:0.88,turn:1.22,drift:1.3,bounce:1.05,q:0.03,slower:true},
{id:'googly',name:'GOOGLY',short:'GOOGLY',desc:"Looks like the leg-break. Isn't.",unlock:45,len:4.4,line:0.0,band:[1,8.5],speed:0.97,turn: -0.9,drift: -0.5,bounce:1.06,q:0.1},
{id:'topspin',name:'TOP-SPINNER',short:'TOPSPIN',desc:'Dips, kicks up, goes straight on.',unlock:30,len:4.4,line:0.04,band:[1,8.5],speed:0.98,turn:0.12,drift:0,bounce:1.12,q:0.05},
{id:'flipper',name:'FLIPPER',short:'FLIPPER',desc:'Squeezed out. Skids on low and fast.',unlock:62,len:5.6,line:0.0,band:[2,8.5],speed:1.08,turn: -0.12,drift:0,bounce:0.74,q:0.08}
];

var DECEIVE={slower:0.5,knuckle:0.65,offcutter:0.3,legcutter:0.35,googly:1,carrom:1,flipper:0.7,arm:0.6,topspin:0.4,flight:0.25};
var ALIAS={wrong:'carrom',doosra:'carrom',slower_ball:'slower',cutter:'offcutter',wide_yorker:'wideyorker',knuckleball:'knuckle',wobble_seam:'wobble'};
var ALIAS_WRIST={wrong:'googly',doosra:'googly',carrom:'googly',arm:'flipper',quicker:'flipper'};
var ALIAS_FINGER={googly:'carrom',topspin:'arm',flipper:'quicker'};

function styleOf(p){
var s=p&&(p.style||(p.bowl==='spin'?'offspin':p.bowl));
return s==='fast'||s==='medium'||s==='offspin'||s==='legspin'?s:s==='spin'?'offspin':'medium';
}
function kindOf(style){return style==='offspin'||style==='legspin'||style==='spin'?'spin':'pace';}
function spinKind(style){return style==='legspin'?'wrist':kindOf(style)==='spin'?'finger':'pace';}
function typeOf(style){return TC.Sim&&TC.Sim.styleType?TC.Sim.styleType(style):kindOf(style)==='spin'?'spin':style==='fast'?'fast':'medium';}
function ratingsOf(r){
if(TC.Sim&&TC.Sim.ratingsOf)return TC.Sim.ratingsOf(r);
var src=r&&r.ratings?r.ratings:(r||{}),out={};
['timing','power','placement','vsPace','vsSpin','temperament','accuracy','pace','movement','variation','stamina','catching']
.forEach(function(k){out[k]=clamp(num(src[k],40),0,99);});
return out;
}
function catalogue(style){var k=spinKind(style);return k==='wrist'?WRIST:k==='finger'?FINGER:PACE;}
function specOf(style,id){
var k=spinKind(style),list=catalogue(style);
if(k==='wrist'&&has(ALIAS_WRIST,id))id=ALIAS_WRIST[id];
else if(k==='finger'&&has(ALIAS_FINGER,id))id=ALIAS_FINGER[id];
if(has(ALIAS,id))id=ALIAS[id];
if(k!=='pace'&&id==='carrom'&&k==='wrist')id='googly';
for(var i=0;i<list.length;i++)if(list[i].id===id)return list[i];
return list[0];
}
function armOf(p){return p&&p.arm==='L'?'L':'R';}
function armSign(arm){return arm==='L'? -1:1;}

function spinWorld(kind,arm){return(kind==='wrist'?1: -1)*armSign(arm);}

function cutWorld(seam,arm){return seam==='off'? -armSign(arm):seam==='leg'?armSign(arm):0;}
function nameFor(style,V,arm){return arm==='L'&&V.nameL?V.nameL:V.name;}
function shortFor(style,V,arm){return arm==='L'&&V.shortL?V.shortL:V.short;}





var cur={fm:null,H:1,arm:'R',around:false,side:1,relX:TUNING.relX,cond:null,energy:1,format:'T20',v:0,
striker:null,player:null,inn:null};
function sideOf(arm,around){return(arm==='L')=== !!around?1: -1;}
function gameSides(){
var G=TC.Game;
if(!G||typeof G.sides!=='function')return null;
try{return G.sides();}catch(e){return null;}
}
function findPlayer(fm,inn){
if(!fm|| !inn|| !inn.bowlingTeam)return null;
var hb=handBowler(fm,inn);
if(hb)return hb;
var ps=inn.bowlingTeam.players||[],pid=fm.playerId;
for(var i=0;i<ps.length;i++)if((pid!==null&&pid!==undefined&&ps[i].id===pid)||((pid===null||pid===undefined)&&ps[i].isPlayer))return ps[i];
return null;
}




function handBowler(fm,inn){
var h=fm&&fm.human;

if(!h|| !h.bowl|| !inn||inn.bowlingSide!==h.side)return null;
var e=inn.bowlers&&inn.bowlerIdx>=0?inn.bowlers[inn.bowlerIdx]:null;
return e&&e.player?e.player:null;
}

function pidOf(fm){var hb=handBowler(fm,currentInn(fm));return hb?hb.id:fm?fm.playerId:null;}
function striker(inn){return inn&&TC.Match&&TC.Match.striker?TC.Match.striker(inn):null;}
function currentInn(fm){return fm&&fm.innings?fm.innings[fm.current]||null:null;}

function context(fm){
var inn=currentInn(fm);
if(!inn)return cur;
var me=findPlayer(fm,inn),st=striker(inn),ss=innSession(fm,false);
var gs=gameSides();
var H=st&&st.player&&st.player.bat==='L'? -1:1,arm=armOf(me);
var around=ss&&typeof ss.around==='boolean'?ss.around:false;
var side=sideOf(arm,around);
if(gs&&((TC.FullMatch&&TC.FullMatch.isPlayerBowling&&TC.FullMatch.isPlayerBowling(fm))||handBowler(fm,inn))){


H=gs.mirror<0? -1:1;arm=gs.arm==='L'?'L':'R';around= !!gs.around;side=gs.side<0? -1:1;
}
var en=energy(fm);
cur={fm:fm,inn:inn,player:me,striker:st,H:H,arm:arm,around:around,side:side,relX:H*side*relXFor(around),
cond:conditions(fm),energy:en.value,format:fm.format||'T20',v:cur.v+1,
feel:isCareerBowler(fm,me)?feelOf(ratingsOf(me)):null,
lg:legendNow(fm,inn,me,null)};
return cur;
}

function relXFor(around){return TUNING.relX+(around?TUNING.aroundWide:0);}
function ctxOr(cx){return cx&&typeof cx.H==='number'?cx:cur;}


function formatKey(f){f=String(f||'T20').toUpperCase();return f==='TEST'?'TEST':f==='ODI'?'ODI':f==='T10'?'T10':'T20';}

function conditions(fm,innIn){
var T=TUNING,inn=innIn||currentInn(fm),fmt=formatKey(fm&&fm.format);
var balls=inn?num(inn.balls,0):0,tst=inn&&inn.test?inn.test:null;
var ballOvers=tst&&typeof tst.ballOvers==='number'?tst.ballOvers:
fmt==='TEST'?Math.floor(Math.max(0,balls-num(inn&&inn.ballAt,0))/6):
fmt==='ODI'?Math.floor(balls/12):Math.floor(balls/6);


var BB=ballNow(fm,inn),bm=BB&&BB.bm&&fmt==='TEST'?BB.bm:null;
var cv=bm&&bm.conv?bm.conv:T.conv,so=bm&&bm.seamOld?bm.seamOld:T.seamOld;
var conv=ballOvers<=cv[0]?1:ballOvers>=cv[1]?cv[2]:lerp(1,cv[2],(ballOvers-cv[0])/(cv[1]-cv[0]));
if(bm&&bm.peak)conv*=ballOvers<=cv[0]?bm.peak:1+(bm.peak-1)*clamp(1-(ballOvers-cv[0])/Math.max(1,cv[1]-cv[0]),0,1);
var rs=bm&&bm.revStart?bm.revStart:T.revStart[fmt],rf=bm&&bm.revFull?bm.revFull:T.revFull[fmt];
var rev=rs&&ballOvers>=rs?T.revMax*(bm&&bm.revK?bm.revK:1)*clamp((ballOvers-rs)/Math.max(1,rf-rs),0,1):0;
var seam=ballOvers<=so[0]?1:ballOvers>=so[1]?so[2]:lerp(1,so[2],(ballOvers-so[0])/(so[1]-so[0]));
if(bm&&bm.seamK)seam*=bm.seamK;
if(BB&&BB.light){conv*=BB.swing;rev*=BB.swing;seam*=BB.seam;}
var wear;
if(tst&&typeof tst.wear==='number')wear=clamp(tst.wear,0,1);
else if(fmt==='TEST'){
var day=tst&&tst.day?tst.day:1+Math.floor(totalBalls(fm)/540);
wear=clamp((day-2.2)/2.8,0,1);
}else wear=clamp((fm&&fm.current?0.14:0.05)+0.06*(inn&&inn.oversLimit?balls/(inn.oversLimit*6):0),0,0.25);
if(fmt==='TEST'&&tst&&tst.day===1)seam=Math.min(1.2,seam*1.15);
var turn=T.turnBase+T.turnK*wear;
var uneven=wear>T.unevenFrom?(wear-T.unevenFrom)/(1-T.unevenFrom):0;



var W=weatherNow(fm,inn),fatigue=1,control=1,outfield=1;
if(W){
conv*=W.swing;
rev*=W.sky==='hot'||W.sky==='sunny'?T.revDry:W.sky==='damp'||W.dew>=0.25?T.revWet:1;
seam*=W.seam;
turn*=W.grip;
uneven=Math.min(1,uneven+num(W.uneven,0)*0.5);
fatigue=W.fatigue;control=W.control;outfield=W.outfield;
}
var swing=Math.max(conv,rev),reverse=rev>conv;
var chips=[];
if(BB&&BB.light==='twilight')chips.push({id:'twilight',text:'TWILIGHT · PINK BALL',tone:'hot'});
if(reverse)chips.push({id:'reverse',text:'OLD BALL · REVERSING',tone:'hot'});
else if(ballOvers<=6&&conv>0.8)chips.push({id:'new',text:BB&&BB.kind!=='white'&&BB.brand!=='galah'?BB.name+' · NEW BALL':'NEW BALL · SWING',tone:'hot'});
else if(conv<0.45&& !reverse&&fmt!=='T20'&&fmt!=='T10')chips.push({id:'old',text:'OLD BALL · NO SWING',tone:'cold'});

var wc=W&&fmt==='TEST'?W.chips.filter(function(c){return c.id==='wear';})[0]:null;
if(wc)chips.push(wc);
else if(wear>=0.35)chips.push({id:'wear',text:(tst&&tst.day?'DAY '+tst.day+' · ':'')+(wear>0.7?'BIG TURN':'TURNING'),tone:'hot'});
if(W)W.chips.forEach(function(c){if(chips.length<3&&c.id!=='wear')chips.push(c);});
return{format:fmt,ballOvers:ballOvers,conv:r3(conv),rev:r3(rev),swing:r3(swing),reverse:reverse,seam:r3(seam),
wear:r3(wear),turn:r3(turn),uneven:r3(uneven),chips:chips,fatigue:r3(fatigue),control:r3(control),outfield:r3(outfield),
weather:W?{sky:W.sky,label:W.label,temp:W.temp,dew:W.dew}:null,
ball:BB?{name:BB.name,kind:BB.kind,brand:BB.brand,light:BB.light}:null};
}

function ballNow(fm,inn){
var Cd=TC.Conditions,t=inn&&inn.test?inn.test:null;
if(!fm|| !fm.conditions|| !Cd||typeof Cd.ballBowl!=='function')return null;
try{return Cd.ballBowl(fm.conditions,{dayFrac:t&&typeof t.ballsToday==='number'?Math.min(1,t.ballsToday/540):undefined});}catch(e){return null;}
}

function weatherNow(fm,inn){
var Cd=TC.Conditions;
if(!fm|| !fm.conditions|| !Cd||typeof Cd.at!=='function')return null;
var t=inn&&inn.test?inn.test:null;
try{
return Cd.at(fm.conditions,{innings:num(fm.current,0),balls:inn?num(inn.balls,0):0,oversLimit:inn?inn.oversLimit:Infinity,
day:t&&t.day?t.day:undefined,wear:t&&typeof t.wear==='number'?t.wear:undefined,

dayFrac:t&&typeof t.ballsToday==='number'?Math.min(1,t.ballsToday/540):undefined});
}catch(e){return null;}
}
function totalBalls(fm){
var s=0;
(fm&&fm.innings||[]).forEach(function(inn){if(inn)s+=num(inn.balls,0);});
return s;
}


function innSession(fm,create){
if(!fm|| !fm.innings)return null;
var s=fm.bowlMode;
if(!s||s.v!==1|| !s.inns){
if(!create)return null;
s=fm.bowlMode={v:1,inns:{}};
}
var k=String(fm.current|0);
if(!s.inns[k]){
if(!create)return null;
s.inns[k]={log:[],field:null,around:null,reads:{}};
}
return s.inns[k];
}




function pickOf(fm){
var s=innSession(fm,false);
if(!s)return null;
var pid=pidOf(fm),b=s.byB&&pid!==null&&pid!==undefined?s.byB[String(pid)]:null;
return b||{field:s.field||null,hand:s.hand||null};
}
function field(fm){var p=pickOf(fm);return p&&p.field?p.field:null;}

function hand(fm){var p=pickOf(fm);return p&&p.field==='custom'&&p.hand?p.hand:null;}
function setField(fm,id){
var s=innSession(fm,true);
if(!s)return null;
var FC=TC.FieldControl,h=id&&typeof id==='object'&&FC?FC.clean(id):null;
s.field=h?'custom':id==='attacking'||id==='standard'||id==='defensive'?id:null;
s.hand=h;
var pid=pidOf(fm);
if(pid!==null&&pid!==undefined){s.byB=s.byB||{};s.byB[String(pid)]={field:s.field,hand:h};}
return s.field;
}

function powerplay(fm){
var inn=currentInn(fm),f=formatKey(fm&&fm.format);
if(!inn||f==='TEST')return false;

var Fi=TC.Fielding;
if(Fi&&typeof Fi.powerplay==='function'&&isFinite(inn.oversLimit)){
var pp=Fi.powerplay(f,num(inn.balls,0),inn.oversLimit);
if(pp)return!!pp.powerplay;
}
var F=TC.Sim&&TC.Sim.FORMATS?TC.Sim.FORMATS[f==='T10'?'T10':f]:null;
var pp=F&&F.pp?F.pp:f==='ODI'?10:f==='T10'?2:6;
return Math.floor(num(inn.balls,0)/6)<pp;
}

function fieldNow(fm){
var f=field(fm);
if(f==='custom'&& !hand(fm))return null;
return f==='defensive'&&powerplay(fm)?'standard':f;
}
function side(fm){var s=innSession(fm,false);return s&&typeof s.around==='boolean'?s.around:null;}
function setSide(fm,around){
var s=innSession(fm,true);
if(!s)return null;
s.around=typeof around==='boolean'?around:null;
if(fm===cur.fm){cur.around= !!s.around;cur.side=sideOf(cur.arm,cur.around);cur.relX=cur.H*cur.side*relXFor(cur.around);cur.v++;}
return s.around;
}
function logOf(fm){var s=innSession(fm,false);return s?s.log:[];}

function doneLog(fm){
var inn=currentInn(fm),k=inn?num(inn.deliveries,Infinity):Infinity;
return logOf(fm).filter(function(e){return e.k<k;});
}


function bowlerEntry(fm,inn,pid){
var e=null,idx= -1;
(inn&&inn.bowlers||[]).forEach(function(b,i){if(e)return;if(b.player&&((pid!==null&&pid!==undefined&&b.player.id===pid)||((pid===null||pid===undefined)&&b.player.isPlayer))){e=b;idx=i;}});
return{entry:e,idx:idx};
}


function energy(fm,playerId){
var T=TUNING,inn=currentInn(fm);
var pid=playerId!==undefined?playerId:pidOf(fm);
var be=bowlerEntry(fm,inn,pid),e=be.entry;
if(!e)return{value:1,spell:0,label:'FRESH'};
var r=ratingsOf(e.player),cost=T.energyBall*lerp(T.energyStam[0],T.energyStam[1],r.stamina/99);
if(isCareerBowler(fm,e.player)){var fe=feelOf(r);if(fe)cost*=fe.stamina;}

var W=weatherNow(fm,inn);
if(W&&W.fatigue>0)cost*=W.fatigue;
var log=doneLog(fm),effBy={},nBy={};
log.forEach(function(b){effBy[b.o]=(effBy[b.o]||0)+num(b.ef,0);nBy[b.o]=(nBy[b.o]||0)+1;});
function effortIn(o){return nBy[o]?effBy[o]/nBy[o]:T.effortAvg;}
var ob=inn.overBowlers||[],overNow=Math.floor(num(inn.balls,0)/6);
var start=0;
if(inn.test&&typeof inn.test.oversToday==='number'){

var dayStart=Math.max(0,overNow-inn.test.oversToday),today=overNow-dayStart;
start=dayStart+Math.floor(Math.max(0,today)/30)*30;
if(start>overNow)start=dayStart;
}
var E=1,spell=0;
for(var o=start;o<overNow;o++){
var mine=ob[o]===be.idx;
if(mine){E-=6*cost*(1+T.energyEffort*effortIn(o));spell++;}
else{
var gap=ob[o-1]===be.idx&&(o+1<overNow?ob[o+1]===be.idx:inn.bowlerIdx===be.idx);
E+=gap?T.energyGap:T.energyRest;
if(!gap)spell=0;
}
E=clamp(E,0,1);
}

if(inn.bowlerIdx===be.idx){
var done=num(inn.balls,0)%6;
E-=done*cost*(1+T.energyEffort*effortIn(overNow));
spell++;
}
E=clamp(E,0,1);
return{value:r3(E),spell:spell,label:E>0.8?'FRESH':E>0.55?'WORKING':E>0.3?'TIRING':'SPENT'};
}












var FEEL={pace:0.0004,groove:0.003,scatter:0.003,move:0.003,stamina:0.003};
function feelOf(r){
var A=TC.Sim&&typeof TC.Sim.feelAbove==='function'?TC.Sim.feelAbove:null;
if(!A|| !r)return null;
var f={speed:1+FEEL.pace*A(r.pace),groove:1+FEEL.groove*A(r.accuracy),scatter:1-FEEL.scatter*A(r.accuracy),
move:1+FEEL.move*A(r.movement),stamina:1-FEEL.stamina*A(r.stamina)};
return f.speed===1&&f.groove===1&&f.move===1&&f.stamina===1?null:f;
}

function isCareerBowler(fm,p){
return!!(fm&&p&&fm.playerId!==null&&fm.playerId!==undefined&&p.id===fm.playerId&& !(fm.human&&fm.human.bowl));
}
function feelK(cx,k){
var v=cx&&cx.feel&&typeof cx.feel[k]==='number'?cx.feel[k]:1;

return cx&&cx.lg&&typeof cx.lg[k]==='number'?v*cx.lg[k]:v;
}


function legendNow(fm,inn,me,v){
var L=TC.Legend;
if(!L||typeof L.bowlNow!=='function'|| !me)return null;
try{return L.bowlNow(fm,inn,me,v||null);}catch(e){return null;}
}


function baseSpeed(type,r){
var cfg=C.BOWLER_TYPES[type]||C.BOWLER_TYPES.medium;
return lerp(cfg.speed[0],cfg.speed[1],r.pace/99);
}
function moveK(r){return TUNING.moveK[0]+TUNING.moveK[1]*r.movement/99;}
function spinK(r){return TUNING.spinK[0]+TUNING.spinK[1]*r.movement/99;}
function swingCap(type,r,cond){return(TUNING.swing[type]||TUNING.swing.medium)*moveK(r)*(cond?cond.swing:1);}
function cutMean(r,cond){return(TUNING.cut[0]+0.5*TUNING.cut[1])*moveK(r)*(0.85+0.3*(cond?cond.wear:0)+0.15*(cond?cond.seam:1));}


function motion(style,V,r,cx,effort){
cx=ctxOr(cx);
var T=TUNING,kind=spinKind(style),type=typeOf(style),ef=num(effort,0),cond=cx.cond||conditions(null);
var fs=feelK(cx,'speed'),fk=feelK(cx,'move');
var m={speed:baseSpeed(type,r)*fs*V.speed*(1+(kind==='pace'?T.effortPace[0]:T.effortPace[1])*ef)*
(1-T.tirePace*(1-num(cx.energy,1))),
a:0,vt:0,dev:0,relX:num(cx.relX,T.relX),h:type==='spin'?0.86:0.88};
if(kind==='pace'){
var S=swingCap(type,r,cond)*fk*(1-T.effortSwing*ef);
m.a=V.swing*S;
if(V.reverse&&cond.reverse)m.a+=V.reverse*T.reverseYorker*(T.swing[type]||2.4)*moveK(r)*fk*cond.rev;
if(V.seam==='off'||V.seam==='leg')m.dev=cx.H*cutWorld(V.seam,cx.arm)*cutMean(r,cond)*fk;
}else{
var s0=cx.H*spinWorld(kind,cx.arm);
m.vt=s0*V.turn*T.spinTurn*spinK(r)*fk*cond.turn*(1-T.effortTurn*ef);
m.a= -s0*V.drift*T.drift*spinK(r)*fk;
}
return m;
}
function times(dist,speed){
var Lb=Math.max(1,PZ-dist-TUNING.relZ);
return{tb:Lb/(0.98*speed),ta:Math.max(0,dist)/(0.845*speed)};
}


function lineAt(xb,dist,m){
var tb=Math.max(1,PZ-dist-TUNING.relZ)/(0.98*m.speed),ta=Math.max(0,dist)/(0.845*m.speed);
return xb+(((xb-m.relX)/tb+0.5*m.a*tb)*m.h+m.vt)*ta+m.dev;
}

function pitchFor(line,dist,m){
var tb=Math.max(1,PZ-dist-TUNING.relZ)/(0.98*m.speed),ta=Math.max(0,dist)/(0.845*m.speed);
var A=1+m.h*ta/tb,B=((-m.relX/tb+0.5*m.a*tb)*m.h+m.vt)*ta+m.dev;
return(line-B)/A;
}

var mc={key:'',v: -1,r:null,m:null};
function motionCached(style,id,ratings,cx){
cx=ctxOr(cx);
var key=style+'|'+id;
if(mc.m&&mc.key===key&&mc.v===cx.v&&mc.r===ratings)return mc.m;
mc.key=key;mc.v=cx.v;mc.r=ratings;mc.m=motion(style,specOf(style,id),ratingsOf(ratings),cx,0);
return mc.m;
}


function dirLabel(style,V,cx){
cx=ctxOr(cx);
var kind=spinKind(style),d=0;
if(kind==='pace')d=V.swing?V.swing:V.seam==='off'||V.seam==='leg'?cx.H*cutWorld(V.seam,cx.arm):0;
else d=Math.abs(V.turn)>=0.3?cx.H*spinWorld(kind,cx.arm)*sgn(V.turn):0;
return d>0?'AWAY':d<0?'IN':null;
}
function variations(style,ratings,cx){
var r=ratingsOf(ratings),c=ctxOr(cx),sb=c.fm?striker(currentInn(c.fm)):c.striker;
return catalogue(style).map(function(V){
var o={id:V.id,name:nameFor(style,V,c.arm),short:shortFor(style,V,c.arm),desc:pron(V.desc,sb&&sb.player),unlock:V.unlock,
locked:r.variation<V.unlock,len:V.len,band:V.band.slice(),dir:dirLabel(style,V,c)};
if(V.since)o.since=V.since;
return o;
});
}
function variationPublic(style,id){var V=specOf(style,id);return{id:V.id,name:nameFor(style,V,cur.arm),len:V.len,band:V.band.slice(),unlock:V.unlock};}


function clampTarget(style,id,t){
var V=specOf(style,id),T=TUNING;
t=t||defaultTarget(style,id);
return{x:r3(clamp(num(t.x,0.2),T.xMin,T.xMax)),
dist:r3(clamp(num(t.dist,V.len),Math.max(T.distMin,V.band[0]),Math.min(T.distMax,V.band[1])))};
}
function defaultTarget(style,id,cx,ratings){
var V=specOf(style,id),r=ratingsOf(ratings||(ctxOr(cx).player)||{});
var m=motion(style,V,r,cx,0);
return clampTarget(style,V.id,{x:pitchFor(V.line,V.len,m),dist:V.len});
}
function engineTarget(style,id,target,ratings,cx){
var t=clampTarget(style,id,target);
var m=cx?motion(style,specOf(style,id),ratingsOf(ratings),cx,0):motionCached(style,id,ratings);
return{lineX:r3(lineAt(t.x,t.dist,m)),bounceZ:r3(PZ-t.dist)};
}
function expectedTurn(style,id,ratings,cx){
if(kindOf(style)!=='spin')return 0;
var V=specOf(style,id),m=motion(style,V,ratingsOf(ratings),cx,0);
return r3(m.vt*times(V.len,m.speed).ta);
}
function wideLines(format){
var W=TUNING.wide;
return formatKey(format)==='TEST'?{off:W.offTest,leg:W.legTest}:{off:W.off,leg:W.leg};
}
function wideRisk(style,id,target,ratings,cx){
var c=ctxOr(cx),V=specOf(style,id),T=TUNING;
var x=clamp(num(target&&target.x,0.2),T.xMin,T.xMax);
var d=clamp(num(target&&target.dist,V.len),Math.max(T.distMin,V.band[0]),Math.min(T.distMax,V.band[1]));
var m=cx?motion(style,V,ratingsOf(ratings),cx,0):motionCached(style,id,ratings);
var lx=lineAt(x,d,m),w=wideLines(c.format);
if(lx>=0)return clamp((lx-0.6)/(w.off-0.6),0,1);
return clamp((-lx-0.45)/(-w.leg-0.45),0,1);
}
function scatter(ratings,release,effort){
var r=ratingsOf(ratings),T=TUNING,acc=r.accuracy/99;
var miss=1-clamp(num(release,1),0,1),ef=clamp(num(effort,0),0,1);
var k=(1+T.effortScatter*ef)*(1+T.tireScatter*(1-num(cur.energy,1)))*num(cur.cond&&cur.cond.control,1)*feelK(cur,'scatter');
return{x:r3(lerp(T.sdX[0],T.sdX[1],acc)*(1+T.missX*miss)*0.8*T.ellipse*k),
dist:r3(lerp(T.sdL[0],T.sdL[1],acc)*(1+T.missL*miss)*T.ellipse*k)};
}






var DIFF_ONE={groove:1,line:0,noBall:1,sigma:1,mis:1,shoulder:1,edge:1,catchMul:1,fieldSkill:1};
function diffId(id){return TC.Diff&&typeof TC.Diff.norm==='function'?TC.Diff.norm(id):C.DIFFICULTY&&C.DIFFICULTY[id]?id:'normal';}
function diffBowl(id){var d=C.DIFFICULTY?C.DIFFICULTY[diffId(id)]:null;return d&&d.bowl?d.bowl:DIFF_ONE;}

function fieldKOf(fm){
var DB=diffBowl(fm&&fm.difficulty),cm=num(DB.catchMul,1),sk=num(DB.fieldSkill,1);
return cm===1&&sk===1?null:{catchMul:cm,skill:sk};
}



function energyFromOvers(overs,stamina){
var fresh=1+3*stamina/99;
return clamp(1-0.22*Math.max(0,num(overs,0)-fresh),0.3,1);
}
function meter(ratings,o){
o=o||{};
var r=ratingsOf(ratings),T=TUNING;
var total=clamp(num(o.total,2),0.6,4);

var E=typeof o.energy==='number'?clamp(o.energy,0,1):
cur.fm&&typeof cur.energy==='number'?cur.energy:energyFromOvers(o.oversBowled,r.stamina);
var tired=clamp(T.tireZone*(1-E)/0.7,0,T.tireZone);
var acc=r.accuracy/99;

var gk=o.feel===false?1:o.feel&&typeof o.feel.groove==='number'?o.feel.groove:typeof o.energy!=='number'&&cur.fm?feelK(cur,'groove'):1;

var DB=diffBowl(o.diff!==undefined&&o.diff!==null?o.diff:typeof o.energy!=='number'&&cur.fm?cur.fm.difficulty:'normal');
var p=lerp(T.perfect[0],T.perfect[1],acc)*gk*(1-tired)*num(DB.groove,1);
var g=p*T.goodK,k=g+T.okExtra*(1-tired*0.5);
var c=T.center,ov=DB.line?clamp(T.overstep+DB.line,c+0.1,0.995):T.overstep;
var pu=p/total,gu=g/total,ku=k/total;
var effA=c+pu,effB=effA+(ov-effA)*T.effortSplit;
function u(v){return r3(clamp(v,0,1.02));}
return{total:r3(total),center:c,perfect:r3(p),good:r3(g),ok:r3(k),overstep:ov,effortAt:u(effA),maxAt:u(effB),
tired:r3(tired),energy:r3(E),
zones:{ok:[u(c-ku),u(c+pu)],good:[u(c-gu),u(c+pu)],perfect:[u(c-pu),u(c+pu)],
effort:[u(effA),u(effB)],max:[u(effB),u(ov)],over:[u(ov),1.02]}};
}
var LABEL={perfect:'PERFECT',good:'GOOD RELEASE',early:'EARLY',miss:'TOO EARLY',effort:'EFFORT BALL',max:'MAX EFFORT',
overstep:'OVERSTEPPED',none:'MISSED IT'};
var lastGrade=null;
function grade(m,u){
var T=TUNING,g;
if(u===null||u===undefined|| !isFinite(u)){
g={grade:'miss',zone:'none',release:T.relNoTap,side:'late',effort:0,du:null,label:LABEL.none};
lastGrade=g;
return g;
}
var du=(u-m.center)*m.total,a=Math.abs(du);
if(du>m.perfect){

var effA=num(m.effortAt,m.center+m.perfect/m.total),ov=num(m.overstep,T.overstep);
if(u>=ov)g={grade:'late',zone:'overstep',release:0.62,side:'overstep',effort:1,noBall:true};
else{
var ef=clamp((u-effA)/Math.max(1e-6,ov-effA),0,1);
g={grade:'good',zone:u<num(m.maxAt,1)?'effort':'max',release:r3(lerp(T.relEffort[0],T.relEffort[1],ef)),side:'effort',effort:r3(ef)};
}
}else if(a<=m.perfect)g={grade:'perfect',zone:'perfect',release:r3(lerp(T.relPerfect[0],T.relPerfect[1],a/Math.max(1e-6,m.perfect))),side:null,effort:0};
else if(a<=m.good)g={grade:'good',zone:'good',release:r3(lerp(T.relGood[0],T.relGood[1],(a-m.perfect)/Math.max(1e-6,m.good-m.perfect))),side:'early',effort:0};
else if(a<=m.ok)g={grade:'early',zone:'early',release:r3(lerp(T.relOk[0],T.relOk[1],(a-m.good)/Math.max(1e-6,m.ok-m.good))),side:'early',effort:0};
else g={grade:'miss',zone:'miss',release:r3(clamp(T.relOk[1]-T.relMissSpan*(a-m.ok)/0.3,0,1)),side:'early',effort:0};
g.du=r3(du);
g.label=LABEL[g.zone]||g.grade.toUpperCase();
lastGrade=g;
return g;
}

function effortOf(side,release){
if(side==='overstep')return 1;
if(side!=='effort')return 0;
var T=TUNING;
return clamp((T.relEffort[0]-num(release,T.relEffort[0]))/(T.relEffort[0]-T.relEffort[1]),0,1);
}


var WEAK={
channel:'OUTSIDE OFF',short:'THE SHORT BALL',full:'FULL AND STRAIGHT',swing:'LATE MOVEMENT',
spin_away:'SPIN AWAY',spin_in:'SPIN INTO {HIM}',pace_off:'PACE OFF',wide_full:'WIDE AND FULL'
};
var STRONG={drive:'THE DRIVE',pull:'THE PULL',cut:'THE CUT',pads:'OFF {HIS} PADS',sweep:'THE SWEEP'};
var profiles={};

function profile(p){
var id=p?String(p.id!==undefined?p.id:p.name||'x'):'x';
if(profiles[id]&&profiles[id].p===p)return profiles[id].v;
var r=ratingsOf(p);
var h1=(U.hashString('bowlduel:'+id)%100003)/100003,h2=(U.hashString('bowlduel2:'+id)%100019)/100019;
function w(v){return Math.max(0.05,v);}
var weak=pickByU(h1,[
['channel',w(1+clamp((62-r.temperament)/25,0,1.6))],
['short',w(1+clamp((62-r.vsPace)/25,0,1.6))],
['full',w(0.8+clamp((60-r.timing)/30,0,1.2))],
['swing',0.9],
['spin_away',w(0.6+clamp((62-r.vsSpin)/25,0,1.6))],
['spin_in',w(0.5+clamp((62-r.vsSpin)/30,0,1.2))],
['pace_off',w(0.6+clamp((r.power-50)/30,0,1.2))],
['wide_full',w(0.5+clamp((60-r.placement)/30,0,1))]
]);
var opts=[['drive',w(0.6+r.timing/99+r.placement/150)],['pull',w(0.4+r.power/99+r.vsPace/150)],
['cut',w(0.5+r.placement/99)],['pads',w(0.6+r.timing/120)],['sweep',w(0.3+r.vsSpin/99)]];
var clash={short:'pull',full:'pads',channel:'cut',spin_in:'sweep',wide_full:'drive'};
opts=opts.filter(function(o){return clash[weak]!==o[0];});
var strong=pickByU(h2,opts);
var skill=TC.Sim&&TC.Sim.batSkill?TC.Sim.batSkill(r):0.3*r.timing+0.2*r.power+0.1*r.placement+0.15*r.vsPace+0.15*r.vsSpin+0.1*r.temperament;
var v={id:id,weak:weak,strong:strong,depth:r3(clamp(1.25-skill/99*0.7,0.6,1.2)),depthS:r3(clamp(0.6+skill/99*0.6,0.6,1.2)),
read:r3(clamp((0.45*r.timing+0.4*(r.vsPace+r.vsSpin)/2+0.15*r.temperament)/99,0.05,1)),

feet:r3(lerp(TUNING.charge.feet[0],TUNING.charge.feet[1],(U.hashString('bowlduel3:'+id)%100043)/100043)*(0.7+0.6*r.power/99)),
weakLabel:pron(WEAK[weak],p),strongLabel:pron(STRONG[strong],p)};
profiles[id]={p:p,v:v};
return v;
}
function pickByU(u,pairs){
var t=0,i;
for(i=0;i<pairs.length;i++)t+=pairs[i][1];
var x=u*t;
for(i=0;i<pairs.length;i++){x-=pairs[i][1];if(x<=0)return pairs[i][0];}
return pairs[pairs.length-1][0];
}

function zonesOf(f){
var z={},L=f.line,D=f.dist,pace=f.kind==='pace';
z.channel=pace&&L>=0.12&&L<=0.5&&D>=2.8&&D<=7.5;
z.short=D>=7.2&&L>= -0.45&&L<=0.32;
z.full=D<=3.4&&D>=0.3&&L>= -0.25&&L<=0.16;
z.swing=pace&&Math.abs(f.sw)>=0.18;
z.spin_away= !pace&&f.td>=0.3&&L>=0.0&&L<=0.45&&D>=2.4&&D<=5.6;
z.spin_in= !pace&&f.td<= -0.3&&L>= -0.2&&L<=0.14&&D>=2.4&&D<=5.6;
z.pace_off=(pace&&f.sp<=0.9)||(!pace&&f.v==='flight');
z.wide_full=D<=2.6&&L>=0.5;
z.drive=D>=1.9&&D<=4.2&&L>=0.05&&L<=0.6;
z.pull=pace&&D>=7&&L>= -0.4&&L<=0.2;
z.cut=D>=5.5&&L>=0.3&&L<=0.9;
z.pads=L<= -0.12&&D<=6.5;
z.sweep= !pace&&D<=4.2&&L>= -0.35&&L<=0.25;
return z;
}

function features(d,kind,V,baseV){
var dist=d.fullToss? -1:PZ-num(d.bounceZ,PZ-5);
var t=times(Math.max(0.3,dist),num(d.speed,30));
var sw=num(d.swing,0),tv=num(d.turn,0),h=kind==='pace'?0.88:0.86;
var swDev=0.5*sw*t.tb*t.tb+sw*t.tb*h*t.ta;
var tdev=tv*t.ta;
return{kind:kind,v:V.id,line:num(d.lineX,0),dist:dist,sw:r3(kind==='pace'?swDev:0),td:r3(kind==='pace'?tdev:tdev),
drift:r3(kind==='pace'?0:swDev),sp:r3(num(d.speed,30)/Math.max(1,baseV)),
mv:kind==='pace'?(Math.abs(swDev)+Math.abs(tdev)<0.08?'n':(swDev+tdev)>0?'a':'i'):
(Math.abs(tdev)<0.08?'n':tdev>0?'a':'i')};
}



var SETUPS={
indipper:{id:'indipper',label:'THE SET-UP',text:'Two away, one back in',sigma:1.22,mis:1.7,shoulder:2.2,q:0.07},
away:{id:'away',label:'THE SET-UP',text:'In, in, then away',sigma:1.22,mis:1.7,q:0.07},
pushback:{id:'pushback',label:'PUSHED BACK',text:'Short, short, then full',sigma:1.2,mis:1.3,late:2.2,q:0.06},
changeup:{id:'changeup',label:'CHANGE OF PACE',text:'Quick, quick, then off-pace',sigma:1.14,mis:1.5,early:1.8,q:0.06},
hurry:{id:'hurry',label:'HURRIED',text:'Slow, slow, then the quick one',sigma:1.14,late:2.4,q:0.05},
straight:{id:'straight',label:'SHOULDERED ARMS?',text:'Left two, then straight',sigma:1.1,mis:1.4,shoulder:3.5,q:0.06},
bait:{id:'bait',label:'THE BAIT',text:'Left two, then fuller',sigma:1.2,leave:0.35,q:0.05},
noturn:{id:'noturn',label:"THE ONE THAT DIDN'T TURN",text:'Turn, turn, then straight on',sigma:1.12,mis:1.6,shoulder:2.2,q:0.06},
wrongway:{id:'wrongway',label:'WRONG WAY',text:'Turn, turn, then the other way',sigma:1.2,mis:2.0,q:0.08},
quickone:{id:'quickone',label:'THE QUICKER ONE',text:'Flight, flight, then darted in',sigma:1.18,mis:1.5,shoulder:2.0,q:0.06}
};
function decent(e){return!e.lo&& !e.wd&& !e.nb&&e.r!=='4'&&e.r!=='6';}

function quickBall(e){return num(e.ef,0)>=0.15||e.v==='yorker'||e.v==='wideyorker'||e.v==='bouncer';}

function setupFor(hist,f){
var last=hist.slice(-3),good=last.filter(decent);
if(good.length<2)return null;
function count(fn){var n=0;good.forEach(function(e){if(fn(e))n++;});return n;}
var stumps=f.line> -0.18&&f.line<0.16,channel=f.line>=0.08&&f.line<=0.45;
var away=count(function(e){return e.mv==='a';}),into=count(function(e){return e.mv==='i';});
var left=count(function(e){return e.r==='L';});
if(f.kind==='pace'){

var short=count(function(e){return e.d>=7.5;});
var quick=count(quickBall),slow=count(function(e){return e.sp<=0.92;});
if(away>=2&&f.mv==='i'&&stumps&&f.dist<=6.8)return SETUPS.indipper;
if(into>=2&&f.mv==='a'&&channel&&f.dist<=7)return SETUPS.away;
if(short>=2&&f.dist<=2.6&&f.dist>0)return SETUPS.pushback;
if(quick>=2&&f.sp<=0.9)return SETUPS.changeup;
if(slow>=2&&f.sp>=1.0)return SETUPS.hurry;
if(left>=2&&stumps&&f.dist>=2.5&&f.dist<=6.8)return SETUPS.straight;
if(left>=2&&channel&&f.dist>=2.8&&f.dist<=4.6)return SETUPS.bait;
}else{
var turned=good.filter(function(e){return Math.abs(e.td)>=0.2;});
var flighted=count(function(e){return e.v==='flight'||e.sp<=0.94;});
var last2=hist.slice(-2).filter(function(e){return decent(e)&&Math.abs(e.td)>=0.2;}).length;
if(last2>=2&&Math.abs(f.td)<0.08&&stumps)return SETUPS.noturn;
if(turned.length>=2&&Math.abs(f.td)>=0.15&&sgn(f.td)!==sgn(turned[turned.length-1].td))return SETUPS.wrongway;
if(flighted>=2&&f.sp>=1.04&&stumps)return SETUPS.quickone;
if(left>=2&&stumps)return SETUPS.straight;
}
return null;
}
function trailingDots(hist){
var n=0;
for(var i=hist.length-1;i>=0;i--){
var r=hist[i].r;
if(r==='0'||r==='L'||r==='B'||r==='E')n++;else break;
}
return n;
}











var STYLE={

pos:{hit:[0,0,0,1,3,3,3],anc:[2,2,2,0,0,0,0]},
formatK:{TEST:0.5},
dash:6,

by:{
ANCHOR:{intentAdd: -0.05,loft:0.03,leave:1.15,sigma:0.97,mis:0.95,sq:0.65},
HITTER:{intentAdd:0.07,loft: -0.05,leave:0.9,sigma:1.04,mis:1.08,sq:1.3},
NUDGER:{intentAdd: -0.02,loft:0.08,leave:1,sigma:0.98,mis:1,sq:1.05,power:0.95,run:1.8},
TAIL:{intentAdd:0.04,loft: -0.03,leave:0.9,sigma:1,mis:1,sq:1.35}
}
};
var STYLE_IDS=['ANCHOR','HITTER','NUDGER','TAIL'];


function batterStyle(p,pos){
if(!p||p.isPlayer)return null;
var role=p.role,at=typeof pos==='number'&&pos>=0?Math.floor(pos): -1;
if(role==='pace'||role==='spin'||(!role&&at>=7))return'TAIL';
var r=ratingsOf(p),m=(r.timing+r.power+r.placement+r.temperament)/4;
var ix=at>=0&&at<STYLE.pos.hit.length?at: -1;
var id=String(p.id!==undefined?p.id:p.name||'x');
var jit=function(k){return((U.hashString('bstyle:'+k+id)%1009)/1009-0.5)*0.5;};
var lean=[
['HITTER',r.power-m+(ix>=0?STYLE.pos.hit[ix]:0)+(num(p.dash,0)>0?STYLE.dash:0)+jit('h')],
['ANCHOR',r.temperament-m+(ix>=0?STYLE.pos.anc[ix]:0)+jit('a')],
['NUDGER',r.placement-m+jit('n')]
];
lean.sort(function(a,b){return b[1]-a[1];});
return lean[0][0];
}

function orderOf(inn,st){
var b=inn&&inn.batters?inn.batters:[];
for(var i=0;i<b.length;i++)if(b[i]===st)return i;
return-1;
}











var SQUEEZE={
tied:3,tiedFull:6,tiedMis:[0.26,0.24],tiedLoft:[0.04,0.12],tiedK:0.5,
from:{T10:3,T20:3,ODI:4,TEST:8},
span:{T10:2,T20:2,ODI:3,TEST:4},
intent:{T10:0.2,T20:0.2,ODI:0.13,TEST:0.06},mis:0.45,
temper:[40,90,1.25,0.85],
readOff:0.6,
calm:0.6,
desperate:0.9,
maxK:1.6
};
var SQUEEZE_TEXT={calm:'{HE} IS HAPPY TO WAIT',on:'{HE} WANTS TO GET AWAY',hard:'{HE} IS DESPERATE TO GET AWAY'};


function squeezeOf(fm,inn,st,sty){
if(!st|| !st.player)return null;
var S=SQUEEZE,fk=formatKey(fm&&fm.format),id=st.player.id;
var mine=doneLog(fm).filter(function(e){return e.bat===id;});
var dots=trailingDots(mine),last=mine.length?mine[mine.length-1]:null;

if(dots>0&&last&&typeof last.sr==='number'&&(st.runs|0)>last.sr)dots=0;
var r=ratingsOf(st.player),T=S.temper;
var k=clamp(num(sty&&STYLE.by[sty]?STYLE.by[sty].sq:1,1)*lerp(T[2],T[3],clamp((r.temperament-T[0])/(T[1]-T[0]),0,1)),0,S.maxK);
var tied=dots>=S.tied,t=clamp((dots-S.tied)/(S.tiedFull-S.tied),0,1);
var from=num(S.from[fk],3),span=num(S.span[fk],3);
var on=dots>=from,lvl=clamp((dots-from+1)/span,0,1),eff=k*lvl;
var calm=k<S.calm;
var text=on?pron(calm?SQUEEZE_TEXT.calm:eff>=S.desperate?SQUEEZE_TEXT.hard:SQUEEZE_TEXT.on,st.player):null;
return{dots:dots,tied:tied,t:r3(t),on:on,lvl:r3(lvl),k:r3(k),eff:r3(eff),calm:calm,text:text};
}





var CHEEKY={
p:{T10:0.06,T20:0.045,ODI:0.016,TEST:0},
phase:{pp:1,middle:0.8,death:2.6},
chase:[1.15,0.8,2],
par:{T10:9.5,T20:8,ODI:5.5,TEST:3.2},
style:{HITTER:1.6,NUDGER:1.2,ANCHOR:0.35,TAIL:0},
anchorSet:20,
squeeze:0.6,
testSpin:0.006,testSet:40,
mix:{HITTER:{ramp:3,scoop:2,reverse_sweep:2,sweep:1},NUDGER:{dab:3,glance:3,sweep:1.5,reverse_sweep:0.5},
ANCHOR:{sweep:2,dab:1,glance:1}},
up:2.2,
deep:40,



closeR:30,clear:110,clearTest:140
};

function fineUp(field){
var out={fine:true,third:true},cz=C&&typeof C.CONTACT_Z==='number'?C.CONTACT_Z:8.95;
(field||[]).forEach(function(f){
if(!f|| !isFinite(f.x)|| !isFinite(f.z))return;
var dz=f.z-cz,r=Math.sqrt(f.x*f.x+dz*dz),th=Math.atan2(f.x,-dz)*180/Math.PI;
if(r<CHEEKY.deep)return;
if(th<= -110)out.fine=false;
if(th>=110)out.third=false;
});
return out;
}


function closeMen(field){
var out=[],cz=C&&typeof C.CONTACT_Z==='number'?C.CONTACT_Z:8.95;
(field||[]).forEach(function(f){
if(!f|| !isFinite(f.x)|| !isFinite(f.z))return;
var dz=f.z-cz,r=Math.sqrt(f.x*f.x+dz*dz);
if(r<CHEEKY.closeR)out.push({a:Math.round(Math.atan2(f.x,-dz)*180/Math.PI),r:Math.round(r*10)/10});
});
return out;
}

function cheekyNudge(o){
var K=CHEEKY,fk=formatKey(o.fm&&o.fm.format),inn=o.inn,st=o.st,sty=o.style;
if(!st|| !sty||o.loose||(inn&&inn.freeHit))return null;
var balls=num(st.balls,0),p,mix;
if(fk==='TEST'){
if(!o.spin||balls<K.testSet||sty==='TAIL')return null;
return{p:K.testSpin,mix:{reverse_sweep:1},close:closeMen(o.field),clear:K.clearTest};
}
if(sty==='ANCHOR'&&balls<K.anchorSet)return null;
p=num(K.p[fk],0)*num(K.style[sty],0)*num(K.phase[phaseNow(o.fm,inn)],1);
if(!(p>0))return null;
if(inn&&inn.target&&isFinite(inn.oversLimit)){
var left=inn.oversLimit*6-num(inn.balls,0),need=inn.target-num(inn.runs,0);
if(left>0&&need>0){
var ratio=need*6/left/num(K.par[fk],8);
if(ratio>K.chase[0])p*=Math.min(K.chase[2],1+K.chase[1]*(ratio-K.chase[0]));
}
}
if(o.sq&&o.sq.on)p*=1+K.squeeze*num(o.sq.eff,0);
var base=K.mix[sty],up=fineUp(o.field);
mix={};
for(var k in base){
if(!has(base,k))continue;
var w=base[k];
if(up.fine&&(k==='scoop'||k==='glance'))w*=K.up;
if(up.third&&(k==='ramp'||k==='dab'))w*=K.up;
mix[k]=w;
}
return{p:r3(Math.min(0.5,p)),mix:mix,close:closeMen(o.field),clear:K.clear};
}



function batNudge(sty,sq,format,loose,readK){
var S=SQUEEZE,b=sty&&STYLE.by[sty]?STYLE.by[sty]:null;


var fw=num(STYLE.formatK[formatKey(format)],1),dv=function(v){return 1+(v-1)*fw;};
var nd={intentAdd:b?b.intentAdd*fw:0,loft:b?b.loft*fw:0,leave:b?dv(b.leave):1,sigma:b?dv(b.sigma):1,mis:b?dv(b.mis):1,
power:b&&fw===1?num(b.power,1):1,run:b&&fw===1?num(b.run,1):1};
if(sq&& !loose&&sq.tied){

var kt=1+(sq.k-1)*S.tiedK;
nd.mis*=1+kt*(S.tiedMis[0]+S.tiedMis[1]*sq.t);
nd.loft-=kt*(S.tiedLoft[0]+S.tiedLoft[1]*sq.t);
}


var on=sq&& !loose&&sq.on?sq.eff*clamp(1-S.readOff*num(readK,0),0,1):0;
if(on>0){
nd.intentAdd+=num(S.intent[formatKey(format)],0.1)*on;
nd.mis*=1+S.mis*on;
}
nd.intentAdd=r3(nd.intentAdd);nd.loft=r3(nd.loft);nd.mis=r3(nd.mis);
return nd.intentAdd||nd.loft||nd.leave!==1||nd.sigma!==1||nd.mis!==1||nd.power!==1||nd.run!==1?nd:null;
}



function memoryHist(fm,inn,batter){
var M=TUNING.memory,ns=TC.Match&&TC.Match.nonStriker?TC.Match.nonStriker(inn):null;
var bid=batter?batter.id:null,nid=ns&&ns.player?ns.player.id:null;
return doneLog(fm).slice(-M.balls).map(function(e){
return{v:e.v,d:e.d,lx:e.lx,sp:e.sp,o:e.o,mw:e.bat===bid?1:e.bat===nid?M.partner:M.gone};
});
}






function memoryOf(hist,f,o){
var M=TUNING.memory,fam=0,w=1,run=0,running=true;
o=o||{};
for(var i=(hist||[]).length-1;i>=0;i--){
var e=hist[i],same=e.v===f.v,ew=num(e.mw,1);
var spot=(same&&has(M.anySpot,f.v))||
(Math.abs(num(e.d,0)-num(f.dist,0))<=M.spotD&&Math.abs(num(e.lx,0)-num(f.line,0))<=M.spotL);
if(same&&f.v==='knuckle'&&typeof o.over==='number'&&e.o===o.over)fam+=M.knuckleOver*ew;
var s=same?(spot?1:M.other):spot&&Math.abs(num(e.sp,1)-num(f.sp,1))<=M.lookSp?M.look:0;
if(!same&&has(M.kin,f.v)&&M.kin[e.v]===M.kin[f.v]&&s<M.kinK)s=M.kinK;
fam+=w*s*ew;
w*=M.decay;
if(running&&same&&spot)run++;else running=false;
}

if(f.v==='yorker'&&o.phase!=='death')fam+=num(M.yorker[formatKey(o.format)],0);
var dk=num(M.diff[diffId(o.diff)],1),wv=has(M.w,f.v)?M.w[f.v]:1;
return{k:r3(clamp((fam-M.free)*wv*dk,0,M.cap)),seen:run,fam:r3(fam)};
}























var FOCUS_T={
scatter:0.6,scatterLime:0.4,
loose:0.5,
read:0.65,
q:0.05,mis:1.25,
tries:16,
edgeTries:400,


push:{gate:{sigma:3,mis:4,shoulder:8,lineK:3},edge:{sigma:3,mis:4,leave:0.05,lineK:4},
air:{sigma:2.4,mis:2.5,loft: -0.3,loftSigma:2.6,sway:0.05,leave:0.05,lineK:2},stumped:{sigma:3,mis:4,lineK:3},
all:{sigma:2.6,mis:4,shoulder:8,leave:0.05,sway:0.05,loft: -0.3,loftSigma:2.6,lineK:5}}
};
function turned(e){return Math.abs(num(e.td,0))>=0.2;}




var TRAPS=[
{id:'weak',kind:'both',b:function(e){return!!e.wk;},spring:null,next:'AT {HIS} WEAKNESS AGAIN',out:null},
{id:'indipper',kind:'pace',b:function(e){return e.mv==='a';},spring:['inswing','offcutter'],next:'NOW BRING ONE BACK IN',out:['gate']},
{id:'away',kind:'pace',b:function(e){return e.mv==='i';},spring:['outswing','legcutter'],next:'NOW TAKE ONE AWAY',out:['edge']},
{id:'pushback',kind:'pace',b:function(e){return e.d>=7.5;},spring:['yorker','stock'],next:'NOW THE FULL ONE',out:['gate']},
{id:'wrongway',kind:'spin',b:turned,spring:['carrom','googly'],next:'NOW THE OTHER WAY',out:['gate','edge','stumped']},
{id:'noturn',kind:'spin',b:turned,w:2,spring:['arm','topspin','flipper'],next:'NOW ONE STRAIGHT ON',out:['gate']},
{id:'quickone',kind:'spin',b:function(e){return e.v==='flight'||e.sp<=0.94;},spring:['quicker','arm','flipper'],next:'NOW THE QUICKER ONE',out:['gate']},
{id:'straight',kind:'both',b:function(e){return e.r==='L';},spring:['stock'],next:'NOW ATTACK THE STUMPS',out:['gate']},
{id:'bait',kind:'pace',b:function(e){return e.r==='L';},spring:['stock','outswing'],next:'NOW PITCH ONE UP OUTSIDE OFF',out:['edge','air']},
{id:'hurry',kind:'pace',b:function(e){return e.sp<=0.92;},spring:['stock','yorker','bouncer'],next:'NOW THE QUICK ONE',out:['gate','edge']},
{id:'changeup',kind:'pace',b:quickBall,spring:['slower','offcutter','legcutter'],next:'NOW TAKE THE PACE OFF',out:['gate','air']}
];
var TRAP_BY={};
TRAPS.forEach(function(t){TRAP_BY[t.id]=t;});

var WEAK_OUT={channel:['edge'],short:['air'],full:['gate'],swing:['edge','gate'],spin_away:['edge','stumped'],
spin_in:['gate'],pace_off:['air','gate'],wide_full:['edge','air']};

function weakInfo(fm,batter){
if(!batter)return null;
var pf=profile(batter);
return{zone:pf.weak,known:weakKnown(fm,batter.id),label:pf.weakLabel,p:batter};
}





function mustPlay(f){
if(!f|| !(f.dist>0.3))return false;

if(Math.abs(f.line)<=0.14&&f.dist<=7.0&& !(num(f.px,0)< -0.15))return'gate';
if(f.mv==='a'&&f.line>=0.02&&f.line<=0.45&&f.dist>=2.6&&f.dist<=7.5)return'edge';
return false;
}

var WEAK_TRAPPABLE={channel:1,full:1,swing:1,spin_away:1,spin_in:1,pace_off:1};


function trapFor(hist,f,wk){
var how=mustPlay(f),t=null;
if(!how)return null;
var su=setupFor(hist,f);
if(su)t={id:su.id,label:su.label,text:su.text,out:TRAP_BY[su.id]?TRAP_BY[su.id].out:['gate','edge','air']};
else if(wk&&wk.known&&WEAK_TRAPPABLE[wk.zone]&&zonesOf(f)[wk.zone]){
var good=hist.slice(-3).filter(decent);
if(good.length>=2&&good.filter(function(e){return!!e.wk;}).length>=2){
t={id:'weak',label:pron('{HIS} WEAKNESS',wk.p),text:pron('{His} weak spot, a third time',wk.p),out:WEAK_OUT[wk.zone]||['gate','edge','air'],weak:wk.zone};
}
}
if(!t)return null;

t.out=[how].concat(t.out.filter(function(x){return x!==how&&(how==='gate'||x!=='gate');}));
return t;
}

function trapBuilt(hist,kind,open,wk){
var out=[];
TRAPS.forEach(function(t){
if(t.kind!=='both'&&t.kind!==kind)return;
if(t.id==='weak'&& !(wk&&wk.known&&WEAK_TRAPPABLE[wk.zone]))return;
if(t.spring&&open&& !t.spring.some(function(v){return open[v];}))return;
var good=hist.slice(-(t.w||3)).filter(decent);
out.push({id:t.id,n:Math.min(2,good.filter(t.b).length),next:t.next});
});
return out;
}





function trapState(fm,style,id,target){
var inn=currentInn(fm);
if(!inn)return null;
var st=striker(inn),bat=st?st.player:null;
if(!bat)return null;
var cx=cur.fm===fm?cur:context(fm),me=cx.player||findPlayer(fm,inn),r=ratingsOf(me);
style=style||styleOf(me);
var kind=spinKind(style)==='pace'?'pace':'spin',open=openSet(style,r);
var hist=historyFor(fm,bat.id),wk=weakInfo(fm,bat);
var built=trapBuilt(hist,kind,open,wk),best=null;
var V=specOf(style,id||'stock');

built.forEach(function(b){
if(!best||b.n>best.n||(b.n===best.n&&b.n===2&&canSpring(b.id,V.id)&& !canSpring(best.id,V.id)))best=b;
});
var free= !!inn.freeHit||(V.id==='bouncer'&&bouncersThisOver(fm)>=bouncerLimit(fm.format));
var tr=null,f=null;
if(!free&&target){
f=aimFeatures(style,V,r,cx,clampTarget(style,V.id,target));
tr=trapFor(hist,f,wk);
}



var aim=null;
if(best&&best.n>=2&&best.id!=='weak'&& !tr&& !free&&f&&canSpring(best.id,V.id)){
var how=mustPlay(f),T0=TRAP_BY[best.id];
if(!how&&num(f.px,0)< -0.15&&Math.abs(f.line)<=0.2)aim='PITCH IT ON THE STUMPS';
else if(T0&&T0.out&&T0.out[0]==='edge')aim='IN THE CHANNEL OUTSIDE OFF';
else if(best.id==='pushback')aim='FULL, AT THE STUMPS';
else aim='AT THE STUMPS';
}
return{n:best?best.n:0,id:best?best.id:null,next:best?pron(best.next,bat):null,armed: !!tr,trap:tr,
text:tr?tr.text:null,free:free,aim:aim};
}

function canSpring(trapId,vid){
var t=TRAP_BY[trapId];
return!!t&&(!t.spring||t.spring.indexOf(vid)>=0);
}

function aimFeatures(style,V,r,cx,t){
var m=motion(style,V,r,cx,0),tt=times(t.dist,m.speed);
var f={kind:spinKind(style)==='pace'?'pace':'spin',v:V.id,line:lineAt(t.x,t.dist,m),dist:t.dist,
sw:0.5*m.a*tt.tb*tt.tb+m.a*tt.tb*m.h*tt.ta,td:m.vt*tt.ta+m.dev,drift:0,sp:V.speed,px:t.x};
f.mv=Math.abs(f.sw+(f.kind==='pace'?f.td:0))<0.08&&Math.abs(f.td)<0.08?'n':(f.kind==='pace'?f.sw+f.td:f.td)>0?'a':'i';
return f;
}


function outFamily(ball){
var br=ball&&ball.ballResult?ball.ballResult:{},dm=br.dismissal;
if(!dm||br.extrasType==='noball'||dm.how==='run_out'||ball.catchChance||ball.runOutChance)return null;
if(dm.how==='bowled'||dm.how==='lbw'||dm.how==='played_on')return'gate';
if(dm.how==='stumped')return'stumped';
var c=ball.contact||{},by=ball.play&&ball.play.catchBy?ball.play.catchBy.id:'';
var edged= !!(c.edge&&c.edge!=='none');
if(dm.how==='caught_behind'||(edged&&(by==='keeper'||by==='slip'||by==='slip2'||by==='gully')))return'edge';
if(dm.how==='caught'||dm.how==='caught_behind')return'air';
return null;
}

function duel(o){
var T=TUNING,f=o.feat,pf=o.profile,z=zonesOf(f);
var m={sigma:1,mis:1,shoulder:1,early:1,late:1,leave:1,sway:1,loft:0,q:0,weak:false,strong:false,setup:null,
edge:0,backIn:0,zones:z};
if(o.loose){


m.sigma*=T.loosePunish;m.loftSigma=T.looseLoft;m.mis*=T.looseMis;
m.looseIntent=num(T.looseIntentBy[o.format],1);
return m;
}
if(z[pf.weak]){

m.weak=true;m.sigma*=1+T.weakSigma*pf.depth*(pf.weak==='short'?T.weakShortSigma:1);
m.mis*=1+T.weakMis*pf.depth;m.q+=T.weakQ*pf.depth;
}
if(z[pf.strong]){m.strong=true;m.sigma*=1-T.strongSigma*pf.depthS;m.q-=T.strongQ;}
var dec=DECEIVE[f.v]||0;
if(dec)m.mis*=1+dec*T.deceive*(1-pf.read)*(0.6+0.8*o.disguise);

var mv=f.kind==='pace'?Math.abs(f.sw)+Math.abs(f.td):0.4*Math.abs(f.td)+Math.abs(f.drift);
m.sigma*=1+T.moveSigma*clamp(mv/0.4,0,1);

var mvSigned=f.kind==='pace'?f.sw+f.td:f.td,start=f.line-mvSigned,good=f.dist>=2.6&&f.dist<=7.5;
if(good&&mvSigned>0.05&&start>= -0.14&&start<=0.24&&f.line>=0.06&&f.line<=0.5){
var ke=clamp(mvSigned/T.edgeBall.full,0,1)*(f.kind==='pace'?1:0.5);
m.edge=r3(ke);
m.sigma*=1+T.edgeBall.sigma*ke;m.mis*=1+T.edgeBall.mis*ke;m.q+=T.edgeBall.q*ke;
}else if(f.kind==='pace'&&good&&mvSigned< -0.05&&start>=0.1&&f.line>= -0.16&&f.line<=0.15){
var kb=clamp(-mvSigned/T.backIn.full,0,1);
m.backIn=r3(kb);
m.shoulder*=1+T.backIn.shoulder*kb;m.mis*=1+T.backIn.mis*kb;m.q+=T.backIn.q*kb;
}
if(m.weak&&pf.weak==='short')m.sway=T.weakSway;
var su=setupFor(o.hist||[],f);
if(su){
var k=T.setupK[0]+T.setupK[1]*o.disguise;
m.setup=su.id;
m.sigma*=1+(num(su.sigma,1)-1)*k;
m.mis*=1+(num(su.mis,1)-1)*k;
m.shoulder*=1+(num(su.shoulder,1)-1)*k;
m.early*=1+(num(su.early,1)-1)*k;
m.late*=1+(num(su.late,1)-1)*k;
if(su.leave)m.leave*=su.leave;
m.q+=num(su.q,0)*k;
}



if(f.line>= -T.stumpsLine&&f.line<=T.stumpsLine&&f.dist>=T.stumpsLen[0]&&f.dist<=T.stumpsLen[1]&&m.sigma>1){
m.sigma=1+(m.sigma-1)*T.stumpsSigma;
}


var fi=o.field;
if(fi&&typeof fi.out==='number'){
var FL=T.field;
m.loft-=FL.loftK*(num(fi.loft,1)-1);
if(fi.close>=3)m.leave*=1+FL.leaveCordon*(fi.close-2);
else if(fi.close<=0)m.leave*=FL.leaveOpen;
m.intent=r3(num(fi.intent,0)*FL.intentK);
m.fieldOut=fi.out;
}

var OU=T.outs,fkO=formatKey(o.format);

if(f.kind==='pace'&&f.line>= -T.stumpsLine&&f.line<=T.stumpsLine&&f.dist>=T.stumpsLen[0]&&f.dist<=T.stumpsLen[1]){
m.shoulder*=num(OU.shoulder[fkO],1);m.mis*=num(OU.stumpsMis[fkO],1);m.sigma*=num(OU.stumpsSigma[fkO],1);
}

var mem=o.memory,rk=mem?num(mem.k,0):0;
if(rk>0){
var MM=T.memory;
m.rep=rk;
m.sigma*=Math.max(MM.sigmaMin,1-MM.sigma*rk);
m.mis/=1+MM.mis*rk;
m.shoulder/=1+MM.shoulder*rk;
m.q-=MM.q*rk;
m.intent=r3(num(m.intent,0)+MM.intent*rk);
m.loft-=MM.loft*rk;
}
return m;
}


var SIM_MUL=[['sigmaMax','sigma'],['sigmaMin','sigma'],['misBase','mis'],['shoulderArms','shoulder'],
['slowerEarly','early'],['paceLate','late'],['leaveMax','leave'],['swayK','sway'],['loftSigma','loftSigma'],
['looseIntent','looseIntent']];


function simDuel(dl){
if(!dl||TUNING.duelOff)return null;
var o={},any=false;
SIM_MUL.forEach(function(p){var v=num(dl[p[1]],1);if(v!==1){o[p[1]]=v;any=true;}});
if(dl.loft){o.loft=dl.loft;any=true;}

if(dl.intent){o.intent=dl.intent;any=true;}
return any?o:null;
}


function planOne(fm,rng,d,dl,preset){
var po={delivery:d},sd=simDuel(dl),fk=fieldKOf(fm);
if(sd)po.duel=sd;
if(preset)po.field=preset;
if(fk)po.fieldK=fk;
if(dl&&dl.bat)po.bat=dl.bat;
return TC.Sim.planBall(fm,rng,po);
}


var FIELDS=[


{id:'attacking',label:'SLIPS IN',desc:'A slip and a gully in. Edges carry to hands.'},
{id:'standard',label:'STANDARD',desc:'A slip, the ring, three sweepers.'},
{id:'defensive',label:'ON THE ROPE',desc:'Men on the rope. Fours become ones.'}
];

function enginePreset(fm,id){
if(!id)return null;
var P=TC.Fielding&&TC.Fielding.PRESETS?TC.Fielding.PRESETS:{};
var map=TUNING.fieldMap[formatKey(fm&&fm.format)];
if(map&&map[id]&&P[map[id]])return map[id];
return P[id]?id:null;
}
function presetFamily(key){
if(key==='test'||key==='attacking'||key==='newball')return'attacking';
if(key==='defensive'||key==='deathfield')return'defensive';
return'standard';
}

function fieldName(fm,type,capKey){
var h=hand(fm),FC=TC.FieldControl,Fi=TC.Fielding;
if(h&&FC)return FC.label(h);
return Fi&&Fi.nameOf?Fi.nameOf(enginePreset(fm,fieldNow(fm))||capKey||'standard',type):'';
}


function fieldFor(fm,type){
if(!TC.Sim|| !TC.Sim.fieldFor)return null;
var hf=handField(fm,type);
if(hf)return hf;
var p=enginePreset(fm,fieldNow(fm));
if(!p)return TC.Sim.captainField?TC.Sim.captainField(fm,type):TC.Sim.fieldFor(fm,type);
return TC.Sim.fieldFor(fm,type,null,null,p);
}



function handField(fm,type){
var h=hand(fm),FC=TC.FieldControl,Fi=TC.Fielding;
if(!h|| !FC)return null;
var list=FC.fielders(h,type);
if(!list||list.length!==9)return null;


if(Fi&&typeof Fi.restrict==='function')list=FC.fit(list,FC.ruleFor(fm),type).field.map(function(f){return{id:f.id,label:f.label,x:f.x,z:f.z};});
var inn=currentInn(fm),pp=inn&&TC.Match&&TC.Match.situation?TC.Match.situation(inn).powerplay:null;
list.preset='custom';
list.hand=h.id||'custom';
if(pp&&pp.id)list.powerplay=pp.id;
return list;
}


function playField(fm,type){return handField(fm,type)||enginePreset(fm,fieldNow(fm));}


function spellOf(fm,playerId){
var inn=currentInn(fm);
var pid=playerId!==undefined?playerId:pidOf(fm);
var be=bowlerEntry(fm,inn,pid),e=be.entry;
var overs=e?Math.floor(e.balls/6):0;
if(fm)context(fm);
var en=energy(fm,pid);
return{entry:e,oversBowled:overs,quota:e?num(e.quota,num(e.target,0)):0,overNo:overs+1,energy:en.value,
spell:en.spell};
}


function overNow(inn){return Math.floor(num(inn&&inn.balls,0)/6);}
function phaseNow(fm,inn){
var P=TC.FullMatch&&TC.FullMatch.phaseOf?TC.FullMatch.phaseOf:null;
try{return P?P(fm,Math.floor(num(inn&&inn.balls,0)/6)):'middle';}catch(e){return'middle';}
}
function bouncerLimit(format){var B=TUNING.bouncers;return has(B,formatKey(format))?B[formatKey(format)]:2;}

function bouncersThisOver(fm){
var inn=currentInn(fm),log=doneLog(fm);
if(!inn)return 0;
var o=Math.floor(num(inn.balls,0)/6),n=0;
log.forEach(function(e){if(e.o===o&&e.bn)n++;});
return n;
}





function makeDelivery(o){
var T=TUNING,P=TC.Physics,rng=o.rng,V=o.V,r=o.r,cx=o.cx,cond=cx.cond||conditions(null);
var kind=spinKind(o.style),type=typeOf(o.style),cfg=C.BOWLER_TYPES[type]||C.BOWLER_TYPES.medium;
var acc=r.accuracy/99,E=clamp(num(o.energy,1),0,1),ef=clamp(num(o.effort,0),0,1);
var side=o.side,rel=clamp(num(o.release,1),0,1);
var effortSide=side==='effort'||side==='overstep';

var miss=o.noTap?0.03+0.04*ef:effortSide?T.effortMiss[0]+T.effortMiss[1]*ef:1-rel;
var early=side==='early'?clamp(miss/T.earlyRamp,0,1):0;

var bs=baseSpeed(type,r)*feelK(cx,'speed'),fmv=feelK(cx,'move');
var speed=bs*V.speed*(1+(kind==='pace'?T.effortPace[0]:T.effortPace[1])*ef)*(1-T.tirePace*(1-E))*
(0.95+0.05*Math.min(1,rel+(effortSide?0.1:0)))*(1+gauss(rng,0,0.012));

var m=motion(o.style,V,r,cx,ef);
m.speed=speed;
var a=m.a,vt=m.vt,dev=m.dev;


var fx=o.focus||null,exact= !!(fx&&fx.exact);
if(kind==='pace'){
var S=swingCap(type,r,cond)*fmv*(1-T.effortSwing*ef)*(0.75+0.25*rel);
if(V.swing)a=V.swing*S*(0.75+0.5*rnd(rng));
else if(V.wob)a+=(rnd(rng)<0.5? -1:1)*V.wob*S*rnd(rng);
if(V.seam==='rand')dev=(rnd(rng)<0.5? -1:1)*lerp(T.seam[0],T.seam[1],rnd(rng))*V.seamK*cond.seam*moveK(r)*fmv;
else if(V.seam==='wobble')dev=(rnd(rng)<0.5? -1:1)*lerp(T.wobble.seam[0],T.wobble.seam[1],rnd(rng))*V.seamK*
Math.pow(Math.max(0.3,num(cond.seam,1)),1+T.wobble.cond)*moveK(r)*fmv;
else if(V.seam==='off'||V.seam==='leg')dev=cx.H*cutWorld(V.seam,cx.arm)*(T.cut[0]+T.cut[1]*rnd(rng))*moveK(r)*fmv*(0.85+0.3*cond.wear+0.15*cond.seam);
}else{
vt=m.vt*(0.82+0.36*rnd(rng))*(0.8+0.2*rel);
a=m.a*(0.7+0.6*rnd(rng));
if(Math.abs(V.turn)<0.2)vt+=gauss(rng,0,0.12);
}
if(exact){a=m.a;vt=m.vt;dev=m.dev;}

var tx=num(o.target.x,0.2),dist=num(o.target.dist,V.len);
var sdK=(1+T.effortScatter*ef)*(1+T.tireScatter*(1-E))*num(cond.control,1)*feelK(cx,'scatter');
if(fx)sdK*=exact?0:fx.lime?FOCUS_T.scatterLime:FOCUS_T.scatter;

var angK=clamp((PZ-dist-T.relZ)/(PZ-T.relZ),0.35,1);
tx+=(gauss(rng,0,lerp(T.sdX[0],T.sdX[1],acc)*(1+T.missX*miss)*sdK)-early*miss*T.earlyLeg)*angK;
dist+=gauss(rng,0,lerp(T.sdL[0],T.sdL[1],acc)*(1+T.missL*miss)*sdK)-early*miss*T.earlyFull;

var meta={v:V.id,effort:r3(ef),loose:false,fullToss:false,beamer:false,bouncer:false,nbWhy:null,wdWhy:null,
rev: !!cond.reverse};
var pL=clamp(T.looseBase*(1-acc)*feelK(cx,'scatter')*(1+0.6*(1-E))+T.looseMiss*Math.max(0,miss-T.looseMissFrom)+T.looseEffort*ef*ef,0,T.looseMax);
if(fx)pL*=fx.lime||exact?0:FOCUS_T.loose;
var beyond=0;
if(rnd(rng)<pL){
meta.loose=true;
var dir=early? -1:effortSide?1:(rnd(rng)<0.5? -1:1);
if(dir<0){
if(miss>0.45&&rnd(rng)<T.fullToss){
meta.fullToss=true;
beyond=kind==='pace'&&miss>0.55&&rnd(rng)<T.beamer?lerp(T.beamerBeyond[0],T.beamerBeyond[1],rnd(rng)):
kind==='pace'?lerp(T.tossBeyond[0],T.tossBeyond[1],rnd(rng)):lerp(T.spinTossBeyond[0],T.spinTossBeyond[1],rnd(rng));
}else if(dist>T.slot[0]-0.4)dist=lerp(T.slot[0],T.slot[1],rnd(rng));
else dist=Math.max(dist,T.slot[0]-0.3+0.4*rnd(rng));
}else{
var k=rnd(rng);
var aK=clamp((PZ-dist-T.relZ)/(PZ-T.relZ),0.35,1);
if(k<0.5&&V.id!=='bouncer')dist=Math.max(dist,kind==='pace'?lerp(T.longHop[0],T.longHop[1],rnd(rng)):lerp(T.spinLongHop[0],T.spinLongHop[1],rnd(rng)));
else if(k<0.78)tx-=(0.22+0.25*rnd(rng))*aK;
else tx+=(0.3+0.3*rnd(rng))*aK;
}
}
dist=clamp(dist,0.5,11.4);
tx=clamp(tx,-1.4,1.6);



var rough=0,RG=C.PITCH_ROUGH,Cd=TC.Conditions;
if(kind!=='pace'&& !meta.fullToss&&cond.format==='TEST'&&cond.wear>0&&RG&&Cd&&typeof Cd.rough==='function'){
rough=Cd.rough(tx,PZ-dist,cond.wear);
if(rough>0){
vt*=1+RG.turn*rough;
meta.rough=r3(rough);
var rbs=typeof Cd.roughBounce==='function'?Cd.roughBounce(rough,tx,dist,speed):null;
if(rbs!==null)meta.roughBs=rbs;
}
}

var lineX;
m.a=a;m.vt=vt;m.dev=dev;
if(meta.fullToss)lineX=num(o.intendedLine,0.1)+gauss(rng,0,0.12)-0.1*miss;
else lineX=lineAt(tx,dist,m);
var turnV;
if(kind==='pace'){
var ta=times(dist,speed).ta;
turnV=clamp(dev/Math.max(0.05,ta),-T.paceTurnCap,T.paceTurnCap);
}else turnV=clamp(vt,-T.spinTurnCap*(1+(rough>0?RG.turn*rough:0)),T.spinTurnCap*(1+(rough>0?RG.turn*rough:0)));

var wl=wideLines(o.format);
var isWide=lineX>wl.off||lineX<wl.leg;
if(isWide)meta.wdWhy='line';

var isNoBall=side==='overstep',nbK=num(o.noBallK,1);
if(isNoBall)meta.nbWhy='overstep';
else if(rnd(rng)<((ef>T.effortNoBall[0]?(ef-T.effortNoBall[0])/(1-T.effortNoBall[0])*T.effortNoBall[1]:0)+T.tireNoBall*(1-E))*nbK&&
!(fx&&fx.lime)){
isNoBall=true;meta.nbWhy='overstep';
}
var bounceZ=meta.fullToss?PZ+beyond:PZ-dist;
var d=P.generateDelivery(type,'normal',rng,{
lineX:lineX,bounceZ:bounceZ,length:meta.fullToss?'full':undefined,speed:speed,swing:meta.fullToss?a*0.5:a,
turn:meta.fullToss?0:turnV,variation:V.knuckle?'knuckle':V.seam==='wobble'?'wobble':V.slower?'slower':'stock',isWide:isWide,isNoBall:isNoBall,
allowExtras:false,keepLow: !meta.fullToss&&o.keepLow!==false,
mine:true
});

var relBase=Math.abs(num(d.release.x,T.relX));
var rx=cx.H*cx.side*(relBase+(cx.around?T.aroundWide:0));
d.relBase=relBase;
var bounceK=(V.bounce||1)*(1+T.effortBounce*ef);
if(cond.uneven>0&& !meta.fullToss&&rnd(rng)<T.unevenP*cond.uneven){
meta.unevenK=rnd(rng)<0.55?0.72:1.16;
bounceK*=meta.unevenK;
meta.uneven=true;
}else if(meta.roughBs){

bounceK*=1+C.PITCH_ROUGH.flight*meta.roughBs;
meta.unevenK=1+meta.roughBs;
meta.uneven=true;
}
var resolve=Math.abs(rx-d.release.x)>1e-6||Math.abs(bounceK-1)>1e-3;
d.release.x=rx;
if(!meta.fullToss&&Math.abs(bounceK-1)>1e-3)d.bounceE=clamp(d.bounceE*bounceK,0.2,0.85);
if(resolve){delete d.vel0;P.solveDelivery(d);}


if(resolve&& !meta.fullToss&&d.length!=='short'&&d.length!=='bouncer'&&Math.abs(d.lineX)<=C.PITCH.WICKET_HALF_WIDTH+C.BALL_RADIUS-0.01&&
(V.bounce||1)<=1.04&& !meta.uneven&&o.keepLow!==false)keepLow(d);

if(meta.fullToss||dist>=7.6){
var tr=P.simulateDelivery(d),y=tr.arrival?tr.arrival.y:0.5;
meta.arrivalY=r2(y);
if(meta.fullToss&&y>T.waist){meta.beamer=true;d.isNoBall=true;meta.nbWhy='beamer';}
if(!meta.fullToss&&y>T.shoulder){
meta.bouncer=true;
if(num(o.bouncers,0)>=bouncerLimit(o.format)&& !d.isNoBall){d.isNoBall=true;meta.nbWhy='bouncers';}
if(y>T.head&&formatKey(o.format)!=='TEST'&& !d.isWide){d.isWide=true;meta.wdWhy='height';}

meta.bnNo=num(o.bouncers,0)+1;meta.bnOf=bouncerLimit(o.format);
}else if(!meta.fullToss&&kind==='pace'&&(V.id==='bouncer'||d.length==='bouncer')){



meta.under=true;
}
}
if(meta.fullToss)d.length='full';

if(num(cond.outfield,1)!==1)d.cond={sky:cond.weather?cond.weather.sky:null,outfield:cond.outfield,dew:cond.weather?cond.weather.dew:0};
meta.f=features(d,kind==='pace'?'pace':'spin',V,bs);
meta.f.dist=meta.fullToss? -1:r3(PZ-d.bounceZ);
d.fullToss=meta.fullToss;
d.bowlMode=meta;
return d;
}

function keepLow(d){
var P=TC.Physics,lim=C.PITCH.STUMP_HEIGHT+C.BALL_RADIUS-0.03;
var tr=P.simulateDelivery(d);
if(!tr.atStumps||tr.atStumps.y<=lim)return;
var lo=0.2,hi=d.bounceE,target=0.42+0.2*((Math.abs(d.lineX*977)%1));
for(var i=0;i<7;i++){
d.bounceE=(lo+hi)/2;
delete d.vel0;P.solveDelivery(d);
tr=P.simulateDelivery(d);
var y=tr.atStumps?tr.atStumps.y:0;
if(Math.abs(y-target)<0.03)break;
if(y>target)hi=d.bounceE;else lo=d.bounceE;
}
if(tr.atStumps&&tr.atStumps.y>lim){d.bounceE=lo;delete d.vel0;P.solveDelivery(d);}
d.keptLow=true;
}

function spotQ(f){
var L=f.line,D=f.dist,lq,dq;
if(D<0)return 0.05;
if(f.kind==='pace'){
dq=D<=1.3?0.9:D<=1.9?0.5:D<=3.6?0.32:D<=4.5?0.72:D<=7?0.86:D<=8.5?0.6:D<=9.4?0.36:0.64;
if(D<=1.3)lq=L>= -0.12&&L<=0.16?0.95:L>=0.55&&L<=0.92?0.8:0.45;
else if(D>=9.4)lq=L>= -0.45&&L<=0.15?0.85:0.4;
else lq=L>= -0.05&&L<=0.3?0.9:L>0.3&&L<=0.5?0.62:L>0.5?0.22:L>= -0.15?0.6:0.2;
}else{
dq=D<=1.5?0.6:D<=2.6?0.3:D<=5.2?0.86:D<=6.5?0.52:0.2;
lq=L>= -0.12&&L<=0.25?0.9:L>0.25&&L<=0.5?0.6:L< -0.12?0.3:0.25;
}
return 0.55*dq+0.45*lq;
}
function deliveryQ(d,f,r,rel,ef,V,dl){
var T=TUNING,skill=TC.Sim&&TC.Sim.bowlSkill?TC.Sim.bowlSkill(r,f.kind==='spin'?'spin':'medium')/99:0.5;
var mv=f.kind==='pace'?clamp(Math.abs(f.sw)/0.4+Math.abs(f.td)/0.15,0,1):clamp(Math.abs(f.td)/0.45+Math.abs(f.drift)/0.3,0,1);
var relQ=(ef>0?1-T.effortMiss[0]-T.effortMiss[1]*ef:rel)-0.8;
var q=T.qSkill*skill+T.qSpot*spotQ(f)+T.qMove*mv+T.qRel*relQ+num(V.q,0)*(T.qVar[0]+T.qVar[1]*r.variation/99)+
T.qBase+(dl?dl.q:0);
if(ef>0&&f.kind==='pace')q+=0.03*ef;
return r3(clamp(q,0,1));
}

function isLoose(f,meta){
if(meta.fullToss)return true;
var L=f.line,D=f.dist;
if(f.kind==='pace'){
if(D>=2.0&&D<=3.4&&L>= -0.3&&L<=0.6)return true;
if(D>=7.9&&D<9.4&&num(meta.arrivalY,1)<1.08)return true;
if(L<= -0.24&&D>1.5&&D<7.5)return true;
return false;
}
if(D>1.4&&D<=2.3)return true;
if(D>=6.4)return true;
if(L<= -0.3)return true;
return false;
}


function inSlot(f,s){
var L=f.line,D=f.dist;
if(!(s>0)|| !(D>0))return false;
if(f.kind==='pace'){
if(D>=2.0-s&&D<=3.4+s&&L>= -0.3&&L<=0.6)return true;
if(D>=7.9-s&&D<9.4&&L>= -0.45&&L<=0.45)return true;
return false;
}
if(D>1.4-0.5*s&&D<=2.3+s)return true;
if(D>=6.4-s)return true;
return false;
}

function historyFor(fm,batterId){
return doneLog(fm).filter(function(e){return e.bat===batterId;}).slice(-6);
}
function resultCode(ball){
var br=ball&&ball.ballResult?ball.ballResult:{},ct=ball&&ball.contact?ball.contact:{},ch=ball&&ball.choice?ball.choice:{};
if(br.dismissal&&br.extrasType!=='noball')return'W';
if(br.extrasType==='wide')return'wd';
if(br.boundary===6)return'6';
if(br.boundary===4)return'4';
if((br.runs|0)>0)return String(br.runs|0);
if(!ch.shot)return'L';
if(ct.edge&&ct.edge!=='none')return'E';
if(!ct.connected)return'B';
return'0';
}



function readChance(pf,V,r){
var T=TUNING.line,dec=DECEIVE[V.id]||0;
return dec?clamp(T.read[0]+T.read[1]*num(pf.read,0.5)-T.disguise*dec*r.variation/99,T.read[2],T.read[3]):1;
}
function stampLine(d,style,V,r,cx,pf,dl,loose,rng,readK){
var T=TUNING.line,kind=spinKind(style),meta=d.bowlMode||{};
var pr=readChance(pf,V,r),read=pr>=1||rnd(rng)<pr*num(readK,1);
meta.read=read;
if(meta.fullToss)d.expectTurn=0;
else if(kind==='pace')d.expectTurn=read&&(V.seam==='off'||V.seam==='leg')?r3(num(d.turn,0)*T.cutRead):0;
else{

var own=motion(style,V,r,cx,0).vt;
d.expectTurn=r3(read?own:motion(style,specOf(style,'stock'),r,cx,0).vt);
}
var vb=V.id==='bouncer'||meta.fullToss?1:num(V.bounce,1);
d.bounceSurprise=r3((vb-1)*(read?0.4:1)+(meta.uneven?num(meta.unevenK,1)-1:0));
var k=1;
if(dl.weak)k*=(1+T.weak*num(pf.depth,1))*(pf.weak==='short'?1+T.weakShort:1);
if(dl.strong)k*=1-T.strong;
if(dl.setup)k*=1+T.setup;
if(loose)k*=T.loose;
if(dl.rep)k/=1+TUNING.memory.lineK*dl.rep;

var fo=meta.f,fk=formatKey(cx&&cx.format),O=TUNING.outs;
if(fo&& !loose){
var mvs=fo.kind==='pace'?num(fo.sw,0)+num(fo.td,0):num(fo.td,0);

var OK=fo.kind==='spin'?O.spin:O;
k*=Math.abs(fo.line)<=O.stumps?num(OK.gateK[fk],1):fo.line>O.stumps&&mvs>= -0.04?num(OK.edgeK[fk],1):1;
}
d.lineK=r3(k);
}
var lastBuilt=null;
function build(o){
o=o||{};
var fm=o.fm;
if(!fm|| !TC.Sim|| !TC.Sim.planBall|| !TC.Physics)return null;
var inn=currentInn(fm);
if(!inn||fm.result||inn.status!=='in_progress')return null;
var own= !o.rng;
var rng=o.rng||U.makeRng(fm.rngState);
var bw=o.bowler||findPlayer(fm,inn)||{};
var style=o.style||styleOf(bw);
var r=ratingsOf(o.ratings||bw);
var V=specOf(style,o.variation);
var cx=o.ctx||context(fm);

if(cx.feel&& !isCareerBowler(fm,bw))cx=U.shallowMerge({},cx,{feel:null});
var side=o.side||null,rel=clamp(num(o.release,1),0,1);
var noTap=side==='late';
if(side==='late')side='effort';
var ef=effortOf(side,rel);
var target=clampTarget(style,V.id,o.target||defaultTarget(style,V.id,cx,r));
var en=typeof o.energy==='number'?o.energy:energy(fm,bw.id!==undefined?bw.id:fm.playerId).value;
var stP=striker(inn),batter=stP?stP.player:null;
var hist=batter?historyFor(fm,batter.id):[];


var lgx=legendNow(fm,inn,bw,V.id);
if(lgx||cx.lg)cx=U.shallowMerge({},cx,{lg:lgx});


var focus= !!o.focus,lime=focus&&(typeof o.lime==='boolean'?o.lime: !side&&rel>=TUNING.relPerfect[1]-1e-9);
var trap=focus&&batter&& !inn.freeHit?trapFor(hist,aimFeatures(style,V,r,cx,target),weakInfo(fm,batter)):null;
var sure= !!(trap&&lime);
var DB=diffBowl(fm.difficulty);
var d=makeDelivery({style:style,V:V,r:r,cx:cx,target:target,release:rel,side:side,effort:ef,energy:en,rng:rng,noTap:noTap,
format:fm.format,bouncers:bouncersThisOver(fm),noBallK:num(DB.noBall,1),
intendedLine:lineAt(target.x,target.dist,motion(style,V,r,cx,ef)),
focus:focus?{lime:lime,exact:sure}:null});
var meta=d.bowlMode,f=meta.f;
if(sure&&(d.isNoBall||d.isWide))sure=false;
var loose=isLoose(f,meta)||meta.loose&&(f.dist<2.2||f.dist>7.6);
var pf=profile(batter);

var fRead=null;
if(TC.Fielding&&typeof TC.Fielding.fieldIntent==='function'){
try{var fl=fieldFor(fm,typeOf(style));if(fl&&fl.length)fRead=TC.Fielding.fieldIntent(fl);}catch(e){fRead=null;}
}

var mem=batter&& !meta.fullToss?memoryOf(memoryHist(fm,inn,batter),f,{format:fm.format,phase:phaseNow(fm,inn),diff:fm.difficulty,over:overNow(inn)}):null;
if(mem&&mem.k>0){

if(zonesOf(f)[pf.weak])mem.k=r3(mem.k*TUNING.memory.weakK);

if(!loose&&inSlot(f,Math.min(TUNING.memory.slotMax,TUNING.memory.slot*mem.k))){
loose=true;meta.readLoose=true;

if(d.length==='yorker'&&f.dist>=TUNING.memory.metFull){d.length='full';meta.metFull=true;}
}
}
var dl=duel({feat:f,profile:pf,hist:hist,loose:loose,disguise:r.variation/99,format:formatKey(fm.format),field:fRead,memory:mem});
if(focus){dl.q+=FOCUS_T.q;dl.mis*=FOCUS_T.mis;}
if(lgx&& !loose){dl.mis*=lgx.mis;dl.sigma*=lgx.sigma;dl.early*=lgx.early;}

if(!loose&&batter&&f.kind==='spin'&& !inn.freeHit&& !meta.fullToss){
var CH=TUNING.charge,pc=num(CH.p[formatKey(fm.format)],0)*num(pf.feet,1)*(V.slower||f.sp<=0.94?CH.flight:1)*(f.dist<=CH.full?1:CH.short);
if(rnd(rng)<pc){
dl.charge=true;
dl.intent=r3(num(dl.intent,0)+CH.intent);dl.sigma*=CH.sigma;dl.loft-=CH.loft;
if(CH.flat.ids[V.id]){dl.sigma*=CH.flat.sigma;dl.loft+=CH.flat.loft;}
}
}
stampLine(d,style,V,r,cx,pf,dl,loose,rng,(focus?FOCUS_T.read:1)*(lgx?lgx.read:1));
if(lgx&& !loose&&lgx.lineK!==1)d.lineK=r3(num(d.lineK,1)*lgx.lineK);
if(dl.charge)d.lineK=r3(num(d.lineK,1)*TUNING.charge.lineK);





if(!loose){
var wB=num(TUNING.diffBat[formatKey(fm.format)],1);
if(DB.sigma!==1)dl.sigma*=1+(DB.sigma-1)*wB;
if(DB.mis!==1)dl.mis*=1+(DB.mis-1)*wB;
if(DB.shoulder!==1)dl.shoulder*=1+(DB.shoulder-1)*wB;
if(DB.edge!==1)d.lineK=r3(num(d.lineK,1)*(1+(DB.edge-1)*wB));
}

var sty=batter?batterStyle(batter,orderOf(inn,stP)):null;
var sq=batter?squeezeOf(fm,inn,stP,sty):null;
var bnd=batNudge(sty,sq,fm.format,loose|| !!inn.freeHit,mem?mem.k:0);

var flC=null;
try{flC=fieldFor(fm,typeOf(style));}catch(eC){flC=null;}
var ck=cheekyNudge({fm:fm,inn:inn,st:stP,style:sty,sq:sq,spin:f.kind==='spin',field:flC,loose:loose});
if(ck){bnd=bnd||{};bnd.cheeky=ck;}
if(bnd)dl.bat=bnd;
d.quality=deliveryQ(d,f,r,rel,ef,V,dl);
d.plan=V.id;
d.playerBowled=true;
if(loose&& !d.isWide)d.loose=true;else delete d.loose;


d.arm=cx.arm;d.around= !!cx.around;d.sidedH=cx.H;d.sidedKey=cx.H+'|'+cx.side+(cx.around?'a':'');
if(TC.Game&&typeof TC.Game.prepareDelivery==='function'){try{TC.Game.prepareDelivery(d);}catch(e){}}
var preset=playField(fm,typeOf(style));
var ball=planOne(fm,rng,d,dl,preset);
if(own)fm.rngState=rng.seed();
if(!ball)return null;

var fo=null;
if(focus){
fo={lime:lime,trap:trap?trap.id:null,trapText:trap?trap.text:null,weak:trap&&trap.weak?trap.weak:null,
sure:sure,tries:0,forced:false,v:V.id,bv:trap?builtWith(hist,trap.id):null};
if(TC.Pron&&TC.Pron.g(batter)==='f')fo.g='f';
if(sure){
var pk=focusPlan(fm,inn,d,dl,preset,trap,ball);
ball=pk.ball;fo.tries=pk.tries;fo.forced=pk.forced;
}
fo.out=outFamily(ball);
fo.how=ball.ballResult&&ball.ballResult.dismissal?ball.ballResult.dismissal.how:null;
fo.kind=fo.out?wicketWord(ball):null;
fo.wicket= !!(sure&&fo.out);
ball.focus=fo;
meta.focus={lime:lime,trap:fo.trap,sure:sure};
}
var dn={setup:dl.setup,weak:dl.weak,strong:dl.strong,loose: !!d.loose,sigma:r3(dl.sigma),mis:r3(dl.mis),q:d.quality,
edge:dl.edge,backIn:dl.backIn,zones:dl.zones,profile:pf,legend:lgx?lgx.fired.slice():null,
rep:num(dl.rep,0),seen:mem?mem.seen:0,charge: !!dl.charge,
style:sty,squeeze:sq&&sq.eff>0&& !d.loose?sq.eff:0};
ball.duel=dn;
record(fm,inn,d,ball,batter,target,side,rel,ef,dn,stP?stP.runs|0:null);
lastBuilt={fm:fm,variation:V.id,delivery:d,duel:dn,meta:meta,result:resultCode(ball),at:inn.deliveries,focus:fo,style:style};
return{delivery:d,ball:ball,lineX:d.lineX,duel:dn,focus:fo};
}

function mixSeed(a,b,c){
var h=(num(a,1)>>>0)^Math.imul((b+1)>>>0,0x9E3779B1);
h=Math.imul(h^(h>>>15),0x85EBCA6B)^Math.imul((c+7)>>>0,0xC2B2AE35);
return(h^(h>>>13))>>>0;
}






function focusPlan(fm,inn,d,dl,preset,trap,first){
var fams=(trap.out&&trap.out.length?trap.out:['gate','edge','air']).slice();

if(!(first&&first.traj&&first.traj.hitsStumps)){
fams=fams.filter(function(x){return x!=='gate';});
if(!fams.length)fams=['edge','air'];
}
var got=outFamily(first);
if(got===fams[0])return{ball:first,tries:0,forced:false};
var fit=got&&fams.indexOf(got)>=0?first:null,any=got?first:null;

function pushed(push){
var o={},key;
for(key in dl)if(has(dl,key))o[key]=dl[key];
['sigma','mis','shoulder','leave','sway','loftSigma'].forEach(function(x){if(push[x])o[x]=num(o[x],1)*push[x];});
if(push.loft)o.loft=num(o.loft,0)+push.loft;
return o;
}
var P1=FOCUS_T.push[fams[0]]||FOCUS_T.push.gate,P2=FOCUS_T.push.all,dl1=pushed(P1),dl2=pushed(P2),lk=d.lineK;
var seed=mixSeed(fm.seed,num(inn.inningsNo,fm.current|0),num(inn.deliveries,0)),tries=0,best=null;

var nat=fams[0]==='edge'?FOCUS_T.tries>>1:FOCUS_T.tries,half=nat>>1;
for(var i=0;i<nat;i++){
tries++;
var late=i>=half;
d.lineK=r3(num(lk,1)*num((late?P2:P1).lineK,1));
var b=planOne(fm,U.makeRng(mixSeed(seed,77,i)),d,late?dl2:dl1,preset),fam=b?outFamily(b):null;
if(!fam)continue;
if(fam===fams[0]){best=b;break;}
if(!fit&&fams.indexOf(fam)>=0)fit=b;
if(!any)any=b;
if(late&&fit)break;
}
var out=best||fit;



if(!out){
var base=first.choice||{},mods=base.mods||(TC.Sim.batMods?TC.Sim.batMods({},d.bowlerType,50):{});
var W=TC.Shots&&TC.Shots.windows?TC.Shots.windows('normal',mods):{good:75,edge:170};
var shot=base.shot==='off'||base.shot==='straight'?base.shot:'off';
var answer=function(s,dm,mode){
return{shot:s,lofted:false,deltaMs:dm,mode:mode,misread: !s,intent:num(base.intent,0.5),mods:mods,quality:num(base.quality,0.6)};
};
d.lineK=r3(num(lk,1)*num(P2.lineK,1));
if(fams.indexOf('gate')>=0){
tries++;
var lv=planChoice(fm,U.makeRng(mixSeed(seed,91,0)),d,preset,answer(null,null,'leave'));
if(lv&&outFamily(lv))out=lv;
}



var traj=first.traj,press= !!(first.ctx&&first.ctx.pressure),Sh=TC.Shots;
for(var j=0;!out&&j<FOCUS_T.edgeTries;j++){
var dm=Math.round((j%2?1: -1)*(W.good+(W.edge-W.good)*(0.5+0.5*(((j>>1)%3)/2)))*10)/10;
var es=mixSeed(seed,93,j),ch=answer(shot,dm,'drive');
if(traj&&Sh&&Sh.resolveContact){
var sc=Sh.resolveContact({delivery:d,traj:traj,shot:ch.shot,lofted:false,deltaMs:dm,difficultyId:'normal',rng:U.makeRng(es),
freeHit: !!inn.freeHit,mods:mods,pressure:press});
if(!(sc&&sc.edge&&sc.edge!=='none'))continue;
}
tries++;
var be=planChoice(fm,U.makeRng(es),d,preset,ch);
if(be&&outFamily(be))out=be;
}
}
d.lineK=lk;
out=out||any;
return{ball:out||first,tries:tries,forced: !out};
}

function planChoice(fm,rng,d,preset,choice){
var po={delivery:d,choice:choice},fk=fieldKOf(fm);
if(preset)po.field=preset;
if(fk)po.fieldK=fk;
return TC.Sim.planBall(fm,rng,po);
}

function wicketWord(ball){
var br=ball.ballResult||{},dm=br.dismissal||{},by=ball.play&&ball.play.catchBy?ball.play.catchBy.id:'';
if(dm.how==='bowled'||dm.how==='played_on')return'bowled';
if(dm.how==='lbw'||dm.how==='stumped')return dm.how;
if(dm.how==='caught_behind'||by==='keeper')return'behind';
if(by==='slip'||by==='slip2'||by==='gully')return'slips';
return'caught';
}








function settle(fm,k,br,fell,bowlers){
var s=innSession(fm,false),e=null;
if(!s|| !br)return null;
for(var i=s.log.length-1;i>=0;i--){if(s.log[i].k===k){e=s.log[i];break;}if(s.log[i].k<k)break;}
if(!e)return null;
var runs=br.runs|0,code;
if(fell)code='W';
else if(br.extrasType==='wide')code='wd';
else if(br.boundary===6)code='6';
else if(br.boundary===4)code='4';
else if(runs>0)code=String(runs);
else code=e.r==='W'||e.r==='wd'||e.r==='4'||e.r==='6'|| /^\d+$/.test(String(e.r))&&e.r!=='0'?'0':e.r;
e.ar=code;
e.ow=fell&&bowlers?1:0;
e.runs=runs+(br.extras|0);
return e;
}

function shownR(e){return e.ar!==undefined?e.ar:e.r;}

function bowlerWicket(e){return e.ow!==undefined?e.ow===1:e.r==='W';}

function record(fm,inn,d,ball,batter,target,side,rel,ef,dn,batRuns){
var s=innSession(fm,true);
if(!s)return;
var meta=d.bowlMode,f=meta.f,k=num(inn.deliveries,s.log.length);
var tr=ball.traj,bx=tr&&tr.bounce?tr.bounce.x:target.x,H=d.sidedH||1;
var e={k:k,o:Math.floor(num(inn.balls,0)/6),b:num(inn.balls,0)%6,bat:batter?batter.id:null,v:meta.v,
x:r2(meta.fullToss?f.line:bx),wx:r2(H*(meta.fullToss?f.line:bx)),d:r2(meta.fullToss? -0.6:PZ-d.bounceZ),
lx:r2(d.lineX),sw:f.sw,td:f.td,sp:f.sp,mv:f.mv,ef:r2(ef),g:side==='early'&&rel<0.3?'miss':side||'perfect',
q:d.quality,r:resultCode(ball),lo:dn.loose?1:0,wd:d.isWide?1:0,nb:d.isNoBall?1:0,bn:meta.bouncer?1:0,
su:dn.setup,wk:dn.weak?1:0,ft:meta.fullToss?1:0,tx:r3(target.x),tdist:r3(target.dist)};
if(ball.focus){e.fo=1;if(ball.focus.wicket)e.tp=ball.focus.trap;}
if(dn.charge)e.ch=1;
var br=ball.ballResult||{};
e.runs=(br.runs|0)+(br.extras|0);


if(typeof batRuns==='number')e.sr=batRuns+(br.extrasType==='wide'?0:br.runs|0);
if(dn.squeeze>0)e.sq=r2(dn.squeeze);
for(var i=s.log.length-1;i>=0&&s.log[i].k>=k;i--)if(s.log[i].k===k){s.log.splice(i,1);}
s.log.push(e);
if(s.log.length>400)s.log.splice(0,s.log.length-400);

if(batter&&dn.weak){
var rd=s.reads[batter.id]||(s.reads[batter.id]={n:0,known:false});
rd.n++;
if(e.r==='B'||e.r==='E'||e.r==='W'||rd.n>=TUNING.revealBalls){rd.known=true;scout(batter.id,dn.profile.weak);}
}
}

var SCOUT_KEY='tonk.bowl.scout.v1';
function scoutBook(){return U.store?U.store.get(SCOUT_KEY,{})||{}:{};}
function scout(id,zone){
if(!U.store||id===null||id===undefined)return;
var b=scoutBook();
if(b[id]===zone)return;
b[id]=zone;
var keys=Object.keys(b);
if(keys.length>300)delete b[keys[0]];
U.store.set(SCOUT_KEY,b);
}
function weakKnown(fm,batterId){
var s=innSession(fm,false);
if(s&&s.reads[batterId]&&s.reads[batterId].known)return true;
return has(scoutBook(),batterId);
}


function openSet(style,r){
var open={};
variations(style,r).forEach(function(v){if(!v.locked)open[v.id]=true;});
return open;
}
function planTarget(style,id,line,dist,cx,r){
var V=specOf(style,id),m=motion(style,V,ratingsOf(r),cx,0),d=num(dist,V.len);
return clampTarget(style,V.id,{x:pitchFor(num(line,V.line),d,m),dist:d});
}

function plans(fm,cxIn){
var inn=currentInn(fm);
if(!inn)return[];
var cx=cxIn||(cur.fm===fm?cur:context(fm));
var me=cx.player||findPlayer(fm,inn),style=styleOf(me),r=ratingsOf(me),kind=spinKind(style),open=openSet(style,r);
if(bouncersThisOver(fm)>=bouncerLimit(fm.format))open.bouncer=false;
var ctx=TC.Sim&&TC.Sim.matchCtx?TC.Sim.matchCtx(fm):{};
var st=striker(inn),bat=st?st.player:null,out=[];
var hist=bat?historyFor(fm,bat.id):[];
var cond=cx.cond||conditions(fm);

var memH=bat?memoryHist(fm,inn,bat):null,memO={format:fm.format,phase:TC.FullMatch?phaseNow(fm,inn):'middle',diff:fm.difficulty,over:overNow(inn)};
function read(v,t){
if(!memH)return false;
var V0=specOf(style,v),fa=aimFeatures(style,V0,r,cx,t);
return memoryOf(memH,fa,memO).k>=TUNING.memory.warn;
}
function add(id,text,v,line,dist,tone){
if(out.length>=3|| !open[v])return;
for(var i=0;i<out.length;i++)if(out[i].variation===v&&Math.abs(out[i].target.dist-num(dist,specOf(style,v).len))<0.6)return;
var t=tone==='setup'?springSpot(v,line,dist):planTarget(style,v,line,dist,cx,r);
if(tone!=='setup'&&tone!=='weak'&&tone!=='base'&&read(v,t))return;
out.push({id:id,text:text,variation:v,target:t,tone:tone&&tone!=='base'?tone:'plan'});
}


function springSpot(v,line,dist){
var t0=planTarget(style,v,line,dist,cx,r);
if(!bat)return t0;
var V=specOf(style,v),wk=weakInfo(fm,bat),L=num(line,V.line);
var tries=[0,0.04,0.08,0.12,-0.04,0.16];
for(var k=0;k<tries.length;k++){
var t=k?planTarget(style,v,L+tries[k],dist,cx,r):t0;
if(trapFor(hist,aimFeatures(style,V,r,cx,t),wk))return t;
}
return t0;
}
var phase=ctx.phase||'middle',newBat=st&&st.balls<3;
if(inn.freeHit){
if(kind==='pace'){add('fh_yorker','FREE HIT: NAIL THE YORKER','yorker',0.02,0.9,'hot');add('fh_wide','FREE HIT: WIDE YORKER','wideyorker',0.8,1.1,'hot');}
else add('fh_flat','FREE HIT: FLAT AND STRAIGHT',kind==='finger'?'quicker':'flipper',-0.02,4.6,'hot');
}

var good=hist.slice(-3).filter(decent);
var away=good.filter(function(e){return e.mv==='a';}).length,into=good.filter(function(e){return e.mv==='i';}).length;
if(kind==='pace'&&good.length>=2){
if(away>=2){add('su_in','SET-UP: NOW BRING ONE BACK IN',open.inswing?'inswing':'offcutter',0.0,4.4,'setup');}
else if(into>=2)add('su_away','SET-UP: NOW TAKE IT AWAY',open.outswing?'outswing':'legcutter',0.26,4.6,'setup');
else if(good.filter(function(e){return e.r==='L';}).length>=2)add('su_straight',pron('{HE} IS LEAVING: ATTACK OFF STUMP',bat),'stock',0.06,5.0,'setup');

else if(good.filter(function(e){return e.d>=7.5;}).length>=2)add('su_full','SET-UP: NOW THE YORKER','yorker',0.02,1.0,'setup');
else if(good.filter(quickBall).length>=2&&(open.slower||open.offcutter))add('su_slow','SET-UP: NOW TAKE THE PACE OFF',open.slower?'slower':'offcutter',0.12,5.0,'setup');
}else if(kind!=='pace'&&good.length>=2&&good.filter(function(e){return Math.abs(e.td)>=0.2;}).length>=2){

if(hist.slice(-2).filter(function(e){return decent(e)&&Math.abs(e.td)>=0.2;}).length>=2){
add('su_straight','SET-UP: THE ONE THAT GOES STRAIGHT ON',kind==='finger'?'arm':'topspin',0.02,4.6,'setup');
}
add('su_other',kind==='finger'?'SET-UP: CARROM THE OTHER WAY':'SET-UP: THE GOOGLY',kind==='finger'?'carrom':'googly',0.04,4.4,'setup');
}

if(bat&&weakKnown(fm,bat.id)){
var pf=profile(bat),w=pf.weak;
var WP={
channel:[kind==='pace'?'outswing':'stock',0.28,kind==='pace'?5.2:4.4],
short:[kind==='pace'?'bouncer':'quicker',-0.08,kind==='pace'?9.3:5.6],
full:[kind==='pace'?'inswing':'arm',0.0,kind==='pace'?3.4:3.6],
swing:[kind==='pace'?'outswing':'stock',0.25,4.4],
spin_away:['stock',0.1,4.2],spin_in:['stock',0.0,4.2],
pace_off:[kind==='pace'?'slower':'flight',0.12,kind==='pace'?5:3.6],
wide_full:[kind==='pace'?'wideyorker':'stock',0.75,1.3]
}[w];

if(WP)add('weak',pron('ATTACK {HIS} WEAKNESS',bat),open[WP[0]]?WP[0]:'stock',WP[1],WP[2],'weak');
}
if(kind==='pace'){
if(phase==='death'){
add('death','YORKER AT THE DEATH','yorker',0.02,1.0);

if(open.knuckle&&inn.balls%2===1)add('death_knuckle','KNUCKLEBALL, FULL AND DIPPING','knuckle',0.1,4.2);
else add('death_slow','SLOWER BALL, BACK OF A LENGTH','slower',0.12,6.4);

add('death_wide',pron('WIDE YORKER: OUT OF {HIS} REACH',bat),'wideyorker',0.66,1.2);
}
if(newBat&&phase!=='death')add('newbat','BOUNCER THE NEW MAN','bouncer',-0.1,9.4);
if(cond.reverse)add('reverse','IT IS REVERSING: TAIL IT IN FULL','yorker',0.0,1.2,'hot');
else if(cond.seam>=TUNING.greenTop&&cond.ballOvers<=10&&open.wobble&&(cond.conv<0.8||cond.ballOvers>6|| !open.outswing)){
add('wobble','WOBBLE THE SEAM ON A GREEN TOP','wobble',0.18,5.6,'hot');
}else if(cond.conv>=0.8&&cond.ballOvers<=6)add('swing','PITCH IT UP: LET IT SWING',open.outswing?'outswing':'stock',0.3,4.2,'hot');
}else{


var RZ=C.PITCH_ROUGH&&C.PITCH_ROUGH.zones?C.PITCH_ROUGH.zones:null;
if(cond.format==='TEST'&&cond.wear>=0.2&&RZ&&RZ.length&&open.stock&&out.length<3){
var sm=motion(style,specOf(style,'stock'),r,cx,0),side=sm.vt>0? -1:1;
var zr=RZ.filter(function(z){return(z.x>0?1: -1)===side;})[0]||RZ[0];
out.push({id:'rough',text:'AIM FOR THE FOOTMARKS',variation:'stock',target:clampTarget(style,'stock',{x:zr.x,dist:PZ-zr.z}),tone:'hot'});
}else if(cond.wear>=0.45)add('wear','TOSS IT UP: IT IS TURNING','flight',0.12,3.6,'hot');

if(hist.slice(-6).some(function(e){return e.ch;}))add('feet',pron('{HE} USES {HIS} FEET: FIRE IT IN FLAT',bat),kind==='finger'?'quicker':'flipper',0.02,5.0,'hot');
if(phase==='death')add('death_spin','FLAT AND STRAIGHT AT THE DEATH',kind==='finger'?'quicker':'flipper',-0.02,5.0);
if(newBat)add('newbat_spin','ATTACK THE STUMPS','stock',0.02,4.2);
}
var lastMine=doneLog(fm).slice(-1)[0];
if(lastMine&&(lastMine.r==='4'||lastMine.r==='6'))add('tight',kind==='pace'?'TIGHTEN UP: BACK OF A LENGTH':'TIGHTEN UP: QUICKER, STRAIGHTER',kind==='pace'?'stock':(kind==='finger'?'quicker':'stock'),0.12,kind==='pace'?6.6:4.8);
if(!out.length)add('length',kind==='pace'?'HIT A LENGTH: TOP OF OFF':'LAND IT ON OFF STUMP','stock',kind==='pace'?0.16:0.06,kind==='pace'?5.8:4.4,'base');
return out;
}

function last(fm){
var log=doneLog(fm);
for(var i=log.length-1;i>=0;i--){
var e=log[i];
if(e&&e.v&&e.tx!==undefined)return{variation:e.v,target:{x:e.tx,dist:e.tdist}};
}
return null;
}
var botWish=0;
function botChoice(o){
o=o||{};
var rng=o.rng||Math.random,style=o.style||'medium',fm=o.fm||null;
var r=ratingsOf(o.ratings||{}),kind=spinKind(style);
var ctx=o.ctx||(fm&&TC.Sim&&TC.Sim.matchCtx?TC.Sim.matchCtx(fm):{});
var phase=ctx.phase||'middle',newBat=num(ctx.batterBalls,20)<4;
var test=formatKey(fm?fm.format:o.format)==='TEST';
var open=openSet(style,r),cx=fm?context(fm):cur;
if(fm&&bouncersThisOver(fm)>=bouncerLimit(fm.format))open.bouncer=false;
var id,line,dist,V;

var ps=fm?plans(fm,cx):[];
if(ps.length&&rnd(rng)<num(o.planShare,0.62)){
var p=ps[0].tone==='setup'||ps[0].tone==='weak'||ps[0].tone==='hot'?ps[0]:ps[Math.floor(rnd(rng)*ps.length)];
V=specOf(style,p.variation);
botWish=V.id==='yorker'||V.id==='bouncer'?0.35:0;
var t={x:p.target.x+gauss(rng,0,0.05),dist:p.target.dist+gauss(rng,0,V.id==='yorker'?0.15:0.35)};
return{variation:V.id,target:clampTarget(style,V.id,t),effort:botWish};
}
if(test){

var wT=kind==='pace'?[['stock',0.36],['outswing',0.22],['inswing',0.12],['offcutter',0.06],['legcutter',0.06],['bouncer',0.07],['yorker',0.03],['slower',0.03],['wobble',0.05],['knuckle',0.01]]:
[['stock',0.6],['flight',0.14],['arm',0.08],['carrom',0.05],['googly',0.07],['topspin',0.06]];
id=pickW(rng,wT.filter(function(p){return open[p[0]];}))||'stock';
V=specOf(style,id);
line=V.line+gauss(rng,0,0.05)+(kind==='pace'&&id==='stock'?0.04:0);
dist=V.len+gauss(rng,0,0.35)+(kind==='pace'&&(id==='stock'||id==='outswing')?0.4:0);
botWish=id==='bouncer'?0.25:0;
var mT=motion(style,V,r,cx,0);
return{variation:V.id,target:clampTarget(style,V.id,{x:pitchFor(line,dist,mT),dist:dist}),effort:botWish};
}
if(kind!=='pace'){
var wS=[['stock',0.5],['flight',phase==='death'?0.04:0.14],['arm',0.12],['quicker',phase==='death'?0.2:0.06],
['carrom',0.1],['googly',0.14],['topspin',0.08],['flipper',0.08]];
id=pickW(rng,wS.filter(function(p){return open[p[0]];}))||'stock';
V=specOf(style,id);
line=V.line+gauss(rng,0,0.07);
dist=V.len+gauss(rng,0,0.45)+(phase==='death'?0.4:0);
}else{
var w;
if(phase==='death')w=[['yorker',0.36],['slower',0.1],['knuckle',0.07],['wideyorker',0.14],['stock',0.15],['bouncer',0.1],['offcutter',0.08]];
else if(phase==='pp')w=[['stock',0.27],['outswing',0.28],['inswing',0.14],['bouncer',0.08],['yorker',0.06],['legcutter',0.06],['slower',0.06],['wobble',0.06]];
else w=[['stock',0.33],['outswing',0.12],['inswing',0.1],['offcutter',0.1],['legcutter',0.08],['slower',0.08],['knuckle',0.02],['wobble',0.04],['bouncer',0.08],['yorker',0.06]];
if(newBat&&phase!=='death')w.push(['bouncer',0.12]);
w=w.filter(function(p){return open[p[0]];});
id=w.length?pickW(rng,w):'stock';
V=specOf(style,id);
line=V.line+gauss(rng,0,0.06);
dist=V.len+gauss(rng,0,id==='yorker'||id==='wideyorker'?0.15:0.5)+(id==='stock'&&phase==='death'?0.8:0);
}
botWish=V.id==='yorker'||V.id==='bouncer'?0.3:0;
var m=motion(style,V,r,cx,0);
return{variation:V.id,target:clampTarget(style,V.id,{x:pitchFor(line,dist,m),dist:dist}),effort:botWish};
}








function bowlOutBall(o){
o=o||{};
var style=o.style||'medium',V=specOf(style,o.variation||'stock'),r=ratingsOf(o.ratings||{});
var rng=typeof o.rng==='function'?o.rng:U.makeRng(1);
var arm=o.arm==='L'?'L':'R',sd=sideOf(arm,false);
var cx={fm:null,H:1,arm:arm,around:false,side:sd,relX:sd*TUNING.relX,cond:conditions(null),energy:1,format:'T20',v: -1};
var side=o.side==='late'?'effort':o.side||null,rel=clamp(num(o.release,1),0,1),ef=effortOf(side,rel);
var tg=o.target||defaultTarget(style,V.id,cx,r);

if(typeof o.aimLine==='number'){var dd=num(tg.dist,V.len);tg={x:pitchFor(o.aimLine,dd,motion(style,V,r,cx,ef)),dist:dd};}
var target=clampTarget(style,V.id,tg);
var d=makeDelivery({style:style,V:V,r:r,cx:cx,target:target,release:rel,side:side,effort:ef,energy:1,rng:rng,
format:'T20',bouncers:0,keepLow:false,intendedLine:lineAt(target.x,target.dist,motion(style,V,r,cx,ef))});
var tr=TC.Physics.simulateDelivery(d),at=tr.atStumps||tr.last,P=C.PITCH,R=C.BALL_RADIUS;
var hw=P.WICKET_HALF_WIDTH+R,top=P.STUMP_HEIGHT+R;
var reached= !!tr.atStumps&&Math.abs(at.z-P.STRIKER_STUMPS_Z)<0.05;
var hit= !!(reached&&tr.hitsStumps);
var miss=null;
if(!hit)miss= !reached?'short':at.y>top?'over':at.x>0?'wide_off':'wide_leg';
var margin=reached?Math.min(hw-Math.abs(at.x),top-at.y): -1;
return{delivery:d,traj:tr,hit:hit,at:{x:r3(at.x),y:r3(at.y)},miss:miss,margin:r3(margin),noBall: !!d.isNoBall};
}
function botTap(m,skill,rng,wish,slowK){
var s=clamp(num(skill,0.6),0,1);

var sd=lerp(0.12,0.025,s)*clamp(num(slowK,1),0.2,1);
var w=clamp(num(wish,botWish),0,1);
var aim=m.center;
if(w>0&&m.zones&&m.zones.effort)aim=m.zones.effort[0]+(m.zones.max[1]-m.zones.effort[0])*w*0.8+0.01;
var du=(aim-m.center)*m.total+gauss(rng,0,sd);
if(rnd(rng)<0.06*(1-s)+0.01)du+=(rnd(rng)<0.5? -1:1)*(0.15+rnd(rng)*0.2);
return clamp(m.center+du/m.total,0,1.2);
}



function duelPreview(fm,style,id,target){
var inn=currentInn(fm);
if(!inn)return null;
var cx=cur.fm===fm?cur:context(fm),me=cx.player||findPlayer(fm,inn),r=ratingsOf(me);
var V=specOf(style,id),m=motion(style,V,r,cx,0),t=clampTarget(style,V.id,target);
var st=striker(inn),bat=st?st.player:null;
var tt=times(t.dist,m.speed);
var f={kind:spinKind(style)==='pace'?'pace':'spin',v:V.id,line:lineAt(t.x,t.dist,m),dist:t.dist,
sw:0.5*m.a*tt.tb*tt.tb+m.a*tt.tb*m.h*tt.ta,td:m.vt*tt.ta+m.dev,drift:0,sp:V.speed};
f.mv=Math.abs(f.sw+(f.kind==='pace'?f.td:0))<0.08&&Math.abs(f.td)<0.08?'n':(f.kind==='pace'?f.sw+f.td:f.td)>0?'a':'i';
var hist=bat?historyFor(fm,bat.id):[],pf=profile(bat),z=zonesOf(f);
var su=setupFor(hist,f);

var mem=bat?memoryOf(memoryHist(fm,inn,bat),f,{format:fm.format,phase:phaseNow(fm,inn),diff:fm.difficulty,over:overNow(inn)}):null;
if(mem&&bat&&z[pf.weak])mem.k=r3(mem.k*TUNING.memory.weakK);
return{setup:su?{id:su.id,label:su.label,text:su.text}:null,weak: !!(bat&&z[pf.weak]&&weakKnown(fm,bat.id)),
strong: !!(bat&&z[pf.strong]&&weakKnown(fm,bat.id)),line:r3(f.line),
seen:mem&&mem.k>=TUNING.memory.warn?{n:mem.seen,k:mem.k,text:seenText(mem,V,bat)}:null};
}

function seenText(mem,V,bat){

if(V.id==='knuckle')return pron('{HE} HAS SEEN YOUR KNUCKLEBALL. VARY IT.',bat);
if(mem.seen>=2)return pron('{HE} HAS SEEN '+mem.seen+' OF THESE IN A ROW',bat);
return V.id==='yorker'&&mem.seen<1?pron('{HE} IS READY FOR THE YORKER',bat):pron('{HE} HAS READ THIS ONE',bat);
}
function batterStrip(fm,inn){
var st=striker(inn);
if(!st|| !st.player)return null;
var p=st.player,pf=profile(p),known=weakKnown(fm,p.id);
var eye=TC.Match&&TC.Match.eyeInfo?TC.Match.eyeInfo(inn):null;
var state=st.balls<6?'NEW':eye&&eye.label?String(eye.label).toUpperCase():st.balls<15?'SETTLING':'SET';
var mine=doneLog(fm).filter(function(e){return e.bat===p.id;});


var sty=batterStyle(p,orderOf(inn,st)),sq=squeezeOf(fm,inn,st,sty);
return{id:p.id,name:p.name||st.short,short:st.short||p.short||p.name,runs:st.runs|0,balls:st.balls|0,
hand:p.bat==='L'?'L':'R',state:state,weak:known?pf.weakLabel:null,strong:known?pf.strongLabel:null,
faced:mine.length,dots:sq?sq.dots:0,pressure: !!(sq&&sq.tied),style:sty,squeeze:sq};
}
function info(fm){
var inn=currentInn(fm);
if(!inn)return null;
var cx=context(fm),me=cx.player||findPlayer(fm,inn),style=styleOf(me),r=ratingsOf(me);
var be=bowlerEntry(fm,inn,pidOf(fm)),e=be.entry,en=energy(fm);
var fl=field(fm),captain=null,capKey=null;
try{var cf=TC.Sim&&TC.Sim.fieldFor?(TC.Sim.captainField||TC.Sim.fieldFor)(fm,typeOf(style)):null;capKey=cf&&cf.preset?cf.preset:null;captain=capKey?presetFamily(capKey):'standard';}catch(er){captain='standard';}
var lim=bouncerLimit(fm.format),used=bouncersThisOver(fm);
var spell=e?(TC.Util.formatOvers(e.balls)+'-'+(e.maidens|0)+'-'+(e.runs|0)+'-'+(e.wickets|0)):'0-0-0-0';
return{
style:style,kind:spinKind(style),arm:cx.arm,around: !!cx.around,hand:cx.H<0?'L':'R',format:formatKey(fm.format),
variations:variations(style,r,cx).map(function(v){
if(v.id==='bouncer'&&used>=lim)v.warn='NB';
return v;
}),
batter:(function(b){if(b)b.hand=cx.H<0?'L':'R';return b;})(batterStrip(fm,inn)),cond:cx.cond?cx.cond.chips:[],
energy:{value:en.value,label:en.label,spell:en.spell},
field:{pick:fl,captain:captain,on:fieldNow(fm)||captain,powerplay:powerplay(fm),name:fieldName(fm,typeOf(style),capKey),
options:FIELDS.map(function(f){return{id:f.id,label:f.label,desc:f.desc,off:f.id==='defensive'&&powerplay(fm)};}),

hand:(function(h){return h&&TC.FieldControl?{id:h.id,name:TC.FieldControl.label(h),short:TC.FieldControl.shortOf(h)}:null;})(hand(fm))},
bouncers:{used:used,limit:lim},plans:plans(fm,cx),last:last(fm),freeHit: !!inn.freeHit,
figures:spell,over:e?Math.floor(e.balls/6)+1:1,ball:num(inn.balls,0)%6+1,quota:e?num(e.quota,num(e.target,0)):0
};
}

function spellMap(fm,playerId){
var inn=currentInn(fm),log=doneLog(fm),byO={},order=[];
log.forEach(function(e){
if(!byO[e.o]){byO[e.o]={o:e.o,runs:0,wkts:0,balls:[]};order.push(e.o);}
var ov=byO[e.o];
ov.runs+=num(e.runs,0);
var r=shownR(e);
if(bowlerWicket(e))ov.wkts++;
ov.balls.push({x:e.x,wx:e.wx,d:e.d,r:r,v:e.v,w:r==='W',b:r==='4'||r==='6',ex: !!(e.wd||e.nb),su:e.su||null});
});
var pid=playerId!==undefined?playerId:pidOf(fm);


var ob=playerId===undefined&&fm&&fm.human&&inn&&inn.overBowlers&&order.length&&overJustEnded(fm)?inn.overBowlers[order[order.length-1]]: -1;
if(ob>=0&&inn.bowlers[ob]&&inn.bowlers[ob].player)pid=inn.bowlers[ob].player.id;
var be=bowlerEntry(fm,inn,pid),e=be.entry;


return{overs:order.map(function(o){return byO[o];}),figures:figures(e),over:order.length?byO[order[order.length-1]]:null,
spell:{overs:e?Math.floor(num(e.balls,0)/6):0,quota:e?num(e.target,num(e.quota,0)):0,test: !!(fm&&fm.format==='TEST')}};
}

function overJustEnded(fm){
var inn=currentInn(fm),log=logOf(fm);
if(!inn|| !log.length)return false;
var e=log[log.length-1];
return num(inn.balls,0)%6===0&&Math.floor(num(inn.balls,0)/6)===e.o+1&&num(inn.deliveries,0)===e.k+1;
}





var COACH=[
{id:'aim',focus:'pitch',title:'LENGTH',text:'Drag the ring up or down: where the ball pitches.'},
{id:'line',focus:'pitch',title:'LINE',text:'Drag it left or right for the line. Red is a wide.'},
{id:'run',focus:'go',title:'RUN IN',text:'Tap RUN IN. Tap again when the needle hits the lime.'}
];


var COACH_SWIPE={
aim:{focus:'go',text:'Thumb on BOWL, slide up. The ring follows.'},
line:{focus:'go',text:'Slide left or right for the line. Red is a wide.'},
run:{title:'LET GO',text:'Let go to run in. Flick when the needle hits the lime.'}
};
var SWIPE_CARD={id:'swipe',focus:'go',title:'SWIPE BOWLING',text:'Thumb on BOWL, slide up. The ring follows. Let go to run in. Flick when the needle hits the lime.'};

function coach(step,scheme){
var c=COACH[clamp(step|0,0,COACH.length-1)];
var o=scheme==='swipe'?COACH_SWIPE[c.id]:null;
return o?U.shallowMerge({},c,o):c;
}










function unlockNews(seen,list,opts){
var open=(list||[]).filter(function(v){return v&&v.id&& !v.locked;});
var was=Array.isArray(seen)?seen.filter(function(id){return typeof id==='string';}):null;
if(was===null&&opts&&opts.back)was=open.filter(function(v){return!(num(v.since,1)>1);}).map(function(v){return v.id;});
var fresh=was===null?[]:open.filter(function(v){return v.id!=='stock'&&was.indexOf(v.id)<0;})
.sort(function(a,b){return num(a.unlock,0)-num(b.unlock,0);})
.map(function(v){return{id:v.id,name:v.name||v.short||v.id,short:v.short||v.name||v.id,desc:v.desc||''};});
var all=(was||[]).slice();
open.forEach(function(v){if(all.indexOf(v.id)<0)all.push(v.id);});
return{seen:all,fresh:fresh};
}


function unlockCard(v){
var name=String(v&&(v.name||v.short)||'A NEW BALL').toUpperCase(),short=String(v&&(v.short||v.name)||name).toUpperCase();
var desc=String(pron(String(v&&v.desc||''),null)||'').trim();
if(desc&& !/[.!?]$/.test(desc))desc+='.';
return{title:'NEW DELIVERY: '+name,text:(desc?desc+' ':'')+'Tap '+short+' to bowl it.'};
}


var SPOT_WORD={wide_off:'WIDE OF OFF',outside_off:'OUTSIDE OFF',off_stump:'OFF STUMP',middle:'MIDDLE',leg_stump:'LEG STUMP',
down_leg:'DOWN LEG',wide_leg:'WIDE DOWN LEG'};
function describe(d){
if(!d)return{length:'',line:'',kmh:0,text:'',move:''};
var LEN={yorker:'YORKER',full:'FULL',good:'GOOD LENGTH',short:'SHORT',bouncer:'BOUNCER'};
var lx=num(d.lineX,0),line;

var PH=TC.Physics,spot=PH&&PH.lineSpot?PH.lineSpot(lx,!!d.isWide):null;
if(spot)line=SPOT_WORD[spot];
else if(d.isWide)line=lx<0?'WIDE DOWN LEG':'WIDE OF OFF';
else if(lx>0.4)line='OUTSIDE OFF';
else if(lx>0.08)line='OFF STUMP';
else if(lx>= -0.08)line='MIDDLE';
else if(lx> -0.2)line='LEG STUMP';
else line='DOWN LEG';
var dist=PZ-num(d.bounceZ,0);
var len=LEN[d.length]||'GOOD LENGTH';
if(d.length==='full'&&dist<2.4&&dist>0)len='HALF-VOLLEY';

if(d.bowlMode&&d.length==='bouncer'&& !d.bowlMode.bouncer)len='SHORT';
if(d.fullToss)len=d.isNoBall&&d.bowlMode&&d.bowlMode.beamer?'BEAMER':'FULL TOSS';
var kmh=Math.round(num(d.speed,0)*3.6);

var mv='',meta=d.bowlMode;
if(meta&&meta.f&& !d.fullToss){
var f=meta.f;
if(f.kind==='pace'){
if(Math.abs(f.sw)>=0.1&&Math.abs(f.sw)>=Math.abs(f.td))mv=(meta.v==='yorker'&&f.sw<0&&meta.rev?'REVERSE ':'SWING ')+Math.round(Math.abs(f.sw)*100)+' CM';
else if(Math.abs(f.td)>=0.05)mv=(meta.v==='offcutter'||meta.v==='legcutter'?'CUT ':'SEAM ')+Math.round(Math.abs(f.td)*100)+' CM';
else if(meta.v==='knuckle')mv='DIPPED LATE';
}else mv=Math.abs(f.td)>=0.06?'TURN '+Math.round(Math.abs(f.td)*100)+' CM':'STRAIGHT ON';
}
return{length:len,line:line,kmh:kmh,move:mv,text:len+' · '+line};
}
function speedText(d,vname){
var ds=describe(d);
if(d&&d.isNoBall){
var why=d.bowlMode&&d.bowlMode.nbWhy;
return'NO BALL · '+(why==='beamer'?'BEAMER':why==='bouncers'?'TOO MANY BOUNCERS':'OVERSTEPPED')+' · '+ds.kmh+' KM/H';
}
var where=d&&d.isWide?ds.line:ds.length,meta=d&&d.bowlMode;

if(meta&&meta.under)return[ds.kmh+' KM/H',d.isWide?ds.line:'SHORT','UNDER THE SHOULDER: NOT COUNTED'].join(' · ');
var count=meta&&meta.bouncer&&meta.bnNo?'BOUNCER '+meta.bnNo+' OF '+meta.bnOf:null;
if(count&& !d.isWide)where=count;
var parts=[ds.kmh+' KM/H',where];
if(count&&d.isWide)parts.push(count);
if(vname&&vname!==where&&vname!=='SEAM UP'&& !(count&&vname==='BOUNCER'))parts.push(vname);
if(ds.move)parts.push(ds.move);
return parts.join(' · ');
}






var FACED={swingCm:8,seamCm:6,turnCm:8};

function facedMove(d){
var sp=Math.max(8,num(d.speed,30)),bz=num(d.bounceZ,PZ-5);
var rz=d.release&&typeof d.release.z==='number'?d.release.z:PZ-19;
var tb=Math.abs(bz-rz)/sp,ta=Math.max(0,PZ-bz)/Math.max(8,sp*0.84);
return{air:50*num(d.swing,0)*tb*tb,off:100*num(d.turn,0)*ta};
}

function facedName(d){
if(!d)return'';
var v=d.variation,spin=d.bowlerType==='spin',OP=TC.OverPlan,op=d.oplan;
if(v==='knuckle')return'KNUCKLEBALL';
if(v==='wobble')return'WOBBLE SEAM';
if(v==='slower')return spin?'FLIGHTED':'SLOWER BALL';
if(d.wideYorker)return'WIDE YORKER';
if(spin&&(d.plan==='wrong_un'||v==='wrong'||v==='googly'))return'WRONG\u2019UN';

if(spin&&op&&OP&&OP.PLANS&&OP.PLANS[op.id]&&typeof OP.did==='function'){
var P=OP.PLANS[op.id],a=P.asks[op.slot];
if(a&&op.slot===P.pay&&OP.did(a,d,P.say)){
if(op.id==='arm')return'ARM BALL';
if(op.id==='flight')return'THE QUICKER ONE';
}
if(a&&op.id==='flight'&&op.slot<P.pay&&OP.did(a,d,P.say))return'FLIGHTED';
}
var m=facedMove(d);
if(spin)return Math.abs(m.off)>=FACED.turnCm?(m.off>0?'TURNED AWAY':'TURNED IN'):'';
if(Math.abs(m.air)>=FACED.swingCm&&Math.abs(m.air)>=Math.abs(m.off))return m.air>0?'OUTSWINGER':'INSWINGER';
if(Math.abs(m.off)>=FACED.seamCm)return m.off>0?'SEAMED AWAY':'NIPPED BACK';
return'';
}


function facedText(d){
if(!d||d.stub)return'';
var ds=describe(d),kmh=ds.kmh+' KM/H';
if(!(ds.kmh>0))return'';
if(d.isNoBall)return'NO BALL · '+kmh;
if(d.isWide)return kmh+' · '+ds.line;
var name=facedName(d);
if(name==='KNUCKLEBALL')return kmh+' · '+name+' · DIPPED LATE';
if(name==='WIDE YORKER')return kmh+' · '+name;
return name?kmh+' · '+name+' · '+ds.length:kmh+' · '+ds.length+' · '+ds.line;
}
function figures(e){
e=e||{wickets:0,runs:0,balls:0};
var w=e.wickets|0,r=e.runs|0,b=e.balls|0;
var ov=U.formatOvers(b);
return{wickets:w,runs:r,balls:b,overs:ov,text:w+'-'+r,line:w+'-'+r+' ('+ov+')'};
}






var LINES={
bowled:["Stumps down. You nod once and turn to your team-mates.","Through the gate. {batter} looks back at the stumps in disbelief.",
"Stumps everywhere. You act like this happens every day.","Off stump goes cartwheeling. Your best ball of the day.",
"Middle stump, flat on the grass. The keeper picks it up for you.","Clean through {him}. {batter} hears it before {he} sees it.",
"The off bail flies a long way. You allow yourself a nod.","Past the bat, into the timber. Your team-mates arrive at speed."],
lbw:["Plumb. You barely appeal. You simply turn around.","Trapped in front. The finger goes up without a moment's doubt.",
"Given. {batter} walks off shaking {his} head.","Pad first, in line, hitting. You were appealing before it landed.",
"Right in front of middle. The umpire agrees with you, for once.","Struck on the knee roll. You turn to the umpire. Up it goes.",
"Hit on the pad, dead in line. {batter} doesn't even look back.","Your appeal is short. The umpire's answer is shorter. Out."],
caught:["Held. Your plan worked.","Up it goes, and {fielder} takes it. You point at {fielder.him}.",
"In the air and held. You allow yourself one small fist.","Straight to {fielder}. {fielder.He} doesn't drop it. You exhale for a while.",
"{batter} picks out the fielder perfectly. You thank {fielder.him} quietly.","Up, up, and into {fielder}'s hands. You were watching through fingers.",
"Skied, and taken. You run over to thank {fielder}.","A big swing, a high ball, and safe hands. Your wicket."],
caught_behind:["A nick, and gone. The keeper throws the ball up.","Feather edge. You heard it, the keeper heard it. Out.",
"Outside edge, into the gloves. You throw your arms up. Once.","{batter} follows one outside off. Caught behind.",
"A thin sound, a keeper's shout, and {he}'s on {his} way.","It moved away just enough. The keeper did the rest.",
"Edged behind. You and the keeper have a brief, dignified hug.","The edge carries, and the keeper holds on. You celebrate."],
caught_slip:["Edged to slip. Textbook.","Found the edge, found the hands. You knew straight away.",
"Into the cordon and held by {fielder}. You point at {fielder.him} twice.","A nick, low and quick, and {fielder} scoops it up. Gone.",
"Pushed at it. The slips were waiting. You let them celebrate.","Outside edge, safe hands. Your line finally paid off.",
"Edge, slip, gone. You jog over and shake {fielder}'s hand.","The slips go up as one. The ball is in there somewhere. Out."],
caught_bat_pad:["Bat, pad, and into the hands of the close {own.man|fielder}. Out.","Off the inside edge and the pad, and the close {own.man|fielder} takes it.",
"Popped up off bat and pad. {fielder} gobbles it up.","It loops off the pad to the {own.man|fielder} under the helmet. Gone.",
"Close catch, quick hands. You nod at {fielder}. {fielder.He}'s earned it.","Bat-pad, and the close fielder dives forward. Taken.",
"{batter} smothers it. Not enough. It pops up and {he}'s caught.","Inside edge, pad, hands. The close fielders were worth it."],
caught_and_bowled:["Bowled it, caught it. You did both jobs.","Back to you, and you hang on. Sharp reflexes.",
"Driven straight back at you. You catch it mostly to protect your face.","A leading edge, a lob, and you're under it. All yours. Out.",
"It comes back off the bat and sticks in your hand. Out.","Return catch. You hold it, then hold it up for everyone.",
"Low, back to you, and you get a hand under it. Your wicket twice.","{batter} chips it back. You don't move. You don't have to."],
boundary_catch:["Taken on the rope. You were already sighing, then you weren't.","Held in the deep. The plan worked.",
"{fielder} holds it a step inside the rope. You remember to breathe.","It's going for six, and then it's in {fielder}'s hands. Out.",
"Taken right on the boundary. You set that {own.man|fielder} there.","Long ball, long wait, safe hands at the rope. Your wicket.",
"{batter} went big. {fielder} went back. The fielder won.","A catch on the rope. You punch the air."],
played_on:["Dragged on. {batter} did your job for you.","Inside edge and onto the stumps. You'll take it.",
"Chopped onto {his} own stumps. You accept the gift with grace.","A bottom edge rolls back into the stumps. Out.",
"{He} gets a bat on it, and then the stumps get a bit of it. Gone.","Off the inside edge, into the timber. You'll call it skill.",
"{batter} gets an edge onto {his} own stumps. You try not to smile.","The ball trickles off the bat and nudges the bail off. Yours."],
hit_wicket:["{He} treads on {his} own stumps. You did nothing. You'll take it.","{His} backswing finds the stumps before the ball does. Out.",
"A bail falls. {He} knocked it off {himself}. Your wicket, somehow.","{batter} clips {his} own stumps. You look at the umpire. Out.",
"{He} goes back too far and into {his} stumps. You say nothing.","Self-inflicted. The stumps are down and you never touched them.",
"{His} foot brushes the stumps. Off comes a bail, and off goes {he}.","Out, hit wicket. You get the credit and none of the effort."],
free_hit_saved:["A wicket, but not on a free hit.","{He}'s gone. Except it's a free hit.",
"That was out anywhere else. On a free hit, it's nothing.","You got {him}, but it doesn't count. Free hit.",
"A wicket that isn't. Free hit. You walk back very slowly.","{batter} survives on the free hit.",
"Perfect ball, wasted. It's a free hit. You blame your front foot.","The stumps are hit, the rules step in. Free hit. Play on."],
six:["You watch it sail over the rope. Six.","Gone for six. You ask for the ball back.",
"{batter} hits it into the car park. A big hit.","Your length was there to be hit. {He} hit it. Six.",
"Over the rope. You look at your hands.","Into the crowd. Somebody throws it back with more pace than you.",
"Out of the ground. The umpire calls for a new ball.","{batter} clears the front leg and clears the stand.",

"You aimed at the toes. {He} found the middle of the bat. Six.","That one is still going up. You walk back before it comes down.",
"A spectator catches it in the stand.","Over the rope. You stare at the spot where you meant to pitch it."],
four:["Hands on hips. That went for four.","Driven for four. You won't bowl there again.",
"The line was too generous. Four.","Through the covers before you've finished your follow-through.",
"Pulled away to the rope. You'd like that length back, please.","Into the boards. The fielder chasing it gave up halfway.",
"Cut away to the rope. You stare at the pitch.","{batter} picks the gap. The gap was your idea, sadly."],
edge_four:["Off the edge for four. You look at the sky.","Through the slips for four. Beaten and robbed in one go.",
"Edged, past the cordon, to the rope. You did everything right.","Thick edge, and it runs away for four. Cricket is not fair.",
"It flies off the edge, between the slips. You hold your head.","Beat the middle, found the edge, lost four runs. You sigh.",
"Over the slips off the edge. {batter} didn't mean that.","The edge goes fine and fast. Four runs."],
perfect:["Middled. Honestly, fair enough. That was a nice shot.","Timed perfectly. You'd clap if it wasn't your bowling.",
"Right out of the middle. You heard it at the top of your mark.","The sound alone tells you. Timed. Gone.",
"{batter} didn't hit that hard. {He} didn't have to.","Perfectly timed. You put your hands on your knees for a second.",
"Sweet sound off the bat. Nothing you could do.","No effort, all timing. You have to admire it."],
free_hit:["Free hit, and {he} swings hard. Boundary.","The free hit goes the distance. You saw that coming.",
"Nothing to lose on a free hit. {He} loses nothing. Boundary.","The free hit is punished. You blame your front foot again.",
"{batter} swings freely. That's the whole point of a free hit.","A free swing, cleanly taken. You'll be watching that line.",
"Free hit, gone to the rope. The no ball keeps costing you.","{He} had a free go and used it. Boundary. You walk back."],
dot:["You walk back to your mark. No run.","Nothing off it. Do that again.",
"No run. That's the idea.","Nothing doing. You stare {him} down.",
"No run off it. You'll take that.","Kept out. You walk back to your mark and go again.",
"No run. {batter} pats the pitch. You turn and walk back.","Another one {he} can't score off. The pressure builds quietly.",
"Nowhere to go with it. {He} stays put. You'll take that.","{batter} gets bat on it. Nothing comes of it. Good.",
"Kept quiet. No run. You turn on your heel.","Tight. {He} can't get it away. You don't let your face show it.",
"One more ball {he} couldn't score off. You're counting them.","{He} plays it. No run. Back to your mark, quickly.",

"No run. You're on top this over.","{He} can't find a gap. You walk back with a small smile.",
"The captain claps from mid-off. No run.","{batter} looks for a gap. You've closed them all.",
"Nothing off it. You hit the spot you were aiming at.","No run. The keeper throws it back with a nod for you."],
beaten:["Past the edge. You stare. {He} stares back.","Beat the bat. You put both hands on your head, slowly.",
"Past the outside edge. {He} had no idea. Neither did you, really.","Through to the keeper, untouched. {batter} looks at {his} bat.",
"{He} plays and misses. You walk back with a little extra in it.","Nowhere near it. The keeper takes it with a small grin.",
"A swing and a miss. You allow yourself one long stare.","Too good for {him}. Too good to find the edge."],
leave:["Make {him} play at the next one. {He} lets it go.","Shouldered arms. Bring it closer to the stumps.",
"{He} watches it into the keeper's gloves. A good leave.","Bat raised, ball gone by. {He}'s happy to wait. Are you?",
"No shot offered. You'll have to make {him} play.","{batter} lets it go. You'd rather {he} didn't.",
"Outside off, and {he} leaves it alone.","A leave. The keeper takes it. You think about a straighter one."],
test_leave:["{He} leaves it, and {he} means it. A Test-match leave.","Bat high, ball gone. {He}'s happy to wait all day.",
"Watched it go. You'll have to bowl straighter to move {him}.","A proper leave. The keeper takes it.",
"{batter} shoulders arms. Patience, it seems, is {his} thing.","Outside off, and {he} wants nothing to do with it.",
"{He} lets it pass. Next one.","{He} judged that well. You make a note to bowl at the stumps."],
test_defence:["A dead bat. The ball drops at {his} feet. No run.","Defended with a straight bat. {He}'ll be here a while.",
"Forward, soft hands, nothing. {He}'s settled in.","Smothered. The ball goes nowhere. Neither does {he}.",
"{He}'s blocking like it's {his} job. In a Test, it is.","Back and across, a dead bat. You walk back. Again.",
"{batter} kills it on the bounce. Patience wins. For now.","Watchful defence. You'll need something special."],
duck:["{He} ducks under it. Good bouncer.","Sways out of the way. The message has been delivered.",
"Short, quick, and {he}'s under it. You let {him} think about it.","{He} drops {his} head out of the way. You stare. {He} doesn't look.",
"The bouncer whistles past {his} helmet. You turn without a word.","Under it in time. The keeper takes it high.",
"Banged in. {He} ducks. You've made your point.","{batter} sways inside it. You walk back, already planning another."],
pad_not_out:["Off the pad. The umpire's face says missing leg.","Hits the pad. You appeal a little. The umpire declines a lot.",
"On the pad, going down leg. You ask anyway. The umpire doesn't.","Pad, appeal, shake of the head. You walk back.",
"It hits the pad. The umpire isn't interested.","A big shout. Too far down leg. The umpire just shakes {umpire.his} head.",
"On the pad. You turn and ask. Not out.","Pads it away. You stare at the umpire. {umpire.He} stares at the horizon."],
runs1:["Just the one. Fine.","Pushed for one. Strike rotated.",
"Tapped into a gap. They trot one. You'll take that.","Nudged off the pads for one. Fine. Next.",
"Worked away for a single. You don't mind.","Dropped at {his} feet and run. Quick feet. Just the one.",
"A push to the off side and away for one.","{batter} gets off strike. You get a new face to stare at.",
"Steered down to third man. One, and nothing more.","Clipped to midwicket. One. The fielder is unhurried.",
"They scamper through for one. You'd prefer they didn't.","Just a single. The field stays where you put it.",
"Into the leg side for one. You keep it tight at the other end."],
runs2:["The fielder was slow to it. Two.","They come back for the second. You look at the field.",
"Into the gap, and they come back for two. You sigh.","Placed between the fielders. They run hard and get two.",
"Pushed into the deep. Back for the second. Fine.","A good shot, a good run. Two. You go back to your mark.",
"Driven into the outfield. They take two without a fuss.","They turn for two before the throw arrives. You glare at it.",
"Clipped away. Two runs, and the fielder is breathing hard.","The gap was bigger than you thought. Two.",
"{batter} runs the first one hard. Two.","Worked into the outfield for a couple. You frown a little.",
"A brace. The fielders could have been quicker."],
runs3:["Everyone is tired after that. Three.","They run three. You stand and watch.",
"Into the deep, and they keep running. Three.","The fielder chases it to the rope and stops it. Three runs.",
"A long chase in the outfield. They run three and look pleased.","Run hard for three. You'd like to know where the fielders were.",
"Pushed into a big gap. They come back twice. Three.","The ball stops a yard short of the rope. They run three."],

mistimed:["Off the edge for runs. You'll take the moral victory.","Mistimed, but they still run. Close. Keep going.",
"Off the toe, into a gap. They run anyway. You don't.","Not off the middle, still runs. You'll call that half a win.",
"Toe-ended into space. Lucky runs.","A bad shot that finds a good gap. You shake your head.",
"Scuffed off the bottom of the bat. They still get through.","{He} didn't time it. {He} still scores. That's cricket.",
"The inside half of the bat. The scorebook doesn't care.","Squirted away off the edge. Runs anyway.",
"You beat {him}, a little. Not enough. Runs off a mistimed shot.","Ugly, and it scores. You shake your head."],
mistimed_dot:["Off the toe, and it goes nowhere. You'll take that.","Mistimed back down the pitch. You pick it up. No run.",
"{He} didn't time it. The fielder didn't have to move.","Off the bottom of the bat and dead at {his} feet. Good.",
"Scuffed into the infield. Nobody runs. Pressure.","A dull sound off the bat. No run.",
"Squirted off the edge to a fielder. They stay put.","The inside half of the bat. Nothing doing. Next ball."],
edge_dot:["Edged, and it dies in front of the slips. Close.","Off the edge and along the ground. No run. You hold your head.",
"A thin edge that goes nowhere. You'll keep bowling there.","Inside edge onto the pad. {He} has no idea where it went.",
"The edge doesn't carry. You stare at the grass where it landed.","Found the edge, found no one. No run.",
"{batter} edges it into the ground. You're getting closer.","An edge, a bounce, a keeper's glove. No harm. No run."],
dropped:["Dropped! You look at the fielder. The fielder looks at the grass.","Put down. You say nothing. Your face says plenty.",
"A chance, and it goes down. You put your hands on your head.","{fielder} spills it. You smile at {fielder.him}. It's not a real smile.",
"Through the fingers. Your wicket is lying on the grass.","It goes up, it comes down, it bounces out. You count to ten.",
"{batter} gets another life. You groan.","Shelled. You turn away before anyone sees your face."],

save_boundary:["{fielder} saves it at the rope. You clap {fielder.him}.","A dive on the boundary keeps it in. Great effort from {fielder}.",
"That was four, and then {fielder} got there. Runs saved.","Stopped a yard from the rope. You applaud {fielder} properly.",
"{fielder} flicks it back from the rope. Fewer runs. Good.","The ball was gone. {fielder} disagreed. Saved.",
"Saved on the boundary. You raise a hand to {fielder}.","A sliding stop at the rope. You'll take that over four."],
save_relay:["One stops it, one throws it. {fielder} and a friend save runs.","A relay at the rope. Two fielders, one boundary saved.",
"Flicked back from the rope, thrown in. You nod at the teamwork.","Kept in at the rope and relayed back. Runs saved.",
"{fielder} parries it back in at the rope. Good hands.","A tidy relay at the boundary. You'll take that.",
"Two {own.men|fielders}, one boundary saved. You clap them both.","Back in from the edge of the rope. Your fielders earn their tea."],
save_dive:["{fielder} dives and stops it. You clap the effort.","A full-length dive cuts it off. Runs saved.",
"Diving stop in the deep. Good work from {fielder}.","{fielder.He} was never getting there. Then {fielder.he} did. Saved.",
"A big dive, a dirty shirt, fewer runs. Worth it.","{fielder} goes full stretch and keeps it in. Good {fielder.man}.",
"Dived on, stopped, thrown back. You nod at the fielder.","The dive saves a boundary. You'll take a small mercy."],
save_missed:["{fielder} leaps and gets fingers to it. Not enough. Six.","A big jump at the rope. The ball goes over {fielder.his} hands. Six.",
"So close. {fielder} lands empty-handed. Six.","{fielder.He} jumps, {fielder.he} reaches, it clears {fielder.him}. Six anyway.",
"Fingertips, and then the crowd. You almost had it.","The leap was good. The hit was better. Six.",
"{fielder} goes up for it and comes down with nothing. Six.","Just over the outstretched hand. You put yours on your head."],
wide:["The umpire's arms go out. Wide.","Too wide. The keeper dives to stop it.",
"That one was nearer the next pitch. Wide.","Too far away for anyone. Called wide. One extra.",
"You lose your line. The umpire calls it wide.","Sprayed wide. The keeper takes it at full stretch.",
"Out of {his} reach, and wide. You glare at your fingers.","An extra for nothing. The umpire signals wide. You sigh.",
"Past everyone and called wide. One extra, and one more ball to bowl.","{batter} doesn't even move. Far too wide. One extra.",
"The keeper dives to stop it. The umpire calls it wide anyway."],

noball:["You overstepped by a few centimetres. No ball.","Your front foot is over. No ball, and a free hit.",
"Over the line. One extra, and a free hit for {him}.","The umpire's arm goes out. Your front foot has let you down.",
"A no ball, and a free hit next. You walk back muttering.","Overstepped. The free hit is coming.",
"Your heel is over. An extra run, and a free swing for {him}.","The crease was right there. You missed it. Free hit."],
noball_test:["You overstepped by a few centimetres. One extra.","The arm goes out. Your front foot is over the line.",
"Over the line. One extra. You check your run-up again.","Overstepped. The scorer adds one.",
"Your heel is over the line. One extra. Back you go.","The crease was right there. You missed it. One extra.",
"A no ball. One extra, and back to your mark.","An extra for overstepping. You mark your run-up again."],
fifty:["Fifty for {batter}. You clap twice, reluctantly.","{batter} raises the bat. You examine the ball closely.",
"{batter} has fifty. You were there for most of it.","Half a hundred for {batter}. You clap politely.",
"Fifty up. You polish the ball with unusual focus.","The crowd stands for {batter}. You stand where you are.",
"{batter} reaches fifty. You ask for the field to come up.","Fifty for {him}. Too many of those runs came off you."],
hundred:["A hundred for {batter}. You applaud. You have to.","{batter} gets {his} century. A long day in the field.",
"Three figures for {batter}. You clap against your thigh.","{batter} has a hundred. You've had a long afternoon.",
"A century. You shake {his} hand, briefly, then get back to work.","The helmet comes off. You look at your boots.",
"Hundred up for {batter}. You ask the captain for a rest.","A hundred. The crowd is up. You are polishing the ball."],
stumped:["Beaten in the flight and stumped. Just as you planned.","Down the track, missed, stumped. Spin wins that one.",
"{He} came down the pitch. The keeper was waiting. Gone.","Out of {his} crease and out of luck. The bails are off.",
"Lured forward, beaten, and the keeper whips them off. Yours.","{batter} went looking for it. The keeper was waiting.",
"A lunge, a miss, a flash of gloves. Back {he} goes.","Too far out of {his} ground. The keeper does the rest."],
run_out:["Not your wicket, but you'll stand near it. Run out.","You clap the throw. Run out.",
"A direct hit from {fielder}. You'll count it in your head.","Yes, no, sorry. One of them is walking off.",
"Short of the crease. You run in to join the huddle anyway.","A mix-up and a throw. You didn't even bowl that well.",
"They tried a run that wasn't there. The throw was.","The bails are off and a batter is short. Not your wicket. Nice, though."],

legbye:["Off the pad, and they run a leg bye. Not on your figures.","Hits the pad, rolls away, they jog one. A leg bye."],
legbyes:["Off the pad to fine leg. Leg byes. Not your runs, technically.","Leg byes. The pad is having a better day than the bat."],
bye:["Past the bat, past the keeper. A bye. You glare at the gloves.","Through to nobody. A bye. The keeper raises a glove in apology."],
byes:["Beat the bat and the keeper. Byes. Your figures don't mind.","Byes. The total goes up. Your figures stay put."]
};
var VAR_LINES={
yorker_dot:["Yorker on the toes. {batter} just digs it out.","Right in the blockhole. Nothing doing.",
"Full, fast, at the toes. {He} jams the bat down just in time.","Dug out. Just. You'll aim an inch fuller next time.",
"On the base of the bat. {He} survives. You don't blink.","A yorker. {He} stabs at it and it squirts back to you.",
"Toe-crusher. {batter} hops and blocks. No run.","Into the blockhole, and {he} can only squeeze it out. Good ball."],
wideyorker_dot:["Wide yorker. {He} reaches. {He} reaches some more. Nothing.","Full and wide. {His} bat arrives too late.",
"Wide of off and on the crease. {He} can't get at it.","Full, wide, and out of reach. No run in it.",
"Tucked away on the wide line. {He} can only watch.","{He} stretches for it and gets nothing. The field didn't move.",
"Right on the wide line, at the toes. Nothing doing.","A wide yorker {he} can't reach. You walk back very calm."],
slower_wicket:["The slower ball! {He} was through the shot before the ball was.","Took the pace off, took the wicket.",
"Off-pace, and {he}'s through the shot too soon. Gone.","The change of pace does {him}. {He} played at a ball not yet there.",
"Slower ball, early swing, easy wicket. Your secret is out.","{He} waited, but not long enough. The slower one gets {him}."],

knuckle_wicket:["The knuckleball. It dipped, {he} didn't wait. Out.","No spin, no pace, and {he} was through the shot early. Gone.",
"It floated, it dropped, {he} swung at where it was. Out.","Off the knuckles. {He} read a full toss. It wasn't one.",
"The knuckleball dies on {him}. {He} has played far too soon.","Slow out of the hand and dipping late. {He} is done."],
wobble_wicket:["The wobble seam nips away. {He} follows it. Out.","Seam all over the place, and it found the edge. Gone.",
"It landed on the seam and went the other way. Out.","Scrambled seam, straight line, and {he} misjudged which way. Gone.",
"Full pace, the seam wobbling, and it jagged off the pitch. Out.","A wobble seam on a green one. {He} played for straight. Out."],
cutter_wicket:["The cutter grips, {he}'s early, and {he}'s gone.","Rolled the fingers over it. It stopped. {He} didn't.",
"It grips off the surface and {he}'s done for pace. Out.","The cutter stops on {him}. {He}'s through it. Gone.",
"Fingers over the seam, the ball holds up, {he}'s out.","Off the pitch slower than {he} wanted. You'll take it."],
bouncer_wicket:["The bouncer does it. {He} hooked, and the hook was a mistake.","Short and quick. {He} took it on and lost.",
"The bouncer climbs and {he} can't keep it down. Out.","{He} hooks, it goes up, it comes down in hands. Your plan.",
"Banged in, top edge, gone. You walk back like you meant it.","{He} couldn't leave the short one alone. You knew {he} couldn't.",
"Short and fast. {He} took it on and it went straight up. Out.","Too quick for the hook. {He} got the top of the bat. Gone."],
wrong_wicket:["The wrong 'un! {He} played for turn that went the other way.","It turned the other way. {He} was beaten all ends up.",
"The googly. {He} read leg-spin. It wasn't.","Out of the back of the hand, the other way. {He}'s done.",
"{He} played for turn away. It came back in. Gone.","The wrong 'un, and {he}'s nowhere near reading it. Out."],
arm_wicket:["The arm ball. {He} played for turn. There was no turn.","Straight on with the arm. {He}'s still waiting for it to spin.",
"No turn, all skid. {He} played the spin that wasn't there.","The arm ball goes straight on, and {he} is gone.",
"{He} played for turn. You bowled {him} straight. Out."],
flipper_wicket:["The flipper skids on. {He} went back. It stayed low.","Flipper. Low, quick, and gone before {he} could blink.",
"Skidded through, low and quick. {He} went back too late.","The flipper hurries on and {he}'s beaten for pace. Gone.",
"It stayed low off the pitch. {He} never got the bat down."],
topspin_wicket:["The top-spinner dips and kicks. {He}'s had it.","Over-spin, extra bounce, one very confused batter.",
"Dip, bounce, and {he}'s caught on the crease. Out.","It kicked off the pitch. {His} shot was a guess. Wrong guess.",
"Extra bounce off the top-spinner. {He}'s done."],

after_six:["{He} hit you for six. The next one sent {him} off.","The ball after the six. You got your own back.",
"Six last ball, wicket this ball. You'll take that trade.","That's the answer to the six. It took you one ball.",
"You took the six on the chin, then took the wicket.","From six to out in one ball. The six is already forgotten."],
setup_wicket:["The set-up pays off. Three balls of plotting, one walk off.","Set {him} up, knocked {him} over. You'll call it a plan now.",
"Three balls of patience, then the one {he} wasn't ready for.","You moved {him}, you moved {him}, then you got {him}. Plan complete.",
"The set-up was slow. The wicket was quick.","{He} was thinking about the last one. This one got {him}."],
weak_wicket:["Right in {his} weak spot. You'd done your homework.","Found the weakness. {He} knew. Now everyone knows.",
"Straight at the gap in {his} game. Out.","You bowled to {his} weakness and it held up its end.",
"The scouting report said that. The scouting report was right."],
beaten_setup:["Past {him}. That's the one you've been building to.","Played for the other one. Beaten all ends up.",
"Set up and beaten. That one was a long time coming.","{He} was waiting for the other one. You bowled this one.",
"Past the bat, and you can see {him} thinking. Good."],
reverse_wicket:["Reverse swing! It tailed in late and {he} wasn't there.","The old ball tails in late.",
"The old ball swings late and the wrong way. {He}'s gone.","Reverse swing does the work. You just aimed it.",
"It shapes in at the last moment. Too late for {him}."],
beamer:["Beamer. It slipped. You apologise with both hands.","Full toss at {his} chest. No ball. You inspect your fingers.",
"It slipped out at head height. You raise both hands. No ball.","Above the waist on the full. You apologise immediately.",
"A beamer. You didn't mean it. You say so twice."],
fulltoss:["Full toss. It slipped out. {batter} says thank you very much.","A full toss. You'd like that one back, please.",
"A gift at waist height. {batter} accepts gratefully.","No bounce, no trouble for {him}. You look at your hand.",
"The full toss is put away. You'd blame the ball, if you could.","It never pitched. {He} never worried. Runs."],
overstep:["Overstepped. Your front foot wanted it more than you did.","You were over the line. Effort is not the same as pace.",
"Your heel landed over the line. The umpire noticed.","Over the crease by a shoe. The umpire holds out an arm.",
"Front foot over. You'll mark your run-up again.","Too far over the line. That one won't count against {him}.",
"All that run-up, and your front foot lands over the line.","Over the crease by a few centimetres. The umpire had a perfect view.",
"Your front foot needs to stay behind the line. It didn't.","An extra run for nothing. You count your steps on the way back."],
bouncers:["Another bouncer: the umpire has counted. No ball.","One bouncer too many. The umpire holds up a finger. No ball.",
"That's one bouncer over the limit. The umpire calls it.","The umpire was counting. You weren't. No ball.",
"Too many short ones in the over. Called no ball."],
miss_boundary:["The release went early and so did the ball. Boundary.","Slipped out of the hand. {batter} said thank you.",
"It came out wrong, and it went to the rope.","A bad release, a grateful batter, a boundary.",
"You lost it out of the hand. {He} didn't lose it at all."],

feather_wicket:["Late away, the faintest feather, and the keeper has it.","It left {him} late. A tickle. Gone.",
"Nipped away off the seam and kissed the edge. Out.","The faintest sound, and the keeper's gloves close. Gone.",
"Late movement, a whisper of an edge, a catch. You knew.",
"Just a touch off the edge, and the keeper does the rest.","It moved away late. {He} followed it and found the keeper.",
"A tiny edge, a loud appeal from the keeper, and {he} is walking."],
slip_wicket:["Thick edge, flying to slip, and {fielder} holds it.","Found the edge. The cordon did the rest.",
"Edged, and the slip cordon does the rest. Out.","{fielder} at slip makes it look easy. It wasn't.",
"The edge flies to the cordon, and it sticks. Gone."],
bat_pad_wicket:["Bat, pad, and the close {own.man|fielder} gobbles it up.","Off the inside edge, onto the pad, into the hands. Out.",
"Off bat and pad and into the hands close in. Out.","It pops up off the pad, and the close fielder takes it.",
"Bat, pad, catch. The close {own.men|fielders} earned that one."],
glove_wicket:["It climbed on {him}, took the glove, and it is held.","Spat off a length into the gloves. Gone.",
"Off the glove and taken. {He} had nowhere to go.","It reared up, hit the glove and went to hand. Out.",
"The ball found {his} glove before {his} bat. Caught."],
top_edge_wicket:["Top edge! It goes up, up, and it comes down to {fielder}.","Hurried on the hook. Skied. Taken.",
"A top edge goes miles up. {fielder} waits under it. Taken.","{He} went for the pull and got the top edge. Gone.",
"Up off the top edge, and down into safe hands."],
gate_wicket:["Through the gate! It came back and {he} was nowhere.","Bat and pad, and the ball went between them. Timber.",
"Between bat and pad and into the stumps. {He} never saw it.","The gap between bat and pad was enough. Timber.",
"In through the gate. You allow yourself a quiet smile.",
"It came back in, through the gap, and into the stumps. Gone.","{He} drove at it. It nipped back and hit the stumps.",
"Bat and pad were too far apart. The ball fit right through."],
edge_dot:["Edged. It dies in front of the cordon.","Off the edge, along the ground to gully. Close.",
"Inside edge, onto the pad. {He} has no idea where it went.","Edged, but it falls short of the slips. So close.",
"A thick edge into the ground. No run, no catch.","Off the edge and down at {his} feet. {He} breathes out."],
edge_runs:["Thick edge, past gully for runs. You look at your fingers.","Edged, wide of the cordon. Runs off the edge.",
"Off the edge and into a gap. Runs, and no thanks to the bat.","Edged for runs. You hold your head for a second.",
"The edge beats the slips and runs away. You sigh."],
beaten_late:["Moved late and beat the bat. Nothing you can do.","Seamed away off the deck. Past the edge.",
"It moved off the pitch and beat the edge. Unplayable.","Late movement, and {his} bat chases air.",
"Swung away late. {He} followed it. Missed it."],
beaten_gate:["Jagged back through the gate. Missed the off bail.","Nipped in between bat and pad. So close.",
"Back in through the gap. The stumps survive, somehow.","It jags back and misses everything. You hold your head.",
"Through bat and pad. The off bail lives to fight on."],
dive_missed:["Edged, and the dive at slip is just too short.","A full-length dive, fingertips, no catch.",
"A dive, a stretch, no catch. You clap the effort anyway.","Just out of reach. The fielder lies there for a moment.",
"The edge flies wide of the dive. So close."],



maiden:["A maiden. The batters spent a whole over going nowhere.","Six balls, no runs. A maiden, and the run rate just went down.",
"That's a maiden. {He} hasn't scored a run off the whole over.","Maiden over. Six dots on the scoreboard, and all of them yours.",
"Nothing off the over. A maiden. Your captain loves you for that.","A maiden. {batter} couldn't get one away all over.",
"Six balls, six dots. That's a maiden, and the crowd claps it.","A maiden over. You'd frame that scorecard if you could."],

hat_ball:["On a hat-trick. Two in two, and the whole ground is watching you.","Hat-trick ball. Every fielder wants to stand close for this one.",
"Two wickets in two balls. One more and it's a hat-trick.","On a hat-trick. Deep breath. Same run-up. Same plan.",
"Hat-trick ball. {batter} would love a quiet one. Tough luck.","Two in two. The crowd is on its feet before you even run in.",
"On a hat-trick. You try to look calm. Your hands are not calm.","Hat-trick ball. Even the keeper has stopped talking."],

yorker_wicket:["The yorker lands right on the toes. {He} never got the bat down.","Full, fast and straight. {His} bat came down a moment too late.",
"In the blockhole, and {batter} is beaten. The perfect yorker.","A toe-crusher, dead straight. No time to react, no way back.",
"Right where you aimed it, at the toes. {He} has to go.","That yorker was too good. {batter} knew it straight away.",
"{He} expected a length ball. {He} got a yorker, and a walk off.","Perfect line, perfect length: a yorker {he} could not dig out."],

bouncer_hurry:["The bouncer hurries {him}. {He} is late, and lucky.","Quicker than {he} expected. The pull shot never really started.",
"Up at the badge, and {he} is late on it. Point made.","That one hurried {him}. {He} is shaking {his} head at the speed.",
"Short and quick. {He} was late on it by a long way.","The bouncer climbs fast. {He} is late, and glad to survive it.",
"{batter} went to hook and was nowhere near in time.","Too quick for the hook. {He} survives it, just."]
};


function cheekyLine(a,br,names,rng){
var c=a.contact,CM=TC.Commentary;
if(!c|| !c.aiShot|| !c.cheeky|| !CM|| !CM.LINES||br.extrasType==='wide'||br.extrasType==='noball'||a.freeHit)return null;
var how=br.dismissal?br.dismissal.how:null,kind;
if(how)kind=how==='run_out'?null:how==='bowled'||how==='lbw'||how==='played_on'?'bowled':how==='stumped'?'stumped':'caught';
else kind=br.boundary===6?'six':br.boundary===4?'four':(br.runs|0)>0?'runs':'dot';
var list=kind?CM.LINES['adv_'+c.cheeky+'_'+kind]:null;
list=(list||[]).filter(function(t){return!/\{bowler|\{batter\./.test(t);});
var t=pick(list,rng);
return t?fill(t,names):null;
}
var recent=[];
function fill(t,n){
return t.replace(/\{batter\}/g,n.batter||'the batter').replace(/\{fielder\}/g,n.fielder||'the fielder');
}
function pick(list,rng){
if(!list|| !list.length)return null;
for(var tries=0;tries<4;tries++){
var s=list[Math.floor(rnd(rng)*list.length)];
if(recent.indexOf(s)<0||tries===3){recent.push(s);if(recent.length>10)recent.shift();return s;}
}
return list[0];
}
function nameOf(p){return!p?'':typeof p==='string'?p:p.short||p.name||'';}
function categoryFor(a){
var br=a.ballResult||{};
if(br.dismissal&&(br.dismissal.how==='stumped'||br.dismissal.how==='run_out')&&br.extrasType!=='noball'&& !a.freeHit)return br.dismissal.how;
if(TC.Commentary&&TC.Commentary.categoryFor){try{return TC.Commentary.categoryFor(a);}catch(e){}}
if(br.extrasType)return br.extrasType==='wide'?'wide':'noball';
if(br.dismissal)return br.dismissal.how==='bowled'||br.dismissal.how==='lbw'?br.dismissal.how:'caught';
if(br.boundary===6)return'six';
if(br.boundary===4)return'four';
var runs=br.runs|0;
return runs>=3?'runs3':runs===2?'runs2':runs===1?'runs1':'dot';
}


function afterSixHere(a){
var m=a&&a.match,ev=a&&a.events||[],C0=TC.Commentary;
if(!m|| !C0||typeof C0.afterSix!=='function')return false;
var chips=ev.indexOf('over_complete')>=0&&m.overs&&m.overs.length?m.overs[m.overs.length-1]:m.thisOver;
return C0.afterSix(chips,a.ballResult,true);
}


function maidenDone(a){
var ev=a.events||[],m=a.match,ov=m&&m.overs&&m.overs.length?m.overs[m.overs.length-1]:null;
if(ev.indexOf('over_complete')<0|| !ov||ov.length<6)return false;
for(var i=0;i<ov.length;i++)if(ov[i]!=='\u2022')return false;
return true;
}


function momentLine(kind,rng,batter){
var pool=kind==='hat_ball'?VAR_LINES.hat_ball:null;
if(!pool)return null;
return pron(fill(pick(pool,rng||Math.random),{batter:nameOf(batter)}),batter,null);
}

function lineSpecial(a,br,cat){
var c=a.contact||{},p=a.play||{},ek=c.edgeKind||null,edged= !!(c.edge&&c.edge!=='none');
var by=p.catchBy?p.catchBy.id:null,out= !!(br.dismissal&&cat!=='free_hit_saved'&&br.extrasType!=='noball');
if(out){
if(ek==='bat_pad'&&by)return VAR_LINES.bat_pad_wicket;
if(ek==='glove'&&by)return VAR_LINES.glove_wicket;
if(c.edge==='top'&&by)return VAR_LINES.top_edge_wicket;
if(edged&&by==='keeper'&&ek==='thin')return VAR_LINES.feather_wicket;
if(edged&&(by==='slip'||by==='slip2'||by==='gully'))return VAR_LINES.slip_wicket;
if(c.beaten==='inside'&&(br.dismissal.how==='bowled'||br.dismissal.how==='lbw'))return VAR_LINES.gate_wicket;
return null;
}
if(br.extrasType||(br.byes|0)>0)return null;
if(edged&&c.connected&&p.dives&&p.dives.length&& !br.boundary)return VAR_LINES.dive_missed;
if(edged&&c.connected&& !br.boundary)return(br.runs|0)>0?VAR_LINES.edge_runs:VAR_LINES.edge_dot;
if(!c.connected&&c.beaten==='outside')return VAR_LINES.beaten_late;
if(!c.connected&&c.beaten==='inside')return VAR_LINES.beaten_gate;
return null;
}
function commentary(a){
a=a||{};
var rng=a.rng||Math.random;
var cat=categoryFor(a);
var names={batter:nameOf(a.batter),fielder:nameOf(a.fielder)};
var br=a.ballResult||{};


var ckl=cheekyLine(a,br,names,rng);
if(ckl)return pron(ckl,a.batter,{fielder:a.fielder||names.fielder});
var lb=lastBuilt&&(!a.variation||specOf('medium',a.variation).id===lastBuilt.variation||a.variation===lastBuilt.variation)?lastBuilt:null;
var meta=lb?lb.meta:null,dn=lb?lb.duel:null,v=a.variation==='wrong'?'googly':a.variation;
var special=null;
if(br.extrasType==='noball'&&meta&&meta.nbWhy)special=VAR_LINES[meta.nbWhy==='beamer'?'beamer':meta.nbWhy==='bouncers'?'bouncers':'overstep'];
else if(br.dismissal&&cat!=='free_hit_saved'){
if(afterSixHere(a))special=VAR_LINES.after_six;
else if(dn&&dn.setup)special=VAR_LINES.setup_wicket;
else if(dn&&dn.weak)special=VAR_LINES.weak_wicket;
else if(v==='slower')special=VAR_LINES.slower_wicket;
else if(v==='knuckle')special=VAR_LINES.knuckle_wicket;
else if(v==='wobble')special=VAR_LINES.wobble_wicket;
else if(v==='offcutter'||v==='legcutter')special=VAR_LINES.cutter_wicket;
else if(v==='bouncer')special=VAR_LINES.bouncer_wicket;
else if(v==='googly'||v==='carrom')special=VAR_LINES.wrong_wicket;
else if(v==='arm')special=VAR_LINES.arm_wicket;
else if(v==='flipper')special=VAR_LINES.flipper_wicket;
else if(v==='topspin')special=VAR_LINES.topspin_wicket;
else if(v==='yorker'&&meta&&meta.f&&meta.f.sw< -0.1)special=VAR_LINES.reverse_wicket;
else if((v==='yorker'||v==='wideyorker')&&(br.dismissal.how==='bowled'||br.dismissal.how==='lbw'))special=VAR_LINES.yorker_wicket;
}else if(!br.extrasType&& !(br.runs|0)&& !(br.byes|0)&&maidenDone(a))special=VAR_LINES.maiden;
else if(cat==='beaten'&&dn&&dn.setup)special=VAR_LINES.beaten_setup;
else if((v==='bouncer'||(meta&&meta.bouncer)||(a.contact&&a.contact.bouncer))&& !br.extrasType&& !(br.runs|0)&& !(br.byes|0)&&a.contact&&a.contact.shot&&
a.contact.anim!=='duck'&&cat!=='duck'&&cat!=='leave'&&cat!=='test_leave')special=VAR_LINES.bouncer_hurry;
else if(v==='yorker'&&cat==='dot')special=VAR_LINES.yorker_dot;
else if(v==='wideyorker'&&(cat==='dot'||cat==='leave'||cat==='beaten'))special=VAR_LINES.wideyorker_dot;
else if(meta&&meta.fullToss&& !br.extrasType&&(br.boundary||(br.runs|0)>0))special=VAR_LINES.fulltoss;
else if(br.boundary&&a.grade==='miss')special=VAR_LINES.miss_boundary;
if(!special)special=lineSpecial(a,br,cat);
var line=special&&rnd(rng)<(br.extrasType==='noball'||(dn&&dn.setup)||special===VAR_LINES.maiden||special===VAR_LINES.after_six?0.85:0.6)?pick(special,rng):null;
if(!line)line=pick(LINES[cat]||LINES.dot,rng);


return pron(fill(line,names),a.batter,{fielder:a.fielder||(TC.Pron&&TC.Pron.womenGame&&TC.Pron.womenGame()?'f':names.fielder)});
}








var SHU_LINES={
indipper:{
bowled:['Two {build} drew {him} across. The {spring} took the stumps.','Two left {him} outside off. The third came back. {He} did not.',
'{He} covered the away ones twice. Nobody covered the stumps.'],
lbw:['Two {build} drew {him} across. The {spring} hit {him} in front.','Two shaped away. The third shaped back into {his} pad.',
'{His} feet followed the first two. The {spring} found them.'],
gate:['Two {build} drew {him} across. The {spring} beat the defence.','Two went away and {he} followed them. The third came home.'],
any:['Away twice, then back in. {He} was still playing the first two.','Two {build}. {He} was ready for a third. It came back.']
},
away:{
behind:['In, in, then away. {He} followed it all the way to the keeper.','Two came into {him}. The {spring} went to the keeper.'],
slips:['In, in, then away. The edge flew to the cordon.','Two into the pads, then one away. The slips said thank you.'],
edge:['Two {build} drew {him} to leg. The {spring} found the edge.','Two at the pads, then one shaped away. The edge did the rest.'],
any:['Two came into {him}. {He} got used to it. The third left {him}.','{He} played the {build} well. The {spring} played {him}.']
},
pushback:{
bowled:['Two {build} pushed {him} back. The {spring} found {him} there.','Back, back, then the full one. {His} feet never came forward.'],
lbw:['Two {build} pinned {him} back. The {spring} pinned {him} in front.','Back on {his} heels twice. The {spring} hit {him} on the toe.'],
any:['Two {build} had {him} on the back foot. The full one did not.','{He} waited for a third short one. The {spring} had other plans.',
'{He} was ready for another short one. It never came.']
},
changeup:{
caught:['Two quick ones set {his} clock. The {spring} stopped it.','Two at full pace, then nothing on it. {He} chipped it up.'],
bowled:['Two quick ones, then the {spring}. Early on it, and bowled.','Quick, quick, then slow. {He} finished the shot. The ball had not.'],
any:['{He} was through the shot before the {spring} got there.','Two quick ones, then the {spring}. {He} was early on it.',
'{He} timed two quick ones. The slow one timed {him}.']
},
hurry:{
gate:['{He} was set for the slow one. The quick one was through {him}.','Two {build}, then the real pace. Through {him}.'],
any:['Two {build} slowed {him} down. The quick one did not wait.','Two off-pace balls, then the real pace. {He} was late.']
},
straight:{
bowled:['{He} left two outside off. {He} left the third too. It was hitting.','{He} shouldered arms twice and was right. Not the third time.'],
lbw:['Two good leaves. The third came at {him} and hit the pad in front.'],
any:['Two to leave, then one to play. {He} picked the wrong one.','Two left alone. The straight one was not for leaving.']
},
bait:{
edge:['Two left alone, then a little fuller. The drive found the edge.','{He} left two. The third asked for the drive. {He} edged it.'],
any:['{He} left two. The fuller one asked {him} to drive. {He} did.','Patient for two balls. The third was too tempting.',
'Two outside off to leave. The third was there to drive, and {he} did.']
},
noturn:{
bowled:['Two turned past {him}. The third went straight on and hit the stumps.','Turn, turn, then nothing. {He} was still playing the turn.'],
lbw:['Two spun away. {He} played for a third. It went on into the pad.'],
any:['{He} played for turn twice and was right. Not the third time.','Two turned. {He} was ready for the third to turn. It did not.']
},
wrongway:{
stumped:['Two turned one way, the third the other. {He} was out of {his} ground.'],
any:['Two turned one way. The {spring} went the other, and {he} was gone.','{He} had the stock ball worked out. The {spring} had {him}.',
'Two the same way, then one the wrong way. Wrong for {him}.']
},
quickone:{
any:['Two tossed up slowly. The {spring} hurried through {him}.','Flight, flight, then the dart. {He} was still waiting for the flight.',
'{He} got used to the loop. The flat one beat {him} for pace.']
},
weak:{
short:['Two short balls and {he} wanted the third. {He} got it. Out.','{He} cannot leave the short one. Third time, {he} paid for it.'],
channel:['Outside off is {his} trouble. Three balls there told everyone.','Twice outside off. The third time {he} could not leave it.'],
full:['Full and straight was the gap. The third one went through it.','Twice full at the stumps. The third one finished the job.'],
swing:['The late movement troubled {him} twice. The third time it won.','Twice it moved late. {He} was ready for it. {He} was not.'],
spin_away:['Spin away from {him}, three times. The third one was too good.'],
spin_in:['Spin into {him} was the gap. The third one went through it.'],
pace_off:['{He} cannot wait for the slow ones. The third one proved it.'],
wide_full:['Full and wide was {his} blind spot. The third one found it.'],
any:['You found {his} weak spot. Twice to prove it. Once to finish it.','{His} weakness was on the board. You bowled at it until {he} went.']
}
};

var BUILD_WORD={outswing:'away-swingers',inswing:'inswingers',offcutter:'off-cutters',legcutter:'leg-cutters',bouncer:'bouncers',
yorker:'yorkers',wideyorker:'wide yorkers',slower:'slower balls',flight:'flighted ones',knuckle:'knuckleballs',wobble:'seamers'};
var BUILD_STOCK={indipper:'going away',away:'coming in',pushback:'short ones',changeup:'quick ones',hurry:'slower ones',
noturn:'turning ones',wrongway:'turning ones',quickone:'slow ones',straight:'balls',bait:'balls',weak:'balls'};
var SPRING_WORD={inswing:'inswinger',outswing:'outswinger',offcutter:'off-cutter',legcutter:'leg-cutter',yorker:'yorker',
wideyorker:'wide yorker',slower:'slower ball',knuckle:'knuckleball',wobble:'wobble seam',bouncer:'bouncer',flight:'flighted one',arm:'arm ball',
quicker:'quicker one',carrom:'carrom ball',googly:'googly',topspin:'top-spinner',flipper:'flipper'};
var SPRING_STOCK={indipper:'one coming back',away:'one going away',pushback:'full one',changeup:'slower one',hurry:'quick one',
straight:'straight one',bait:'fuller one',noturn:'straight one',wrongway:'other one',quickone:'quicker one'};
var shuRecent=[];




function setHimUp(fo,rng){
if(!fo|| !fo.wicket|| !fo.trap)return null;
var L=SHU_LINES[fo.trap]||{},pool=[];
var keys=fo.trap==='weak'?[fo.weak,'any']:[fo.kind,fo.out,'any'];
keys.forEach(function(k){if(k&&L[k])pool=pool.concat(L[k]);});
if(!pool.length)pool=SHU_LINES.weak.any;
var build=BUILD_WORD[fo.bv]||BUILD_STOCK[fo.trap]||'balls',spring=SPRING_WORD[fo.v]||SPRING_STOCK[fo.trap]||'next one';
pool=pool.map(function(s){return pron(s.replace(/\{build\}/g,build).replace(/\{spring\}/g,spring),fo.g||'m');});
var fresh=pool.filter(function(s){return shuRecent.indexOf(s)<0;});
var list=fresh.length?fresh:pool,line=list[Math.floor(rnd(rng)*list.length)%list.length];
shuRecent.push(line);
if(shuRecent.length>10)shuRecent.shift();
return{title:pron('SET {HIM} UP!',fo.g||'m'),line:line};
}

function builtWith(hist,trapId){
var t=TRAP_BY[trapId];
if(!t)return null;
var n={},best=null;
hist.slice(-(t.w||3)).filter(decent).filter(t.b).forEach(function(e){n[e.v]=(n[e.v]||0)+1;if(!best||n[e.v]>n[best])best=e.v;});
return best;
}




function focusWanted(fm,style,choice,charges,o){
if(!(charges>0)|| !fm|| !choice)return false;
var ts=null;
try{ts=trapState(fm,style,choice.variation,choice.target);}catch(e){ts=null;}
if(ts&&ts.armed)return true;
return!!(o&&o.spend);
}

TC.BowlMode={
TUNING:TUNING,LINES:LINES,VAR_LINES:VAR_LINES,SETUPS:SETUPS,FIELDS:FIELDS,COACH:COACH,COACH_SWIPE:COACH_SWIPE,SWIPE_CARD:SWIPE_CARD,WEAK:WEAK,STRONG:STRONG,

FOCUS_T:FOCUS_T,TRAPS:TRAPS,WEAK_OUT:WEAK_OUT,SHU_LINES:SHU_LINES,trapFor:trapFor,trapState:trapState,
SHU_WORDS:{BUILD_WORD:BUILD_WORD,BUILD_STOCK:BUILD_STOCK,SPRING_WORD:SPRING_WORD,SPRING_STOCK:SPRING_STOCK},
outFamily:outFamily,setHimUp:setHimUp,focusWanted:focusWanted,quickBall:quickBall,
kindOf:kindOf,spinKind:spinKind,styleOf:styleOf,typeOf:typeOf,armOf:armOf,
variations:variations,variation:variationPublic,
defaultTarget:defaultTarget,clampTarget:clampTarget,engineTarget:engineTarget,wideRisk:wideRisk,
expectedTurn:expectedTurn,scatter:scatter,lineAt:lineAt,pitchFor:pitchFor,motion:function(style,id,ratings,cx,effort){return motion(style,specOf(style,id),ratingsOf(ratings),cx,effort);},
meter:meter,grade:grade,effortOf:effortOf,lastGrade:function(){return lastGrade;},

FEEL:FEEL,feelOf:function(r){return feelOf(ratingsOf(r));},
context:context,conditions:conditions,energy:energy,spellOf:spellOf,build:build,simDuel:simDuel,
profile:profile,zonesOf:zonesOf,setupFor:setupFor,duel:duel,duelPreview:duelPreview,
field:field,setField:setField,fieldFor:fieldFor,fieldNow:fieldNow,hand:hand,handField:handField,playField:playField,powerplay:powerplay,enginePreset:enginePreset,side:side,setSide:setSide,
plans:plans,last:last,lastBall:function(){return lastBuilt;},info:info,spellMap:spellMap,overJustEnded:overJustEnded,
bouncerLimit:bouncerLimit,log:logOf,settle:settle,shownR:shownR,weakKnown:weakKnown,
coach:coach,botChoice:botChoice,botTap:botTap,unlockNews:unlockNews,unlockCard:unlockCard,

bowlOutBall:bowlOutBall,weatherNow:weatherNow,
describe:describe,speedText:speedText,facedText:facedText,facedName:facedName,FACED:FACED,figures:figures,commentary:commentary,categoryFor:categoryFor,


diffBowl:diffBowl,fieldK:fieldKOf,momentLine:momentLine,


memoryOf:memoryOf,memoryHist:memoryHist,inSlot:inSlot,


STYLE:STYLE,STYLE_IDS:STYLE_IDS,batterStyle:batterStyle,


SQUEEZE:SQUEEZE,SQUEEZE_TEXT:SQUEEZE_TEXT,batNudge:batNudge,

CHEEKY:CHEEKY,cheekyNudge:cheekyNudge,fineUp:fineUp,closeMen:closeMen,
squeezeOf:function(fm,inn,st,sty){
inn=inn||currentInn(fm);st=st||striker(inn);
return squeezeOf(fm,inn,st,sty!==undefined?sty:st&&st.player?batterStyle(st.player,orderOf(inn,st)):null);
}
};
})(typeof window!=='undefined'?window:globalThis);
