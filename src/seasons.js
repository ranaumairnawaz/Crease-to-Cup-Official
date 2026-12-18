










































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var SE=TC.Seasons={};
var KEY='tonk.seasons.v1',RC_KEY='seasons_dates',MAX_SPAN=120;
var MON=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];


var WINDOWS=[
{id:'summer-tests',name:'THE SUMMER OF TESTS',from:'12-03',to:'01-31',fmt:'TEST',item:'helmet_s_tests',medal:'gold',
line:'The months of the Boxing Day and New Year Tests. Three goals, in any Test you play.',
back:'It comes back every December. Nothing is lost if you miss it.',
goals:[
{id:'win',t:'WIN A TEST',how:'Win a Test: a Test scenario (one star or more), MAKE A SERIES or your Pro Career.',need:{win:1}},
{id:'fifty',t:'FIFTY IN A TEST',how:'Make 50 runs in one Test innings. In your Pro Career they must be your own runs.',need:{runs:50}},
{id:'stay',t:'THREE WICKETS OR 60 BALLS',how:'Take 3 wickets or bat 60 balls in one Test innings.',need:{any:[{wkts:3},{balls:60}]}}
]}
];

function isObj(v){return!!v&&typeof v==='object'&& !Array.isArray(v);}
function has(o,k){return!!o&&Object.prototype.hasOwnProperty.call(o,k);}
function int(v){return typeof v==='number'&&isFinite(v)?Math.max(0,Math.floor(v)):0;}
function pad(n){return(n<10?'0':'')+n;}
function dayKey(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
function isDayKey(s){return typeof s==='string'&& /^\d{4}-\d\d-\d\d$/.test(s);}
function md(s){var m= /^(\d\d)-(\d\d)$/.exec(String(s||''));if(!m)return null;var mo= +m[1],dd= +m[2];return mo>=1&&mo<=12&&dd>=1&&dd<=31?{m:mo,d:dd}:null;}
function byId(id){for(var i=0;i<WINDOWS.length;i++)if(WINDOWS[i].id===id)return WINDOWS[i];return null;}


SE.now=function(){
var p=TC.Params||{},m=typeof p.season==='string'? /^(\d{4})-(\d{2})-(\d{2})$/.exec(p.season):null;
return m?new Date(+m[1],+m[2]-1,+m[3],12,0,0):new Date();
};
function dateOf(d){return d instanceof Date&&isFinite(d.getTime())?d:SE.now();}


var RC=null;

function checkDates(raw){
var o=raw,out={ok:false,dates:{},problems:[]};
if(typeof raw==='string'){try{o=JSON.parse(raw);}catch(e){out.problems.push('not JSON');return out;}}
if(!isObj(o)||o.v!==1){out.problems.push('not {"v":1,...}');return out;}
for(var k in o){
if(!has(o,k)||k==='v')continue;
var w=byId(k),e=o[k];
if(!w){out.problems.push(k+': no such season');continue;}
if(!isObj(e)){out.problems.push(k+': not an object');continue;}
if(e.off===true){out.dates[k]={off:true};continue;}
var f=md(e.from),t=md(e.to);
if(!f|| !t){out.problems.push(k+': from and to are MM-DD');continue;}
if(spanDays(e.from,e.to)>MAX_SPAN){out.problems.push(k+': longer than '+MAX_SPAN+' days');continue;}
out.dates[k]={from:e.from,to:e.to};
}
out.ok= !out.problems.length;
if(!out.ok)out.dates={};
return out;
}
SE.checkDates=checkDates;
function remote(){
if(RC)return RC;
var raw=null;
try{var R=TC.Remote;raw=R&&typeof R.text==='function'?R.text(RC_KEY):null;}catch(e){raw=null;}
RC=raw?checkDates(raw):{ok:true,dates:{},problems:[]};
return RC;
}

SE._remote=function(raw){RC=raw===null||raw===undefined?null:checkDates(raw);};
function spanDays(from,to){
var f=md(from),t=md(to);
if(!f|| !t)return 999;
var a=Date.UTC(2001,f.m-1,f.d),b=Date.UTC(t.m<f.m||(t.m===f.m&&t.d<f.d)?2002:2001,t.m-1,t.d);
return Math.round((b-a)/86400000)+1;
}
function datesOf(w){
var r=remote().dates[w.id];
if(r&&r.off)return null;
return r?{from:r.from,to:r.to}:{from:w.from,to:w.to};
}




function live(date){
var d=dateOf(date),y=d.getFullYear(),day=new Date(y,d.getMonth(),d.getDate()).getTime();
for(var i=0;i<WINDOWS.length;i++){
var w=WINDOWS[i],ds=datesOf(w);
if(!ds)continue;
var f=md(ds.from),t=md(ds.to),wraps=t.m<f.m||(t.m===f.m&&t.d<f.d);

var starts=wraps?[y,y-1]:[y];
for(var j=0;j<starts.length;j++){
var sy=starts[j],a=new Date(sy,f.m-1,f.d).getTime(),b=new Date(wraps?sy+1:sy,t.m-1,t.d).getTime();
if(day>=a&&day<=b){
return{w:w,key:w.id+'-'+sy,year:sy,from:new Date(a),to:new Date(b),
label:f.d+' '+MON[f.m-1]+' TO '+t.d+' '+MON[t.m-1],until:'UNTIL '+t.d+' '+MON[t.m-1],
years:wraps?sy+'-'+String(sy+1).slice(2):String(sy)};
}
}
}
return null;
}
SE.live=live;


var USE=null;
function storageOf(s){
if(s&&typeof s.getItem==='function')return s;
if(USE)return USE;
try{if(TC.Saves&&typeof TC.Saves.getItem==='function')return TC.Saves;}catch(e){}
try{return root.localStorage||null;}catch(e2){return null;}
}
SE.useStorage=function(s){USE=s||null;};
function fixInst(o){
var b=isObj(o.b)?o.b:{},d=isObj(o.d)?o.d:{},out={};
for(var k in o)if(has(o,k))out[k]=o[k];
out.b={win:int(b.win),runs:int(b.runs),balls:int(b.balls),wkts:int(b.wkts)};
out.d={};
for(var g in d)if(has(d,g)&&isDayKey(d[g]))out.d[g]=d[g];
out.done=isDayKey(o.done)?o.done:0;
out.mk=typeof o.mk==='string'&&o.mk.length<40?o.mk:null;
out.at=typeof o.at==='number'&&isFinite(o.at)?o.at:0;
return out;
}
function load(s){
var S=storageOf(s),raw=null,o=null;
try{raw=S?S.getItem(KEY):null;}catch(e){raw=null;}
try{o=raw?JSON.parse(raw):null;}catch(e2){o=null;}
var out={v:1,s:{}};
if(!isObj(o))return out;
for(var k in o)if(has(o,k)&&k!=='s'&&k!=='v')out[k]=o[k];
if(isObj(o.s))for(var key in o.s)if(has(o.s,key)&& /^[a-z0-9-]{3,40}-\d{4}$/.test(key)&&isObj(o.s[key]))out.s[key]=fixInst(o.s[key]);
return out;
}
function save(L,s){var S=storageOf(s);try{if(S){S.setItem(KEY,JSON.stringify(L));return true;}}catch(e){}return false;}
SE.load=load;
function blankInst(){return{b:{win:0,runs:0,balls:0,wkts:0},d:{},done:0,mk:null,at:0};}



function meets(need,b){
if(!isObj(need))return{done:false,have:0,need:1};
if(Array.isArray(need.any)){
var best=null;
need.any.forEach(function(n){var r=meets(n,b);if(!best)best=r;else if(!best.done&&(r.done||r.have/r.need>best.have/best.need))best=r;});
return best||{done:false,have:0,need:1};
}
var k=has(need,'win')?'win':has(need,'runs')?'runs':has(need,'balls')?'balls':has(need,'wkts')?'wkts':null;
if(!k)return{done:false,have:0,need:1};
var n=Math.max(1,int(need[k])),have=int(b[k]);
return{done:have>=n,have:Math.min(have,n),need:n,k:k};
}
SE._meets=meets;

function progLine(g,b,done){
if(done)return'DONE';
var n=g.need||{};
if(has(n,'win'))return'NOT YET';
if(has(n,'runs'))return b.runs?'BEST '+b.runs+' OF '+int(n.runs):'NOT YET';
if(Array.isArray(n.any)){
var bits=[];
n.any.forEach(function(x){if(has(x,'wkts')&&b.wkts)bits.push(b.wkts+(b.wkts===1?' WICKET':' WICKETS'));if(has(x,'balls')&&b.balls)bits.push(b.balls+' BALLS');if(has(x,'runs')&&b.runs)bits.push(b.runs+' RUNS');});
return bits.length?'BEST: '+bits.join(' · '):'NOT YET';
}
var k=has(n,'balls')?'balls':'wkts';
return b[k]?'BEST '+b[k]+' OF '+int(n[k]):'NOT YET';
}
function itemOf(w){
var C=TC.Coins,it=null;
try{it=C&&typeof C.item==='function'?C.item(w.item):null;}catch(e){it=null;}
var owned=false;
try{owned= !!(C&&typeof C.owns==='function'&&C.owns(w.item));}catch(e2){owned=false;}
return{id:w.item,name:it?it.name:'',line:it?it.line:'',kind:it?it.kind:'helmet',owned:owned};
}
function instView(Lv,inst){
var w=Lv.w,n=0;
var goals=w.goals.map(function(g){
var r=meets(g.need,inst.b),done=r.done|| !!inst.d[g.id];
if(done)n++;
return{id:g.id,t:g.t,how:g.how,done:done,have:done?r.need:r.have,need:r.need,line:progLine(g,inst.b,done),at:inst.d[g.id]||null};
});
var it=itemOf(w);
return{id:w.id,key:Lv.key,name:w.name,label:Lv.label,until:Lv.until,years:Lv.years,line:w.line,back:w.back,goals:goals,
done:n,of:goals.length,complete: !!inst.done||n===goals.length,doneAt:inst.done||null,item:it,owned:it.owned,
medal:inst.done?(w.medal||'gold'):null,prize:w.medal||'gold',medalKey:inst.mk||null,started:n>0||inst.b.runs>0||inst.b.balls>0||inst.b.wkts>0};
}

SE.view=function(date,s){
var Lv=live(date);
if(!Lv)return null;
var L=load(s),inst=L.s[Lv.key]||blankInst();
return instView(Lv,inst);
};



SE.visible=function(date,s){
var v=SE.view(date,s);
if(!v)return false;
if(v.started||v.complete)return true;
var Cm=TC.Calm;
if(!Cm)return true;
try{if(typeof Cm.showAll==='function'&&Cm.showAll())return true;}catch(e){}
try{if(typeof Cm.doorOpen==='function')return Cm.doorOpen('seasons',0);}catch(e3){}
try{if(typeof Cm.day==='function')return Cm.day(dateOf(date))>=2;}catch(e2){}
return true;
};


function isCheat(p){return!!(p&&(isObj(p.cheat)||p.cheat===true));}

SE.fromScenario=function(scn,out,v){
if(!isObj(scn)||scn.format!=='TEST'|| !isObj(out)|| !isObj(v)||v.simmed||out.simmed)return null;
var bowl=scn.kind==='bowl';
return{fmt:'TEST',src:'scn',win:int(v.stars)>=1,inns:[{runs:bowl?0:int(out.runs),balls:bowl?0:int(out.balls),wkts:bowl?int(out.took):0}]};
};

SE.fromSeries=function(st,won,simmed){
if(!isObj(st)||simmed||(st.format&&String(st.format).toUpperCase()!=='TEST'))return null;
var pk=isObj(st.pickedUp)?st.pickedUp:{runs:0,balls:0};
return{fmt:'TEST',src:'series',win: !!won,inns:[{runs:Math.max(0,int(st.runs)-int(pk.runs)),balls:Math.max(0,int(st.balls)-int(pk.balls)),wkts:0}]};
};

SE.fromPro=function(p,fm,opts){
if(!isObj(p)||isCheat(p)|| !isObj(fm)||String(fm.format||'').toUpperCase()!=='TEST'||(opts&&opts.simulated))return null;
var FM=TC.FullMatch,pid=fm.playerId!==undefined&&fm.playerId!==null?fm.playerId:p.id,fig=null;
try{fig=FM&&typeof FM.playerFigures==='function'?FM.playerFigures(fm,pid):null;}catch(e){fig=null;}
if(!fig|| !fig.side)return null;
var sim=isObj(fig.simulated)?fig.simulated:{},simBat=int(sim.batBalls)>0,simBowl=int(sim.bowlBalls)>0,inns=[];
if(!simBat)(fig.battingInnings||[]).forEach(function(b){if(b)inns.push({runs:int(b.runs),balls:int(b.balls),wkts:0});});
if(!simBowl)(fig.bowlingInnings||[]).forEach(function(w){if(w)inns.push({runs:0,balls:0,wkts:int(w.wickets)});});
return{fmt:'TEST',src:'pro',win: !!fig.won&& !(simBat&&simBowl),inns:inns};
};



SE.record=function(fact,date,s){
var d=dateOf(date),Lv=live(d);
if(!Lv|| !isObj(fact)||fact.fmt!==Lv.w.fmt)return null;
var L=load(s),inst=L.s[Lv.key]||(L.s[Lv.key]=blankInst()),was=instView(Lv,inst),b=inst.b,changed=false;
if(fact.win){b.win+=1;changed=true;}
(Array.isArray(fact.inns)?fact.inns:[]).forEach(function(x){
if(!isObj(x))return;
['runs','balls','wkts'].forEach(function(k){var v=int(x[k]);if(v>b[k]){b[k]=v;changed=true;}});
});
var today=dayKey(d),ticked=[];
Lv.w.goals.forEach(function(g){if(!inst.d[g.id]&&meets(g.need,b).done){inst.d[g.id]=today;ticked.push(g.id);}});
var all=Lv.w.goals.every(function(g){return!!inst.d[g.id];}),complete=false;
if(all&& !inst.done){inst.done=today;complete=true;}
if(!changed&& !ticked.length&& !complete)return{key:Lv.key,ticked:[],complete:false,view:was};
inst.at=Date.now();
save(L,s);
if(complete){

var M=TC.Modes,mk=null;
try{mk=M&&M.cabinet&&typeof M.cabinet.add==='function'?M.cabinet.add('season',Lv.w.medal||'gold',Lv.w.name+' · '+Lv.years):null;}catch(e){mk=null;}
if(mk){inst.mk=mk;save(L,s);}
try{if(TC.Locker&&typeof TC.Locker.check==='function')TC.Locker.check();}catch(e2){}
try{if(TC.Events&&TC.Events.emit)TC.Events.emit('season:done',{id:Lv.w.id,key:Lv.key});}catch(e3){}
}
return{key:Lv.key,ticked:ticked,complete:complete,view:instView(Lv,inst)};
};
SE.onScenario=function(scn,out,v,date){var f=SE.fromScenario(scn,out,v);return f?SE.record(f,date):null;};
SE.onSeries=function(st,won,simmed,date){var f=SE.fromSeries(st,won,simmed);return f?SE.record(f,date):null;};
SE.onPro=function(p,fm,opts,date){var f=SE.fromPro(p,fm,opts);return f?SE.record(f,date):null;};

SE.everDone=function(id,s){
var L=load(s);
for(var k in L.s)if(has(L.s,k)&&k.slice(0,-5)===id&&L.s[k].done)return true;
return false;
};
SE.WINDOWS=WINDOWS;
SE.KEY=KEY;
SE.RC_KEY=RC_KEY;
SE.dayKey=dayKey;


(function wire(){
var E=TC.Events;
if(E&&typeof E.on==='function')E.on('pro:match',function(p,fm,rep,opts){try{SE.onPro(p,fm,opts);}catch(e){}});
})();
})(typeof window!=='undefined'?window:globalThis);
