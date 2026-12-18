


































































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var U=TC.Util;
function PD(){return TC.ProData||null;}
function Pro(){return TC.Pro||null;}

var VERSION=1;

var TUNE={
form:{








rho:0.8,
k:6.5,
w:0,

par:50,
zClip:2,
chance:0,
normA:0.06,
big:5,
bigA:0.06,
bigInit:0.2,
sdA:0.06,
sdMin:9,
sdInit:{batter:24,pace:19,spin:19,allrounder_pace:16,allrounder_spin:16},
step:6,
morale:0.25,
simW:0.5,
simCap:74,



ask:1,






zLow:1,
zRun:0.35,

hold:0.3,
holdHi:74,holdLo:26,
winter:0.67,





ev:{nb:0.15,sp:0.67,sMin:0.25,kp:0.6,fc:0.3,off:0.5}
},

effect:{
dead:8,span:32,
bat:{timingScale:0.04,powerMul:0.02,edgeMul: -0.10,noiseMul: -0.05,catchMul: -0.05},
bowl:{accuracy:0.05,movement:0.04,pace:0.015,variation:0.03},
field:{catching:0.03},
sim:{bat:3,bowl:3}
},
injury:{
base:0.0095,
role:{batter:1,pace:1.55,spin:0.9,allrounder_pace:1.35,allrounder_spin:1.05},
fast:1.35,
format:{T10:0.6,T20:1,ODI:1.35,TEST:2.4},
work:0.7,
acute:0.5,
fitA:1.3,fitB:0.006,
age:0.05,
protect:6,protectMul:0.3,
seasonCap:2,
formMul:{peak:0.6,hot:0.85},
seriousGap:4,
maxSkill:18,
k0:0.85,
book:{k: -0.08,kMin:0.5,fadePer:2},
push:{k:0.05,kMax:1,per:2},
offK:0.6,




setback:{base:0.06,push:0.4,out:{minor:[1,1],moderate:[1,2],serious:[2,3]}},







big:{gap:1,mercy:10,diff:{rookie:[0.5,0.6],easy:[0.75,0.8],normal:[1,1],hard:[1.2,1.15]}},





niggle:{warn:0.8,left:[2,3],play:0.32,rest:0.4,muscle:['hamstring','groin','side'],warnMuscle:0.35}
},
moments:{gap:10},



select:{replBar:55,replLow:45,recKeep:18,dropGap: -8,formW:0.1}
};

var BANDS=[
{id:'slump',label:'SLUMP',word:'In a slump',lo:0,hi:25},
{id:'cold',label:'COLD',word:'Cold',lo:25,hi:40},
{id:'steady',label:'STEADY',word:'Steady',lo:40,hi:60},
{id:'hot',label:'HOT',word:'Hot',lo:60,hi:75},
{id:'peak',label:'PEAK',word:'Peak form',lo:75,hi:101}
];










var INJURIES={
tweak:{label:'Hamstring tweak',part:'leg',sev:'minor',out:[1,1],ovr:3,fade:2,skills:{pace:1,power:0.8,stamina:0.8},
play:{run:1.1},word:'HAMSTRING',says:'Slower between the wickets: no quick singles',
line:'A twinge chasing one to the rope. The physio calls it a precaution.'},
blow:{label:'Blow to the helmet',part:'head',sev:'minor',out:[1,1],ovr:3,fade:2,skills:{temperament:1,vsPace:1,timing:0.5},
play:{edge:1.12,perfect:0.95},word:'HEAD',says:'Jumpy against pace: more edges',
line:'One climbed off a length and found the grille. {own.He} knows {own.his} name, the date and the score. The protocol wants a match off anyway.'},
ankle:{label:'Rolled ankle',part:'ankle',sev:'minor',out:[1,2],ovr:4,fade:3,skills:{pace:1,stamina:0.7,power:0.6,catching:0.4},
play:{run:1.08,pace:0.97},word:'ANKLE',says:'Slower between the wickets, and off {own.his} run-up',
line:'Turned it on the bowlers\' footmarks. The ankle is now the size and colour of a decent plum.'},
hamstring:{label:'Hamstring strain',part:'leg',sev:'moderate',out:[2,3],ovr:5,fade:3,skills:{pace:1,power:0.8,stamina:0.8,placement:0.3},
play:{run:1.14},word:'HAMSTRING',says:'Slower between the wickets: no quick singles',
line:'Pulled up halfway through a quick single.'},
groin:{label:'Groin strain',part:'groin',sev:'moderate',out:[2,3],ovr:5,fade:3,skills:{pace:1,stamina:0.8,power:0.6},
play:{run:1.12,pace:0.97},word:'GROIN',says:'Slower between the wickets: no quick singles',
line:'Felt it stretching for a wide one.'},
shoulder:{label:'Shoulder strain',part:'shoulder',sev:'moderate',out:[2,3],ovr:5,fade:3,skills:{catching:1,power:0.8,accuracy:0.6,variation:0.6},
play:{loft:0.96,accuracy:0.95},word:'SHOULDER',says:'Less power in the arms, and less control with the ball',
line:'Landed on it diving at point. Stopped the ball and hurt the shoulder.'},
side:{label:'Side strain',part:'side',sev:'moderate',out:[2,4],ovr:6,fade:4,skills:{pace:1,stamina:0.9,accuracy:0.5,movement:0.4},
play:{pace:0.95,accuracy:0.93},word:'SIDE',says:'Less pace and less control with the ball',
line:'Felt it at the crease in {own.his} last over. The fast bowler\'s tax.'},
finger:{label:'Broken finger',part:'hand',sev:'moderate',out:[3,5],ovr:7,fade:5,skills:{catching:1,timing:0.8,power:0.7,placement:0.6,vsPace:0.4},
play:{perfect:0.9},word:'FINGER',says:'A narrower PERFECT: fewer of them',
line:'Took a blow on the glove. The scan shows a crack in the finger.'},
spinfinger:{label:'Torn spinning finger',part:'hand',sev:'moderate',out:[2,4],ovr:6,fade:4,skills:{movement:1,variation:1,accuracy:0.6},
play:{movement:0.9,accuracy:0.95},word:'FINGER',says:'Less turn, and less control',
line:'The spinning finger has split from all the overs. It needs a rest.'},
back:{label:'Stress fracture (back)',part:'back',sev:'serious',out:[6,9],ovr:8,fade:7,skills:{pace:1,stamina:1,accuracy:0.6,movement:0.6},
play:{loft:0.95,pace:0.95},word:'BACK',says:'Less power with the bat, less pace with the ball',
line:'The lower back went in the follow-through. A long road back.'},
knee:{label:'Knee cartilage',part:'knee',sev:'serious',out:[6,9],ovr:8,fade:6,skills:{pace:0.9,power:0.9,stamina:0.8,placement:0.5,catching:0.5},
play:{run:1.12,loft:0.97},word:'KNEE',says:'Slower between the wickets: no quick singles',
line:'The knee went in the field. The surgeon wants to go in with keyhole surgery.'},


hand:{label:'Broken hand',part:'hand',sev:'serious',tier:'major',contact:true,out:[6,10],ovr:8,fade:6,skills:{timing:1,power:0.8,catching:1,placement:0.6,keeping:1},
play:{perfect:0.9,loft:0.97},word:'HAND',says:'A narrower PERFECT, and less power',
line:'A short one hit the bottom hand. The X-ray shows a clean break: a plate, then patience.'},
calf:{label:'Calf tear',part:'calf',sev:'serious',tier:'major',out:[6,9],ovr:7,fade:5,skills:{pace:1,stamina:0.9,power:0.6,catching:0.3},
play:{run:1.12,pace:0.96},word:'CALF',says:'Slower between the wickets, and off {own.his} run-up',
line:'Felt it go at the top of the run-up. A grade-two tear: the physio knew before the scan did.'},
sidere:{label:'Side strain, again',part:'side',sev:'serious',tier:'major',out:[6,10],ovr:7,fade:5,skills:{pace:1,stamina:0.9,accuracy:0.6,movement:0.5},
play:{pace:0.94,accuracy:0.92},word:'SIDE',says:'Less pace and less control with the ball',
line:'The same side, the same muscle, a bigger tear. The scan was not a surprise to anyone.'},
backop:{label:'Back surgery',part:'back',sev:'serious',tier:'season',out:[12,16],ovr:9,fade:8,skills:{pace:1,stamina:1,accuracy:0.6,movement:0.6},
play:{loft:0.95,pace:0.94},word:'BACK',says:'Less power with the bat, less pace with the ball',
line:'The stress fracture needs a screw. The surgeon says the back will be stronger for it.'},
kneerec:{label:'Knee reconstruction',part:'knee',sev:'serious',tier:'season',out:[12,16],ovr:9,fade:7,skills:{pace:0.9,power:0.9,stamina:0.8,placement:0.5,catching:0.5},
play:{run:1.14,loft:0.97},word:'KNEE',says:'Slower between the wickets: no quick singles',
line:'The ligament went on landing. A reconstruction, then a great many squats.'}
};
INJURIES.back.tier='major';
INJURIES.knee.tier='major';

function tierOf(kind){var t=INJURIES[kind];return t?t.tier||t.sev:'minor';}
function isBig(kind){var t=tierOf(kind);return t==='major'||t==='season';}



var PICK={
batter:{tweak:4,blow:2,ankle:2,hamstring:3,groin:1,shoulder:2,finger:3,knee:0.9,hand:0.8,calf:0.5,kneerec:0.8},
pace:{tweak:3,ankle:2,hamstring:2.5,groin:2,shoulder:1,side:4,finger:0.6,back:1.6,knee:0.4,calf:0.8,sidere:1,backop:1.3,kneerec:0.3},
spin:{tweak:3,ankle:1.5,hamstring:1.5,groin:1,shoulder:2.5,spinfinger:3,finger:1,knee:0.8,calf:0.5,hand:0.2,kneerec:0.4},
allrounder_pace:{tweak:3.5,blow:1,ankle:2,hamstring:2.5,groin:1.5,shoulder:1.5,side:3,finger:2,back:1,knee:0.5,calf:0.6,sidere:0.6,hand:0.4,backop:1,kneerec:0.3},
allrounder_spin:{tweak:3.5,blow:1,ankle:1.5,hamstring:2,groin:1,shoulder:2,spinfinger:2.5,finger:2,knee:0.6,calf:0.4,hand:0.4,kneerec:0.6}
};
var SKILL_NAME={timing:'TIMING',power:'POWER',placement:'PLACEMENT',vsPace:'V PACE',vsSpin:'V SPIN',temperament:'TEMPERAMENT',
accuracy:'ACCURACY',pace:'PACE',movement:'MOVEMENT',variation:'VARIATION',stamina:'STAMINA',catching:'CATCHING',keeping:'GLOVEWORK'};
var REHAB={
book:{id:'book',title:'BY THE BOOK',effect:'BACK STRONGER',
lines:['Bands, ice, the bike and an hour on the physio\'s table.','Forty lengths of pool walking, then the bike.',
'Mobility work and a long talk about sleep. Eight hours, every night.','Light catches and light jogging. Nothing more yet.']},
push:{id:'push',title:'PUSH IT',effect:'BACK SOONER',
lines:['Double session in the gym. The physio has said "slow down" four times.','Nets on the quiet, until the physio found out.',
'Sprints at 6 a.m., before anyone else is in.','Weights, bike, weights. The plan said rest.']}
};


function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function clone(o){return o===undefined||o===null?o:JSON.parse(JSON.stringify(o));}
function r2(v){return Math.round(v*100)/100;}
function r4(v){return Math.round(v*10000)/10000;}
function hash(s){return U&&U.hashString?U.hashString(String(s)):7;}
function rngFor(s){return U.makeRng(hash(s));}
function mean(a){if(!a.length)return 0;var s=0;for(var i=0;i<a.length;i++)s+=a[i];return s/a.length;}
function upper(s){return String(s===null||s===undefined?'':s).toUpperCase();}
function pickOf(list,salt){return list[hash(salt)%list.length];}

function own(s,p){return TC.Pron&&typeof s==='string'?TC.Pron.fill(s,null,{own:p||null}):s;}

function womensWorld(p){var Wd=TC.World;return Wd&&typeof Wd.womens==='function'? !!Wd.womens(p): !!(p&&p.g==='f');}
var LEVELS=['club','domestic','franchise','international'];
function levelKey(l){return LEVELS.indexOf(l)>=0?l:'domestic';}
function styleType(p){var S=PD()&&PD().STYLES?PD().STYLES[p&&p.style]:null;return S?S.type:'medium';}
function roleWeights(role){var R=PD()&&PD().ROLES?PD().ROLES[role]||PD().ROLES.batter:null;return R?R.weights:{timing:1};}
function ovrOf(r,role){
var P=Pro();
if(P&&typeof P.ovrOf==='function'){try{return P.ovrOf(r,role);}catch(e){}}
var w=roleWeights(role),s=0,tw=0;
for(var k in w){s+=w[k]*num(r[k],30);tw+=w[k];}
return Math.round(s/(tw||1));
}
function seq(S){S.seq=(S.seq|0)+1;return S.seq;}
function matchesOf(p){return p&&p.stats?p.stats.matches|0:0;}


function fresh(){
return{v:VERSION,norm:{},band:null,inj:null,log:[],missed:{},protect:0,moments:[],last:{peak: -99,slump: -99},seq:0};
}

function ensure(p){
if(!p||typeof p!=='object')return fresh();
var S=p.formState;
if(!isObj(S)||S.v!==VERSION){S=p.formState=fresh();seedNorms(p,S);}
if(!isObj(S.norm))S.norm={};
for(var k in S.norm){
var N=S.norm[k];
if(!isObj(N)|| !isFinite(N.m)|| !isFinite(N.d))delete S.norm[k];
else{N.n=Math.max(0,N.n|0);N.m=clamp(N.m,0,100);N.d=clamp(N.d,2,60);}
}
if(!Array.isArray(S.log))S.log=[];
S.log=S.log.filter(isObj).slice(-30);
if(!isObj(S.missed))S.missed={};
if(!Array.isArray(S.moments))S.moments=[];
S.moments=S.moments.filter(function(m){return isObj(m)&&typeof m.id==='string';}).slice(-8);
if(!isObj(S.last))S.last={peak: -99,slump: -99};
S.protect=Math.max(0,num(S.protect,0)|0);
S.seq=Math.max(0,S.seq|0);
if(S.inj!==null&& !validInjury(S.inj))S.inj=null;
if(S.band!==null&& !bandById(S.band))S.band=null;

if(S.ng!==undefined&& !(isObj(S.ng)&&INJURIES[S.ng.k]))delete S.ng;
if(S.ng){S.ng.left=clamp(num(S.ng.left,1)|0,0,5);if(S.ng.c!=='rest'&&S.ng.c!=='play')delete S.ng.c;}

if(S.br!==undefined&& !(typeof S.br==='number'&&isFinite(S.br)&&S.br>=0&&S.br<=1.5))delete S.br;
if(S.rd!==undefined)S.rd=clamp(num(S.rd,0)|0,0,3);
if(S.big!==undefined){if(!Array.isArray(S.big))delete S.big;else S.big=S.big.filter(function(x){return typeof x==='number'&&isFinite(x);}).slice(-4);}
return S;
}


function seedNorms(p,S){
var log=p&&p.stats&&Array.isArray(p.stats.log)?p.stats.log:[],groups={};
log.forEach(function(e){
if(!e||typeof e.perf!=='number'|| !isFinite(e.perf))return;
var k=levelKey(e.level)+':'+(e.simulated?'s':'p');
(groups[k]=groups[k]||[]).push(clamp(e.perf,0,100));
});
for(var k in groups){
var a=groups[k],m=mean(a),d=mean(a.map(function(v){return Math.abs(v-m);}));
if(a.length<2)continue;
S.norm[k]={m:r2(m),n:a.length,d:r2(clamp(a.length>=4?d:num(TUNE.form.sdInit[p.role],20),2,60))};
}
}
function validInjury(j){
if(!isObj(j)|| !INJURIES[j.kind]|| !isObj(j.pen))return false;
if(j.phase!=='out'&&j.phase!=='back')return false;
j.out=Math.max(0,num(j.out,0)|0);
j.total=Math.max(1,num(j.total,1)|0);
j.missed=Math.max(0,num(j.missed,0)|0);
for(var k in j.pen)if(!isFinite(j.pen[k]))delete j.pen[k];
if(!isObj(j.rehab))j.rehab={book:0,push:0,at:null};
j.rehab.book=Math.max(0,j.rehab.book|0);j.rehab.push=Math.max(0,j.rehab.push|0);
if(j.phase==='back'){
if(!isObj(j.back)|| !(j.back.total>=1))return false;
j.back.left=clamp(num(j.back.left,0)|0,0,j.back.total);
j.back.k=clamp(num(j.back.k,TUNE.injury.k0),0,1);
}
if(!Array.isArray(j.repl))j.repl=[];
if(j.adj!==undefined){if(!isObj(j.adj))delete j.adj;else{j.adj.k=clamp(num(j.adj.k,0),-0.5,0.5);j.adj.f=clamp(num(j.adj.f,0)|0,-3,6);j.adj.rk=clamp(num(j.adj.rk,1),0.25,2);}}
return true;
}


function bandById(id){for(var i=0;i<BANDS.length;i++)if(BANDS[i].id===id)return BANDS[i];return null;}
function band(form){
var f=num(form,50);
for(var i=0;i<BANDS.length;i++)if(f<BANDS[i].hi)return BANDS[i];
return BANDS[BANDS.length-1];
}
function trendOf(p){
var fs=p&&p.stats&&Array.isArray(p.stats.formSeries)?p.stats.formSeries:[],f=num(p&&p.form,50);
var ref=fs.length>=4?fs[fs.length-4]:fs.length?fs[0]:f,d=Math.round(f-num(ref,f));
return{trend:d>=6?'up':d<= -6?'down':'flat',delta:d};
}


function initNorm(p,S,lvl,mode){

var best=null,order=LEVELS.indexOf(lvl);
LEVELS.forEach(function(l,i){
var N=S.norm[l+':'+mode]||S.norm[l+':p'];
if(N&&N.n>=3&&(!best||Math.abs(i-order)<Math.abs(best.i-order)))best={N:N,i:i};
});
if(best)return clamp(best.N.m-TUNE.form.step*(order-best.i),20,85);
return TUNE.form.par+4;
}


function evidence(p,fig,format){
if(!isObj(fig))return{up:1,down:1};
var V=TUNE.form.ev,F=PD()&&PD().FORMATS?PD().FORMATS[format]||PD().FORMATS.T20:null;
var role=p&&p.role,bowler=role==='pace'||role==='spin',batOnly=role==='batter'||role==='keeper';
var bats=Array.isArray(fig.bats)&&fig.bats.length?fig.bats:fig.bat?[fig.bat]:[];
var bu=0,bd=0,i;
for(i=0;i<bats.length;i++){
var b=bats[i];
if(!b)continue;
if(!b.notOut){bu=bd=1;break;}
var parB=F?num(F.parRuns,22)*100/num(F.parSR,128):17;
bu=1;bd=Math.max(bd,clamp(num(b.balls,0)/Math.max(1,parB),V.nb,1));
}
var w=fig.bowl,wv=0;
if(w&&num(w.balls,0)>=6){
var full=(F?Math.max(1,num(F.maxOversPerBowler,4)):4)*6;
wv=clamp(num(w.balls,0)/(full*V.sp),V.sMin,1);
}
if(bowler){bu*=V.off;bd*=V.off;}
if(batOnly)wv*=V.off;
var kv=fig.keep?V.kp:0,fv=Math.min(2,num(fig.catches,0)+num(fig.runOuts,0)+num(fig.stumpings,0))*V.fc;
var rest=Math.max(wv,kv,fv);
return{up:Math.max(bu,rest),down:Math.max(bd,rest)};
}



function nextForm(p,perf,ctx){
var S=ensure(p),T=TUNE.form,fx=(ctx&&ctx.fx)||{},lvl=levelKey(fx.level),mode=ctx&&ctx.simulated?'s':'p';
var key=lvl+':'+mode,N=S.norm[key];
var ev=evidence(p,ctx&&ctx.fig,fx.format);
if(ev.up<=0&&ev.down<=0){
var fz0=Math.round(clamp(num(p.form,50),1,99));
return{form:fz0,E:N?r2(N.m):null,dev:0,z:0,chance:0,big:null,bigPts:0,askPts:0,zs:null,ev:0};
}
if(!N)N=S.norm[key]={m:initNorm(p,S,lvl,mode),n:0,d:num(T.sdInit[p.role],20)};
perf=clamp(num(perf,T.par),0,100);
var E=T.w*T.par+(1-T.w)*N.m,dev=perf-E;
var rd=Math.min(3,Math.max(0,S.rd|0)),low=Math.min(T.zClip,num(T.zLow,T.zClip)+num(T.zRun,0)*rd);
var sd=Math.max(T.sdMin,N.d*1.25),z=clamp(dev/sd,-low,T.zClip);


var e=z<0?ev.down:ev.up;
var zEv=z*e;
var rng=rngFor(p.id+':form:'+matchesOf(p)+':'+(fx.key||''));
var chance=T.chance?rng.normal(0,T.chance):0;


var rel=p.stories&&p.stories.rel,lean=rel&&isFinite(rel.morale)?clamp((rel.morale-55)/22,-1.5,1.5)*T.morale:0;





var sim= !!(ctx&&ctx.simulated),zz=sim?zEv*T.simW:zEv;
if(sim)lean*=T.simW;

var big=bigOf(ctx&&ctx.fig),bigPts=0;
if(big!==null){
if(typeof S.br!=='number'|| !isFinite(S.br))S.br=bigRate(p);
bigPts=T.big*(big-S.br)*(sim?T.simW:1)*(big>S.br?1:e);
S.br=r4(clamp(S.br+T.bigA*(big-S.br),0,1.5));
}

var askPts=ctx&&ctx.ask&& !sim?T.ask:0;


var f0=num(p.form,50),f1=f0+e*(T.rho-1)*(f0-50)+T.k*zz+chance+lean+bigPts+askPts;
var hold=num(T.hold,0);


if(hold>0&&zEv>=hold&&f1<f0)f1=Math.max(f1,Math.min(f0,T.holdHi));
if(hold>0&&zEv<= -hold&&f1>f0)f1=Math.min(f1,Math.max(f0,T.holdLo));
S.rd=zEv<= -hold&& !sim?Math.min(3,rd+1):zEv<= -hold?rd:0;
if(sim&&f1>T.simCap)f1=Math.max(T.simCap,Math.min(f1,f0));





var a=Math.max(T.normA,1/(N.n+2))*e,seen=N.n>=3?E+z*sd:perf;
N.m=clamp(N.m+a*(seen-N.m),0,100);
N.n=Math.min(9999,N.n+1);
N.d=clamp(N.d+Math.max(T.sdA,1/(N.n+3))*(Math.abs(seen-N.m)-N.d),2,60);
N.m=r2(N.m);N.d=r2(N.d);
return{form:Math.round(clamp(f1,1,99)),E:r2(E),dev:r2(dev),z:r2(z),chance:r2(chance),big:big,bigPts:r2(bigPts),askPts:askPts,
zs:r2(zEv),ev:r2(e)};
}


function bigOf(fig){
if(!isObj(fig))return null;
var bats=Array.isArray(fig.bats)&&fig.bats.length?fig.bats:fig.bat?[fig.bat]:[];
var bowls=Array.isArray(fig.bowls)&&fig.bowls.length?fig.bowls:fig.bowl?[fig.bowl]:[];
var r=0,w=0,i;
for(i=0;i<bats.length;i++)if(bats[i])r=Math.max(r,num(bats[i].runs,0));
for(i=0;i<bowls.length;i++)if(bowls[i])w=Math.max(w,num(bowls[i].wkts,0));
return r>=100||w>=5?1.5:r>=50||w>=3?1:0;
}

function bigRate(p){
var log=p&&p.stats&&Array.isArray(p.stats.log)?p.stats.log:[],n=0,t=0;
for(var i=log.length-1;i>=0&&n<30;i--){
var e=log[i];
if(!e)continue;
var b=e.bat,w=e.bowl,r=b?num(b.runs,0):0,k=w?num(w.wkts,0):0;
if(b&&Array.isArray(b.inns)){r=0;b.inns.forEach(function(x){r=Math.max(r,num(x&&x[0],0));});}
t+=r>=100||k>=5?1.5:r>=50||k>=3?1:0;
n++;
}
return n>=5?r4(t/n):TUNE.form.bigInit;
}




function afterMatch(p,ctx){
ctx=ctx||{};
var S=ensure(p),fx=ctx.fx||{},before=num(p.form,50),b0=band(before);
var nf=nextForm(p,ctx.perf,ctx);
p.form=nf.form;
var b1=band(p.form),out={formBefore:before,form:p.form,band:b1.id,entered:null,injury:null,back:false,cleared:false,why:nf};
var m=matchesOf(p);

if(b1.id==='peak'&&b0.id!=='peak'&&m-num(S.last.peak,-99)>=TUNE.moments.gap){S.last.peak=m;out.entered='peak';pushMoment(p,'peak',{form:p.form});}
if(b1.id==='slump'&&b0.id!=='slump'&&m-num(S.last.slump,-99)>=TUNE.moments.gap){S.last.slump=m;out.entered='slump';pushMoment(p,'slump',{form:p.form});}
S.band=b1.id;

var j=S.inj;

if(j&& !j.setback&&(j.phase==='out'||j.phase==='back')&& !ctx.farewell){
var srk=setbackRisk(j),srng=rngFor(p.id+':setback:'+j.id+':'+m);
if(srk>0&&srng()<srk){setback(p,S,j,srng,ctx);out.setback=true;return out;}
}
if(j&&j.phase==='out'){


j.out=Math.max(0,j.out-1);
j.through=(j.through|0)+1;
if(j.out<=0){startReturn(p,S,j);out.back=true;}
}else if(j&&j.phase==='back'){
j.back.left=Math.max(0,j.back.left-1);
j.played=(j.played|0)+1;
if(j.played===1)j.first={key:fx.key||null,perf:num(ctx.perf,null),opp:ctx.opp||null};
if(j.back.left<=0){closeInjury(p,S,j);out.cleared=true;}
}else if(!j){
if(S.protect>0)S.protect--;

var inj=S.ng&& !ctx.farewell?niggleMatch(p,S,ctx):rollInjury(p,ctx);
if(inj){out.injury=inj;injured(p,S,inj,ctx);}
else if(S.ng&&S.ng.m===matchesOf(p))out.niggle=niggle(p);
}
return out;
}



function effectOf(form){
var E=TUNE.effect,d=num(form,50)-50,a=clamp((Math.abs(d)-E.dead)/E.span,0,1);
return d<0? -a:a;
}
function matchMods(p){
var E=TUNE.effect,e=0,out={bat:{},bowl:{},field:{},sim:{bat:0,bowl:0},e:0,band:'steady'};
try{e=p&& !p.retired?effectOf(p.form):0;out.band=band(p&&p.form).id;}catch(x){e=0;}
var k;
for(k in E.bat)out.bat[k]=r4(1+E.bat[k]*e);
for(k in E.bowl)out.bowl[k]=r4(1+E.bowl[k]*e);
for(k in E.field)out.field[k]=r4(1+E.field[k]*e);
out.sim={bat:r2(E.sim.bat*e),bowl:r2(E.sim.bowl*e)};
out.e=r2(e);

var cj=null;
try{cj=carrying(p);}catch(x){cj=null;}
if(cj){
var fx=cj.effects;
if(fx.run)out.bat.runTimeMul=fx.run;
if(fx.perfect)out.bat.perfectScale=fx.perfect;
if(fx.loft)out.bat.loftMul=fx.loft;
if(fx.edge)out.bat.edgeMul=r4(out.bat.edgeMul*fx.edge);
['pace','accuracy','movement'].forEach(function(b){if(fx[b])out.bowl[b]=r4((out.bowl[b]||1)*fx[b]);});
out.injury={kind:cj.kind,scale:cj.scale};
}

var KS=TC.ProSkills,ym=null;
try{ym=KS&&typeof KS.matchMods==='function'?KS.matchMods(p):null;}catch(x){ym=null;}
if(ym&&ym.bowl)['accuracy','movement'].forEach(function(b){if(typeof ym.bowl[b]==='number')out.bowl[b]=r4((out.bowl[b]||1)*clamp(ym.bowl[b],0.7,1));});
if(ym&&ym.yips)out.yips=ym.yips;
return out;
}

function effectLines(p){
var e=effectOf(p&&p.form),E=TUNE.effect,out=[];
if(Math.abs(e)<0.05)return out;
var pct=function(v){var n=Math.round(v*100);return(n>0?'+':n<0?'\u2212':'')+Math.abs(n)+'%';};
var bowls=PD()&&PD().ROLES[p.role]?PD().ROLES[p.role].bowls:false,bats=p.role!=='pace'&&p.role!=='spin';

var timing=(1+(num(p.form,50)-50)/1000)*(1+E.bat.timingScale*e)-1;
if(bats|| !bowls)out.push({k:'bat',text:'TIMING '+pct(timing)+' · EDGES '+pct(E.bat.edgeMul*e)});
if(bowls)out.push({k:'bowl',text:'ACCURACY '+pct(E.bowl.accuracy*e)+' · MOVEMENT '+pct(E.bowl.movement*e)});
return out;
}


function formatCfg(fmt){var F=PD()&&PD().FORMATS?PD().FORMATS[fmt]:null;return F||{maxOversPerBowler:4};}
function loadOf(e){
if(!e|| !e.bowl|| !e.bowl.balls)return 0;
var F=formatCfg(e.format),q=Math.max(1,num(F.maxOversPerBowler,4))*6;
return e.bowl.balls/q;
}

function econLike(name,p,x,d,lo,hi){
var K=TC.ProSkills;
if(!K||typeof K[name]!=='function')return d;
try{var v=num(K[name](p,x),d);return clamp(v,lo,hi);}catch(e){return d;}
}


function bigOk(p,S){
var B=Array.isArray(S.big)?S.big:[],g=TUNE.injury.big.gap;
for(var i=0;i<B.length;i++)if(p.season-B[i]<=g)return false;


if(num(p.form,50)<25){
for(var n=0;n<S.log.length;n++){var x=S.log[n];if(x&&x.done&&isBig(x.kind)&&matchesOf(p)-x.done<TUNE.injury.big.mercy)return false;}
}
return true;
}
function diffRow(p){var D=TUNE.injury.big.diff,d=p&&p.difficulty;return D[d]||D.normal;}


function seasonFixtures(p){
var c=p&&p.cur,now=c?(Array.isArray(c.played)?c.played.length:0)+(Array.isArray(c.queue)?c.queue.length:0):0;
var last=p&&p.stats&&p.stats.seasons?p.stats.seasons[p.season-1]:null,n=0;
if(isObj(last))for(var k in last)n+=isObj(last[k])?num(last[k].m,0):0;
var S=p&&p.formState;
if(n&&S&&isObj(S.missed))n+=S.missed[p.season-1]|0;
return Math.max(n,now);
}
function econ(name,p,d,lo,hi){
var E=TC.ProEconomy;
if(!E||typeof E[name]!=='function')return d;
try{var v=num(E[name](p),d);return clamp(v,lo,hi);}catch(e){return d;}
}

function hazard(p,ctx){
ctx=ctx||{};
var T=TUNE.injury,S=ensure(p),fx=ctx.fx||{},fig=ctx.fig||{};
if(!p||p.retired)return 0;
var h=T.base*num(T.role[p.role],1);
if((p.role==='pace'||p.role==='allrounder_pace')&&styleType(p)==='fast')h*=T.fast;
h*=num(T.format[fx.format],1);

var bowls=PD()&&PD().ROLES[p.role]&&PD().ROLES[p.role].bowls;
if(bowls){
var F=formatCfg(fx.format),share=fig.bowl?fig.bowl.balls/(Math.max(1,num(F.maxOversPerBowler,4))*6):0;
h*=1+T.work*Math.max(-0.4,share-0.6);
var log=p.stats&&Array.isArray(p.stats.log)?p.stats.log.slice(-4):[];
if(log.length>=2){
var L=mean(log.map(loadOf));
h*=clamp(1+T.acute*(L-0.85),0.8,1.5);
}
}
var r=p.ratings||{};
h*=clamp(T.fitA-T.fitB*num(r.stamina,50),0.65,1.3);
if(p.age>30)h*=1+T.age*(p.age-30);
h*=econ('injuryRiskMul',p,1,0.5,1.5);

var Pr=Pro();
if(Pr&&typeof Pr.formatInjuryMul==='function'){try{h*=clamp(num(Pr.formatInjuryMul(p),1),0.8,1);}catch(eF){}}
if(S.protect>0)h*=T.protectMul;

h*=econLike('hazardMul',p,ctx.fx||null,1,0.4,2);


h*=num(T.formMul[band(p.form).id],1);
return clamp(h,0,0.5);
}
function seasonCount(S,season){
return S.log.filter(function(x){return x.season===season&&x.total>=2;}).length;
}
function pickType(p,S,rng){
var W=PICK[p.role]||PICK.batter,pairs=[],fast=styleType(p)==='fast';
var capped=seasonCount(S,p.season)>=TUNE.injury.seasonCap;

var big=bigOk(p,S),dw=diffRow(p)[0],keeper=p.keeper===true;

var R=p.stories&&p.stories.retire,fw=R&&R.plan&&R.plan.season===p.season;
if(fw)big=false;
var hadSide=S.log.some(function(x){return x.kind==='side';});
for(var k in W){
var t=INJURIES[k],w=W[k];
if(!t)continue;
if(isBig(k)&& !big)continue;
if(capped&&t.out[0]>=2)continue;
if(k==='sidere'&& !hadSide)continue;
if(isBig(k))w*=dw;
if(keeper&&(k==='hand'||k==='finger'))w*=2;
w*=econLike('pickMul',p,k,1,0,2);
if(k==='back')w*=fast?(p.age<=24?1.6:p.age>=31?0.6:1):0.5;
if(k==='knee')w*=1+0.15*Math.max(0,p.age-30);
if(k==='blow'&&p.role!=='batter'&& !/allrounder/.test(p.role))w*=0.3;
pairs.push([k,w]);
}
return pairs.length?rng.weighted(pairs):null;
}

function penaltyFor(p,type){
var t=INJURIES[type],W=roleWeights(p.role),dot=0,tw=0,k,out={};
if(!t)return out;
for(k in W)tw+=W[k];
for(k in t.skills)dot+=num(W[k],0)*t.skills[k];
var s=dot>0?t.ovr*tw/dot:0;
for(k in t.skills)out[k]=clamp(Math.round(s*t.skills[k]),1,TUNE.injury.maxSkill);
return out;
}
function rollInjury(p,ctx){
var S=ensure(p),fx=ctx.fx||{};
if(S.inj||p.retired||ctx.farewell)return null;
var h=hazard(p,ctx),rng=rngFor(p.id+':inj:'+(fx.key||'')+':'+matchesOf(p));
if(rng()>=h)return null;
var type=pickType(p,S,rng);
if(!type)return null;

var NG=TUNE.injury.niggle;
if((isBig(type)&& !INJURIES[type].contact&&rng()<NG.warn)||(NG.muscle.indexOf(type)>=0&&rng()<NG.warnMuscle)){
S.ng={k:type,id:'ng'+seq(S),left:rng.int(NG.left[0],NG.left[1]),s:p.season,m:matchesOf(p)};
S.nn=(S.nn|0)+1;
news(p,'press',own('NIGGLE: '+niggleWord(type)+'. The physio wants to see {own.him}. {own.He} can rest a match, or play on.',p),'injury');
return null;
}
return makeInjury(p,type,rng,ctx);
}

var NIGGLE_WORD={back:'LOWER BACK: TIGHT',backop:'LOWER BACK: SORE AGAIN',knee:'KNEE: SWOLLEN',kneerec:'KNEE: GIVING WAY',calf:'CALF: TIGHT',
sidere:'SIDE: TWINGING AGAIN',hamstring:'HAMSTRING: TIGHT',groin:'GROIN: TIGHT',side:'SIDE: TWINGING'};
function niggleWord(kind){return NIGGLE_WORD[kind]||(INJURIES[kind]?upper(INJURIES[kind].part)+': TIGHT':'A NIGGLE');}


function niggleMatch(p,S,ctx){
var ng=S.ng,NG=TUNE.injury.niggle,fx=(ctx&&ctx.fx)||{};
if(!ng.c)ng.c='play';
var rng=rngFor(p.id+':niggle:'+ng.id+':'+matchesOf(p)+':'+(fx.key||''));
var ch=NG.play*(ng.rested?NG.rest:1)*econLike('hazardMul',p,fx,1,0.4,2);
if(rng()<ch){
var j=makeInjury(p,ng.k,rng,ctx);
j.cause=ng.rested?'rested':'niggle';
delete S.ng;
return j;
}
ng.left=Math.max(0,(ng.left|0)-1);
if(ng.left<=0){
delete S.ng;
news(p,'press','The niggle has settled. The physio has gone back to looking worried about somebody else.','comeback');
}
return null;
}

function niggle(p){
var S=p&&p.formState,ng=S&&S.ng;
if(!ng|| !INJURIES[ng.k]||(S.inj))return null;
return{id:ng.id,kind:ng.k,word:niggleWord(ng.k),part:INJURIES[ng.k].part,tier:tierOf(ng.k),left:ng.left|0,choice:ng.c||null,rested: !!ng.rested,
risk:Math.round(TUNE.injury.niggle.play*(ng.rested?TUNE.injury.niggle.rest:1)*100)};
}

function niggleChoice(p,c){
var S=ensure(p),ng=S.ng;
if(!ng||(c!=='rest'&&c!=='play'))return false;
ng.c=c;
return true;
}

function niggleRested(p){
var S=ensure(p),ng=S.ng;
if(!ng)return false;
ng.rested=1;
return true;
}
function makeInjury(p,type,rng,ctx){
var t=INJURIES[type],S=ensure(p),fx=(ctx&&ctx.fx)||{};
var out=rng?rng.int(t.out[0],t.out[1]):t.out[0];
out=Math.max(1,Math.round(out*econ('recoveryMul',p,1,0.5,1.5)));


if(isBig(type)){
out=Math.max(1,Math.round(out*diffRow(p)[1]));
var sf=seasonFixtures(p);
if(sf>=2)out=Math.max(1,Math.min(out,Math.floor(sf/2)));
}
var I=p.intl||{};
return{id:'inj'+seq(S),kind:type,label:t.label,part:t.part,sev:t.sev,season:p.season,match:matchesOf(p),
key:fx.key||null,opp:ctx&&ctx.opp?ctx.opp:null,level:fx.level||null,format:fx.format||null,
phase:'out',out:out,total:out,missed:0,pen:penaltyFor(p,type),fade:t.fade,
rehab:{book:0,push:0,at:null},repl:[],intl:I.status==='squad',played:0,tier:tierOf(type)};
}

function injured(p,S,j,ctx){
S.inj=j;
if(isBig(j.kind)){S.big=(Array.isArray(S.big)?S.big:[]).concat([p.season]).slice(-4);}
S.log.push({id:j.id,kind:j.kind,season:j.season,match:j.match,total:j.total,sev:j.sev,missed:0,back:null});
if(S.log.length>30)S.log.splice(0,S.log.length-30);
pushMoment(p,'injury',{inj:j.id,type:j.kind,label:j.label,out:j.total,opp:j.opp||null});
timeline(p,'injury','Injured: '+j.label.toLowerCase()+(j.opp?' v '+j.opp:'')+' (out for '+j.total+' '+(j.total===1?'match':'matches')+')');
news(p,'press',injuryNews(p,j),'injury');
feed(p,{kind:'injury',injury:j.label.toLowerCase(),weeks:j.total});
}
function injuryNews(p,j){
var t=INJURIES[j.kind];

return'INJURY: '+j.label+', out for '+j.total+' '+(j.total===1?'match':'matches')+'.'+(t?' '+own(t.line,p):'');
}
function closeInjury(p,S,j){
S.log.forEach(function(x){if(x.id===j.id){x.missed=j.missed;x.back=j.backAt||null;x.done=matchesOf(p);}});
S.inj=null;
S.protect=TUNE.injury.protect;
}



function penalty(p){
var S=ensure(p),j=S.inj;
if(!j)return null;
var scale=j.phase==='out'?1:j.back?j.back.k*j.back.left/Math.max(1,j.back.total):0,sk={},any=false;
for(var k in j.pen){
var v=Math.round(j.pen[k]*scale);
if(v>0){sk[k]=v;any=true;}
}
if(!any)return{ovr:0,scale:r2(scale),skills:{},phase:j.phase};
var base=p.ratings||{},r=applyPen(base,sk);
return{ovr:Math.max(0,ovrOf(base,p.role)-ovrOf(r,p.role)),scale:r2(scale),skills:sk,phase:j.phase};
}
function applyPen(base,sk){
var r={},k;
for(k in base)r[k]=base[k];
for(k in sk)if(typeof r[k]==='number')r[k]=Math.max(5,r[k]-sk[k]);
return r;
}

function effectiveSkills(p){
if(!p|| !p.ratings)return{};
var S=p.formState,j=S&&S.inj;
if(!j){var c={};for(var k in p.ratings)c[k]=p.ratings[k];return c;}
var pen=penalty(p);
return applyPen(p.ratings,pen?pen.skills:{});
}
function effectiveOvr(p){return p&&p.ratings?ovrOf(effectiveSkills(p),p.role):0;}







function carryScale(j){
if(!j)return 0;
if(j.phase==='out')return 1;
return j.back?clamp(num(j.back.k,0)*num(j.back.left,0)/Math.max(1,num(j.back.total,1)),0,1):0;
}

function setbackRisk(j){
var T=TUNE.injury.setback,sc=carryScale(j);
if(!j||j.setback||sc<=0)return 0;
return clamp(T.base*sc*(1+T.push*num(j.rehab&&j.rehab.push,0))*num(j.adj&&j.adj.rk,1),0,0.3);
}
var SETBACK_LINES=['It went again. The physio did warn you.','It went again in the field, and {own.he} walked straight off.',
'Back too soon, by about two weeks. The physio has updated the whiteboard.'];
function setback(p,S,j,rng,ctx){
var T=TUNE.injury.setback,rg=T.out[j.sev]||T.out.moderate;
var n=Math.max(1,Math.round(rng.int(rg[0],rg[1])*econ('recoveryMul',p,1,0.5,1.5)));
j.out=(j.phase==='out'?j.out:0)+n;
j.phase='out';
j.total=j.missed+j.out;
j.back=null;
j.played=0;
j.setback=1;
j.rehab={book:num(j.rehab&&j.rehab.book,0),push:num(j.rehab&&j.rehab.push,0),at:null,last:j.rehab?j.rehab.last||null:null};
S.log.forEach(function(x){if(x.id===j.id){x.total=j.total;x.setback=true;}});
var said=own(pickOf(SETBACK_LINES,p.id+':'+j.id),p);
pushMoment(p,'injury',{inj:j.id,type:j.kind,label:j.label,out:n,setback:true,line:said,opp:ctx&&ctx.opp?ctx.opp:null});
timeline(p,'injury','Setback: the '+j.label.toLowerCase()+' went again (out for '+n+' '+(n===1?'match':'matches')+')');
news(p,'press','SETBACK: the '+j.label.toLowerCase()+' has gone again. Out for '+n+' more '+(n===1?'match':'matches')+'. '+said,'injury');
feed(p,{kind:'injury',injury:j.label.toLowerCase(),weeks:n});
}




function carrying(p){
var S=p&&p.formState,j=S&&S.inj,t=j?INJURIES[j.kind]:null;
if(!j|| !t|| !p||p.retired)return null;
var sc=carryScale(j);
if(sc<=0.001)return null;
var fx={},k,P=t.play||{};
for(k in P)fx[k]=r4(1+(P[k]-1)*sc);
var rk=setbackRisk(j),left=j.phase==='back'&&j.back?j.back.left:j.out+num(j.fade,3);
return{id:j.id,kind:j.kind,label:j.label,word:t.word||upper(t.part||'INJURY'),says:own(t.says||'',p),part:j.part,sev:j.sev,
phase:j.phase,through:j.phase==='out',scale:r2(sc),left:left,risk:r4(rk),riskWord:rk<0.035?'SMALL':rk<0.07?'SOME':'REAL',
pushed:num(j.rehab&&j.rehab.push,0)>num(j.rehab&&j.rehab.book,0),effects:fx};
}


function carryWords(p){
var c=carrying(p);
return c?{t:(c.through?'STRAPPED UP: ':'STILL SORE: ')+upper(c.label),says:c.says||'',
fit:c.through?'PLAYING THROUGH IT':'FIT IN '+c.left+(c.left===1?' MATCH':' MATCHES')}:null;
}
function ovrNow(p){
var base=p&&p.ratings?ovrOf(p.ratings,p.role):0,now=effectiveOvr(p);
return{base:base,now:now,delta:now-base};
}


function absence(p){
var S=p&&p.formState,j=S&&S.inj;
if(!j||j.phase!=='out'||j.out<=0||p.retired)return null;
return{reason:'injury',injury:injuryView(p,j),left:j.out};
}


function afterAbsent(p,ctx){
ctx=ctx||{};
var S=ensure(p),j=S.inj,fx=ctx.fx||{};
if(!j||j.phase!=='out')return{left:0,back:false,sel:null,injury:null};
j.missed++;
j.out=Math.max(0,j.out-1);
S.missed[p.season]=(S.missed[p.season]|0)+1;
if(ctx.repl&&ctx.repl.name){
j.repl.push({id:ctx.repl.id||null,name:ctx.repl.name,short:ctx.repl.short||ctx.repl.name,perf:num(ctx.repl.perf,null),line:ctx.repl.line||'',
intl:fx.level==='international',key:fx.key||null});
if(j.repl.length>6)j.repl.splice(0,j.repl.length-6);
}
var out={left:j.out,back:false,sel:null,injury:null};
if(j.out<=0){
startReturn(p,S,j);
out.back=true;
out.sel=returnCase(p,j);

var cm=S.moments[S.moments.length-1];
if(cm&&cm.kind==='comeback'&&cm.inj===j.id&&out.sel)cm.sel={kept:out.sel.kept,why:out.sel.why,repl:out.sel.repl};
}
out.injury=injuryView(p,j);
return out;
}
function startReturn(p,S,j){
var k0=returnK(j),fade=returnFade(j);
j.phase='back';
j.back={left:fade,total:fade,k:r2(k0)};
j.backAt=matchesOf(p);
pushMoment(p,'comeback',{inj:j.id,type:j.kind,label:j.label,missed:j.missed,through:j.through|0});

if(!j.missed&&j.through){
timeline(p,'comeback','Played through a '+j.label.toLowerCase());
news(p,'press','FIT AGAIN: the '+j.label.toLowerCase()+own(' has settled. {own.He} played through it. The physio has stopped wincing.',p),'comeback');
}else if(!j.missed){

timeline(p,'comeback','Fit again after a '+j.label.toLowerCase()+': missed nothing');
news(p,'press','FIT AGAIN: the '+j.label.toLowerCase()+' healed in time. No matches missed. The physio has signed it off. In pen.','comeback');
}else{
timeline(p,'comeback','Fit again after a '+j.label.toLowerCase()+': missed '+j.missed+' '+(j.missed===1?'match':'matches'));
news(p,'press','FIT AGAIN: back from the '+j.label.toLowerCase()+' after '+j.missed+' '+(j.missed===1?'match':'matches')+'. The physio has signed it off. In pen.','comeback');
}
feed(p,{kind:'comeback',weeks:j.missed});
}

function returnK(j){
var T=TUNE.injury,rb=j.rehab||{book:0,push:0};
var k=clamp(T.k0+T.book.k*num(rb.book,0)+T.push.k*num(rb.push,0),T.book.kMin,T.push.kMax);
return j.adj?clamp(k+num(j.adj.k,0),0.3,T.push.kMax):k;
}
function returnFade(j){
var T=TUNE.injury,rb=j.rehab||{book:0,push:0};
return Math.max(2,num(j.fade,3)-Math.floor(num(rb.book,0)/T.book.fadePer)+num(j.adj&&j.adj.f,0));
}

function outCap(p,j){
j=j||(p&&p.formState?p.formState.inj:null);
if(!j|| !isBig(j.kind))return 99;
var sf=seasonFixtures(p);
return sf>=2?Math.max(1,Math.floor(sf/2)-num(j.missed,0)):99;
}



function adjust(p,o){
var S=p&&p.formState,j=S&&S.inj;
if(!j|| !o)return null;
j.adj=isObj(j.adj)?j.adj:{k:0,f:0,rk:1};
if(typeof o.k==='number')j.adj.k=clamp(num(j.adj.k,0)+o.k,-0.5,0.5);
if(typeof o.fade==='number')j.adj.f=clamp((num(j.adj.f,0)+o.fade)|0,-3,6);
if(typeof o.risk==='number')j.adj.rk=clamp(num(j.adj.rk,1)*o.risk,0.25,2);
if(typeof o.out==='number'&&o.out&&j.phase==='out'){
var n=Math.max(1,j.out+Math.round(o.out));
if(o.out>0)n=Math.min(n,Math.max(j.out,outCap(p,j)));
j.out=n;
j.total=j.missed+j.out;
S.log.forEach(function(x){if(x.id===j.id)x.total=j.total;});
}
return{out:j.out,total:j.total};
}


function returnCase(p,j,projected){
var P=Pro(),I=p.intl||{},T=TUNE.select;
if(!P||I.status!=='squad'|| !j)return null;
var reps=j.repl.filter(function(r){return r.intl&&typeof r.perf==='number';});
var thr=0,bar=35;
try{thr=P.intlThreshold(p);bar=(P.TUNE.select.dropAvg&&P.TUNE.select.dropAvg[p.role])||35;}catch(e){thr=70;}


var cs=ovrOf(p.ratings,p.role)-thr+(num(p.form,50)-50)*T.formW;
var rec=(I.recent||[]).slice(-6),recM=rec.length?mean(rec):bar+T.recKeep;
var rp=reps.length?mean(reps.map(function(r){return r.perf;})):null,who=reps.length?reps[reps.length-1]:null;
var took=rp!==null&&reps.length>=1&&rp>=T.replBar;
var dropped=cs<T.dropGap||(took&&recM<bar+T.recKeep);
void projected;
return{kept: !dropped,case:r2(cs),rec:r2(recM),repl:who?{name:who.name,short:who.short,perf:Math.round(rp),n:reps.length}:null,


why:dropped?(took?(TC.Pron?TC.Pron.fill(who.short+' took {his} chance',who.g==='f'||who.g==='m'?who:womensWorld(p)?'f':who):who.short+' took his chance'):own('the selectors want to see {own.him} back to {own.his} best first',p))
:(who&&rp!==null&&rp<T.replLow?'the replacement did not take it':took?own('{own.his} record speaks louder',p):'straight back in')};
}


function nextKey(p){var q=p&&p.cur&&Array.isArray(p.cur.queue)?p.cur.queue[0]:null;return q?q.key:null;}
function rehabOptions(p){
var S=p&&p.formState,j=S&&S.inj;
if(!j)return null;
var key=nextKey(p),done=j.rehab.at&&j.rehab.at===key,T=TUNE.injury;
var why=j.phase!=='out'?'back': !key?'none':done?'done':null;
var salt=p.id+':rehab:'+j.id+':'+(j.rehab.book+j.rehab.push);
var pushOk=j.out>=2;
return{
available: !why,why:why,done:{book:j.rehab.book,push:j.rehab.push},last:j.rehab.last||null,
plans:[
{id:'book',title:REHAB.book.title,tag:REHAB.book.effect,line:own(pickOf(REHAB.book.lines,salt+'b'),p),
effect:own('Lighter fade when {own.he} is back',p)+(j.rehab.book%T.book.fadePer===T.book.fadePer-1?', and a match shorter':'')},
{id:'push',title:REHAB.push.title,tag:REHAB.push.effect,line:own(pickOf(REHAB.push.lines,salt+'p'),p),ok:pushOk,
effect:pushOk?(j.rehab.push%T.push.per===T.push.per-1?'Back a match sooner':'Half a match sooner')+', a heavier fade':own('Too late to push: {own.he} misses this one either way',p)}
]
};
}

function rehab(p,plan){
var S=ensure(p),j=S.inj,T=TUNE.injury;
if(!j)return{error:'none'};
if(j.phase!=='out')return{error:'back'};
if(plan!=='book'&&plan!=='push')return{error:'plan'};
var key=nextKey(p);
if(!key)return{error:'none'};
if(j.rehab.at===key)return{error:'done'};
j.rehab.at=key;
var text,salt=p.id+':rehab:'+j.id+':'+(j.rehab.book+j.rehab.push);
if(plan==='book'){
j.rehab.book++;
text=own(pickOf(REHAB.book.lines,salt+'b'),p);
}else{
j.rehab.push++;
text=own(pickOf(REHAB.push.lines,salt+'p'),p);
if(j.rehab.push%T.push.per===0&&j.out>=2){j.out--;j.total=Math.max(j.missed+j.out,1);}
}
j.rehab.last=plan;
return{ok:true,plan:plan,text:text,injury:injuryView(p,j)};
}



function offSeason(p){
var S=ensure(p),j=S.inj,T=TUNE.injury;
delete S.ng;


if(p&& !p.retired&&typeof p.form==='number'&&isFinite(p.form))p.form=Math.round(clamp(50+num(TUNE.form.winter,1)*(p.form-50),1,99));
if(!j){S.protect=0;return null;}
if(j.phase==='out'){
j.out=0;
j.phase='back';
var fade=Math.max(1,Math.ceil(num(j.fade,3)/2));
j.back={left:fade,total:fade,k:r2(T.k0*T.offK)};
j.backAt=matchesOf(p);
pushMoment(p,'comeback',{inj:j.id,type:j.kind,label:j.label,missed:j.missed,off:true});
timeline(p,'comeback','Fit for the new season after a '+j.label.toLowerCase());
feed(p,{kind:'comeback',weeks:j.missed});
}else if(j.back){
j.back.left=Math.max(1,Math.ceil(j.back.left/2));
j.back.k=r2(j.back.k*T.offK);
}
return injuryView(p,j);
}
function missed(p,season){
var S=p&&p.formState;
if(!S|| !isObj(S.missed))return 0;
if(season===undefined){var t=0;for(var k in S.missed)t+=S.missed[k]|0;return t;}
return S.missed[season]|0;
}


function pushMoment(p,kind,data){
var S=ensure(p),m={};
for(var k in data)m[k]=data[k];
m.id='fm'+seq(S);m.kind=kind;m.season=p.season;m.match=matchesOf(p);m.seen=false;

if(kind==='comeback')S.moments.forEach(function(x){if(x.kind==='injury'&&x.inj===m.inj&& !x.seen)x.seen=true;});
S.moments.push(m);
while(S.moments.length>8){
var i= -1;
for(var n=0;n<S.moments.length&&i<0;n++)if(S.moments[n].seen)i=n;
S.moments.splice(i<0?0:i,1);
}
return m;
}
function pendingMoments(p){
var S=p&&p.formState;
if(!S|| !Array.isArray(S.moments))return[];
return S.moments.filter(function(m){return!m.seen;}).map(clone);
}
function markMomentSeen(p,id){
var S=p&&p.formState,hit=false;
if(S&&Array.isArray(S.moments))S.moments.forEach(function(m){if(m.id===id&& !m.seen){m.seen=true;hit=true;}});
return hit;
}
function timeline(p,kind,text){
if(!p|| !Array.isArray(p.timeline))return;
p.timeline.push({season:p.season,age:p.age,match:matchesOf(p),kind:kind,text:text});
}
function news(p,kind,text,tag){
var P=Pro();
if(P&&typeof P.addNews==='function'){try{P.addNews(p,kind,text,tag);return;}catch(e){}}
if(!p|| !Array.isArray(p.news))return;
p.seq=(p.seq|0)+1;
p.news.unshift({id:'n'+p.seq,season:p.season,match:matchesOf(p),kind:kind,tag:tag||kind,text:text,read:false});
if(p.news.length>80)p.news.length=80;
}
function feed(p,ev){
var F=TC.ProFeed;
if(!F||typeof F.onEvent!=='function')return;
try{F.onEvent(p,ev);}catch(e){}
}


function injuryView(p,j){
if(!j)return null;
var pen=penalty(p),t=INJURIES[j.kind]||{};
var skills=[];
if(pen)for(var k in pen.skills)skills.push({key:k,name:SKILL_NAME[k]||upper(k),pts:pen.skills[k]});
skills.sort(function(a,b){return b.pts-a.pts;});
var full=0;
if(p&&p.ratings)full=Math.max(0,ovrOf(p.ratings,p.role)-ovrOf(applyPen(p.ratings,j.pen),p.role));

var ret=null;
if(j.phase==='out'){
ret={pen:Math.max(0,Math.round(full*returnK(j))),fade:returnFade(j)};
}
return{id:j.id,kind:j.kind,label:j.label,part:j.part,sev:j.sev,phase:j.phase,matchesLeft:j.phase==='out'?j.out:0,
matchesOut:j.total,missed:j.missed,penalty:pen?pen.ovr:0,penaltyFull:full,skills:skills,ret:ret,
fade:j.phase==='back'&&j.back?{left:j.back.left,total:j.back.total,k:j.back.k}:null,
rehab:{book:j.rehab.book,push:j.rehab.push,last:j.rehab.last||null},line:own(t.line||'',p),opp:j.opp||null,
repl:j.repl.length?clone(j.repl[j.repl.length-1]):null,intl: !!j.intl,
tier:tierOf(j.kind),cause:j.cause||null};
}


function batText(b){
if(Array.isArray(b.inns)&&b.inns.length>1)return b.inns.map(function(x){return x[0]+(x[2]?'*':'');}).join(' & ');
if(typeof b.text==='string'&&b.text.indexOf(' & ')>0)return b.text;
return b.runs+(b.notOut?'*':'');
}
function lastScores(p,n){
var log=p&&p.stats&&Array.isArray(p.stats.log)?p.stats.log.slice(-(n||5)):[];
return log.reverse().map(function(e){
var b=e.bat,w=e.bowl;
return{n:e.n,bat:b?batText(b):null,
bowl:w&&w.balls?w.wkts+'/'+w.runs:null,perf:e.perf,opp:e.oppShort||e.opp||'',format:e.format,level:e.level,
fd:typeof e.fd==='number'?e.fd:null,big:rowBig(e),


fz:typeof e.fz==='number'?e.fz:null,fp:typeof e.fp==='number'?e.fp:e.perf,day:dayOf(e)};
});
}

function dayOf(e){
var h=num(TUNE.form.hold,0.3);
if(e&&typeof e.fz==='number')return e.fz>=h?'good':e.fz<= -h?'poor':'usual';
if(e&&typeof e.fd==='number'&&e.fd)return e.fd>=3?'good':e.fd<= -3?'poor':'usual';
var v=e?num(e.perf,50):50;
return v>=62?'good':v<30?'poor':'usual';
}

function rowBig(e){
var b=e&&e.bat,w=e&&e.bowl,r=b?num(b.runs,0):0,k=w?num(w.wkts,0):0;
if(b&&Array.isArray(b.inns)){r=0;b.inns.forEach(function(x){r=Math.max(r,num(x&&x[0],0));});}
return r>=100||k>=5?1.5:r>=50||k>=3?1:0;
}


function risk(p){
var P=Pro(),I=p&&p.intl,S=p&&p.formState,j=S&&S.inj;
if(!p|| !I||p.retired)return null;
if(j&&j.phase==='out'&&j.intl&&I.status==='squad'){
var reps=j.repl.filter(function(r){return r.intl&&typeof r.perf==='number';});
if(reps.length){

var who=reps[reps.length-1],c=returnCase(p,j,true);
if(c&& !c.kept)return{level:'risk',text:upper(who.short)+(TC.Pron?TC.Pron.fill(' IS TAKING {HIS} CHANCE (',who):' IS TAKING HIS CHANCE (')+who.line+'): YOUR PLACE IS AT RISK'};
return{level:'watch',text:upper(who.short)+' IS IN FOR YOU ('+who.line+'). THE SELECTORS WILL TALK WHEN YOU ARE FIT'};
}
return{level:'watch',text:'OUT OF THE NATIONAL SIDE UNTIL FIT: THE SELECTORS WILL DECIDE ON YOUR RETURN'};
}
var T=P&&P.TUNE?P.TUNE.select:null;
if(!T)return null;
if(I.status==='squad'){
var rec=(I.recent||[]).slice(-T.dropMin),bar=(T.dropAvg&&T.dropAvg[p.role])||35;

var lv=typeof P.dropBar==='function'?P.dropBar(p):bar+12,long=(I.recent||[]).slice(-(T.dropRun||12));
if(long.length>=6&&mean(long)<lv)return{level:'risk',text:'NATIONAL PLACE AT RISK: THE SELECTORS WANT RUNS AND WICKETS, AND SOON'};
if(rec.length>=2){
var m=mean(rec),low=m<bar+4,cold=num(p.form,50)<T.dropForm+5;
if(low&&cold)return{level:'risk',text:'NATIONAL PLACE AT RISK: THE SELECTORS WANT RUNS AND WICKETS, AND SOON'};
if(low||(cold&&num(p.form,50)<T.dropForm))return{level:'watch',text:'THE SELECTORS ARE WATCHING: A BIG DAY WOULD HELP'};
}
return null;
}
if(I.status==='dropped')return{level:'watch',text:'DROPPED: HOT FORM ('+T.recallForm+'+) IN DOMESTIC CRICKET BRINGS THE RECALL'};
return null;
}
function state(p){
var S=p?ensure(p):fresh(),f=Math.round(num(p&&p.form,50)),b=band(f),tr=trendOf(p);
return{form:f,band:b.id,label:b.label,word:b.word,trend:tr.trend,delta:tr.delta,e:r2(effectOf(f)),
last:p?lastScores(p,5):[],effect:{e:r2(effectOf(f)),lines:p?effectLines(p):[]},
injury:p&&S.inj?injuryView(p,S.inj):null,risk:p?risk(p):null,ovr:p?ovrNow(p):{base:0,now:0,delta:0},
absent:p? !!absence(p):false,missed:p?missed(p,p.season):0,carry:p?carrying(p):null};
}

function why(p){
var st=state(p),out=[];
var S=p?ensure(p):null,lvl=p&&p.cur&&p.cur.queue[0]?levelKey(p.cur.queue[0].level):null;
var N=S&&lvl?S.norm[lvl+':p']||S.norm[lvl+':s']:null;
out.push({k:'band',text:st.label+' · '+st.form+' / 100'});
if(N&&N.n>=3)out.push({k:'norm',text:own('{own.HIS} USUAL DAY AT ',p)+upper(lvl)+' LEVEL RATES '+Math.round(N.m)+own(' ({own.HIS} LAST TEN MATCHES OR SO THERE). A BETTER ONE LIFTS THE FORM, A WORSE ONE DRAGS IT.',p)});
else out.push({k:'norm',text:own('A DAY BETTER THAN {own.HIS} USUAL LIFTS THE FORM, A WORSE ONE DRAGS IT.',p)});

var bowler=p&&(p.role==='pace'||p.role==='spin'),batOnly=p&&(p.role==='batter'||p.role==='keeper');
var bigWord=bowler?'A THREE-FOR':batOnly?'A FIFTY':'A FIFTY OR A THREE-FOR';
var bigs=st.last.filter(function(e){return e.big;});

out.push({k:'how',text:own('THE LAST MATCH COUNTS MOST. GREEN: A DAY BETTER THAN {own.HIS} USUAL, IT NEVER LOWERS THE FORM. RED: A WORSE ONE, IT NEVER LIFTS IT. AN ORDINARY DAY EASES IT BACK TOWARD STEADY, AND PEAK OR A SLUMP NEEDS MORE THAN A GOOD OR A POOR DAY TO HOLD.',p)});
out.push({k:'how',text:'ONE BAD DAY ONLY DENTS IT. A SHORT NOT-OUT OR A SHORT SPELL COUNTS FOR LITTLE, AND A MATCH WITHOUT A BAT, A BALL OR A CATCH DOES NOT COUNT.'});
out.push({k:'big',text:(bigs.length?'BIG DAYS IN THE LAST FIVE: '+bigs.map(function(e){return e.bowl&&parseInt(e.bowl,10)>=(e.big>=1.5?5:3)?e.bowl:e.bat;}).join(', ')+'. '
:'NO BIG DAY IN THE LAST FIVE. ')+bigWord+' LIFTS THE FORM ON TOP OF THE SCORE.'});
out.push({k:'how',text:'A SIM MATCH COUNTS HALF, AND ONLY PLAYED MATCHES MAKE A PEAK.'});
st.effect.lines.forEach(function(l){out.push({k:l.k,text:'IN A MATCH: '+l.text});});
if(Math.abs(st.e)<0.05)out.push({k:'none',text:'IN A MATCH: NOTHING EXTRA EITHER WAY. SKILL DOES THE WORK.'});
return out;
}



function debugInjure(p,typeId,o){
o=o||{};
var S=ensure(p);
var type=INJURIES[typeId]?typeId:(p.role==='pace'?'back':p.role==='spin'?'spinfinger':'finger');
var j=makeInjury(p,type,null,{fx:{},opp:o.opp||null});
if(typeof o.out==='number'){j.out=Math.max(1,o.out|0);j.total=j.out;}
S.inj=null;
injured(p,S,j,{});
if(o.phase==='back'){j.missed=j.total;j.out=0;startReturn(p,S,j);}
if(o.repl)j.repl.push({id:null,name:o.repl.name,short:o.repl.short||o.repl.name,perf:num(o.repl.perf,60),line:o.repl.line||'64 & 41',intl:true,key:null});
if(o.intl!==undefined)j.intl= !!o.intl;
return injuryView(p,j);
}
function debugForm(p,v){
var S=ensure(p),b0=band(p.form).id;
p.form=Math.round(clamp(num(v,50),1,99));
var b1=band(p.form).id;
if(b1!==b0&&(b1==='peak'||b1==='slump'))pushMoment(p,b1,{form:p.form});
S.band=b1;
if(p.stats&&Array.isArray(p.stats.formSeries)){p.stats.formSeries.push(p.form);if(p.stats.formSeries.length>40)p.stats.formSeries.shift();}
return state(p);
}

TC.ProForm={
VERSION:VERSION,TUNE:TUNE,BANDS:BANDS,INJURIES:INJURIES,PICK:PICK,REHAB:REHAB,SKILL_NAME:SKILL_NAME,
ensure:ensure,band:band,bandById:bandById,effectOf:effectOf,nextForm:nextForm,afterMatch:afterMatch,
evidence:evidence,dayOf:dayOf,
matchMods:matchMods,hazard:hazard,penaltyFor:penaltyFor,penalty:penalty,effectiveSkills:effectiveSkills,

carrying:carrying,carryWords:carryWords,carryScale:function(p){var S=p&&p.formState;return carryScale(S&&S.inj);},setbackRisk:function(p){var S=p&&p.formState;return setbackRisk(S&&S.inj);},
effectiveOvr:effectiveOvr,ovrNow:ovrNow,absence:absence,afterAbsent:afterAbsent,returnCase:returnCase,
rehabOptions:rehabOptions,rehab:rehab,offSeason:offSeason,missed:missed,pendingMoments:pendingMoments,
markMomentSeen:markMomentSeen,state:state,risk:risk,why:why,lastScores:lastScores,injuryView:function(p){var S=p&&p.formState;return S&&S.inj?injuryView(p,S.inj):null;},
debugInjure:debugInjure,debugForm:debugForm,

tierOf:tierOf,isBig:isBig,bigOk:function(p){return!!p&&bigOk(p,ensure(p));},niggle:niggle,niggleChoice:niggleChoice,
adjust:adjust,outCap:outCap,
niggleRested:niggleRested,niggleWord:niggleWord,seasonFixtures:seasonFixtures,
debugNiggle:function(p,kind){var S=ensure(p);S.inj=null;S.ng={k:INJURIES[kind]?kind:'back',id:'ng'+seq(S),left:2,s:p.season,m:matchesOf(p)};S.nn=(S.nn|0)+1;return niggle(p);}
};
})(typeof window!=='undefined'?window:globalThis);
