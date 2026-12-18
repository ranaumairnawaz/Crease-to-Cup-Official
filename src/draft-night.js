

























(function(TC){
'use strict';
var DN={};
var FAST=0.4;
var BANDS=['GOLD','SILVER','BRONZE','TIN'];

function num(v,d){var n=Number(v);return isFinite(n)?n:d===undefined?0:d;}
function arr(v){return Array.isArray(v)?v:[];}
function str(v){return v===null||v===undefined?'':String(v);}
function hash(s){s=str(s);var x=2166136261;for(var i=0;i<s.length;i++){x^=s.charCodeAt(i);x=Math.imul?Math.imul(x,16777619):(x*16777619)|0;}return x>>>0;}
function fill(t,v){return str(t).replace(/\{(\w+)\}/g,function(m,k){return v&&v[k]!==undefined&&v[k]!==null?String(v[k]):m;});}
function pick(list,seed){return list.length?list[hash(seed)%list.length]:'';}
function shortOf(name){var p=str(name).trim().split(/\s+/);return p.length>1?p[0].charAt(0)+'. '+p.slice(1).join(' '):str(name);}
var ORD=['first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth'];
function cap(s){s=str(s);return s.charAt(0).toUpperCase()+s.slice(1).toLowerCase();}
var ROLE={batter:'batter',pace:'quick',spin:'spinner',allrounder_pace:'all-rounder',allrounder_spin:'all-rounder',allrounder:'all-rounder',keeper:'wicketkeeper'};
function roleWord(r,keeper){return keeper?'wicketkeeper':ROLE[r]||'cricketer';}
function PD(){return TC.ProData;}
function nationName(code){try{var n=PD()&&PD().nation?PD().nation(code):null;return n?n.name:str(code);}catch(e){return str(code);}}

function theNation(code){var n=nationName(code);return/^(USA|Netherlands|West Indies|UAE)$/.test(n)?'the '+n:n;}
function wplayer(id){try{return TC.World&&typeof TC.World.player==='function'?TC.World.player(id):null;}catch(e){return null;}}
function wroster(ref){try{return TC.World&&typeof TC.World.roster==='function'?arr(TC.World.roster(ref)):[];}catch(e){return[];}}

var LINES={
intro:['Good evening. {n} sides, four rounds, sixty seconds a pick. Let us begin.'],
clock:['The {team} are on the clock.','The {team} have the next pick.'],
pick:['With the {ord} pick of the {band} round, the {team} select {name}.','The {team} select {name}, {aRole} from {nation}.','Pick is in. The {team} take {name}.'],
full:['The {team} have used all sixty seconds. They usually do.'],
his:['With the {ord} pick of the {band} round, the {team} select... {name}.'],

hisAssoc:['With the {ord} pick of the {band} round, the {team} select... {name}, from {theNation}. This league has Associate places, and the sides noticed.'],
end:['That is the last pick. The draft is over.'],
undrafted:['That is the last pick. The draft is over. {name} was not picked tonight.'],

breakout:['The {team} select {name}, {age}. Picked on this season\'s form.','The {team} take {name}, {age}, a round earlier than anyone expected. It has been quite a season.'],
slide:['The {team} take {name} in the {band} round. A quiet season has cost a round or two.','In the {band} round, the {team} select {name}. On rating alone, that name goes earlier.'],
passed:['Not picked tonight: {name}, after a quiet season.'],
passedToo:['Also not picked: {name}, after a quiet season.']
};
DN.LINES=LINES;

function poolOf(p,host,need,seed,lgId){
var out=[],seen={};
var nats=[];
try{nats=arr(PD().NATIONS).map(function(n){return n.code;});}catch(e){nats=[];}
nats.sort(function(a,b){return(b===host)-(a===host)||hash(seed+':n:'+a)-hash(seed+':n:'+b);});
nats.forEach(function(code){
if(out.length>=need*2)return;
var nat=null;
try{nat=PD().nation(code);}catch(e){nat=null;}
arr(nat&&nat.provinces).forEach(function(pv){wroster('dom:'+pv.id).forEach(function(id){
var v=wplayer(id);
if(!v||v.you||v.status!=='active'||seen[v.id]|| !num(v.worth,0)||str(v.id)===str(p&&p.id))return;
seen[v.id]=1;
v=weigh(v,lgId);
out.push({id:v.id,name:v.name,nation:v.nation,role:roleWord(v.role,v.keeper),age:num(v.age,24),ovr:Math.round(num(v.worth,0)),look:v.look||null,form:v.form,value:nightValue(v)});
});});
});

out.sort(function(a,b){return b.value-a.value||b.ovr-a.ovr||(a.id<b.id? -1:1);});
return out;
}

function sidesPool(p,L,seen){
var out=[],P=TC.Pro;
if(!P||typeof P.squad!=='function')return out;
arr(L.sides).forEach(function(s){
var sq=null;
try{sq=P.squad(p,s.ref,{withPlayer:false});}catch(e){sq=null;}
arr(sq&&sq.players).forEach(function(x,i){
var id='sq:'+s.id+':'+i;
if(seen[id]|| !x|| !x.name)return;
seen[id]=1;
var o=0;
try{o=P.ovrOf&&x.ratings?Math.round(P.ovrOf(x.ratings,x.role)):0;}catch(e){o=0;}
out.push({id:id,name:x.name,nation:x.nation||L.host,role:roleWord(x.role,x.keeper),age:num(x.age,24),ovr:o||50+hash(id)%20,look:x.look||null});
});
});
out.sort(function(a,b){return b.ovr-a.ovr||(a.id<b.id? -1:1);});
return out;
}
function weigh(v,lgId){var A=TC.AuctionNight;try{return A&&typeof A.weigh==='function'?A.weigh(v,lgId):v;}catch(e){return v;}}
function nightValue(v){var A=TC.AuctionNight;try{return A&&typeof A.roomValue==='function'?A.roomValue(v):num(v.worth,0);}catch(e){return num(v.worth,0);}}
function hisNote(p,lgId){var A=TC.AuctionNight;try{return A&&typeof A._hisNote==='function'?A._hisNote(p,lgId):null;}catch(e){return null;}}
function formOf(f){var A=TC.AuctionNight;try{return A&&typeof A.formOf==='function'?A.formOf(f):null;}catch(e){return null;}}
function leagueOf(id){
var L=null;
try{L=PD()&&typeof PD().franchiseLeague==='function'?PD().franchiseLeague(id):null;}catch(e){L=null;}
return L;
}

DN.fromPro=function(p,night){
if(!p|| !night|| !night.lg)return null;
var L=leagueOf(night.lg)||(night.league||null);
if(!L||arr(L.sides).length<2)return null;
var teams=arr(L.sides).map(function(s){return{ref:s.ref,name:str(s.name),short:str(s.short||s.name),code:str(s.code||str(s.short).slice(0,3)).toUpperCase(),kit:s.kit||{}};});
var refs=teams.map(function(t){return t.ref;});
var season=num(night.season,num(p.season,1)),seed=str(p.id)+':draft:'+str(night.lg)+':'+season;
var rounds=BANDS.slice(0,Math.max(1,Math.min(4,num(L.rounds,4)))).map(function(b){return{id:b,label:b+' ROUND'};});
var picked= !!(night.sold&&night.team&&refs.indexOf(night.team)>=0);
var hb=str(night.band).toUpperCase(),hr= -1;
for(var q=0;q<rounds.length;q++)if(rounds[q].id===hb)hr=q;
if(picked&&hr<0)hr=0;
var orderOf=function(r){return r===1?refs.slice().reverse():refs.slice();};
var N=rounds.length*teams.length,pool=poolOf(p,L.host,N,seed,L.id),pi=0,picks=[],his= -1;
if(pool.length<N){var seen0={};pool.forEach(function(x){seen0[x.id]=1;});pool=pool.concat(sidesPool(p,L,seen0));}
var ovr=0;
try{ovr=TC.Pro&&TC.Pro.ovr?Math.round(TC.Pro.ovr(p)):0;}catch(e){ovr=0;}

var byOvr=pool.slice().sort(function(a,b){return b.ovr-a.ovr||(a.id<b.id? -1:1);}),rankOf={},told={};
byOvr.forEach(function(x,i){rankOf[x.id]=i;});
var per0=teams.length,x=null;
var storyOf=function(P,x){
if(!x||rankOf[x.id]===undefined)return null;
var at=P.n-1,rk=rankOf[x.id],f=formOf(x.form);
if(!told.breakout&&f==='hot'&&num(x.age,30)<=23&&P.round<=1&&rk>=at+Math.ceil(per0/2)){told.breakout=1;return'breakout';}
if(!told.slide&&f==='cold'&&P.round>=1&&rk+per0<=at){told.slide=1;return'slide';}
return null;
};
for(var r=0;r<rounds.length;r++){
var ord=orderOf(r);
for(var k=0;k<ord.length;k++){
var team=ord[k],tn=teams[refs.indexOf(team)].name,P={n:picks.length+1,round:r,ri:k,team:team,teamName:tn,band:rounds[r].id};
if(picked&&r===hr&&team===night.team){
P.his=true;P.id=str(p.id);P.name=str(p.name);P.nation=p.nation;P.age=num(p.age,18);P.ovr=ovr;
P.role=roleWord(String(p.role||'').replace(/^allrounder.*/,'allrounder'),false);
his=picks.length;
}else{
x=pool[pi++]||{id:'dn-'+r+'-'+k,name:'A. Trialist',nation:L.host,role:'cricketer',age:22,ovr:55};
P.id=x.id;P.name=x.name;P.nation=x.nation;P.role=x.role;P.age=x.age;P.ovr=x.ovr;P.look=x.look||null;P.form=x.form===undefined?null:x.form;
}
P.short=shortOf(P.name);
P.full= !P.his&&hash(seed+':full:'+P.n)%7===0;
P.clock=P.full?60:P.his?9:10+hash(seed+':c:'+P.n)%14;
var v={team:tn,name:P.name,band:cap(rounds[r].id),ord:ORD[k]||(k+1)+'th',nation:nationName(P.nation),theNation:theNation(P.nation),aRole:(/^[aeiou]/i.test(P.role)?'an ':'a ')+P.role};
P.story=P.his?null:storyOf(P,x);
v.age=P.age;
P.line=fill(pick(P.his?(hisNote(p,L.id)==='assoc'?LINES.hisAssoc:LINES.his):P.story?LINES[P.story]:LINES.pick,seed+':p'+P.n),v);
P.clockLine=fill(pick(P.full?LINES.full:LINES.clock,seed+':cl'+P.n),v);
picks.push(P);
}
}
var shown=[],per=teams.length;
for(var i=0;i<picks.length;i++){
if(i<per||(his>=0&&i>=his-4&&i<=his)||(his<0&&i>=picks.length-4)||picks[i].story)shown.push(i);
}

var passed=null;
for(var j=pi;j<pool.length&& !passed;j++){var y=pool[j];if(rankOf[y.id]<N-1&&formOf(y.form)==='cold'&&num(y.age,20)>=26)passed=y;}
var endLine=fill(picked?LINES.end[0]:LINES.undrafted[0],{name:p.name})+(passed?' '+fill((picked?LINES.passed:LINES.passedToo)[0],{name:passed.name}):'');
return{v:1,kind:'draft',lg:str(night.lg),lgName:str(L.name),season:season,seed:seed,title:'DRAFT NIGHT',sub:str(L.name).toUpperCase()+' · SEASON '+season,
commissioner:'Vera Lectern',band:hb||null,teams:teams,rounds:rounds,retained:{n:teams.length,names:[]},picks:picks,his:his,undrafted: !picked,shown:shown,
lines:{intro:fill(LINES.intro[0],{n:teams.length}),his:his>=0?picks[his].line:'',end:endLine},passed:passed?{id:passed.id,name:passed.name,ovr:passed.ovr,form:passed.form}:null,
hero:{id:str(p.id),name:str(p.name),nation:p.nation,age:num(p.age,18)},salary:num(night.price,0)};
};

DN.steps=function(show){
if(!show|| !Array.isArray(show.picks))return[];
var out=[],shown={};
arr(show.shown).forEach(function(i){shown[i]=true;});
out.push({t:'intro',pi: -1,ms:2400,line:show.lines&&show.lines.intro||''});
if(show.retained&&show.retained.n)out.push({t:'retained',pi: -1,ms:2000,line:'Sides kept '+show.retained.n+' players already; '+show.picks.length+' places are left.'});
var lastR= -1;
show.picks.forEach(function(P,i){
if(!shown[i])return;
if(P.round!==lastR){lastR=P.round;out.push({t:'round',pi:i,ms:1600,line:'The '+cap(show.rounds[P.round].id)+' round.'});}
out.push({t:'clock',pi:i,ms:P.his?2400:P.full?3000:900,line:P.clockLine||''});
out.push({t:P.his?'his':'pick',pi:i,ms:P.his?5200:2200,line:P.line||''});
});
out.push({t:'end',pi:show.picks.length-1,ms:show.undrafted?4200:2000,line:show.lines&&show.lines.end||''});
return out;
};


DN.hisStart=function(show,st){
if(!show)return-1;
st=st||DN.steps(show);
for(var i=0;i<st.length;i++){
if(show.his>=0&&st[i].pi===show.his&&(st[i].t==='clock'||st[i].t==='his'))return i;
if(show.his<0&&st[i].t==='end')return i;
}
return-1;
};

DN.skipTo=function(show,st){
st=st||DN.steps(show);
var h=DN.hisStart(show,st);
if(h<0)return-1;
for(var i=h-1;i>=0;i--)if(st[i].t==='pick')return i;
return Math.max(0,h-1);
};

DN.boardAt=function(show,st,i){
var cur=0;
for(var j=0;j<=i&&j<st.length;j++){
var s=st[j];
if(s.t==='clock'||s.t==='round')cur=Math.max(cur,s.pi);
else if(s.t==='pick'||s.t==='his')cur=Math.max(cur,s.pi+1);
else if(s.t==='end')cur=show.picks.length;
}
var refs=show.teams.map(function(t){return t.ref;});
var cells=show.rounds.map(function(){return refs.map(function(){return null;});}),last=null;
for(var q=0;q<cur;q++){var P=show.picks[q];cells[P.round][refs.indexOf(P.team)]=q;last=q;}
return{cells:cells,last:last,made:cur};
};
DN.results=function(show){
return{picks:show.picks.slice(),his:show.his>=0?show.picks[show.his]:null,teams:show.teams.slice()};
};
DN.FAST=FAST;
DN.VERSION=1;
DN._hash=hash;
TC.DraftNight=DN;
})(window.TC=window.TC||{});
