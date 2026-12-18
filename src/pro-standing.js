

































(function(TC){
'use strict';
var T={
from:3,
min:8,
hurt:4,


base:{batter:{T20:6.4,ODI:6.1,TEST:6.5},keeper:{T20:6.3,ODI:5.9,TEST:6.1},
pace:{T20:6.8,ODI:6.8,TEST:7.9},spin:{T20:7.0,ODI:7.3,TEST:8.4},
allrounder_pace:{T20:6.9,ODI:7.0,TEST:7.7},allrounder_spin:{T20:7.0,ODI:7.2,TEST:8.0}},
slope:0.015,dLo:0,dHi:20,
margin:0.4,
good:0
};
var ST={TUNE:T};
function num(v,d){var n=Number(v);return v!==null&&v!==undefined&&isFinite(n)?n:d===undefined?0:d;}
function isObj(v){return!!v&&typeof v==='object'&& !Array.isArray(v);}
function arr(v){return Array.isArray(v)?v:[];}
function r1(v){return Math.round(v*10)/10;}
function f1(v){return r1(v).toFixed(1);}
function Pro(){return TC.Pro||null;}
function X(){var P=Pro();return P&&P._xr?P._xr:null;}
function W(){var P=Pro();return P&&P._pw?P._pw:null;}
function info(p,ref){var P=Pro();return P?P.teamInfo(ref,p):null;}
function nameOf(p,ref){var i=info(p,ref);return i?i.name:'your side';}
function active(p,slot,s){var x=X();return x?x.activeContract(p,slot,s):null;}
function roleOf(p){var P=Pro(),r=P&&typeof P.roleId==='function'?P.roleId(p):p.role;return T.base[r]?r:T.base[p.role]?p.role:'batter';}



function ensure(p){
if(isObj(p.std)&&p.std.v===1)return p.std;
var fresh=num(p.season,1)<=1&&num(p.stats&&p.stats.matches,0)<=1;
p.std={v:1,f:fresh?1:num(p.season,1)+1,s:p.season,ref:null,n:0,sum:0,par:0,st:null,out:null,last:null,h:[]};
return p.std;
}
function count0(S,p,ref){S.s=p.season;S.ref=ref;S.n=0;S.sum=0;S.par=0;}

function sideOf(p){
var d=active(p,'domestic');
if(d)return d.team;
return num(p.season,1)<T.from&&p.contracts&&p.contracts.club?p.contracts.club.team:null;
}

function parOf(p,format,d){
var B=T.base[roleOf(p)],b=B[format]!==undefined?B[format]:B.T20;
return b+T.slope*Math.max(T.dLo,Math.min(T.dHi,num(d,5)));
}
ST._par=parOf;
ST.afterMatch=function(p,fx,rep,o){
if(!p|| !p.stats||p.retired|| !fx|| !rep||rep.absent)return null;
var S=ensure(p),ref=sideOf(p),e=p.stats.log[p.stats.log.length-1],r=rep.stories?rep.stories.rating:null;
if(S.s!==p.season||(ref&&S.ref!==ref))count0(S,p,ref);
if(!ref||fx.team!==ref||typeof r!=='number'|| !e||e.key!==fx.key)return null;
if(e.nr|| !(e.bat||e.bowl)||(o&&o.simulated)||e.simulated)return null;
S.n++;
S.sum=r1(S.sum+r);
S.par=Math.round((S.par+parOf(p,fx.format,e.d))*100)/100;
return S;
};

function lineOf(S,st){
var now=S.n?r1(S.par/S.n-T.margin):null;
return st?(now===null?st.t:Math.min(st.t,now)):now;
}

function notice(p,S){return S.st&&S.st.ref===sideOf(p)?S.st:null;}


function moving(p){var pl=isObj(p.xr)&&isObj(p.xr.plan)?p.xr.plan:{};return!!(pl.prov||pl.nat);}
function hurtFor(p){var F=p.formState,m=F&&isObj(F.missed)?num(F.missed[p.season],0):0;return m>=T.hurt;}
function say(p,title,text,kind){
var P=Pro(),n=P?P.addNews(p,kind||'note',text,'coach'):null;
if(n)n.title=title;
}
function voice(p,ref){return'Your coach at '+nameOf(p,ref)+': ';}
function plural(n,a,b){return n+' '+(n===1?a:b);}
ST.judge=function(p){
if(!p|| !p.stats|| !X())return null;
var S=ensure(p),ref=sideOf(p),w=W();
if(S.last&&S.last.s===p.season)return S.last;
if(S.s!==p.season||S.ref!==ref)count0(S,p,ref);
var V={s:p.season,ref:ref,k:'none',n:S.n,avg:S.n?r1(S.sum/S.n):null,par:S.n?Math.round(S.par/S.n*100)/100:null,t:null},st=notice(p,S),dom=active(p,'domestic');
if(S.st&& !st)S.st=null;
V.t=lineOf(S,st);
var last=p.retired||moving(p)||(w&&w.retiringNow&&w.retiringNow(p)),safe=num(p.season,1)<T.from;
var full=S.n>=T.min&&p.season>=S.f&& !hurtFor(p),poor=full&&V.avg<V.t;
if(!ref||last)V.k='none';
else if(!full){
if(st){
V.k=st.c?'clear':'carry';
V.hurt=hurtFor(p)?1:0;V.t=st.t;
if(st.c)S.st=null;else st.c=1;
}
}else if(safe)V.k=poor?'word':'ok';
else if(!dom)V.k='none';
else if(!poor){
V.k=st?'met':'ok';
V.good=V.avg>=r1(S.par/S.n+T.good)?1:0;
S.st=null;
}else if(st&&room(p,ref).length)V.k='out';
else{
V.k='warn';
S.st={s:p.season,ref:ref,t:V.t,c:0};
}
if(V.k==='warn'||V.k==='carry'){

if(dom&&num(dom.until,0)>p.season+1)dom.until=p.season+1;
}
if(V.k==='out'){
S.st=null;
S.out={s:p.season,ref:ref,name:nameOf(p,ref),n:num(S.outs,0)+1};
S.outs=S.out.n;
S.gone=arr(S.gone).filter(function(g){return g!==ref;}).concat([ref]).slice(-6);
if(num(dom.until,0)>p.season)dom.until=p.season;
var cp=p.captaincy&&p.captaincy.roles?p.captaincy.roles.dom:null;
V.cap=cp&&cp.team===ref?1:0;
X().timelineAdd(p,'contract','Let go by '+nameOf(p,ref)+' after two poor seasons');
}
S.last=V;
S.h.push({s:V.s,ref:ref,k:V.k,avg:V.avg,t:V.t,n:V.n});
if(S.h.length>6)S.h.splice(0,S.h.length-6);
tell(p,V);
return V;
};


function room(p,ref){
var gone=arr(p.std&&p.std.gone);
return sides(p).filter(function(r){return r.ref!==ref&& !r.refused;}).sort(function(a,b){
return(gone.indexOf(a.ref)>=0?1:0)-(gone.indexOf(b.ref)>=0?1:0)||a.need-b.need||(a.ref<b.ref? -1:1);
}).slice(0,2);
}

function tell(p,V){
var v=voice(p,V.ref),nm=nameOf(p,V.ref);
if(V.k==='word')say(p,'A POOR SEASON',v+'"Your average match rating was '+f1(V.avg)+'. I wanted '+f1(V.t)+'. You keep your place this time. From season '+T.from+', a poor season means a one-season deal with no raise."');
else if(V.k==='warn')say(p,'ONE MORE SEASON',v+'"That was a poor season. Your average match rating was '+f1(V.avg)+'. You have one more season here, with no raise. Average '+f1(V.t)+' or better and you stay. If not, we let you go."');
else if(V.k==='met')say(p,'TARGET MET',v+'"The target was '+f1(V.t)+'. You averaged '+f1(V.avg)+'. You are staying, and last season is forgotten."');
else if(V.k==='carry')say(p,'THE TARGET STANDS',(V.hurt?'You were out injured for too much of the season, so '+nm+' did not judge it.':'You did not play enough matches for '+nm+' to be judged this season.')+' The target is the same next season: an average match rating of '+f1(V.t)+' or better.');
else if(V.k==='clear')say(p,'A CLEAN START',(V.hurt?'You were out injured for too much of the season again':'You did not play enough matches to be judged again')+', so '+nm+' have dropped the target. You start next season clean.');
}


function rngOf(p,salt){return W().rngFor(p.id+':std:'+p.season+':'+salt);}
function provOffer(p,ref,salt,len,blurb){
var x=X();
return x.makeOffer(p,'domestic',ref,12000+x.selOvr(p)*450,len,x.naturalPromise(p),rngOf(p,salt+ref),blurb);
}
function sides(p){var F=TC.ProFreedom;return F&&typeof F.sides==='function'?F.sides(p):[];}
function names(L){return L.length<2?L.join(''):L.slice(0,-1).join(', ')+' and '+L[L.length-1];}
function backText(old){return'They let you go after season '+old.s+'. They have watched you since, and they want you back.';}
ST.offers=function(p,list){
var V=ST.judge(p),S=p.std,home,out=list;
if(!V|| !Array.isArray(list))return list;

if(S.out&& !active(p,'domestic')){
list.forEach(function(o){if(o.slot==='domestic'&&S.out&&o.team===S.out.ref){o.blurb=backText(S.out);S.out=null;}});
return list;
}
if(V.k==='none'||V.k==='word')return list;
home=list.filter(function(o){return o.slot==='domestic'&&o.team===V.ref;})[0]||null;
if(V.k==='warn'||V.k==='carry'){
var dom=active(p,'domestic');
if(home){
home.length=1;
if(dom&&num(dom.salary,0)>0)home.salary=Math.min(home.salary,dom.salary);
home.blurb='One season, with no raise. Average a match rating of '+f1(V.t)+' or better for them and you stay.';
home.std='warn';
}
return list;
}
if(V.k==='out'){

out=list.filter(function(o){return o.slot!=='domestic'||(o.ask&&o.team!==V.ref);});
out.forEach(function(o){if(o.ask)delete o.ask;});
var have=out.filter(function(o){return o.slot==='domestic';}).map(function(o){return o.team;});
var add=room(p,V.ref).filter(function(r){return have.indexOf(r.ref)<0;})
.map(function(r){return provOffer(p,r.ref,'out',1,(arr(S.gone).indexOf(r.ref)>=0?'They let you go before. They have a place again':'They have a place for you')+', for one season. Play well and better sides will ask.');});

var old0=active(p,'domestic'),pay0=old0?num(old0.salary,0):0;
if(pay0>0)add.forEach(function(o){o.salary=Math.min(o.salary,pay0);});
out=add.concat(out);
V.to=out.filter(function(o){return o.slot==='domestic';}).map(function(o){return o.teamName;});
say(p,'THEY LET YOU GO',S.out.name+' have let you go after two poor seasons in a row. Your average match rating was '+f1(V.avg)+' and the target was '+f1(V.t)+'.'+
(V.cap?' They will name a new captain.':'')+' '+names(V.to)+(V.to.length>1?' have':' has')+' a place for you. See CONTRACTS.','dropped');
return out;
}

if(S.out&&home&&S.out.ref!==V.ref){
if(!V.good){
home.length=1;
home.blurb='One more season. Have a good one and better sides will ask for you.';
return list;
}
var here=sides(p).filter(function(r){return r.here;})[0]||{need:0},calls=[],old=S.out;
var mine=list.filter(function(o){return o.slot==='domestic'&&o.team===old.ref;})[0];
var text=backText(old);
S.out=null;S.gone=arr(S.gone).filter(function(g){return g!==old.ref;});
if(mine){mine.blurb=text;calls.push(mine);}
else{mine=provOffer(p,old.ref,'back',2,text);calls.push(mine);out=out.concat([mine]);}
var up=sides(p).filter(function(r){return r.will&& !r.here&& !r.refused&&r.ref!==old.ref&&r.need>here.need;}).sort(function(a,b){return b.need-a.need;})[0];
if(up){
var got=out.filter(function(o){return o.slot==='domestic'&&o.team===up.ref;})[0];
if(!got){got=provOffer(p,up.ref,'up',2,'A stronger side. They liked your season and they have a place for you.');out=out.concat([got]);}
calls.push(got);
}
V.k='back';
V.to=calls.map(function(o){return o.teamName;});
say(p,'THEY WANT YOU BACK','A good season for '+nameOf(p,V.ref)+': an average match rating of '+f1(V.avg)+'. '+old.name+' want you back'+
(up?', and '+up.name+' want you too':'')+'. See CONTRACTS.','offer');
}
return out;
};

ST.released=function(p,ref){var S=p&&isObj(p.std)?p.std:null;return!!(S&&S.out&&S.out.ref===ref);};

ST.atRisk=function(p){var v=ST.view(p);return!!(v&&(v.notice||(!v.safe&&v.n>=4&& !v.ok)));};



ST.view=function(p){
if(!p||p.retired|| !p.contracts|| !X()|| !isObj(p.std))return null;
var S=p.std,d=active(p,'domestic'),st;
if(!d||num(p.season,1)<S.f)return null;
var C=S.s===p.season&&S.ref===d.team?S:{n:0,sum:0,par:0};
st=notice(p,S);
if(st&&st.s===p.season)st=null;
var t=lineOf(C,st),avg=C.n?r1(C.sum/C.n):null;
return{team:d.team,name:nameOf(p,d.team),avg:avg,target:t,n:C.n,min:T.min,notice: !!st,ok:avg===null||t===null||avg>=t,
safe:p.season<T.from,judged:C.n>=T.min};
};

ST.reviewRow=function(p){
var V=p&&isObj(p.std)?p.std.last:null,nm;
if(!V||V.s!==p.season)return null;
nm=nameOf(p,V.ref);
var a='Average match rating for '+nm+' '+(V.avg===null?'-':f1(V.avg))+', target '+(V.t===null?'-':f1(V.t))+'. ';
if(V.k==='word')return{k:'word',label:'THE COACH · A POOR SEASON',text:a+'You keep your place this time. From season '+T.from+', a poor season means a one-season deal with no raise.'};
if(V.k==='warn')return{k:'warn',label:'ONE MORE SEASON',text:a+'They keep you for one season, with no raise. Average '+f1(V.t)+' or better next season, or they let you go.'};
if(V.k==='met')return{k:'met',label:'TARGET MET',text:a+'You stay.'};
if(V.k==='carry')return{k:'carry',label:'THE TARGET STANDS',text:(V.hurt?'Injured for too much of it':'Too few matches')+': '+nm+' did not judge this season. Average '+f1(V.t)+' or better next season.'};
if(V.k==='out')return{k:'out',label:'THEY LET YOU GO',text:a+'They have let you go. '+names(arr(V.to))+(arr(V.to).length>1?' have':' has')+' a place for you.'};
if(V.k==='back')return{k:'back',label:'THEY WANT YOU BACK',text:'A good season. '+names(arr(V.to))+(arr(V.to).length>1?' want':' wants')+' to sign you.'};
return null;
};


ST.migrate=function(p){
if(!p|| !p.stats)return p;
if(p.std!==undefined&&(!isObj(p.std)||p.std.v!==1))delete p.std;
var S=ensure(p);
['n','sum','par','f'].forEach(function(k){S[k]=num(S[k],0);});
S.h=arr(S.h).filter(isObj).slice(-6);
if(S.gone!==undefined)S.gone=arr(S.gone).filter(function(g){return typeof g==='string';}).slice(-6);
if(S.st!==null&&(!isObj(S.st)||typeof S.st.ref!=='string'||typeof S.st.t!=='number'))S.st=null;
if(S.out!==null&&(!isObj(S.out)||typeof S.out.ref!=='string'|| !info(p,S.out.ref)))S.out=null;
if(S.last!==null&&(!isObj(S.last)||typeof S.last.s!=='number'))S.last=null;
return p;
};
TC.ProStanding=ST;
})(window.TC=window.TC||{});
