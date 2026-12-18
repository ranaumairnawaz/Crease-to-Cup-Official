





























(function(root){
'use strict';
var TC=root.TC=root.TC||{};

function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function str(v){return v===null||v===undefined?'':String(v);}
function upper(s){return str(s).toUpperCase();}
function capFmt(f){f=upper(f);return f==='TEST'?'Test':f==='ODI'?'ODI':'T20I';}
function capsOf(p){return p&&isObj(p.intl)&&isObj(p.intl.caps)?p.intl.caps:{};}
function yearOf(p,s){var y=num(p&&p.y0,0);return y>1900&&typeof s==='number'?y-1+s:null;}
function thousands(n){n=Math.round(num(n,0));var s=String(Math.abs(n)),out='';while(s.length>3){out=','+s.slice(-3)+out;s=s.slice(0,-3);}return(n<0?'-':'')+s+out;}
function surname(n){
var w=str(n).trim().split(/\s+/),s=w[w.length-1]||str(n);

return s.length>1&&s===s.toUpperCase()?s.charAt(0)+s.slice(1).toLowerCase().replace(/([-'][a-z])/g,function(x){return x.toUpperCase();}):s;
}
function pron(x){var P=TC.Pron;return P&&typeof P.of==='function'?P.of(x):{he:'he',him:'him',his:'his'};}
function cap1(s){s=str(s);return s.charAt(0).toUpperCase()+s.slice(1);}


function record(p,fmt,who,ground){
if(!p|| !isObj(p.intl))return null;
var f=capFmt(fmt),C=capsOf(p);
if(C[f])return null;
if(!isObj(p.intl.cp))p.intl.cp={};
var r={};
if(who&&who.name)r.b=str(who.name).slice(0,40);
if(who&&who.id!==undefined&&who.id!==null&&who.kind!=='stand-in')r.i=str(who.id).slice(0,24);
if(ground)r.g=str(ground).slice(0,40);
p.intl.cp[f]=r;
return r;
}
function recorded(p,fmt){var R=p&&isObj(p.intl)&&isObj(p.intl.cp)?p.intl.cp[capFmt(fmt)]:null;return isObj(R)?R:null;}


function firstOf(p,f){
var c=capsOf(p)[f];
if(!c)return null;
var R=recorded(p,f)||{};
return{fmt:f,number:c.number||null,season:num(c.season,0),year:yearOf(p,num(c.season,0)),vs:c.vs||'',by:R.b||'',byId:R.i||'',at:R.g||''};
}

function firstEver(p){
var best=null;
['T20I','ODI','Test'].forEach(function(f){
var x=firstOf(p,f);
if(x&&(!best||x.season<best.season||(x.season===best.season&& !best.by&&x.by)))best=x;
});
return best;
}
function due(p,fx){
if(!p|| !isObj(p.intl))return null;
if(fx===undefined)fx=p.cur&&Array.isArray(p.cur.queue)&& !p.cur.ended?p.cur.queue[0]:null;
if(!fx||fx.level!=='international')return null;
var f=capFmt(fx.format),C=capsOf(p);
if(!C[f])return null;
var all=0,k;
for(k in C)if(C[k])all+=num(C[k].matches,0)|0;
var tests=C.Test?num(C.Test.matches,0)|0:0;
var key=f==='Test'&&tests+1===100?'t100':all+1===100?'i100':f==='Test'&&tests+1===50?'t50':null;
if(!key)return null;
var scope=key==='i100'?'intl':'Test';
var first=scope==='Test'?firstOf(p,'Test'):firstEver(p);
if(!first)return null;
return{key:key,n:key==='t50'?50:100,scope:scope,fmt:f,m:scope==='Test'?tests:all,first:first};
}


function presenter(p,d,o){
o=o||{};
var W=o.world,f=d&&d.first,cap=o.captain&&o.captain.name?o.captain:null;
var team=o.team&&Array.isArray(o.team.players)?o.team.players:[];
var me=p&&p.id;
if(f&&f.by){
var v=null,inXI=null;
if(f.byId){
team.forEach(function(x){if(x&& !inXI&&String(x.id)===String(f.byId)&&String(x.id)!==String(me))inXI=x;});
if(!inXI&&W&&typeof W.player==='function'){try{v=W.player(f.byId);}catch(e){v=null;}}
}
if(inXI)return{name:inXI.name||f.by,short:inXI.short||surname(f.by),id:inXI.id,look:inXI.look||null,age:inXI.age,kind:'first',inXI:true,player:inXI};

if(v&&v.name)return{name:v.name,short:v.short||surname(v.name),id:f.byId,look:v.look||null,age:v.age,kind:'first',player:v,g:v.g};
if(!f.byId)return{name:f.by,short:surname(f.by),id:null,look:null,age:62,kind:'first',player:null};
}
if(cap)return{name:cap.name,short:cap.short||surname(cap.name),id:cap.id||null,look:cap.look||null,age:cap.age,kind:'captain',inXI:true,player:cap};
return null;
}
function since(p,d){
var X=TC.Pro,s=null;
if(d&&isObj(d.since))return d.since;
try{s=X&&typeof X.stats==='function'?X.stats(p,d&&d.scope==='Test'?{level:'international',format:'TEST'}:{level:'international'}):null;}catch(e){s=null;}
return{runs:s&&s.batting?num(s.batting.runs,0):0,wkts:s&&s.bowling?num(s.bowling.wkts,0):0,m:d?d.m:0};
}


function title(d){return!d?'':d.key==='t50'?'50TH TEST':d.key==='t100'?'100TH TEST':'100TH CAP';}
function note(d,who){
if(!who|| !who.name)return'A CAP TO KEEP';
return'PRESENTED BY '+upper(who.name)+(who.kind==='captain'?', CAPTAIN':'');
}

function firstText(f){
if(!f)return'';
return[upper(f.fmt==='Test'?'TEST':f.fmt)+' CAP'+(f.number?' #'+f.number:''),f.vs?'V '+upper(f.vs):'',f.year?String(f.year):'',upper(f.at)]
.filter(function(x){return!!x;}).join(' · ');
}

function stat(d){
var f=d&&d.first;
if(!f)return'';
return['FIRST: '+(f.fmt==='Test'?'TEST':upper(f.fmt))+(f.number?' #'+f.number:''),f.vs?'V '+upper(f.vs):'',f.year?String(f.year):''].filter(function(x){return!!x;}).join(' · ');
}

function doneText(s){
var r=num(s&&s.runs,0),w=num(s&&s.wkts,0),R=thousands(r)+' run'+(r===1?'':'s'),Wk=w+' wicket'+(w===1?'':'s');
if(w>=10&&r>=500)return R+' and '+Wk;
return w>=10&&w*25>=r?Wk:R;
}
function pick(list,seed){var h=2166136261,s=str(seed);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return list[(h>>>0)%list.length];}

function line(p,d,who,pl){
if(!d)return'';


var f=d.first||{},s=since(p,d),nm=surname(pl&&(pl.name||pl.short)||p&&p.name);
var by=who&&who.name?surname(who.short||who.name):'',capNo=f.number?'cap #'+f.number:'the first cap';
var when=f.year?' in '+f.year:'',done=doneText(s);
if(who&&who.kind==='first'&&f.by){
return pick([
by+' gave '+nm+' '+capNo+when+'. Today, one to keep.',
cap1(done)+' since '+capNo+'. Today, one to keep.',
by+' presented '+nm+'\'s first cap'+when+'. Now one to keep.'
],(p&&p.id)+':'+d.key);
}
var cp=who&&who.name?by:'The captain';
return pick([
cp+' hands '+nm+' a cap to keep. '+(f.number?'Cap #'+f.number+(f.year?' was in '+f.year:' was the first'):'The first was'+(when||' years ago'))+'.',
cap1(done)+' since '+capNo+when+'. A cap to keep.'
],(p&&p.id)+':'+d.key);
}


function seenKeys(p){return p&&isObj(p.intl)&&typeof p.intl.cm==='string'?p.intl.cm.split(','):[];}
function seen(p,key){
if(!p|| !isObj(p.intl)|| !key)return;
var k=seenKeys(p);
if(k.indexOf(key)<0)k.push(key);
p.intl.cm=k.filter(function(x){return!!x;}).join(',');
}
function hubCard(p,fx,qa){
if(!p||p.retired)return null;
var d=due(p,fx);
if(d&&qa&&isObj(qa.since))d.since=qa.since;
if(!d||seenKeys(p).indexOf(d.key)>=0)return null;
var X=TC.Pro,ev=null,nat=null;
try{ev=qa&&qa.ev?qa.ev:X&&typeof X.nextEvent==='function'?X.nextEvent(p):null;}catch(e){ev=null;}
try{nat=TC.ProData&&typeof TC.ProData.nation==='function'?TC.ProData.nation(p.nation):null;}catch(e2){nat=null;}
var natName=nat&&nat.name?nat.name:'your country',f=d.first,s=since(p,d),W=TC.World;
var who=presenter(p,d,{world:W&&typeof W.isActive==='function'&&W.isActive()?W:null});
var opp=ev&&ev.opponent?ev.opponent.name||'':'',ground=ev&&ev.venue?ev.venue.name||'':'';
var kick=d.key==='i100'?'YOUR 100TH FOR '+upper(natName):d.key==='t50'?'YOUR 50TH TEST':'YOUR 100TH TEST';
var heading=d.key==='i100'?'YOUR 100TH CAP':kick;
var next='Your next match'+(opp?', against '+opp:'')+(ground?' at '+ground:'')+', is your '+(d.key==='i100'?'100th for '+natName:d.key==='t50'?'50th Test':'100th Test')+'.';
var hand=who&&who.kind==='first'
?'Before play, '+who.name+' will hand you a cap to keep. '+cap1(pron(who.player||who.name).he)+' presented your first one.'
:'Before play, the captain will hand you a cap to keep, in front of the whole side.';
return{key:d.key,n:d.n,nation:p.nation,kicker:kick,title:heading,text:next,hand:hand,
first:firstText(f),by:f.by?'PRESENTED BY '+upper(f.by):'',since:upper(doneText(s))+' IN '+d.m+' '+(d.scope==='Test'?(d.m===1?'TEST':'TESTS'):(d.m===1?'INTERNATIONAL':'INTERNATIONALS'))};
}

TC.CapMoments={due:due,mementoCap:due,record:record,recorded:recorded,presenter:presenter,since:since,title:title,note:note,
stat:stat,firstText:firstText,doneText:doneText,line:line,hubCard:hubCard,seen:seen};
if(typeof module!=='undefined'&&module.exports)module.exports=TC.CapMoments;
})(typeof window!=='undefined'?window:globalThis);
