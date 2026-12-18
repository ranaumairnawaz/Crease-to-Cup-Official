




















(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var RETURN_DAYS=1;

function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function str(v){return v===null||v===undefined?'':String(v);}
function arr(v){return Array.isArray(v)?v:[];}
function Pro(){return TC.Pro||null;}
function safe(fn,d){try{return fn();}catch(e){return d;}}
function times(n){return n===1?'once':n===2?'twice':n+' times';}
function plural(n,one,many){return n+' '+(n===1?one:many||one+'s');}


function last(p){
var log=arr(p&&p.stats&&p.stats.log),e=log.length?log[log.length-1]:null;
if(!e|| !e.opp)return null;
var opp=str(e.opp);
var res=e.won?'Won against '+opp+'.':e.tied?'Tied with '+opp+'.':e.drawn?'Drew with '+opp+'.':'Lost to '+opp+'.';
var b=e.bat,w=e.bowl,bits=[];
if(b&&(num(b.balls,0)>0||num(b.runs,0)>0|| !b.notOut)){
var runs=num(b.runs,0);

var inns=arr(b.inns);
bits.push('made '+(inns.length>1?inns.map(function(x){return num(x[0],0)+(x[2]?' not out':'');}).join(' and '):runs+(b.notOut?' not out':'')));
}
if(w&&num(w.balls,0)>0)bits.push(num(w.wkts,0)>0?'took '+plural(num(w.wkts,0),'wicket'):'bowled without a wicket');
var you=bits.length?' You '+bits.join(' and ')+'.':'';
return{k:'LAST MATCH',t:res+you+(e.potm?' Player of the Match.':''),won: !!e.won};
}


var FMT={'Big Match':'The Big Match','First-class':'A first-class match','Four-day':'A four-day match',Test:'A Test',T20I:'A T20 international',
'Youth Test':'A youth Test','Youth ODI':'A youth one-day match','50-over':'A 50-over match'};
function fmtWords(ev){
var l=str(ev.formatLabel||ev.format);
if(FMT[l])return FMT[l];
if(l==='ODI')return ev.level==='international'?'A one-day international':'A one-day match';
if(l==='TEST')return'A '+(num(ev.days,4))+'-day match';
return l?'A '+l:'A match';
}
function next(p){
var X=Pro();
if(!p||p.retired|| !X||typeof X.nextEvent!=='function')return null;
if(p.cur&&p.cur.ended)return{k:'NEXT',t:'The season is over. A new one starts from the hub.',play:false};
var ev=safe(function(){return X.nextEvent(p);},null);
if(!ev|| !ev.opponent)return null;
var opp=str(ev.opponent.name),st=str(ev.stage);
if(ev.absent)return{k:'NEXT',t:'You miss the next match, against '+opp+'.',play:false};
var lead= /final/i.test(st)?st.charAt(0).toUpperCase()+st.slice(1).toLowerCase()+': ':'';
var f=fmtWords(ev);
return{k:'NEXT',t:(lead?lead+f.charAt(0).toLowerCase()+f.slice(1):f)+' against '+opp+'.',play:true};
}


function goalThread(p,near){
var G=TC.ProGoals;
if(!G||typeof G.letter!=='function')return null;
var L=safe(function(){return G.letter(p);},null);
if(!L|| !L.goal||L.over||L.paid||L.met===true|| !L.prog||L.prog.met)return null;
var g=L.goal,pr=L.prog,count=g.k==='runs'||g.k==='wkts';
if(!count|| !(g.n>0))return null;
var have=num(pr.have,0),left=g.n-have;
if(near&&have*2<g.n)return null;
var unit=g.k==='wkts'?'wicket':'run',rw=g.rw&&g.rw.id==='nod'?'the selectors\' nod':'a skill point';
if(near)return{k:'SEASON GOAL',t:plural(left,'more '+unit,'more '+unit+'s')+' for '+rw+'.',id:'goal'};
return{k:'SEASON GOAL',t:str(g.t)+'. '+(have>0?'You have '+have+'.':'Every match counts.'),id:'goal'};
}
function rivalThread(p){
var St=TC.ProStories;
if(!St||typeof St.rival!=='function')return null;
var R=safe(function(){return St.rival(p);},null);
if(!R|| !R.name)return null;
var h=R.h2h||{},outs=num(h.outs,0),name=str(R.name);
if(R.kind==='bowler')return{k:'YOUR RIVAL',t:outs>0?name+' has got you out '+times(outs)+'.':name+' keeps bowling at you.',id:'rival'};
return{k:'YOUR RIVAL',t:outs>0?'You have got '+name+' out '+times(outs)+'.':name+' keeps taking runs off your bowling.',id:'rival'};
}
function markThread(p){
var X=Pro(),PS=TC.ProStats;
if(!X||typeof X.stats!=='function'|| !PS||typeof PS.nextGoal!=='function')return null;
var s=safe(function(){return X.stats(p);},null);
if(!s)return null;
var b=s.batting||{},w=s.bowling||{};
var gl=safe(function(){return PS.nextGoal({runs:num(b.runs,0),h100:num(b.h100,0),wkts:num(w.wkts,0),w5:num(w.w5,0)});},null);
if(!gl|| !gl.text)return null;
var t=str(gl.text).replace(/^Next:\s*/,'');
return{k:'IN REACH',t:t.charAt(0).toUpperCase()+t.slice(1)+'.',id:'mark'};
}
function actThread(p){
var X=TC.ProXroads;
if(!X||typeof X.actThread!=='function')return null;
return safe(function(){return X.actThread(p);},null);
}
function thread(p){
return goalThread(p,true)||actThread(p)||rivalThread(p)||goalThread(p,false)||markThread(p);
}


function view(p){
if(!p||p.retired|| !p.stats|| !(num(p.stats.matches,0)>0))return null;
var a=safe(function(){return last(p);},null),n=safe(function(){return next(p);},null),t=safe(function(){return thread(p);},null);
var lines=[a,n,t].filter(Boolean);
if(lines.length<2)return null;
return{lines:lines.map(function(x){return{k:x.k,t:x.t,id:x.id||x.k.toLowerCase()};}),play: !!(n&&n.play)};
}

TC.ProReturn={RETURN_DAYS:RETURN_DAYS,view:view,last:last,next:next,thread:thread};
})(typeof window!=='undefined'?window:globalThis);
