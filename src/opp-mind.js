

















































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function r3(v){return Math.round(v*1000)/1000;}



var SECTORS=[
{id:'longoff',label:'LONG-OFF',a:22.5,deep:['longOff','deepCover','longOn'],off:true},
{id:'cover',label:'COVER',a:67.5,deep:['deepCover','deepPoint','longOff'],off:true},
{id:'point',label:'POINT',a:112.5,deep:['deepPoint','thirdMan','deepCover'],off:true},
{id:'thirdman',label:'THIRD MAN',a:157.5,deep:['thirdMan','deepPoint'],off:true},
{id:'fineleg',label:'FINE LEG',a: -157.5,deep:['fineLeg','deepSquareLeg'],off:false},
{id:'square',label:'SQUARE LEG',a: -112.5,deep:['deepSquareLeg','fineLeg','deepMidwicket'],off:false},
{id:'midwicket',label:'MIDWICKET',a: -67.5,deep:['deepMidwicket','deepSquareLeg','longOn'],off:false},
{id:'longon',label:'LONG-ON',a: -22.5,deep:['longOn','deepMidwicket','longOff'],off:false}
];
function sectorOf(angle){
var a=((num(angle,0)+180)%360+360)%360-180,best=0,bd=999;
for(var i=0;i<SECTORS.length;i++){var d=Math.abs(a-SECTORS[i].a);if(d>180)d=360-d;if(d<bd){bd=d;best=i;}}
return best;
}










var PLANS={
yorkers:{label:'THE BLOCKHOLE',kind:'pace',band:'yorker',len:{yorker:2.4,full:1.1,good:0.85,short:0.8,bouncer:0.8},line:{middle:1.2,off:1.1,leg:0.6},kn:0.05,
field:'longon',line2:'YORKERS AT THE STUMPS, A MAN BACK STRAIGHT',answer:'DIG IT OUT AND RUN, OR STEP AWAY'},
corridor:{label:'THE CORRIDOR',kind:'pace',band:'good',len:{good:1.7,full:0.8,short:0.75},line:{off:1.5,middle:0.85,leg:0.5},wb:0.08,
field:'point',line2:'GOOD LENGTH ON FOURTH STUMP, OVER AFTER OVER',answer:'LEAVE IT, THEN DRIVE THE FULL ONE'},
short:{label:'SHORT AT THE BODY',kind:'pace',band:'bouncer',len:{short:1.05,bouncer:2.8,full:0.7,yorker:0.8},line:{middle:1.4,off:1.0,leg:0.65},
field:'square',line2:'BOUNCERS, AND A MAN AT DEEP SQUARE LEG FOR THE HOOK',answer:'SWAY, OR KEEP IT DOWN'},
wideyorker:{label:'WIDE YORKERS',kind:'pace',band:'yorker',phase:'death',len:{yorker:1.4,full:0.85},wy:0.3,kn:0.04,
field:'point',line2:'OUT OF REACH, ON THE CREASE',answer:'STAY LEG SIDE AND SLICE IT'},
stumps:{label:'SPIN AT THE STUMPS',kind:'spin',band:'full',len:{full:1.3,good:1.1,short:0.65},line:{middle:1.6,leg:0.7,off:0.8},
field:'midwicket',line2:'NO ROOM, A MAN BACK ON THE LEG SIDE',answer:'SWEEP IT, OR GO STRAIGHT'},
wideoff:{label:'SPIN WIDE OF OFF',kind:'spin',band:'good',len:{good:1.3,full:0.9},line:{off:1.7,middle:0.8,leg:0.5},
field:'cover',line2:'MAKE HIM REACH FOR IT',answer:'WAIT FOR IT, CUT LATE'},

nopull:{label:'NOTHING SHORT',kind:'pace',band:'full',fam:'pull',len:{short:0.3,bouncer:0.55,full:1.2,good:1.35,yorker:1.35},line:{off:1.45,middle:0.95,leg:0.45},
field:'square',line2:'FULL AND WIDE, A MAN BACK FOR THE PULL',answer:'DRIVE IT THROUGH THE OFF SIDE'},
nocut:{label:'NO WIDTH',kind:'pace',band:'good',fam:'cut',len:{short:0.55,bouncer:0.8,good:1.3,full:1.1},line:{off:0.45,middle:1.6,leg:0.75},
field:'point',line2:'AT THE STUMPS, NOTHING TO CUT',answer:'WORK IT INTO THE LEG SIDE'},
nodrive:{label:'BACK OF A LENGTH',kind:'pace',band:'good',fam:'drive',len:{full:0.45,yorker:1.15,good:1.6,short:0.8,bouncer:1.7},line:{off:1.2,middle:1.0,leg:0.6},
field:'cover',line2:'NOTHING TO DRIVE, A MAN BACK WHERE IT GOES',answer:'WAIT FOR THE FULL ONE, PULL THE SHORT ONE'},
nosweep:{label:'QUICKER AND STRAIGHTER',kind:'spin',band:'good',fam:'sweep',len:{full:0.75,good:1.4,short:0.6},line:{middle:1.6,off:0.85,leg:0.5},speed:1.06,
field:'square',line2:'FLAT AND QUICK AT THE STUMPS, NO TIME TO SWEEP',answer:'PLAY STRAIGHT, OR USE YOUR FEET'}
};
var WKT=60;
var PLAN_IDS=['yorkers','corridor','short','wideyorker','stumps','wideoff'];


var FAMS=[
{id:'sweep',re: /sweep|scoop|ramp|paddle/i,word:'SWEEP'},
{id:'pull',re: /pull|hook/i,word:'PULL'},
{id:'cut',re: /cut/i,word:'CUT'},
{id:'drive',re: /drive|punch/i,word:'DRIVE'},
{id:'flick',re: /flick|clip|glance/i,word:'FLICK'},
{id:'slog',re: /slog/i,word:'SLOG'}
];
var STRENGTH={pace:{pull:'nopull',cut:'nocut',drive:'nodrive',flick:'corridor'},spin:{sweep:'nosweep',drive:'wideoff',slog:'wideoff'}};
function famOf(name){
if(typeof name!=='string'|| !name)return null;
for(var i=0;i<FAMS.length;i++)if(FAMS[i].re.test(name))return FAMS[i].id;
return null;
}
function famWord(id){for(var i=0;i<FAMS.length;i++)if(FAMS[i].id===id)return FAMS[i].word;return String(id||'').toUpperCase();}


var ANALYST={k:0.5,share:0.27};


var PRIOR={yorker:[1.0,0.005],full:[2.5,0.02],good:[1.6,0.016],short:[2.3,0.012],bouncer:[1.4,0.016],w:8};


var PRIOR_FMT={ODI:{bouncer:[1.6,0.011]},TEST:{bouncer:[1.6,0.011]}};








var TUNING={
normal:{maxMoves:2,moveRuns:{T20:10,ODI:12,TEST:14},moveFours:2,moveLofts:3,gap:6,plans:1,
planRuns:{T20:20,ODI:28,TEST:40},planSR:{T20:150,ODI:110,TEST:70},planBalls:8,
beatBalls:12,beatK:0.95,cool:6,scoutK:1,k:1.15,
strRuns:{T20:14,ODI:16,TEST:20},strShare:0.34,strK:1.3},
hard:{maxMoves:3,moveRuns:{T20:8,ODI:10,TEST:12},moveFours:2,moveLofts:2,gap:4,plans:2,
planRuns:{T20:16,ODI:22,TEST:32},planSR:{T20:135,ODI:100,TEST:62},planBalls:6,
beatBalls:10,beatK:0.95,cool:0,scoutK:1,k:1.35,
strRuns:{T20:10,ODI:12,TEST:16},strShare:0.3,strK:1.2}
};

var ZONE={decay:0.9,min:60,full:150};
var LEN_KEYS=['yorker','full','good','short','bouncer'];

function fmtOf(f){f=String(f||'T20').toUpperCase();return f==='ODI'?'ODI':f==='TEST'?'TEST':'T20';}
function diffOf(d){return d==='hard'?'hard':d==='normal'?'normal':null;}


function create(format,difficultyId,scout){
var d=diffOf(difficultyId);
if(!d)return null;
var m={v:1,d:d,f:fmtOf(format),b:0,r:0,sec:[0,0,0,0,0,0,0,0],fr:[0,0,0,0,0,0,0,0],
lb:{pace:newBands(),spin:newBands()},side:[0,0],ty:{pace:[0,0],spin:[0,0]},
moved:[],lastMove: -99,plan:{},cool:{},tried:{},
log:[],plans:0,moves:0,ph:'middle',pref:null};
if(scout&&typeof scout==='object'&&num(scout.k,0)>0){
m.sc={k:clamp(num(scout.k,0),0,1),bands:scout.bands&&typeof scout.bands==='object'?scout.bands:null};
m.pref=choose(m,'pace',true);

var fav=num(scout.fav,-1)|0;
if(fav>=0&&fav<SECTORS.length&&m.sc.k>=ANALYST.k&&num(scout.favP,0)>=ANALYST.share){
m.moved.push(fav);
m.moves++;
m.an={sec:fav,p:r3(num(scout.favP,0))};
}
}
return m;
}


function shotsOf(m,kind){
if(!m.sh||typeof m.sh!=='object')m.sh={};
if(!m.sh[kind])m.sh[kind]={};
return m.sh[kind];
}


function strength(m,kind){
var T=TUNING[m.d],H=m.sh&&m.sh[kind],all=m.ty[kind];
if(!H|| !all||all[1]<=0||all[0]<6)return null;
var rate=all[1]/all[0],best=null,bx=0;
for(var f in H){
if(!H.hasOwnProperty(f)|| !STRENGTH[kind][f])continue;
var S=H[f],n=num(S[0],0),r=num(S[1],0);
if(n<2||r<T.strRuns[m.f]||r<all[1]*T.strShare||r/n<rate*T.strK)continue;
var x=r-n*rate;
if(x>bx){
var sec= -1,sv=0;
for(var j=0;j<8;j++)if(num(S[2+j],0)>sv){sv=S[2+j];sec=j;}
bx=x;best={fam:f,id:STRENGTH[kind][f],runs:r,balls:n,sec:sec};
}
}
return best;
}
function newBands(){return{yorker:[0,0,0],full:[0,0,0],good:[0,0,0],short:[0,0,0]};}
function band4(l){return l==='yorker'?'yorker':l==='full'?'full':l==='short'||l==='bouncer'?'short':'good';}
function ok(m){return!!m&&typeof m==='object'&&m.v===1&& !!TUNING[m.d];}




function yieldOf(m,kind,band){
var B=m.lb[kind][band]||[0,0,0],w=PRIOR.w,pr=PRIOR_FMT[m.f]&&PRIOR_FMT[m.f][band]||PRIOR[band],b=w,r=pr[0]*w,o=pr[1]*w;

if(band==='bouncer'){var Sb=m.lb[kind].short;if(Sb){b+=0.5*Sb[0];r+=0.5*Sb[1];o+=0.5*Sb[2];}}
var sb=m.sc&&m.sc.bands?m.sc.bands[band]:null;
if(sb&&sb.length>=3&&sb[0]>0){var sw=Math.min(30,num(sb[0],0))*m.sc.k;if(sw>0){b+=sw;r+=sw*sb[1]/sb[0];o+=sw*sb[2]/sb[0];}}
b+=B[0];r+=B[1];o+=B[2];
return[r/b,o/b];
}



function choose(m,kind,pre){
var best=null,bs= -Infinity,all=m.ty[kind],overall=all[0]>=6?all[1]/all[0]:null;
for(var i=0;i<PLAN_IDS.length;i++){
var id=PLAN_IDS[i],P=PLANS[id];
if(P.kind!==kind||(P.phase&&(pre||m.ph!==P.phase)))continue;
if(!pre&&m.last&&m.last[kind]===id)continue;
var y=yieldOf(m,kind,P.band),cost=y[0]-WKT*y[1];
if(overall!==null&&y[0]>=overall*0.95)continue;
var s= -cost-(m.tried[id]?0.6:0);
if(s>bs){bs=s;best=id;}
}
return best;
}
function planEv(m,id,kind,st){
var P=PLANS[id];

var why=st?st.runs+' RUNS OFF YOUR '+famWord(st.fam):null;

return{k:'plan',id:id,kind:kind,label:P.label,line:why||P.line2,answer:P.answer,why:why,fam:st?st.fam:null};
}
function startPlan(m,kind,ev){

var st=strength(m,kind);
if(st&&m.last&&m.last[kind]===st.id)st=null;
var id=st?st.id:choose(m,kind,false);
if(!id)return;
m.plan[kind]={id:id,b:0,r:0,o:0,before:r3(m.b?m.r/m.b:0),at:m.b};
if(st){m.plan[kind].fam=st.fam;if(st.sec>=0)m.plan[kind].sec=st.sec;}
m.tried[id]=1;
m.plans++;
ev.push(planEv(m,id,kind,st));
}



function after(m,ball){
var ev=[];
if(!ok(m)|| !ball)return ev;
var T=TUNING[m.d],f=m.f,runs=Math.max(0,num(ball.runs,0)|0),kind=ball.type==='spin'?'spin':'pace';
m.b++;m.r+=runs;
m.ty[kind][0]++;m.ty[kind][1]+=runs;
var LB=m.lb[kind][band4(ball.length)];
LB[0]++;LB[1]+=runs;if(ball.out)LB[2]++;
if(ball.length==='bouncer'){
var BB=m.lb[kind].bouncer||(m.lb[kind].bouncer=[0,0,0]);
BB[0]++;BB[1]+=runs;if(ball.out)BB[2]++;
}
if(typeof ball.phase==='string')m.ph=ball.phase;

var P=m.plan[kind];
if(P){
P.b++;P.r+=runs;if(ball.out)P.o++;
if(!ball.out&&P.b>=T.beatBalls&&P.r/P.b>=Math.max(P.before*T.beatK,T.planSR[f]/100)){
m.log.push({id:P.id,b:P.b,r:P.r,o:P.o,before:P.before});
m.plan[kind]=null;
m.cool[kind]=m.b+T.cool;
if(!m.last)m.last={};
m.last[kind]=P.id;
ev.push({k:'beaten',id:P.id,kind:kind,label:PLANS[P.id].label});
if(!T.cool)startPlan(m,kind,ev);
}
}

var fam=famOf(ball.shot),hasAng=runs>0&&ball.angle!==null&&ball.angle!==undefined&&isFinite(ball.angle);
if(fam){
var SH=shotsOf(m,kind),FS=SH[fam]||(SH[fam]=[0,0,0,0,0,0,0,0,0,0]);
FS[0]++;FS[1]+=runs;
if(hasAng)FS[2+sectorOf(ball.angle)]+=runs;
}

if(hasAng){
var s=sectorOf(ball.angle);
m.sec[s]+=runs;
if(ball.boundary)m.fr[s]++;
if(ball.lofted){if(!Array.isArray(m.lf))m.lf=[0,0,0,0,0,0,0,0];m.lf[s]++;}


if(!Array.isArray(m.aw)){m.aw=[0,0,0,0,0,0,0,0];m.aa=[0,0,0,0,0,0,0,0];}
var wA=ball.lofted?runs:0,aN=((ball.angle+180)%360+360)%360-180;
m.aw[s]=r3(m.aw[s]+wA);m.aa[s]=r3(m.aa[s]+wA*aN);
m.side[SECTORS[s].off?0:1]+=runs;
var lofts=Array.isArray(m.lf)?m.lf[s]:0;


if(m.moved.indexOf(s)<0&&m.sec[s]>=T.moveRuns[f]&&(m.fr[s]>=T.moveFours||lofts>=num(T.moveLofts,99))&&
lofts>=num(T.airMin,0)&&m.b-m.lastMove>=T.gap){
if(m.moved.length>=T.maxMoves)m.moved.shift();
m.moved.push(s);
m.lastMove=m.b;
m.moves++;
ev.push({k:'move',sec:s,label:SECTORS[s].label,deep:SECTORS[s].deep[0],why:moveWhy(m,{sec:s})});
}
}


var hot=m.b>=T.planBalls&&(m.r>=T.planRuns[f]||(m.b>=10&&100*m.r/m.b>=T.planSR[f]*1.15));
var kinds=T.plans>=2?['pace','spin']:[m.ty.spin[1]>m.ty.pace[1]?'spin':'pace'];
var live=(m.plan.pace?1:0)+(m.plan.spin?1:0);
for(var k=0;k<kinds.length&&live<T.plans;k++){
var kk=kinds[k];
if(m.plan[kk]||m.b<num(m.cool[kk],0)|| !(hot||(m.b>=T.planBalls&&strength(m,kk))))continue;
var n0=ev.length;
startPlan(m,kk,ev);
if(ev.length>n0)live++;
}
return ev;
}

function moveWhy(m,mv){
if(!ok(m)|| !mv)return'';
var s=num(mv.sec,-1),S=SECTORS[s];
if(!S)return'';
if(mv.plan&&PLANS[mv.plan]){
var P=m.plan&&(m.plan.pace&&m.plan.pace.id===mv.plan?m.plan.pace:m.plan.spin&&m.plan.spin.id===mv.plan?m.plan.spin:null);
return P&&P.fam?'FOR THE PLAN: '+PLANS[mv.plan].label+' · YOUR '+famWord(P.fam)+' GOES THERE':'FOR THE PLAN: '+PLANS[mv.plan].label;
}
var fr=m.fr[s]|0,rs=m.sec[s]|0,lf=Array.isArray(m.lf)?m.lf[s]|0:0;
if(m.an&&m.an.sec===s&&rs<num(TUNING[m.d].moveRuns[m.f],10))return"THE ANALYST'S FIELD · "+Math.round(100*m.an.p)+'% OF YOUR RUNS GO THROUGH '+S.label;
var head=fr>=2|| !lf?(fr?fr+(fr===1?' BOUNDARY':' BOUNDARIES')+' · ':''):lf+' IN THE AIR · ';
return head+rs+(rs===1?' RUN':' RUNS')+' THROUGH '+S.label+' THIS INNINGS';
}



var SKILL=[0.7,0.4],SKILL0=0.75;
function adapt(m,type,phase,skill){
if(!ok(m))return null;
var kind=type==='spin'?'spin':'pace';
if(typeof phase==='string')m.ph=phase;
var P=m.plan[kind],D=P?PLANS[P.id]:null;
if(!D||(D.phase&&m.ph!==D.phase))return null;
var sk=clamp(num(skill,SKILL0),0,1);
var a={length:{},line:{}},key,k=TUNING[m.d].k*(SKILL[0]+SKILL[1]*sk);
for(key in D.len)if(D.len.hasOwnProperty(key))a.length[key]=r3(Math.pow(D.len[key],k));
if(D.line)for(key in D.line)if(D.line.hasOwnProperty(key))a.line[key]=r3(Math.pow(D.line[key],k));
if(D.wy)a.wideYorkers=r3(D.wy*k);


if(D.kn)a.knuckle=r3(D.kn*Math.min(1,k));
if(D.wb)a.wobble=r3(D.wb*Math.min(1,k));
if(D.speed)a.speedMul=r3(1+(D.speed-1)*Math.min(1,k));
a.plan=P.id;
return a;
}




function angOf(m,s){


var S=SECTORS[s];
if(!(Array.isArray(m.aw)&&m.aw[s]>0))return null;
var a=clamp(m.aa[s]/m.aw[s],S.a-20,S.a+20);
return Math.round(a/5)*5;
}
function want(m){
if(!ok(m))return[];
var T=TUNING[m.d],out=[],seen={},plans=[];
for(var i=m.moved.length-1;i>=0;i--){
var s=m.moved[i];
if(!seen[s]){seen[s]=1;out.push({sec:s,deep:SECTORS[s].deep.slice(),plan:null,ang:angOf(m,s)});}
}
['pace','spin'].forEach(function(kind){
var P=m.plan[kind],D=P?PLANS[P.id]:null;
if(!D)return;
var si= -1;
for(var j=0;j<SECTORS.length;j++)if(SECTORS[j].id===D.field)si=j;
if(typeof P.sec==='number'&&SECTORS[P.sec])si=P.sec;
if(si>=0&& !seen[si]){seen[si]=1;plans.push({sec:si,deep:SECTORS[si].deep.slice(),plan:P.id,ang:angOf(m,si)});}
});

while(out.length+plans.length>T.maxMoves&&out.length)out.pop();
return out.concat(plans).slice(0,T.maxMoves);
}

function brief(m){
if(!ok(m)|| !m.pref|| !PLANS[m.pref])return null;
var P=PLANS[m.pref];
return{id:m.pref,label:P.label,line:P.line2,answer:P.answer};
}

function summary(m){
if(!ok(m))return null;
var log=m.log.slice();
['pace','spin'].forEach(function(k){var P=m.plan[k];if(P)log.push({id:P.id,b:P.b,r:P.r,o:P.o,before:P.before,live:true});});
return{plans:m.plans,moves:m.moves,log:log};
}


function newZone(){return{v:1,n:0,L:[[0,0,0],[0,0,0],[0,0,0],[0,0,0],[0,0,0]],S:[0,0,0,0,0,0,0,0],K:{pace:[0,0,0],spin:[0,0,0]}};}
function zoneOk(z){return!!z&&typeof z==='object'&&Array.isArray(z.L)&&z.L.length===5&&Array.isArray(z.S)&&z.S.length===8&&z.K&&Array.isArray(z.K.pace);}
function rd(v){return Math.round(v*10)/10;}

function zoneAdd(zone,balls){
var z=zoneOk(zone)?zone:newZone(),i,j;
if(!balls|| !balls.length)return z;
var D=ZONE.decay;
for(i=0;i<5;i++)for(j=0;j<3;j++)z.L[i][j]=rd(z.L[i][j]*D);
for(i=0;i<8;i++)z.S[i]=rd(z.S[i]*D);
['pace','spin'].forEach(function(k){for(var q=0;q<3;q++)z.K[k][q]=rd(z.K[k][q]*D);});
z.n=rd(num(z.n,0)*D+1);
balls.forEach(function(b){
if(!b)return;
var r=Math.max(0,num(b.runs,0)),o=b.out?1:0,li=num(b.len,-1);
if(li>=0&&li<5){z.L[li][0]+=1;z.L[li][1]+=r;z.L[li][2]+=o;}
var K=z.K[b.type==='spin'?'spin':'pace'];
K[0]+=1;K[1]+=r;K[2]+=o;
if(r>0&&b.angle!==null&&b.angle!==undefined&&isFinite(b.angle))z.S[sectorOf(b.angle)]+=r;
});
for(i=0;i<5;i++)for(j=0;j<3;j++)z.L[i][j]=rd(z.L[i][j]);
for(i=0;i<8;i++)z.S[i]=rd(z.S[i]);
return z;
}

function dossier(zone){
if(!zoneOk(zone))return null;
var L=zone.L,n=0,runs=0,outs=0,i;
for(i=0;i<5;i++){n+=L[i][0];runs+=L[i][1];outs+=L[i][2];}
var k=clamp((n-ZONE.min)/(ZONE.full-ZONE.min),0,1);
var band=function(ix){var b=0,r=0,o=0;ix.forEach(function(q){b+=L[q][0];r+=L[q][1];o+=L[q][2];});return{b:b,r:r,o:o};};
var full=band([0,1]),good=band([2]),short=band([3,4]);

var rate=outs>0&&n>0?outs/n:0,weak=null,wv=1.25;
[['short',short],['full',full],['channel',good]].forEach(function(x){
var B=x[1];
if(B.b<12||rate<=0)return;
var v=(B.o/B.b)/rate;
if(v>wv){wv=v;weak=x[0];}
});
var S=zone.S,off=S[0]+S[1]+S[2]+S[3],leg=S[4]+S[5]+S[6]+S[7];
var P=zone.K.pace,Sp=zone.K.spin;
var spin=Sp[0]>=18&&P[0]>=18&&(Sp[1]/Sp[0])<0.85*(P[1]/P[0]);
var bands={
yorker:[L[0][0],L[0][1],L[0][2]],full:[L[1][0],L[1][1],L[1][2]],good:[L[2][0],L[2][1],L[2][2]],
short:[rd(L[3][0]+L[4][0]),rd(L[3][1]+L[4][1]),rd(L[3][2]+L[4][2])],bouncer:[L[4][0],L[4][1],L[4][2]]
};

var fav= -1,fv=0;
for(i=0;i<8;i++)if(S[i]>fv){fv=S[i];fav=i;}
return{n:Math.round(n),weak:weak,full:runs>0?r3(full.r/runs):0.5,off:off+leg>0?r3(off/(off+leg)):0.5,spin:spin,k:r3(k),
bands:bands,fav:fav,favP:off+leg>0?r3(fv/(off+leg)):0};
}

TC.Mind={
create:create,after:after,adapt:adapt,want:want,brief:brief,summary:summary,choose:choose,
zoneAdd:zoneAdd,dossier:dossier,newZone:newZone,sectorOf:sectorOf,
moveWhy:moveWhy,strength:strength,famOf:famOf,
PLANS:PLANS,SECTORS:SECTORS,TUNING:TUNING,ZONE:ZONE,LEN_KEYS:LEN_KEYS,FAMS:FAMS,STRENGTH:STRENGTH,ANALYST:ANALYST,SKILL:SKILL
};
})(typeof window!=='undefined'?window:globalThis);
