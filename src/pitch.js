
































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var U=TC.Util;

var FIELDS=['pace','bounce','seam','spin','even','wear','grass','moist'];
function P(pace,bounce,seam,spin,even,wear,grass,moist,soil){
var o={pace:pace,bounce:bounce,seam:seam,spin:spin,even:even,wear:wear,grass:grass,moist:moist};
if(soil)o.soil=soil;
return o;
}

var PROFILES={
koppie:P(0.85,0.9,0.6,0.25,0.85,0.25,0.55,0.3),
beach:P(0.8,0.85,0.45,0.3,0.85,0.3,0.3,0.2),
snowline:P(0.65,0.6,0.8,0.3,0.8,0.25,0.9,0.55),
village:P(0.35,0.3,0.75,0.4,0.5,0.4,0.8,0.6),
wrenfield:P(0.5,0.5,0.6,0.5,0.8,0.4,0.45,0.4),
highmist:P(0.55,0.6,0.7,0.45,0.8,0.35,0.75,0.65),
docks:P(0.65,0.55,0.6,0.3,0.8,0.3,0.6,0.4),
grand:P(0.6,0.65,0.35,0.4,0.9,0.35,0.25,0.2),
lantern:P(0.6,0.65,0.35,0.4,0.9,0.35,0.25,0.2),
patang:P(0.6,0.5,0.35,0.4,0.85,0.45,0.15,0.15),
mirage:P(0.35,0.3,0.3,0.55,0.8,0.55,0.05,0.1),
cay:P(0.4,0.35,0.4,0.7,0.45,0.6,0.1,0.15),
westville:P(0.45,0.45,0.4,0.6,0.7,0.55,0.15,0.2),
megabowl:P(0.55,0.75,0.25,0.8,0.7,0.7,0.05,0.1,'red'),
fort:P(0.3,0.35,0.3,0.9,0.7,0.9,0.05,0.15,'black'),


'saltspray':P(0.75,0.8,0.45,0.3,0.85,0.3,0.35,0.2),
'saltspray-cc':P(0.65,0.65,0.5,0.35,0.75,0.35,0.4,0.25),
'saltspray-high':P(0.5,0.5,0.5,0.4,0.6,0.45,0.45,0.3),
'camelthorn':P(0.75,0.8,0.4,0.35,0.8,0.35,0.3,0.15),
'camelthorn-cc':P(0.6,0.65,0.4,0.4,0.7,0.45,0.25,0.15),
'camelthorn-high':P(0.5,0.55,0.35,0.45,0.55,0.55,0.2,0.1),
'castlecrag':P(0.55,0.5,0.75,0.3,0.75,0.25,0.8,0.6),
'castlecrag-cc':P(0.45,0.45,0.75,0.3,0.65,0.3,0.85,0.6),
'castlecrag-high':P(0.35,0.35,0.7,0.35,0.5,0.4,0.8,0.65),
'highrise':P(0.6,0.6,0.45,0.35,0.7,0.3,0.45,0.3),
'highrise-cc':P(0.5,0.5,0.4,0.4,0.7,0.4,0.3,0.25),
'highrise-high':P(0.45,0.4,0.4,0.45,0.55,0.5,0.25,0.2),



oldslope:P(0.6,0.65,0.35,0.4,0.9,0.35,0.25,0.2),
sixtowers:P(0.75,0.8,0.45,0.3,0.85,0.3,0.35,0.2)
};


var PLAYS_AS={seawall:'docks',riverside:'grand',rugbyside:'camelthorn',reasonable:'camelthorn-cc',tallmast:'camelthorn-cc',ringroad:'grand',marina:'grand',durbar:'grand',closepark:'docks',mountainview:'grand',gardenoval:'westville',gasholder:'grand',bayground:'docks',avonlanding:'docks',rushhour:'grand',threewheeler:'grand',gardenhill:'grand',hillstation:'docks',openbook:'grand',crater:'grand',lakeside:'docks',valleyround:'westville',seaview:'docks',viaductground:'docks',teagarden:'westville',orchard:'grand',lakeround:'westville',marketground:'grand',millground:'docks',gardencity:'grand',oldbazaar:'grand',forestground:'westville',starring:'grand',lagoon:'westville',mustard:'westville',pierground:'westville',unionlawns:'grand',bluemountain:'grand',swanbank:'docks',dairyground:'westville',unitseven:'grand'};
for(var pa in PLAYS_AS)if(Object.prototype.hasOwnProperty.call(PLAYS_AS,pa))PROFILES[pa]=PROFILES[PLAYS_AS[pa]];

var PLAYS_WEST={
royalmile:'westville',
threegables:'koppie',
raintree:'cay',
twogreens:'westville',
coverspark:'docks',
canalground:'westville',
trinityriver:'grand',
whitebarn:'docks',
skylinebowl:'grand',
tentfield:'docks',
gyratory:'grand',
harbourbbq:'docks',
harbourbasin:'docks',
sugartrain:'westville',
repellent:'docks',
riversideground:'docks',
bigtree:'koppie',
harbourcrane:'docks',
redroofs:'highrise',
glasstowers:'highrise-cc',
corniche:'grand',
pineflats:'village',
twincrown:'cay',
gravelring:'westville',
clockmaidan:'banyan-maidan',
manymaidan:'banyan-maidan',
greenarch:'westville',
sportsschool:'westville',
gardengym:'canal-maidan',
runningtrack:'canal-maidan',
yellowseats:'westville',
poolside:'westville',
homebodies:'camelthorn-cc',
whitedecks:'westville',
flathill:'village',
sandcastle:'village',
staircase:'snowline',
olivehill:'snowline',
warehouse:'cay',
searoad:'cay',
countryhouse:'saltspray-cc',
saucer:'saltspray-cc'
};
for(pa in PLAYS_WEST)if(Object.prototype.hasOwnProperty.call(PLAYS_WEST,pa)){PLAYS_AS[pa]=PLAYS_WEST[pa];if(PROFILES[PLAYS_WEST[pa]])PROFILES[pa]=PROFILES[PLAYS_WEST[pa]];}
var CLIMATE={westville:'RSA',docks:'ENG',grand:'AUS',mirage:'UAE',lantern:'IND',highmist:'NZL',wrenfield:'ENG',
oldslope:'AUS'};

var FAIR={pace:[0.1,0.95],bounce:[0.1,0.95],seam:[0.05,0.9],spin:[0.05,0.95],even:[0.3,0.98],wear:[0.05,0.95],grass:[0,0.98],moist:[0,0.9]};



var PREPS={
green:{word:'GREEN SEAMER',short:'GREEN',to:{grass:0.85,moist:0.55,seam:0.78,spin:0.3,wear:0.25},spread:0.1,cost:3000,
line:'Grass left on and watered: the seamers will love the first morning.',lineW:'Grass left on and watered: the new ball will seam.'},
flat:{word:'FLAT ROAD',short:'FLAT',to:{seam:0.22,grass:0.12,moist:0.12,even:0.92,spin:0.32,wear:0.3,bounce:0.62},spread:0.06,cost:2000,
line:'Shaved and rolled flat: runs for both sides.'},
dry:{word:'DRY PITCH',short:'DRY',to:{spin:0.68,wear:0.65,grass:0.06,moist:0.08,seam:0.3},spread:0.08,cost:2000,
line:'No water for a week: it will grip, and turn from the third day.',lineW:'No water for a week: it will grip for the spinners.'},
turner:{word:'TURNER',short:'TURNER',to:{spin:0.86,wear:0.85,grass:0.03,moist:0.05,seam:0.22,even:0.55,pace:0.35},spread:0.14,cost:5000,
line:'Dry and bare: a turner. It may break up early, for both sides.'}
};
var BRIEF_K=0.75;
var ORDER=['green','flat','dry','turner'];
var TILT={k:0.22,from:0.2};
var KIND_GRASS={green:1,flat:0.22,dry:0.07,cracked:0.04};
var SOIL={red:[0.92,0.52,0.33],black:[0.8,0.78,0.8]};

function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function r2(v){return Math.round(v*100)/100;}
function rngOf(seed){return U&&U.makeRng?U.makeRng(seed>>>0):(function(){var x=(seed>>>0)||1;return function(){x^=x<<13;x^=x>>>17;x^=x<<5;return((x>>>0)%1e9)/1e9;};})();}
function idOf(v){return v&&typeof v==='object'?v.id||null:typeof v==='string'?v:null;}


function profileOf(venue,pitch){
var id=idOf(venue),b=id&&PROFILES[id];
if(b){var o={};for(var k in b)if(Object.prototype.hasOwnProperty.call(b,k))o[k]=b[k];return o;}
var vp=pitch||(venue&&venue.pitch)||{},kind=vp.kind||'flat',sp=num(vp.spin,0.5);
return P(num(vp.pace,0.5),num(vp.bounce,0.5),kind==='green'?0.7:kind==='cracked'?0.4:kind==='dry'?0.3:0.35,sp,
kind==='cracked'?0.45:0.8,clamp(0.8*sp+(kind==='dry'?0.1:0),0.1,0.9),kind==='green'?0.8:kind==='flat'?0.25:0.08,
kind==='green'?0.5:0.2);
}


function kindOf(pr){
if(!pr)return'flat';
if(pr.grass>=0.6&&pr.seam>=0.6)return'green';
if(pr.even<0.5)return'cracked';
if(pr.spin>=0.62)return'dry';
return'flat';
}

function climateOf(venue){var id=idOf(venue);return id&&CLIMATE[id]?CLIMATE[id]:null;}



function skillOf(pl,spin){
var r=pl&&pl.ratings?pl.ratings:{};
var a=num(r.accuracy,50),m=num(r.movement,50),v=num(r.variation,50),pc=num(r.pace,50),st=num(r.stamina,50);
return spin?0.35*a+0.35*m+0.2*v+0.05*pc+0.05*st:0.33*a+0.27*pc+0.25*m+0.1*v+0.05*st;
}

function attackOf(team){
var seam=[],spin=[];
((team&&team.players)||[]).forEach(function(pl){
var ro=String((pl&&pl.role)||'').toLowerCase();
if(/spin/.test(ro))spin.push(skillOf(pl,true));
else if(/pace|seam|fast|medium/.test(ro))seam.push(skillOf(pl,false));
});
seam.sort(function(a,b){return b-a;});spin.sort(function(a,b){return b-a;});
var top=function(a,n,d){var s=0;for(var i=0;i<n;i++)s+=i<a.length?a[i]:d;return s/n;};
return seam.length||spin.length?top(seam,3,40)-top(spin,2,35):null;
}


function leanOf(host,visitors){
var h=attackOf(host);
if(h===null)return 0;
var v=visitors?attackOf(visitors):null;
return r2(clamp((h-(v===null?12:v))/20,-1,1));
}

function battingOf(team){
var b=((team&&team.players)||[]).map(function(pl){var r=(pl&&pl.ratings)||{};return 0.5*num(r.timing,50)+0.25*num(r.placement,50)+0.25*num(r.temperament,50);});
b.sort(function(x,y){return y-x;});
var s=0,n=Math.min(7,b.length);
for(var i=0;i<n;i++)s+=b[i];
return n?s/n:50;
}


function aiPrep(host,visitors){
var l=leanOf(host,visitors);
if(l>=0.3)return'green';
if(l<= -0.5)return'turner';
if(l<= -0.25)return'dry';
if(visitors&&Math.abs(l)<0.15&&battingOf(host)-battingOf(visitors)>=6)return'flat';
return null;
}






function forMatch(o){
o=o||{};
var prof=profileOf(o.venue,o.pitch),seed=num(o.seed,1)>>>0;
var rng=rngOf((seed^0xC0B4A7E5)>>>0),d={},i;
for(i=0;i<FIELDS.length;i++)d[FIELDS[i]]=rng()*2-1;
var fmt=typeof o.format==='string'?o.format.toUpperCase():null,test=fmt==='TEST';
var brief=o.prep&&PREPS[o.prep]?o.prep:null,prep=null,k=BRIEF_K;
if(!brief&&o.host){
var ln=leanOf(o.host,o.visitors);
if(Math.abs(ln)>=TILT.from){
brief=ln>0?'green':'dry';k=TILT.k;
prep={kind:brief,by:'tilt',lean:ln};
}
}else if(brief)prep={kind:brief,by:o.prepBy==='ai'?'ai':'home'};
var spread=brief&&prep&&prep.by!=='tilt'?Math.max(0.08,PREPS[brief].spread):0.08;
for(i=0;i<FIELDS.length;i++)prof[FIELDS[i]]=num(prof[FIELDS[i]],0.5)+spread*d[FIELDS[i]];
var sky0=Array.isArray(o.days)&&o.days.length?o.days[0]:o.sky;
if(sky0==='damp')prof.moist+=0.15;
if(sky0==='hot'||num(o.temp,0)>=33)prof.wear+=0.05;
if(test&&o.time&&o.time!=='day')prof.grass+=0.15;
if(brief){var T=PREPS[brief].to;for(var f in T)if(Object.prototype.hasOwnProperty.call(T,f))prof[f]=num(prof[f],0.5)+k*(T[f]-num(prof[f],0.5));}
for(i=0;i<FIELDS.length;i++){var F=FIELDS[i],L=FAIR[F];prof[F]=r2(clamp(prof[F],L[0],L[1]));}
if(prep&&o.hostName)prep.team=String(o.hostName);
return{prof:prof,prep:prep};
}


function at(cond,when){var Cd=TC.Conditions;try{return Cd&&Cd.at?Cd.at(cond,when):null;}catch(e){return null;}}
function daysOf(cond){var n=cond&&cond.days&&cond.days.length;return n===3||n===4?n:5;}
function wearAt(cond,day,frac){var Cd=TC.Conditions;return Cd&&Cd.wear?Cd.wear(day,frac,daysOf(cond),cond):0;}

function byDay(cond){
var n=daysOf(cond),out=[];
for(var dd=1;dd<=n;dd++){
var inn=dd<3?0:dd<5?1:2;
var M=at(cond,{innings:inn,progress:0.5,day:dd,dayFrac:0.1,wear:wearAt(cond,dd,0.1)});
var A=at(cond,{innings:inn,progress:0.5,day:dd,dayFrac:0.5,wear:wearAt(cond,dd,0.5)});
out.push({day:dd,seam:M?M.seam:1,mid:A?A.seam:1,spin:A?A.spin:1});
}
return out;
}
function range(days){
if(!days.length)return'';
var a=days[0],b=days[days.length-1];
return a===b?'DAY '+a:'DAYS '+a+'-'+b;
}
function nameOf(pr){
if(pr.seam>=0.68&&pr.grass>=0.6)return'GREEN SEAMER';
if(pr.soil==='red'&&pr.spin>=0.6)return'RED SOIL';
if(pr.even<0.5&&pr.spin>=0.6)return'CRACKED TURNER';
if(pr.spin>=0.75&&pr.wear>=0.65)return'DUST BOWL';
if(pr.spin>=0.62)return'TURNER';
if(pr.even<0.55)return'TWO-PACED';
if(pr.pace>=0.75&&pr.bounce>=0.75)return'PACE AND BOUNCE';
if(pr.pace<=0.4&&pr.bounce<=0.4)return'SLOW AND LOW';
if(pr.seam<=0.32&&pr.spin<=0.45)return'FLAT ROAD';
if(pr.seam>=0.6)return'SEAMER\'S PITCH';
return'A GOOD PITCH';
}
function keyLine(pr){
if(pr.moist>=0.5)return'The key went in easily. There is water under that grass.';
if(pr.spin>=0.75||pr.wear>=0.75)return'The key sent up a little puff of dust.';
if(pr.pace>=0.75)return'The key barely scratched it. Rock hard.';
if(pr.even<0.55)return'The key went in at one end and bent at the other.';
return'The key went in about halfway. A good surface.';
}
function prepView(cond){
var pp=cond&&cond.prep;
if(!pp|| !PREPS[pp.kind])return null;
var B=PREPS[pp.kind],team=pp.team?String(pp.team):'The hosts';
var bl=cond.format!=='TEST'&&B.lineW?B.lineW:B.line;
var line=pp.by==='tilt'
?team+(pp.kind==='green'?' have left a bit more grass on for their seamers.':' have left it a bit drier for their spinners.')
:pp.by==='ai'?TC.poss(team)+' groundsman has made a '+B.word.toLowerCase()+'. '+bl
:'Your groundsman has made a '+B.word.toLowerCase()+'. '+bl;
return{kind:pp.kind,word:pp.by==='tilt'?'HOME TILT · '+B.short:'PREPARED · '+B.short,by:pp.by,line:line};
}


function wordsOf(cond,pr){
var words=[],will=[],test=cond.format==='TEST'&&cond.days&&cond.days.length,days=null;
if(test){
days=byDay(cond);
var d1=days[0],from=null,bat=[];
days.forEach(function(d){if(from===null&&d.spin>=1.15)from=d.day;if(d.mid<1.05&&d.spin<1.15)bat.push(d.day);});
if(days.length>2&&days[2].mid>=1.08){words.push('SEAMS ALL MATCH');will.push('seam for most of the match');}
else if(d1.seam>=1.12){words.push('SEAMS EARLY');will.push('seam on the first morning');}
if(bat.length){
var run=[bat[0]];
for(var i=1;i<bat.length&&bat[i]===run[run.length-1]+1;i++)run.push(bat[i]);
words.push('BATS '+range(run));will.push('bat best on '+range(run).toLowerCase());
}else words.push('NO EASY DAY');
if(from===1){words.push('TURNS FROM DAY 1');will.push('turn from the first day');}
else if(from){words.push('TURNS FROM DAY '+from);will.push('turn from day '+from);}
else{words.push('LITTLE TURN');will.push('give the spinners little');}
}else{
var L0=at(cond,{innings:0,balls:0});
if(L0&&L0.seam>=1.12){words.push('NEW BALL SEAMS');will.push('seam for the first few overs');}
if(pr.spin>=0.62){words.push('GRIPS FOR SPIN');will.push('grip for the spinners');}
else if(pr.spin<=0.35){words.push('LITTLE TURN');will.push('give the spinners little');}
}
if(pr.pace>=0.75&&pr.bounce>=0.7){words.push('PACE AND BOUNCE');will.push('be quick and bouncy');}
else if(pr.bounce>=0.7){words.push('BOUNCES');will.push('bounce more than the batters expect');}
else if(pr.bounce<=0.36){words.push('KEEPS LOW');will.push('keep low');}
if(pr.even<0.55){words.push('TWO-PACED');will.push('stop on the batters now and then');}
if(!words.length){words.push('GOOD FOR BATTING');will.push('be good for batting');}
will=will.slice(0,4);
var line='It will '+(will.length>1?will.slice(0,-1).join(', ')+' and '+will[will.length-1]:will[0])+'.';
return{words:words.slice(0,3),line:line,days:days};
}

function report(cond){
if(!cond||typeof cond!=='object'|| !cond.prof)return null;
var pr=cond.prof,W=wordsOf(cond,pr);
var bars=[{id:'pace',label:'PACE',v:pr.pace},{id:'bounce',label:'BOUNCE',v:pr.bounce},{id:'seam',label:'SEAM',v:pr.seam},
{id:'spin',label:'SPIN',v:pr.spin},{id:'even',label:'EVEN',v:pr.even}];
var days=W.days?W.days.map(function(d){
var s=Math.round((d.seam-1)*100),t=Math.round((d.spin-1)*100);
return{day:d.day,seam:s,spin:t,tag:t>=15?'SPIN':s>=12?'SEAM':'BAT'};
}):null;
return{name:nameOf(pr),soil:pr.soil==='red'?'RED SOIL':pr.soil==='black'?'BLACK SOIL':null,bars:bars,words:W.words,line:W.line,
days:days,key:keyLine(pr),prep:prepView(cond),prof:pr,ball:ballView(cond)};
}

function ballView(cond){
var Cd=TC.Conditions,b=null;
try{b=Cd&&Cd.ball?Cd.ball(cond):null;}catch(e){b=null;}
if(!b)return null;
var says=null;
try{says=Cd.ballSays?Cd.ballSays(cond):null;}catch(e){says=null;}
return{name:b.name,kind:b.kind,brand:b.brand,line:says||''};
}
function line(cond){var R=report(cond);return R?R.line:null;}



function look(cond,when){
if(!cond|| !cond.prof)return{soil:[1,1,1],grass:0,sheen:0};
when=when||{};
var pr=cond.prof,n=daysOf(cond),test=cond.format==='TEST',kind=(cond.pitch&&(cond.pitch.base||cond.pitch.kind))||'flat';
var gone=test?clamp((num(when.day,1)-1+num(when.dayFrac,0.5))/n,0,1):0;
var cover=pr.grass*(1-0.6*gone);
var grass=r2(clamp((cover-num(KIND_GRASS[kind],0.2))*1.1,-1,1));
var sheen=0;
if(test)sheen=num(when.day,1)===1?pr.moist*Math.max(0,1-num(when.dayFrac,0.5)/0.4):0;
else if(cond.time!=='night'&& !num(when.innings,0))sheen=pr.moist*Math.max(0,1-num(when.overs,0)/10);
var L={soil:(SOIL[pr.soil]||[1,1,1]).slice(),grass:grass,sheen:r2(clamp(sheen,0,1))};


var A=absLook(pr,gone);
for(var k in A)if(A.hasOwnProperty(k))L[k]=A[k];
L.name=nameOf(pr);
return L;
}


var TONE={straw:[0.9,0.8,0.57],loam:[0.8,0.71,0.53],dust:[0.78,0.63,0.42],red:[0.78,0.35,0.16],redDust:[0.83,0.45,0.24],
grey:[0.6,0.58,0.56],greyDust:[0.68,0.66,0.62]};
function mix3(a,b,t){return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];}









function absLook(pr,gone){
var grass=clamp(num(pr.grass,0.3),0,1),moist=clamp(num(pr.moist,0.2),0,1),even=num(pr.even,0.8);
var turn=clamp((num(pr.spin,0.4)-0.45)/0.4,0,1),worn=clamp((num(pr.wear,0.35)-0.4)/0.45,0,1);
var duster=clamp(0.55*turn+0.45*worn,0,1)*(1-0.8*moist)*(1-0.7*grass);
var polish=clamp((even-0.6)/0.3,0,1)*clamp(1-grass*1.3,0,1)*clamp(0.7+0.5*num(pr.pace,0.5),0,1)*(1-0.8*duster)*(1-0.6*moist);
var tone;
if(pr.soil==='red')tone=mix3(TONE.red,TONE.redDust,duster*0.5);
else if(pr.soil==='black')tone=mix3(TONE.grey,TONE.greyDust,duster*0.6);
else tone=mix3(mix3(TONE.loam,TONE.straw,Math.pow(polish,0.7)),TONE.dust,duster);
var damp=1-0.1*moist;
tone=[r2(tone[0]*damp),r2(tone[1]*damp),r2(tone[2]*damp)];
var cracked=clamp((0.62-even)/0.3,0,1);
return{
tone:tone,
cover:r2(Math.pow(grass,1.4)*(1-0.65*gone)),
live:r2(clamp(0.25+0.9*moist+0.4*grass,0,1)*(1-0.7*gone)),
polish:r2(polish),
dust:r2(clamp(duster*(0.6+0.5*gone),0,1)),
early:[r2(0.3*duster),r2(0.3*duster),r2(clamp(0.7*duster+0.6*cracked,0,0.6))],
fine:pr.soil==='red'?1:0
};
}

TC.Pitch={
PROFILES:PROFILES,PLAYS_AS:PLAYS_AS,CLIMATE:CLIMATE,PREPS:PREPS,ORDER:ORDER,FAIR:FAIR,TILT:TILT,FIELDS:FIELDS,
profileOf:profileOf,climateOf:climateOf,forMatch:forMatch,kindOf:kindOf,BRIEF_K:BRIEF_K,
leanOf:leanOf,aiPrep:aiPrep,battingOf:battingOf,
report:report,line:line,byDay:byDay,look:look
};
})(typeof window!=='undefined'?window:globalThis);
