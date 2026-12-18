























(function(TC){
'use strict';
var T={
size:0.5,
full:{wide:1.15,edge:0.7,loft:0.5,hold:0.75},
fade:[1,0.85,0.6,0.35,0.15],
all:0.25,none:0.5,
first:3,
taps:10,
diff:{rookie:1,easy:1,normal:0.5,hard:0},
run:0.6
};
function num(v,d){var n=Number(v);return v!==null&&v!==undefined&&isFinite(n)?n:d;}
function isObj(v){return!!v&&typeof v==='object'&& !Array.isArray(v);}
function clamp(v,a,b){return v<a?a:v>b?b:v;}


function helpFor(season,perfect,difficulty){
var s=Math.max(1,Math.floor(num(season,1))),fade=T.fade[s-1]||0;
var need=perfect===null||perfect===undefined?1:clamp((T.none-perfect)/(T.none-T.all),0,1);
return Math.round(T.size*fade*need*num(T.diff[difficulty],T.diff.normal)*1e4)/1e4;
}

function taps(a){
var n=0,i;
if(!Array.isArray(a))return[0,0];
for(i=0;i<4;i++)n+=Math.max(0,num(a[i],0));
return[Math.max(0,num(a[0],0)),n];
}
function tapsOf(p,season){return taps(p&&isObj(p.pstat)&&isObj(p.pstat.tm)?p.pstat.tm[season]:null);}

function first(p){
var e=p.ease,t;
if(isObj(e)&&Array.isArray(e.t))return{m:num(e.m,0),t:[num(e.t[0],0),num(e.t[1],0)]};
t=tapsOf(p,1);
return{m:t[1]>0?clamp(num(p.pstat.n,1),1,T.first):0,t:t};
}
function shareOf(p){
var s=Math.max(1,Math.floor(num(p&&p.season,1))),t;
if(s===1){t=first(p);return t.m>=T.first&&t.t[1]>=T.taps?t.t[0]/t.t[1]:null;}
while(--s>=1){t=tapsOf(p,s);if(t[1]>=T.taps)return t[0]/t[1];}
return null;
}
function applies(p){return isObj(p)&& !isObj(p.challenge)&& !isObj(p.cheat);}
function matchCfg(p){return applies(p)?helpFor(p.season,shareOf(p),p.difficulty):null;}
function batMods(m,help){
if(typeof help!=='number'|| !isFinite(help))return m;
var o={},k,h=clamp(help,0,1),F=T.full;
for(k in m)o[k]=m[k];
o.goodRun=T.run;
if(!h)return o;
o.easeW=1+(F.wide-1)*h;
o.timingScale=num(m.timingScale,1)*o.easeW;
o.edgeMul=num(m.edgeMul,1)*(1+(F.edge-1)*h);
o.catchMul=num(m.catchMul,1)*(1+(F.hold-1)*h);
o.goodLoft=F.loft*h;
return o;
}
function afterMatch(p,fm){
if(!applies(p)||num(p.season,1)!==1)return;
var f=first(p),t=taps(fm&&isObj(fm.pstat)?fm.pstat.tm:null);

var held=fm&&isObj(fm.callBack)?Math.min(3,num(fm.callBack.after,0),t[0]):0;
t=[t[0]-held,t[1]-held];
if(f.m<T.first&&t[1]>0)f={m:f.m+1,t:[f.t[0]+t[0],f.t[1]+t[1]]};
p.ease=f;
}
var LINE='Batting is a little easier in your first seasons. The help fades, sooner if your timing is good, and ends after season 5.';

function line(p){return applies(p)&&num(p.season,1)===1&&matchCfg(p)>0?LINE:null;}

TC.ProEasier={T:T,LINE:LINE,helpFor:helpFor,shareOf:shareOf,matchCfg:matchCfg,batMods:batMods,afterMatch:afterMatch,line:line};
})(window.TC=window.TC||{});
