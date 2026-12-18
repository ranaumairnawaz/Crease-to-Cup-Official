
































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var TUNING={
scale:1,

helmetBye:{TEST:0.003,ODI:0.002,T20:0.002,T10:0.002},

helmetThrow:{TEST:0.00002,ODI:0.00001,T20:0.000008,T10:0.000008},

fake:0.000004,

home:{T20:0.986,T10:0.986,ODI:0.986,TEST:0.985},
noCrowd:{school:1,club:1,academy:1}
};
var PEN=5;

function hash(s){
var U=TC.Util;
if(U&&U.hashString)return U.hashString(String(s))>>>0;
var h=2166136261;
s=String(s);
for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}
return h>>>0;
}
function u01(seed,tag,a,b){
var h=hash('small:'+tag+':'+((seed>>>0)||0)+':'+(a|0)+':'+(b|0));
h=Math.imul(h^(h>>>16),0x45d9f3b)>>>0;
h=Math.imul(h^(h>>>16),0x45d9f3b)>>>0;
return((h^(h>>>16))>>>0)/4294967296;
}
function chance(p){return Math.min(1,Math.max(0,p*(TUNING.scale>0?TUNING.scale:0)));}
function fmtKey(f){var k=f?String(f).toUpperCase():'';return k==='TEST'||k==='ODI'||k==='T10'?k:'T20';}
function isCareer(fm,pl){return!!(pl&&fm&&fm.playerId!==null&&fm.playerId!==undefined&&pl.id===fm.playerId);}
function upper(s){return String(s||'').toUpperCase();}


var LINES={
helmet:[
'It hits the helmet behind the keeper. The umpire taps his shoulder: five penalty runs to {team}.',
'Straight into the spare helmet on the ground. That is five penalty runs to {team}, and the umpire signals it.',
'Clunk. The helmet behind the keeper. The umpire taps his shoulder: five penalty runs to {team}.'
],
fake:[
'He pretends to throw, to fool the batters. That is not allowed: five penalty runs to {team}.',
'A fake throw from the fielder. The umpire taps his shoulder: five penalty runs to {team}, and the ball does not count.'
]
};
function teamName(t){return t?String(t.name||t.short||t.id||'the batting side'):'the batting side';}
function penLine(kind,team,seed,n){
var L=LINES[kind]||LINES.helmet;
return L[Math.floor(u01(seed,'pl:'+kind,n,0)*L.length)%L.length].replace('{team}',teamName(team));
}





function penaltyBall(fm,inn,ball){
if(!fm|| !inn|| !ball|| !ball.ballResult||inn.mode==='superover'||ball.rare)return null;
var br=ball.ballResult,c=ball.contact||{},p=ball.play,M=TC.Match;
if(!M||br.dismissal||br.penalty)return null;
var bw=M.currentBowler(inn);
if(bw&&isCareer(fm,bw.player))return null;
var seed=Number(fm.seed)||0,n=inn.deliveries|0,ino=inn.inningsNo|0,k=fmtKey(fm.format);
var team=fm.teams?fm.teams[inn.battingSide]:inn.battingTeam;
var legal= !br.extrasType;

if(legal&& !c.connected&&br.byes>0&&br.byesType==='bye'&&u01(seed,'hb',ino,n)<chance(TUNING.helmetBye[k])){
br.byes=0;delete br.byesType;
br.penalty=PEN;br.penaltyKind='helmet';
ball.pen={kind:'helmet',via:'bye',runs:PEN,line:penLine('helmet',team,seed,n)};
return ball.pen;
}
if(!p||p.result!=='runs'|| !p.throw||br.boundary|| !(br.runs>=1))return null;
var me=me0(fm,inn,p);

if(legal&&p.throw.toEnd==='striker'&&u01(seed,'ht',ino,n)<chance(TUNING.helmetThrow[k])){
br.penalty=PEN;br.penaltyKind='helmet';
ball.pen={kind:'helmet',via:'throw',runs:PEN,line:penLine('helmet',team,seed,n)};
return ball.pen;
}

if(legal&& !me&&br.runs<=2&&u01(seed,'fk',ino,n)<chance(TUNING.fake)){
br.penalty=PEN;br.penaltyKind='fake';br.legal=false;
ball.pen={kind:'fake',runs:PEN,line:penLine('fake',team,seed,n)};
return ball.pen;
}
return null;
}

function me0(fm,inn,p){
if(!p|| !p.chaser||fm.playerId===null||fm.playerId===undefined|| !TC.Match||typeof TC.Match.fieldingPlayers!=='function')return false;
try{
var ix=p.chaser.index,M=TC.Match,pl=ix=== -1?M.keeperPlayer(inn):ix=== -2?null:(M.fieldingPlayers(inn)||[])[ix];
return!!(pl&&isCareer(fm,pl.player||pl));
}catch(e){return false;}
}



function homeOf(fm){
if(!fm||(fm.home!=='A'&&fm.home!=='B'))return null;
if(fm.level&&TUNING.noCrowd[String(fm.level)])return null;
return fm.home;
}

function homeNudge(fm,inn,st,bw,extra){
var h=homeOf(fm);
if(!h|| !inn||inn.mode==='superover'||(extra&&(extra.superOver||extra.delivery||extra.choice)))return null;
if((st&&isCareer(fm,st.player))||(bw&&isCareer(fm,bw.player)))return null;
var k=TUNING.home[fmtKey(fm.format)]||1;
if(k===1)return null;
var m=inn.battingSide===h?k:1/k;
return{sigma:m,mis:m};
}

function mergeNudge(a,b){
if(!b)return a;
if(!a)return b;
var o={};
for(var key in a)if(Object.prototype.hasOwnProperty.call(a,key))o[key]=a[key];
o.sigma=(typeof a.sigma==='number'&&a.sigma>0?a.sigma:1)*b.sigma;
o.mis=(typeof a.mis==='number'&&a.mis>0?a.mis:1)*b.mis;
return o;
}

function homeLine(fm){
var h=homeOf(fm),t=h&&fm.teams?fm.teams[h]:null;
if(!t)return null;
return'HOME CROWD · A SMALL EDGE TO '+upper(t.name||t.short||t.id);
}


function homeWords(level,home,neutral){
if(neutral||typeof home!=='boolean'||(level&&TUNING.noCrowd[String(level)]))return null;
return home?'HOME CROWD · A SMALL EDGE TO YOUR SIDE':'AWAY · A SMALL EDGE TO THE HOME SIDE';
}

TC.SmallRules={
TUNING:TUNING,PEN:PEN,LINES:LINES,
penaltyBall:penaltyBall,penLine:penLine,
homeOf:homeOf,homeNudge:homeNudge,mergeNudge:mergeNudge,homeLine:homeLine,homeWords:homeWords,u01:u01
};
})(typeof window!=='undefined'?window:globalThis);
