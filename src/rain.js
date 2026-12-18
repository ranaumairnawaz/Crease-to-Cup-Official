































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var MIN={HUNDRED:5,T20:5,ODI:20};
var FULL={HUNDRED:20,T20:20,ODI:50};

var LOST={HUNDRED:[2,6],T20:[2,8],ODI:[4,20]};

var CHANCE={base:0.055,wet:0.19,cap:0.35,
sky:{damp:2.4,overcast:1.6,cloudy:1,humid:0.8,sunny:0.35,hot:0.15}};

var KIND={cut:0.72,called:0.2,wash:0.08};

var TABLE={

T20:[
[0,0,0,0,0,0,0,0,0,0],
[8.3,7.7,7.7,7.6,7.3,6.5,5.6,4.9,3.8,2.9],
[16.2,15,14.8,14.6,13.9,12.4,10.5,9.1,7.3,5.3],
[23.6,21.9,21.4,21,19.8,17.6,14.9,12.7,10.5,7.2],
[30.6,28.4,27.7,26.9,25.1,22.2,18.8,15.7,13.6,8.7],
[37.1,34.5,33.4,32.3,29.9,26.3,22.2,18.2,16.3,10],
[43.3,40.3,38.8,37.2,34.2,29.9,25.3,20.4,18.9,11],
[49.1,45.7,43.9,41.7,38.1,33.2,28,22.3,21.3,11.8],
[54.6,50.8,48.6,45.9,41.6,36.1,30.4,23.8,23.5,12.4],
[59.7,55.7,53,49.7,44.7,38.7,32.5,25.1,25.1,12.9],
[64.6,60.2,57,53.2,47.6,41,34.3,26.3,26.3,13.3],
[69.2,64.6,60.9,56.4,50.1,43.1,36,27.2,27.2,13.7],
[73.5,68.6,64.4,59.3,52.4,44.9,37.5,28,28,13.9],
[77.5,72.5,67.7,62,54.5,46.5,38.8,28.7,28.7,14.2],
[81.3,76.1,70.8,64.4,56.4,48,39.9,29.3,29.3,14.3],
[84.9,79.5,73.7,66.7,58,49.3,40.9,29.8,29.8,14.5],
[88.3,82.7,76.4,68.8,59.6,50.4,41.8,30.2,30.2,14.6],
[91.5,85.7,78.9,70.7,60.9,51.4,42.6,30.6,30.6,14.7],
[94.5,88.6,81.2,72.4,62.1,52.3,43.3,30.9,30.9,14.8],
[97.3,91.3,83.4,74,63.2,53.2,43.9,31.1,31.1,14.8],
[100,93.9,85.4,75.5,64.2,53.9,44.5,31.4,31.4,14.9]
],
ODI:[
[0,0,0,0,0,0,0,0,0,0],
[3.9,3.7,3.6,3.5,3.2,3,2.7,2.5,2.2,1.6],
[7.7,7.3,7,6.8,6.3,5.9,5.1,4.7,4.1,2.8],
[11.4,10.7,10.4,10,9.3,8.6,7.5,6.9,5.8,3.9],
[14.9,14.1,13.6,13,12.1,11.2,9.7,8.8,7.3,4.7],
[18.4,17.3,16.7,16,14.8,13.6,11.8,10.6,8.7,5.4],
[21.7,20.5,19.6,18.8,17.3,15.9,13.7,12.3,9.9,5.9],
[24.9,23.5,22.5,21.5,19.7,18,15.5,13.8,10.9,6.3],
[28.1,26.5,25.3,24,22.1,20.1,17.2,15.2,11.9,6.7],
[31.1,29.3,28,26.5,24.3,22,18.9,16.5,12.7,7],
[34.1,32.1,30.5,28.9,26.4,23.8,20.4,17.8,13.5,7.2],
[36.9,34.7,33,31.1,28.3,25.5,21.8,18.9,14.1,7.4],
[39.7,37.3,35.4,33.3,30.2,27.2,23.1,19.9,14.7,7.5],
[42.4,39.8,37.7,35.4,32.1,28.7,24.4,20.9,15.3,7.6],
[45,42.2,40,37.4,33.8,30.1,25.5,21.8,15.7,7.7],
[47.5,44.6,42.1,39.3,35.4,31.5,26.7,22.6,16.1,7.8],
[49.9,46.9,44.2,41.1,37,32.8,27.7,23.3,16.5,7.9],
[52.3,49.1,46.2,42.8,38.5,34,28.7,24,16.8,7.9],
[54.6,51.2,48.1,44.5,39.9,35.2,29.6,24.7,17.1,8],
[56.8,53.2,49.9,46.1,41.2,36.3,30.4,25.3,17.4,8],
[58.9,55.2,51.7,47.7,42.5,37.3,31.3,25.8,17.6,8],
[61,57.2,53.5,49.1,43.8,38.3,32,26.3,17.8,8],
[63,59,55.1,50.5,44.9,39.2,32.7,26.8,18,8.1],
[65,60.8,56.7,51.9,46,40.1,33.4,27.3,18.2,8.1],
[66.9,62.6,58.3,53.2,47.1,40.9,34,27.7,18.3,8.1],
[68.7,64.3,59.8,54.4,48.1,41.7,34.6,28,18.4,8.1],
[70.5,65.9,61.2,55.6,49.1,42.4,35.2,28.4,18.5,8.1],
[72.2,67.5,62.6,56.8,50,43.1,35.7,28.7,18.6,8.1],
[73.9,69.1,63.9,57.8,50.8,43.8,36.2,29,18.7,8.1],
[75.5,70.6,65.2,58.9,51.7,44.4,36.7,29.3,18.8,8.1],
[77.1,72,66.4,59.9,52.5,45,37.1,29.5,18.9,8.1],
[78.6,73.4,67.6,60.9,53.2,45.5,37.5,29.8,18.9,8.1],
[80.1,74.7,68.8,61.8,53.9,46.1,37.9,30,19,8.1],
[81.5,76.1,69.9,62.7,54.6,46.6,38.2,30.2,19,8.1],
[82.9,77.3,71,63.5,55.3,47,38.6,30.4,19.1,8.1],
[84.2,78.5,72,64.3,55.9,47.5,38.9,30.5,19.1,8.1],
[85.5,79.7,73,65.1,56.5,47.9,39.2,30.7,19.2,8.1],
[86.8,80.9,74,65.8,57,48.3,39.5,30.8,19.2,8.1],
[88,82,74.9,66.5,57.6,48.7,39.7,31,19.2,8.1],
[89.2,83.1,75.8,67.2,58.1,49,40,31.1,19.2,8.1],
[90.3,84.1,76.6,67.9,58.6,49.3,40.2,31.2,19.3,8.1],
[91.4,85.1,77.5,68.5,59,49.7,40.4,31.3,19.3,8.1],
[92.5,86.1,78.3,69.1,59.5,50,40.6,31.4,19.3,8.1],
[93.6,87,79,69.7,59.9,50.2,40.8,31.5,19.3,8.1],
[94.6,88,79.8,70.2,60.3,50.5,41,31.6,19.3,8.1],
[95.5,88.8,80.5,70.8,60.7,50.8,41.2,31.7,19.3,8.1],
[96.5,89.7,81.2,71.3,61,51,41.3,31.7,19.3,8.1],
[97.4,90.5,81.9,71.7,61.4,51.2,41.5,31.8,19.4,8.1],
[98.3,91.3,82.5,72.2,61.7,51.4,41.6,31.9,19.4,8.1],
[99.2,92.1,83.1,72.6,62,51.6,41.7,31.9,19.4,8.1],
[100,92.9,83.7,73.1,62.3,51.8,41.9,32,19.4,8.1]
]

};

function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function mix(seed,a){
var h=(seed>>>0)^Math.imul((a+1)>>>0,0x9E3779B1);
h=Math.imul(h^(h>>>15),0x85EBCA6B)^0x27D4EB2F;
return(h^(h>>>13))>>>0;
}
function rngOf(seed){
var U=TC.Util;
if(U&&typeof U.makeRng==='function')return U.makeRng(seed||1);
var s=seed>>>0||1;
return function(){s=(Math.imul(s^(s>>>15),1|s)+0x6D2B79F5)>>>0;return((s^(s>>>14))>>>0)/4294967296;};
}
function intIn(rng,a,b){return a+Math.floor(rng()*(b-a+1));}

function res(format,ballsLeft,w){
var R=TABLE[format];
if(!R)return 0;
var N=R.length-1,wk=Math.floor(num(w,0));
if(wk>=10)return 0;
wk=clamp(wk,0,9);
var u=clamp(num(ballsLeft,0)/6,0,N),lo=Math.floor(u),hi=Math.min(N,lo+1),t=u-lo;
return R[lo][wk]+(R[hi][wk]-R[lo][wk])*t;
}
function quota(format,overs){
var n=Math.max(1,Math.floor(num(overs,1)));
if(format==='ODI')return Math.min(10,Math.ceil(n/5));
return n>=10?Math.ceil(n/5):2;
}
function eligible(o){
o=o||{};
if(!FULL[o.format]||o.level==='school'||o.so)return false;
if(typeof o.overs==='number'&&o.overs>0&&o.overs<FULL[o.format])return false;
return true;
}
function chance(o){
o=o||{};
var C=TC.Comp,wet=C&&C.WET&&o.host?C.WET[o.host]||[]:[];
var p=wet.indexOf(num(o.month,0))>=0?CHANCE.wet:CHANCE.base;
var k=o.sky&&CHANCE.sky[o.sky]!==undefined?CHANCE.sky[o.sky]:1;
return Math.min(CHANCE.cap,p*k);
}
function plan(seed,o){
o=o||{};
if(!eligible(o)|| !TABLE[o.format])return null;
var rng=rngOf(mix(seed,9001)),N=FULL[o.format],M=MIN[o.format];
if(rng()>=chance(o))return null;
var k=rng(),kind=o.knockout||k<KIND.cut?'cut':k<KIND.cut+KIND.called?'called':'wash';
var L=LOST[o.format],lost=intIn(rng,L[0],L[1]),inn,at;
if(kind==='cut'){
inn=rng()<0.5?0:1;
at=inn===0?intIn(rng,2,N-2):intIn(rng,1,N-2);
}else if(kind==='called'){
inn=1;at=intIn(rng,M,N-1);lost=0;
}else{
inn=rng()<0.6?0:1;lost=0;
at=inn===0?intIn(rng,2,N-2):intIn(rng,1,M-1);
}
return{kind:kind,inn:inn,at:at,lost:lost};
}




function scaled(s1,r1,r2,g){
s1=num(s1,0);r1=Math.max(0.1,num(r1,100));r2=Math.max(0,num(r2,0));
if(r2>r1&&num(g,0)>0)return s1+g*(r2-r1)/100;
return s1*r2/r1;
}
function target(s1,r1,r2,g){return Math.floor(scaled(s1,r1,r2,g))+1;}
function parOf(s1,r1,used,g){return Math.floor(scaled(s1,r1,used,g));}


function chase(fm){
var R=fm&&fm.rain,inn=fm&&fm.innings?fm.innings[1]:null;
if(!R|| !inn||fm.current!==1||typeof inn.target!=='number')return null;
var revised= !!R.done&&R.kind!=='wash';
var totB=fm.format==='HUNDRED'?100:inn.oversLimit*6;
var left=Math.max(0,totB-inn.balls);
var out={revised:revised,target:inn.target,overs:inn.oversLimit,ballsLeft:left,runs:inn.runs,wickets:inn.wickets,
need:Math.max(0,inn.target-inn.runs),lost:R.done?num(R.lost,0):0,kind:R.done?R.kind:null,
r1:num(R.r1,100),r2:num(R.r2,100),par:null};
if(revised)out.par=parOf(fm.innings[0].runs,out.r1,out.r2-res(fm.format==='HUNDRED'?'T20':fm.format,left,inn.wickets),R.g);
return out;
}
function hud(fm){
var c=chase(fm);
return c&&c.revised&&c.par!==null&&fm.result===null?{par:c.par}:null;
}
function plate(fm){
var R=fm&&fm.rain,x=R&&R.last;
if(!x)return null;
if(x.kind==='wash'||x.kind==='called')return{text:'RAIN STOPS PLAY',sub:'NO MORE PLAY TODAY'};
if(x.inn===1){

var c=chase(fm),par=c&&c.revised&&c.par!==null?'\nPAR '+c.par+': LEVEL IF PLAY ENDS NOW':'';
return{text:'RAIN · '+x.lost+' OVERS LOST',sub:'REVISED TARGET '+x.target+' OFF '+x.overs+' OVERS'+par};
}
if(x.ended)return{text:'RAIN · '+x.lost+' OVERS LOST',sub:'INNINGS OVER · '+x.overs+' OVERS A SIDE'};
return{text:'RAIN · '+x.lost+' OVERS LOST',sub:'NOW '+x.overs+' OVERS A SIDE'};
}


function kick(fm){
var R=fm&&fm.rain,x=R&&R.last,inn=fm&&fm.innings?fm.innings[fm.current]:null;
if(!x||x.kind!=='cut'||x.ended|| !inn||fm.result||fm.current!==x.inn||Math.floor(inn.balls/6)!==x.at)return null;
return x.inn===1?x.lost+' OVERS LOST TO RAIN':x.overs+' OVERS A SIDE NOW';
}
function line(fm){
var R=fm&&fm.rain,x=R&&R.last;
if(!x)return null;
if(x.kind==='wash')return'Rain stops play, and it does not stop raining. No result.';
if(x.kind==='called')return'Rain stops play for good. The scorer has done the sums: par was '+x.par+'.';
if(x.inn===1)return'Rain. '+x.lost+' overs lost. The scorer has done the sums: '+x.target+' to win off '+x.overs+' overs.';
return'Rain. '+x.lost+' overs lost each side. It is '+x.overs+' overs a side now.';
}

TC.Rain={
TABLE:TABLE,MIN:MIN,FULL:FULL,LOST:LOST,CHANCE:CHANCE,KIND:KIND,
res:res,quota:quota,eligible:eligible,chance:chance,plan:plan,target:target,parOf:parOf,
chase:chase,hud:hud,plate:plate,line:line,kick:kick
};
})(typeof window!=='undefined'?window:globalThis);
