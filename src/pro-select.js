


























(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var U=TC.Util;
function Pro(){return TC.Pro;}
function PD(){return TC.ProData;}

var MAX_CALLS=2,PRESS_FOR=5;
var BIG={
final:{label:'THE FINAL',word:'the final'},semi:{label:'THE SEMI-FINAL',word:'the semi-final'},qf:{label:'THE QUARTER-FINAL',word:'the quarter-final'},
decider:{label:'THE DECIDER',word:'the series decider'},test1:{label:'THE FIRST TEST',word:'the first Test'},rival:{label:'THE RIVAL',word:'the match against {opp}'},

dead:{label:'THE DEAD RUBBER',word:'the dead rubber'}
};

var CALLS={
friend_in:{title:'YOUR FRIEND FROM THE CLASS',line:'{a} has been in your side since school. {b} rates higher.'},
friend_out:{title:'YOUR FRIEND FROM THE CLASS',line:'{b} is one place from the side. Pick {b.him} and {a} sits out.'},
spin:{title:'AN EXTRA SPINNER?',line:'The pitch is dry and will turn. The coach has kept {a} and the seamers.'},
form:{title:'FORM OR THE MAN IN THE SIDE?',line:'{b} is in form. {a} has the place.'},
senior:{title:'THE OLD HAND OR THE YOUNG ONE?',line:'{a} is the old hand, {b} the young one. The coach went with experience.'},
young:{title:'THE YOUNG ONE OR THE OLD HAND?',line:'{a} is the young one, {b} the old hand. The coach went young.'},
rated:{title:'THE RATINGS OR THE MAN IN THE SIDE?',line:'{b} rates higher. The coach is sticking with {a}.'}
};

var LINES={
friend_in:'You left out {a}, your friend from the class of {sclass}, for {big}. {a.He} says {a.he} understands. The dressing room noticed.',
friend_out:'{b}, your friend from the class of {sclass}, plays in {big}. {a} misses out and has asked the coach why.',
spin:'{a} is left out for the extra spinner, {b}. {a.He} says the pitch looked fine to {a.him}.',
form:'{a} is left out of {big} for {b}, who is in form. {a.He} shook your hand and offered to carry the drinks.',
senior:'{a} sits out {big} and {b} plays. {a.He} has seen young players picked before, and wished {b} luck.',
young:'{a} sits out {big} for {b}, the old hand. {a.He} says {a.he} will be back. {a.He} is probably right.',
rated:'{a} is left out of {big} for {b}. {a.He} took the news quietly and went to the nets.'
};

var MOOD={friend_in:{team:1,morale: -2},friend_out:{team: -3},spin:{team: -1},form:{team: -1},senior:{team: -2},young:{team: -1},rated:{team: -1}};
var QUESTIONS=['You picked {sin} ahead of {sout}. Right call?','{sout} sat out today. Was that the right call?','Was leaving out {sout} the right call?'];


function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function hash(s){return U.hashString(String(s));}
function upper(s){return String(s||'').toUpperCase();}
function fx0(p){return p&&p.cur&& !p.cur.ended&&Array.isArray(p.cur.queue)?p.cur.queue[0]||null:null;}
function ovrOf(row){var P=Pro();try{return Math.round(P.ovrOf(row.ratings||{},row.keeper&&row.role==='batter'?'batter':row.role));}catch(e){return 0;}}
function group(row){var r=row.role;return r==='batter'?'bat':r==='pace'?'pace':r==='spin'?'spin':'ar';}
function isSpin(row){return row.role==='spin'||row.role==='allrounder_spin';}
function shortOf(row){return upper(row.short||String(row.name||'').split(' ').slice(-1)[0]);}

function fill(t,v,A,B){
var s=String(t).replace(/\{(\w+)\}/g,function(m,k){return v[k]!==undefined&&v[k]!==null?String(v[k]):m;});
return TC.Pron&&typeof TC.Pron.fill==='function'?TC.Pron.fill(s,A||'m',{a:A||'m',b:B||'m'}):s;
}
function oppName(p,fx){try{var i=Pro().teamInfo(fx.opp,p);return i?i.name:'them';}catch(e){return'them';}}



function big(p,fx){
fx=fx||fx0(p);
if(!fx|| !p|| !p.cur)return null;
var kind=null,comp=p.cur.comps?p.cur.comps[fx.comp]:null;
if(fx.ko==='final')kind='final';
else if(fx.ko==='semi')kind='semi';
else if(fx.ko)kind='qf';
else if(comp&&comp.type==='series'&&Array.isArray(comp.results)){
var us=0,them=0,games=comp.games|0;
comp.results.forEach(function(r){
if(!r|| !r.winner)return;
if(r.winner===fx.team)us++;else if(r.winner!=='draw'&&r.winner!=='tie')them++;
});
if(games>1&&comp.results.length===games-1&&us===them)kind='decider';
else if(fx.format==='TEST'&&fx.level==='international'&& !comp.results.length)kind='test1';
}
if(!kind){
var st=null;
try{st=Pro().matchStakes(p);}catch(e){st=null;}
if(st&&st.rival)kind='rival';
else if(st&&st.qual&&st.qual.dead)kind='dead';
}
if(!kind)return null;
var B=BIG[kind];
return{kind:kind,label:B.label,word:B.word.replace('{opp}',oppName(p,fx))};
}

function due(p){
var fx=fx0(p),P=Pro();
if(!fx|| !P||p.retired||fx.sel||fx.level==='school'||fx.level==='u19')return false;
try{if(P.absentFor(p,fx))return false;}catch(e){return false;}
if(!P.isCaptainFor(p,fx))return false;
return!!big(p,fx);
}


function sub(row,kind){
var o='OVR '+ovrOf(row);
if(kind==='form')return o+' · FORM '+Math.round(num(row.form,50));
if(kind==='spin')return o+' · '+(isSpin(row)?'SPIN':'PACE');
if(kind==='rated')return o;
return o+' · AGE '+Math.round(num(row.age,25));
}
function opt(row,kind,coach){return{id:row.id,name:row.name,short:shortOf(row),sub:sub(row,kind),coach: !!coach,g:TC.Pron?TC.Pron.g(row):'m'};}
function call(kind,a,b,i){
var C=CALLS[kind],v={a:a.name,b:b.name};
return{id:'c'+i,kind:kind,title:C.title,line:fill(C.line,v,a,b),a:opt(a,kind,true),b:opt(b,kind,false)};
}

function callsFor(p,fx,team,bench,cond){
var xi=team.players,used={},out=[],Cl=TC.ProClass;
var free=function(r){return r&& !r.isPlayer&&r.id!==p.id&& !used[r.id];};
var outs=xi.filter(function(r,j){return free(r)&&j!==team.keeper&& !r.keeper;});
var push=function(kind,a,b){if(out.length>=MAX_CALLS|| !a|| !b||used[a.id]||used[b.id])return;used[a.id]=used[b.id]=1;out.push(call(kind,a,b,out.length));};
var bestOf=function(list){return list.slice().sort(function(x,y){return ovrOf(y)-ovrOf(x)||(x.id<y.id? -1:1);})[0]||null;};
var weakestOf=function(list){return list.slice().sort(function(x,y){return ovrOf(x)-ovrOf(y)||(x.id<y.id? -1:1);})[0]||null;};

if(Cl&&typeof Cl.friend==='function'){
outs.forEach(function(r){
if(!Cl.friend(p,r.id))return;
var b=bestOf(bench.filter(function(x){return free(x)&&group(x)===group(r)&&ovrOf(x)>ovrOf(r);}));
if(b)push('friend_in',r,b);
});
bench.forEach(function(f){
if(!free(f)|| !Cl.friend(p,f.id))return;
var a=weakestOf(outs.filter(function(x){return free(x)&&group(x)===group(f)&&ovrOf(f)>=ovrOf(x)-4;}));
if(a)push('friend_out',a,f);
});
}

var pt=cond&&cond.pitch?cond.pitch:null;
var turns= !!pt&&(pt.kind==='dry'||pt.kind==='cracked'||num(pt.spin,0.5)>=0.66);
if(turns&&xi.filter(isSpin).length<2){
var sp=bestOf(bench.filter(function(x){return free(x)&&isSpin(x)&& !x.keeper;})),pc=weakestOf(outs.filter(function(x){return free(x)&&x.role==='pace';}));
if(sp&&pc&&ovrOf(sp)>=ovrOf(pc)-8)push('spin',pc,sp);
}

var best=null;
outs.forEach(function(a){
if(!free(a)||typeof a.form!=='number'||a.form>48)return;
bench.forEach(function(b){
if(!free(b)||b.keeper||group(b)!==group(a)||typeof b.form!=='number'||b.form<58||b.form-a.form<12||ovrOf(b)<ovrOf(a)-6)return;
var gap=b.form-a.form;
if(!best||gap>best.gap)best={a:a,b:b,gap:gap};
});
});
if(best)push('form',best.a,best.b);

var sen=null;
outs.forEach(function(a){
if(!free(a)||typeof a.age!=='number')return;
bench.forEach(function(b){
if(!free(b)||b.keeper||group(b)!==group(a)||typeof b.age!=='number'||Math.abs(ovrOf(b)-ovrOf(a))>4)return;
var old=Math.max(a.age,b.age),gap=Math.abs(a.age-b.age);
if(old<30||gap<6)return;
var d=Math.abs(ovrOf(b)-ovrOf(a))-gap*0.1;
if(!sen||d<sen.d)sen={a:a,b:b,d:d};
});
});
if(sen)push(sen.a.age>sen.b.age?'senior':'young',sen.a,sen.b);

var rt=null;
outs.forEach(function(a){
if(!free(a))return;
bench.forEach(function(b){
if(!free(b)||b.keeper||group(b)!==group(a))return;
var d=ovrOf(b)-ovrOf(a);
if(d>=2&&(!rt||d>rt.d))rt={a:a,b:b,d:d};
});
});
if(rt)push('rated',rt.a,rt.b);
return out;
}



function callKey(c){return c.kind+':'+c.a.id+':'+c.b.id;}
function memOf(p){var m=p.selmem;return m&&typeof m==='object'&&m.s===p.season&&m.m&&typeof m.m==='object'?m.m:null;}
function remember(p,calls,picks){
var m=memOf(p)||{};
calls.forEach(function(c){m[callKey(c)]=picks&&picks[c.id]==='b'?'b':'a';});
var keys=Object.keys(m);
if(keys.length>16)keys.slice(0,keys.length-16).forEach(function(k){delete m[k];});
p.selmem={s:p.season,m:m};
}


function remembered(p){
var M=meetingAll(p),m=memOf(p);
if(!M|| !m|| !M.calls.every(function(c){return!!m[callKey(c)];}))return false;
var fx=fx0(p),sw=[],kinds=[];
M.calls.forEach(function(c){if(m[callKey(c)]==='b'){sw.push([c.a.id,c.b.id]);kinds.push(c.kind);}});
fx.sel={key:fx.key,c:sw.length?0:1,sw:sw,k:kinds,r:1};
return true;
}

function meeting(p){
var M=meetingAll(p),m=memOf(p);
if(M&&m&&M.calls.every(function(c){return!!m[callKey(c)];}))return null;
return M;
}
function meetingAll(p){
if(!due(p))return null;
var P=Pro(),fx=fx0(p),ev=null;
try{ev=P.nextEvent(p);}catch(e){ev=null;}
var team=ev&&ev.matchConfig?ev.matchConfig.teamA:null;
if(!team|| !Array.isArray(team.players)|| !P._sel)return null;
var bench=P._sel.bench(p,fx.team,fx.format,team.players);
if(!bench.length)return null;
var calls=callsFor(p,fx,team,bench,ev.matchConfig.conditions);
if(!calls.length)return null;
var B=big(p,fx);
return{key:fx.key,kind:B.kind,label:B.label,word:B.word,team:ev.team?ev.team.name:'',teamRef:fx.team,opp:ev.opponent?ev.opponent.name:'',format:fx.format,
xi:team.players.map(function(r,j){return{id:r.id,name:r.name,short:shortOf(r),role:r.role,you: !!(r.isPlayer||r.id===p.id),keeper:j===team.keeper|| !!r.keeper};}),
calls:calls};
}

function decide(p,picks){
var fx=fx0(p);
if(!fx)return{error:'none'};
if(fx.sel)return{error:'done'};
var M=picks&&typeof picks==='object'?meeting(p):null,sw=[],kinds=[],pairs=[];
try{var M0=M||meetingAll(p);if(M0)remember(p,M0.calls,picks&&typeof picks==='object'?picks:null);}catch(eR){}
if(M)M.calls.forEach(function(c){if(picks[c.id]==='b'){sw.push([c.a.id,c.b.id]);kinds.push(c.kind);pairs.push(c);}});
fx.sel={key:fx.key,c:sw.length?0:1,sw:sw,k:kinds};
if(!sw.length)return{ok:true,coach:true,swaps:[],kinds:[],lines:[]};
var B=big(p,fx),lines=[],St=TC.ProStories,rel=null;
try{rel=St&&typeof St.ensure==='function'&&St.ensure(p)?p.stories.rel:null;}catch(e){rel=null;}
var sclass=p.cls&&typeof p.cls.s==='number'?'S'+p.cls.s:'S1';
pairs.forEach(function(c){
var line=fill(LINES[c.kind],{a:c.a.name,b:c.b.name,big:B?B.word:'the match',sclass:sclass},c.a.g,c.b.g);
line=line.charAt(0).toUpperCase()+line.slice(1);
lines.push(line);
var n=null;
try{n=Pro().addNews(p,'select',line,'select');}catch(e){n=null;}
if(n)n.title='THE XI FOR '+(B?B.label:'THE MATCH');
var m=MOOD[c.kind]||{};
if(rel)['team','morale'].forEach(function(k){if(m[k])rel[k]=clamp(Math.round(num(rel[k],50)+m[k]),0,100);});
});
var first=pairs[0];
p.selm={k:fx.key,at:p.stats?p.stats.matches|0:0,s:p.season,out:first.a.name,in:first.b.name,q:first.kind};
return{ok:true,coach:false,swaps:sw,kinds:kinds,lines:lines};
}

function apply(p,fx,team,bench){
var S=fx&&fx.sel;
if(!S||S.key!==fx.key|| !Array.isArray(S.sw)|| !S.sw.length|| !team|| !Array.isArray(team.players))return false;
var by={},any=false;
(bench||[]).forEach(function(r){by[r.id]=r;});
S.sw.forEach(function(s){
var j= -1;
team.players.forEach(function(r,k){if(r&&r.id===s[0]&& !r.isPlayer&&k!==team.keeper&& !r.keeper)j=k;});
var inn=by[s[1]];
if(j<0|| !inn||team.players.some(function(r){return r&&r.id===inn.id;}))return;
var row=JSON.parse(JSON.stringify(inn));
row.captain=false;row.keeper=false;row.quota=0;
var shorts={};
team.players.forEach(function(r,k){if(k!==j)shorts[String(r.short||'').toUpperCase()]=1;});
if(shorts[String(row.short||'').toUpperCase()])row.short=String(row.name||'').charAt(0).toUpperCase()+' '+row.short;
team.players[j]=row;
any=true;
});
return any;
}



function pressFor(p){
var m=p&&p.selm;
if(!isObj(m)|| !p.stats||(p.stats.matches|0)-(m.at|0)>PRESS_FOR)return null;
var q=QUESTIONS[hash(p.id+':'+m.k)%QUESTIONS.length];
return{q:q.replace(/\{sin\}/g,m.in).replace(/\{sout\}/g,m.out),k:'sel',w:6,sin:m.in,sout:m.out};
}
function asked(p){if(p&&p.selm){delete p.selm;return true;}return false;}

function afterMatch(p,fx,report,fm){
var S=fx&&fx.sel,lines=[];
if(p&&p.selm&&p.stats&&(p.stats.matches|0)-(p.selm.at|0)>PRESS_FOR)delete p.selm;
if(!S|| !S.sw|| !S.sw.length|| !fm|| !Array.isArray(fm.innings))return null;
S.sw.forEach(function(s){
var runs=0,wk=0,rr=0,name=null;
fm.innings.forEach(function(inn){
((inn&&inn.batters)||[]).forEach(function(b){var id=b&&b.player?b.player.id:b?b.id:null;if(id===s[1]){runs=Math.max(runs,b.runs|0);name=name||(b.player&&b.player.name)||b.name;}});
((inn&&inn.bowlers)||[]).forEach(function(w){var id=w&&w.player?w.player.id:w?w.id:null;if(id===s[1]){wk+=w.wickets|0;rr+=w.runs|0;name=name||(w.player&&w.player.name)||w.name;}});
});
if(!name)return;
var t=runs>=50?'Your pick, '+name+', made '+runs+'.':wk>=3?'Your pick, '+name+', took '+wk+'/'+rr+'.':null;
if(!t)return;
lines.push(t);
try{Pro().addNews(p,'select',t,'select');}catch(e){}
});
return{lines:lines};
}

function repair(p){
if(!p||p.selm===undefined)return;
var m=p.selm;
if(!isObj(m)||typeof m.in!=='string'||typeof m.out!=='string'||typeof m.at!=='number')delete p.selm;
}

TC.ProSelect={
BIG:BIG,CALLS:CALLS,LINES:LINES,MOOD:MOOD,QUESTIONS:QUESTIONS,
big:big,due:due,meeting:meeting,remembered:remembered,decide:decide,apply:apply,pressFor:pressFor,asked:asked,afterMatch:afterMatch,repair:repair
};
})(typeof window!=='undefined'?window:globalThis);
