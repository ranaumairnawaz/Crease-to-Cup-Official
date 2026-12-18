







































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var RULE={
comp:'tpl',named:5,lastOver:14,minOvers:10,
margin:{bat:7,bowl:6,sheet:7,desig:6},
use:0.95,
collapse:{wickets:3,overs:6},



agg:0.08,chase:0.5,
intent:0.012,power:0.025,






me:0.75
};
var DESIG={comp:'bbf'};

function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function compId(c){return c&&typeof c==='object'?String(c.id||c.compId||''):String(c||'');}
function women(o){return!!o&&(o.g==='f'||o.women===true);}


function applies(o){
if(!o)return false;
var c=compId(o.competition!==undefined?o.competition:o.comp);
if(c!==RULE.comp||women(o)||o.so)return false;
if(o.format&&o.format!=='T20')return false;
if(o.overs!==undefined&&o.overs!==null&&num(o.overs,20)<RULE.minOvers)return false;
return true;
}

function designated(o){
if(!o)return false;
var c=compId(o.competition!==undefined?o.competition:o.comp);
if(c!==DESIG.comp||women(o)||o.so)return false;
if(o.format&&o.format!=='T20')return false;
return true;
}
function leagueOf(comp){
var PD=TC.ProData,c=compId(comp);
var L=PD&&PD.LEAGUES?PD.LEAGUES.filter(function(x){return x.id===c;})[0]:null;
return L||null;
}
function capOf(comp){var L=leagueOf(comp);return L&&typeof L.overseas==='number'?L.overseas:4;}
function hostOf(comp){var L=leagueOf(comp);return L&&L.host?L.host:'IND';}


var KEYS=['timing','power','placement','vsPace','vsSpin','temperament','accuracy','pace','movement','variation','stamina','catching'];
function rt(r,k){return num(r&&r[k],40);}
function batOf(r){return 0.3*rt(r,'timing')+0.2*rt(r,'power')+0.1*rt(r,'placement')+0.15*rt(r,'vsPace')+0.15*rt(r,'vsSpin')+0.1*rt(r,'temperament');}
function bowlOf(r,spin){
if(spin)return 0.35*rt(r,'accuracy')+0.35*rt(r,'movement')+0.2*rt(r,'variation')+0.05*rt(r,'pace')+0.05*rt(r,'stamina');
return 0.33*rt(r,'accuracy')+0.27*rt(r,'pace')+0.25*rt(r,'movement')+0.1*rt(r,'variation')+0.05*rt(r,'stamina');
}
function bowlsRole(role){return role==='pace'||role==='spin'||role==='allrounder_pace'||role==='allrounder_spin';}
function spinStyle(style){return style==='offspin'||style==='legspin'||style==='spin';}

function rowOf(pl,o){
o=o||{};
var r=pl&&pl.ratings?pl.ratings:{};
var bowls=bowlsRole(pl&&pl.role)|| !!(pl&&pl.bowl&& !pl.partTime&&pl.role!=='batter'&&pl.role!=='keeper');
var id=pl?pl.id:null;
return{id:id,bat:Math.round(batOf(r)*10)/10,bowl:Math.round(bowlOf(r,spinStyle(pl&&pl.style))*10)/10,bowls:bowls,
spin:spinStyle(pl&&pl.style),keeper: !!(pl&&(pl.keeper===true||pl.role==='keeper')),
catching:rt(r,'catching'),
os: !!(pl&&pl.nation&&o.host&&String(pl.nation)!==String(o.host)),
protect: !!(pl&&(pl.isPlayer||pl.captain===true))|| !!(o.protect&&id!==null&&o.protect[id]),
can:true};
}


function osCount(xi,skipId){var n=0;xi.forEach(function(c){if(c.os&&c.id!==skipId)n++;});return n;}
function fifthBowl(xi,skipId){
var b=xi.filter(function(c){return c.id!==skipId&&c.bowls;}).map(function(c){return c.bowl;}).sort(function(a,b2){return b2-a;});
var all=xi.filter(function(c){return c.id!==skipId;}).map(function(c){return c.bowl;}).sort(function(a,b2){return b2-a;});
return b.length>=5?b[4]:all.length>=5?all[4]:0;
}
function inOk(c,out,xi,cap){
if(!c||c.used||c.gone)return false;
if(c.os&&osCount(xi,out.id)>=cap)return false;
if(out.keeper&& !c.keeper)return false;
return true;
}


function choose(kind,xi,bench,o){
o=o||{};
if(!xi|| !bench|| !bench.length)return null;
if(typeof o.rnd==='number'&&o.rnd>=RULE.use)return null;
var cap=num(o.cap,4),best=null;
var outs=xi.filter(function(c){return c.can!==false&& !c.protect;});
outs.forEach(function(out){
bench.forEach(function(c){
if(!inOk(c,out,xi,cap))return;
var gain;
if(kind==='bat'){
if(out.keeper&& !c.keeper)return;
gain=c.bat-out.bat;
if(gain<num(o.margin,RULE.margin.bat))return;
}else{
if(!c.bowls)return;

gain=c.bowl-Math.max(out.bowls?out.bowl:0,fifthBowl(xi,out.id));
if(gain<num(o.margin,RULE.margin.bowl))return;
gain+=0.01*(100-out.bat);
}
if(!best||gain>best.gain+1e-9||(Math.abs(gain-best.gain)<1e-9&&String(c.id)+String(out.id)<String(best.inId)+String(best.outId)))best={inId:c.id,outId:out.id,gain:gain};
});
});
return best;
}


function sheet(xi,bench,o){
o=o||{};
var cap=num(o.cap,4),best=null;
xi.forEach(function(out){
if(out.protect||out.keeper|| !out.bowls)return;

if(xi.filter(function(c){return c.id!==out.id&&c.bowls;}).length<4)return;
bench.forEach(function(c){
if(!inOk(c,out,xi,cap)||c.bowls)return;
var gain=c.bat-out.bat;
if(gain<num(o.margin,RULE.margin.sheet))return;
if(!best||gain>best.gain+1e-9||(Math.abs(gain-best.gain)<1e-9&&String(c.id)+String(out.id)<String(best.inId)+String(best.outId)))best={inId:c.id,outId:out.id,gain:gain};
});
});
return best;
}


function pickBench(rows,o){
o=o||{};
var left=(rows||[]).slice(),out=[],cap=num(o.cap,4),osIn=num(o.osInXi,0);
var take=function(score,ok){
var b=null;
left.forEach(function(c){if((!ok||ok(c))&&(!b||score(c)>score(b)||(score(c)===score(b)&&String(c.id)<String(b.id))))b=c;});
if(b){out.push(b);left.splice(left.indexOf(b),1);}
};
var osOk=function(c){return!c.os||osIn<cap||out.some(function(x){return!x.os;});};
take(function(c){return c.bat;},osOk);
take(function(c){return c.bowl;},function(c){return c.bowls&& !c.spin&&osOk(c);});
take(function(c){return c.bowl;},function(c){return c.bowls&&c.spin&&osOk(c);});
take(function(c){return c.catching;},function(c){return c.keeper;});
while(out.length<RULE.named&&left.length)take(function(c){return Math.max(c.bat,c.bowl);},null);

out.sort(function(a,b){return(osIn>=cap?(a.os?1:0)-(b.os?1:0):0);});
return out.slice(0,RULE.named);
}



function desig(xi,bench,o){
o=o||{};
if(!xi|| !bench||bench.length<2)return null;
var five=xi.filter(function(c){return c.bowls;}).sort(function(a,b){return b.bowl-a.bowl||(String(a.id)<String(b.id)? -1:1);}).slice(0,5);
var keep={};
five.forEach(function(c){keep[c.id]=1;});
var out=null;
xi.forEach(function(c){
if(keep[c.id]||c.keeper||c.protect)return;
if(!out||c.bat<out.bat||(c.bat===out.bat&&String(c.id)<String(out.id)))out=c;
});
if(!out)return null;
var cap=num(o.cap,3),bat=null,field=null;
bench.forEach(function(c){if(inOk(c,out,xi,cap)&&(!bat||c.bat>bat.bat))bat=c;});
if(!bat||bat.bat-out.bat<num(o.margin,RULE.margin.desig))return null;
var xi2=xi.filter(function(c){return c.id!==out.id;}).concat([bat]);
bench.forEach(function(c){if(c!==bat&&(!c.os||osCount(xi2,null)<cap)&&(!field||c.catching>field.catching))field=c;});
if(!field)return null;
return{bat:bat.id,field:field.id,outId:out.id,gain:bat.bat-out.bat};
}



function meRole(row,o){
o=o||{};
if(!row||o.captain||row.keeper===true||row.role==='keeper')return null;
if(row.role==='batter'&& !(num(o.quota,0)>0))return'bat';
if(row.role==='pace'||row.role==='spin')return'bowl';
return null;
}

function meSits(role,batsFirst){return(role==='bat'&& !batsFirst)||(role==='bowl'&& !!batsFirst);}

function overLabel(balls){balls=Math.max(0,num(balls,0)|0);return Math.floor(balls/6)+'.'+(balls%6);}


var WORDS={
rule:'IMPACT PLAYER · ONE A SIDE',
ruleLine:'Each side names five on the bench. One can come in for any player before the 14th over. The player who goes is out for the match.',
mine:'IMPACT PLAYER · YOUR SIDE WILL NOT TAKE YOU OFF',

meBat:'YOU SIT OUT THE BOWLING · YOU COME ON WHEN WE BAT',
meBowl:'YOU SIT OUT THE BATTING · YOU COME ON WHEN WE BOWL',

benchBat:'ON THE BENCH · YOU COME ON WHEN WE BAT',
benchBowl:'ON THE BENCH · YOU COME ON WHEN WE BOWL',
jobBat:'IMPACT PLAYER · YOU SIT OUT THE BOWLING, THEN BAT',
jobBowl:'IMPACT PLAYER · YOU SIT OUT THE BATTING, THEN BOWL',
meDayBat:'If your side bowls first, you are its impact player: you sit out the bowling and come on at the innings break to bat.',
meDayBowl:'If your side bats first, you are its impact player: you sit out the batting and come on at the innings break to bowl.',
bench:'THE BENCH',
plate:'IMPACT PLAYER',
inFor:'IN FOR {out}',
line:'{in} comes in for {out}. {out} takes no further part.',
card:'IMPACT PLAYER: {in} IN FOR {out}, OVER {over}',
cardBreak:'IMPACT PLAYER: {in} IN FOR {out}, AT THE INNINGS BREAK',
cardStart:'IMPACT PLAYER: {in} IN FOR {out}, BEFORE THE FIRST BALL',
sub:'IMPACT PLAYER',
desig:'DESIGNATED BATTER AND FIELDER',
desigRule:'DESIGNATED BATTER AND FIELDER · BIG BIFF RULE',
desigCard:'DESIGNATED BATTER: {bat} · DESIGNATED FIELDER: {field}',
desigLine:'Big Biff League rule: each side may name a designated batter, who only bats, and a designated fielder, who only fields.',
desigBat:'DESIGNATED BATTER',
desigField:'DESIGNATED FIELDER'
};
function fill(t,v){return String(t).replace(/\{(\w+)\}/g,function(m,k){return v&&v[k]!==undefined&&v[k]!==null?String(v[k]):'';});}

TC.ImpactRule={
RULE:RULE,DESIG:DESIG,WORDS:WORDS,KEYS:KEYS,
applies:applies,designated:designated,capOf:capOf,hostOf:hostOf,
rowOf:rowOf,batOf:batOf,bowlOf:bowlOf,
choose:choose,sheet:sheet,pickBench:pickBench,desig:desig,meRole:meRole,meSits:meSits,
overLabel:overLabel,fill:fill
};
})(typeof window!=='undefined'?window:globalThis);
