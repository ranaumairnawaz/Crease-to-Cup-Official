



























(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var C=TC.Config||{},U=TC.Util||{};
var SR=TC.Series={};


function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function clone(o){return o===undefined||o===null?o:JSON.parse(JSON.stringify(o));}
function upper(s){return s===null||s===undefined?'':String(s).toUpperCase();}
function arr(v){return Array.isArray(v)?v:[];}
function rngOf(seed,salt){return U.makeRng(((seed>>>0)^Math.imul(((salt|0)+1)>>>0,0x9E3779B1))>>>0||1);}
function gauss(rng){var u=1-rng(),v=rng();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}
function today(){try{return new Date().toISOString().slice(0,10);}catch(e){return'';}}
function plural(n,a){return n+' '+a+(n===1?'':'s');}
function diffOk(id){return C.DIFFICULTY&&C.DIFFICULTY[id]?id:'normal';}
function PS(){return TC.PlaySides||null;}
function CP(){return TC.Comp||null;}
function Q(){return TC.Party&&TC.Party.worldCup&&typeof TC.Party.worldCup.quickInnings==='function'?TC.Party.worldCup:null;}
function PD(){return TC.ProData||null;}

var FORMATS=['T10','T20','ODI','TEST'];
var OVERS={T10:[2,3],T20:[2,5],ODI:[5,10],TEST:[10,15]};
var SIZES=[4,6,8],MATCHES=[3,5];
var FMT_WORD={T10:'T10',T20:'T20',ODI:'ODI',TEST:'TEST'};
var CUP_WORD={T10:'T10 CUP',T20:'T20 CUP',ODI:'ONE-DAY CUP'};
var ORD=['FIRST','SECOND','THIRD','FOURTH','FIFTH'];
var STAGE_WORD={group:'GROUP',qf:'QUARTER-FINAL',semi:'SEMI-FINAL',final:'FINAL',series:'MATCH'};
var FIN_RANK={'Group stage':1,'Quarter-finals':2,'Semi-finals':3,'Runners-up':4,'Champions':5};
SR.FORMATS=FORMATS;SR.OVERS=OVERS;SR.SIZES=SIZES;SR.MATCHES=MATCHES;


function sideInfo(id){
var P=PS(),s=null;
try{s=P?P.side(id):null;}catch(e){s=null;}
if(s)return{id:s.id,name:s.name,short:s.short||s.name,abbr:s.abbr||s.id,flag:s.flag||null,s:num(s.strength,0.5)};
var t=null;
try{t=TC.Data&&TC.Data.hasTeam&&TC.Data.hasTeam(id)?TC.Data.getTeam(id):null;}catch(e2){t=null;}
return t?{id:id,name:t.name,short:t.short||t.name,abbr:id,flag:null,s:0.5}:null;
}
SR.sideInfo=sideInfo;
function hostName(code){
var P=PD(),n=null;
try{n=P&&P.nation?P.nation(code):null;}catch(e){n=null;}
if(n)return n.name;
try{if(TC.Flags&&TC.Flags.name)return TC.Flags.name(code)||code;}catch(e2){}
return code||'';
}
SR.hostName=hostName;

SR.hosts=function(){
var P=PS(),out=[];
try{(P?P.sets():[]).forEach(function(s){if(s.id==='intl')s.sides.forEach(function(x){if(x.flag)out.push(x.flag);});});}catch(e){out=[];}
return out;
};


var KEY='tonk.modes.make.v1',BAK='tonk.modes.bak.make';
var IO=null,NOTICE=null;
function io(){
if(IO)return IO;
try{var S=TC.Saves;if(S&&typeof S.getItem==='function')return S;}catch(e){}
try{if(root.localStorage)return root.localStorage;}catch(e2){}
return null;
}
function durable(){if(IO)return;try{if(TC.Saves&&typeof TC.Saves.flush==='function')TC.Saves.flush();}catch(e){}}
SR.KEY=KEY;
SR.useStorage=function(a){IO=a||null;NOTICE=null;};
SR.notice=function(){var n=NOTICE;NOTICE=null;return n;};
function valid(mk){
return!!(mk&&mk.mode==='make'&&mk.v===1&&Array.isArray(mk.sides)&&mk.sides.length>=2&&Array.isArray(mk.fixtures)&&mk.fixtures.length&&
mk.tables&&typeof mk.tables==='object'&&typeof mk.team==='string');
}
SR.load=function(){
var s=io(),raw=null;
try{raw=s?s.getItem(KEY):null;}catch(e){raw=null;}
if(!raw)return null;
try{
var mk=JSON.parse(raw);
if(!valid(mk))throw new Error('shape');
if(!Array.isArray(mk.myLog))mk.myLog=[];
return mk;
}catch(e2){
try{if(s){s.setItem(BAK,raw);s.removeItem(KEY);}}catch(e3){}
NOTICE='Your series save could not be read. It was backed up; start a new one.';
return null;
}
};
SR.save=function(mk){var s=io();if(!s|| !mk)return false;try{s.setItem(KEY,JSON.stringify(mk));durable();return true;}catch(e){return false;}};
SR.clear=function(){var s=io();try{if(s)s.removeItem(KEY);durable();}catch(e){}};


function oversFor(fmt,ov){var o=OVERS[fmt]||OVERS.T20;return o.indexOf(ov)>=0?ov:o[1];}
SR.oversFor=oversFor;
function wicketsFor(ov){var W=Q();return W?W.wicketsFor(ov):Math.max(2,Math.min(10,Math.round(ov)));}

function norm(setup){
var s=clone(setup||{}),P=PS(),all=[];
try{all=P?P.all():[];}catch(e){all=[];}
var known={};
all.forEach(function(x){known[x.id]=x;});
s.kind=s.kind==='tour'?'tour':'series';
s.format=FORMATS.indexOf(s.format)>=0?s.format:'T20';
if(s.kind==='tour'&&s.format==='TEST')s.format='T20';
s.overs=oversFor(s.format,s.overs);
s.matches=MATCHES.indexOf(s.matches)>=0?s.matches:3;
s.size=SIZES.indexOf(s.size)>=0?s.size:4;
s.shape=s.shape==='ko'?'ko':'groups';
s.difficultyId=diffOk(s.difficultyId);
var byStr=function(a,b){return b.strength-a.strength;};
var nations=all.filter(function(x){return x.set==='intl';}).sort(byStr);
if(!known[s.team])s.team=nations.length?nations[0].id:s.team;


var lineOf=function(id){return P&&P.line?P.line(id):'m';},mine=lineOf(s.team);
var across=function(id){
if(!known[id]||lineOf(id)===mine)return id;
var c=P&&P.counterpart?P.counterpart(id):null;
return c&&known[c]&&lineOf(c)===mine?c:null;
};
var pool=mine==='f'?all.filter(function(x){return x.set==='women';}).sort(byStr):nations;
s.opp=across(s.opp);
if(!known[s.opp]||s.opp===s.team){var o=pool.filter(function(x){return x.id!==s.team;})[0];s.opp=o?o.id:s.opp;}
var others=[],seen={};
seen[s.team]=1;
arr(s.sides).forEach(function(id){id=across(id);if(known[id]&& !seen[id]&&others.length<s.size-1){seen[id]=1;others.push(id);}});
pool.forEach(function(x){if(others.length<s.size-1&& !seen[x.id]){seen[x.id]=1;others.push(x.id);}});
s.sides=others;
var hosts=SR.hosts(),flagOf=function(id){return known[id]&&hosts.indexOf(known[id].flag)>=0?known[id].flag:null;};
if(hosts.indexOf(s.host)<0)s.host=flagOf(s.team)||(s.kind==='series'?flagOf(s.opp):null)||(hosts.indexOf('ENG')>=0?'ENG':hosts[0]||null);
return s;
}
SR.norm=norm;
function nameOf(s,A,B){
if(s.kind==='series')return upper(A.name)+' V '+upper(B.name);

var w=PS()&&PS().line&&PS().line(s.team)==='f';
return'THE '+upper(hostName(s.host))+' '+(w?'WOMEN\'S ':'')+CUP_WORD[s.format];
}
function roundRobin(ids){
var out=[],i,j;
for(i=0;i<ids.length;i++)for(j=i+1;j<ids.length;j++)out.push([ids[i],ids[j]]);
return out;
}
function create(setup,seed){
var s=norm(setup);
seed=(seed>>>0)||1;
var ids=s.kind==='series'?[s.team,s.opp]:[s.team].concat(s.sides);
var sides=ids.map(sideInfo).filter(Boolean);
var mk={mode:'make',v:1,seed:seed,kind:s.kind,format:s.format,overs:s.overs,wl:s.format==='TEST'?10:wicketsFor(s.overs),difficultyId:s.difficultyId,
host:s.host,team:s.team,sides:sides,groups:[],fixtures:[],tables:{},po:null,shape:s.kind==='tour'?s.shape:null,size:sides.length,
matches:s.kind==='series'?s.matches:0,done:false,champion:null,out:false,myLog:[],started:today()};
mk.name=nameOf(s,sides[0],sides[1]||sides[0]);
var F=mk.fixtures,n=0;
if(s.kind==='series'){

var home=sides[1]&&sides[1].flag===s.host&&sides[0].flag!==s.host?sides[1].id:sides[0].id,away=home===sides[0].id?sides[1].id:sides[0].id;
for(var m=1;m<=s.matches;m++)F.push({id:'m'+m,st:'series',n:m,a:home,b:away,played:false,r:null});
mk.tables.S={};
sides.forEach(function(x){mk.tables.S[x.id]=CP().row();});
return mk;
}

var seeds=sides.slice().sort(function(a,b){return b.s-a.s||(a.id<b.id? -1:1);}).map(function(x){return x.id;});
var rng=rngOf(seed,21),N=seeds.length;
if(s.shape==='groups'){
if(N>=8){
var A=[],B=[];
for(var k=0;k<N;k+=2){
var pot=seeds.slice(k,k+2);
if(pot.length===2&&rng()<0.5)pot.reverse();
A.push(pot[0]);if(pot[1])B.push(pot[1]);
}
mk.groups=[{id:'A',sides:A},{id:'B',sides:B}];
}else mk.groups=[{id:'A',sides:seeds.slice()}];
mk.groups.forEach(function(g){
mk.tables[g.id]={};
g.sides.forEach(function(id){mk.tables[g.id][id]=CP().row();});
});

var games=[];
mk.groups.forEach(function(g){roundRobin(g.sides).forEach(function(p){games.push({g:g.id,a:p[0],b:p[1]});});});
var mineG=games.filter(function(x){return x.a===s.team||x.b===s.team;}),rest=games.filter(function(x){return x.a!==s.team&&x.b!==s.team;});
var per=Math.max(1,Math.ceil(rest.length/Math.max(1,mineG.length))),mixed=[];
while(mineG.length||rest.length){if(mineG.length)mixed.push(mineG.shift());for(var z=0;z<per&&rest.length;z++)mixed.push(rest.shift());}
mixed.forEach(function(x){F.push({id:'g'+(++n),st:'group',g:x.g,a:x.a,b:x.b,played:false,r:null});});
if(mk.groups.length===2){
mk.po='semis';
F.push({id:'sf1',st:'semi',from:[['P','A',1],['P','B',2]],a:null,b:null,played:false,r:null});
F.push({id:'sf2',st:'semi',from:[['P','B',1],['P','A',2]],a:null,b:null,played:false,r:null});
F.push({id:'f',st:'final',from:[['W','sf1'],['W','sf2']],a:null,b:null,played:false,r:null});
}else if(N>=6){
mk.po='semis';
F.push({id:'sf1',st:'semi',from:[['P','A',1],['P','A',4]],a:null,b:null,played:false,r:null});
F.push({id:'sf2',st:'semi',from:[['P','A',2],['P','A',3]],a:null,b:null,played:false,r:null});
F.push({id:'f',st:'final',from:[['W','sf1'],['W','sf2']],a:null,b:null,played:false,r:null});
}else{
mk.po='final';
F.push({id:'f',st:'final',from:[['P','A',1],['P','A',2]],a:null,b:null,played:false,r:null});
}
return mk;
}

var sd=function(i){return seeds[i-1];};
mk.po='ko';
if(N>=8){
F.push({id:'qf1',st:'qf',a:sd(1),b:sd(8),played:false,r:null},{id:'qf2',st:'qf',a:sd(4),b:sd(5),played:false,r:null},
{id:'qf3',st:'qf',a:sd(2),b:sd(7),played:false,r:null},{id:'qf4',st:'qf',a:sd(3),b:sd(6),played:false,r:null});
F.push({id:'sf1',st:'semi',from:[['W','qf1'],['W','qf2']],a:null,b:null,played:false,r:null},
{id:'sf2',st:'semi',from:[['W','qf3'],['W','qf4']],a:null,b:null,played:false,r:null});
}else if(N>=6){
F.push({id:'qf1',st:'qf',a:sd(3),b:sd(6),played:false,r:null},{id:'qf2',st:'qf',a:sd(4),b:sd(5),played:false,r:null});
F.push({id:'sf1',st:'semi',from:[['S',sd(1)],['W','qf2']],a:sd(1),b:null,played:false,r:null},
{id:'sf2',st:'semi',from:[['S',sd(2)],['W','qf1']],a:sd(2),b:null,played:false,r:null});
}else{
F.push({id:'sf1',st:'semi',a:sd(1),b:sd(4),played:false,r:null},{id:'sf2',st:'semi',a:sd(2),b:sd(3),played:false,r:null});
}
F.push({id:'f',st:'final',from:[['W','sf1'],['W','sf2']],a:null,b:null,played:false,r:null});
return mk;
}
SR.create=create;


function sideOf(mk,id){for(var i=0;i<mk.sides.length;i++)if(mk.sides[i].id===id)return mk.sides[i];return null;}
function h2h(mk,g){
var list=[];
mk.fixtures.forEach(function(f){if(f.played&&f.g===g&&f.r)list.push({a:f.a,b:f.b,w:f.r.w});});
return CP().h2hOf(list);
}
function seedOf(mk,id){var r=0;mk.sides.slice().sort(function(a,b){return b.s-a.s||(a.id<b.id? -1:1);}).forEach(function(x,i){if(x.id===id)r=i+1;});return r;}

function table(mk,g){
var T=mk.tables[g]||{},rows=Object.keys(T).map(function(id){
var r=T[id],x=sideOf(mk,id)||{name:id,abbr:id};
return{ref:id,id:id,name:x.name,abbr:x.abbr,flag:x.flag||null,p:r.p,w:r.w,l:r.l,t:r.t,nr:r.nr,d:r.d,pts:r.pts,nrr:CP().nrr(r),seed:seedOf(mk,id),you:id===mk.team};
});
CP().order(rows,{h2h:h2h(mk,g)});
rows.forEach(function(r,i){r.rank=i+1;});
return rows;
}
SR.table=table;
function groupDone(mk,g){return!mk.fixtures.some(function(f){return f.st==='group'&&f.g===g&& !f.played;});}
function refOf(mk,ref){
if(!ref)return null;
if(ref[0]==='S')return ref[1];
if(ref[0]==='P'){if(!groupDone(mk,ref[1]))return null;var rows=table(mk,ref[1]);return rows[ref[2]-1]?rows[ref[2]-1].id:null;}
var f=null;
mk.fixtures.forEach(function(x){if(x.id===ref[1])f=x;});
return f&&f.played&&f.r?f.r.w:null;
}

function resolve(mk){
mk.fixtures.forEach(function(f){
if(f.played|| !f.from)return;
if(!f.a)f.a=refOf(mk,f.from[0]);
if(!f.b)f.b=refOf(mk,f.from[1]);
});
if(mk.kind!=='tour'||mk.out||mk.champion)return;

if(mk.po!=='ko'&&mk.groups.every(function(g){return groupDone(mk,g.id);})){
var first=mk.fixtures.filter(function(f){return f.st!=='group'&&f.from&&f.from.some(function(r){return r[0]==='P';});});
if(first.length&&first.every(function(f){return f.a&&f.b;})&& !first.some(function(f){return f.a===mk.team||f.b===mk.team;}))mk.out=true;
}
}
function nextOpen(mk){
for(var i=0;i<mk.fixtures.length;i++){var f=mk.fixtures[i];if(!f.played)return f.a&&f.b?f:null;}
return null;
}
function his(mk,f){return!!f&&(f.a===mk.team||f.b===mk.team);}


function quick(rng,mk,bat,bowl,target){
return Q().quickInnings(rng,{overs:mk.overs,difficultyId:mk.difficultyId},{strength:bat.s},{strength:bowl.s},target);
}
function inn(x){return x?{runs:x.runs|0,wickets:x.wickets|0,balls:x.balls|0}:{runs:0,wickets:0,balls:0};}
function scoreOf(mk,side,x){return{side:side,runs:x.runs,wk:x.wickets>=mk.wl?10:x.wickets,balls:x.balls};}
function soOf(mk,f,chaser,soWinner){
if(soWinner===f.a||soWinner===f.b)return{w:soWinner,n:1};
var A=sideOf(mk,f.a),B=sideOf(mk,f.b),rng=rngOf(mk.seed,900+mk.fixtures.indexOf(f));
var sx=CP().settle(rng,{rule:'until',sa:A.s,sb:B.s,first:chaser===f.b?'b':'a'});
return{w:sx.w==='a'?f.a:f.b,n:sx.n};
}


function book(mk,f,ia,ib,first,soWinner,o){
o=o||{};
var A=sideOf(mk,f.a),B=sideOf(mk,f.b),chaser=first===f.a?f.b:f.a,w=null,so=null,text;
var chaseInn=chaser===f.a?ia:ib,firstInn=chaser===f.a?ib:ia,wl=mk.wl;
if(o.test){
w=o.won?o.won:null;
var ws=w?sideOf(mk,w):null;
text=o.drawn?'Match drawn':o.tied?'Match tied':w===chaser?ws.short+' won by '+plural(Math.max(1,10-o.wk),'wicket'):ws.short+' won by '+plural(Math.max(1,o.margin|0),'run');
}else{
w=ia.runs>ib.runs?f.a:ib.runs>ia.runs?f.b:null;
if(!w){so=soOf(mk,f,chaser,soWinner);w=so.w;}
var wn=sideOf(mk,w);
var soWords=so?(CP().soText?CP().soText(wn.short,so.n):wn.short+' won the Super Over'):'';
text=so?'Match tied. '+soWords:w===chaser?wn.short+' won by '+plural(wl-chaseInn.wickets,'wicket'):wn.short+' won by '+plural(Math.abs(firstInn.runs-chaseInn.runs),'run');
}
f.played=true;
delete f.soDue;
f.r={w:w,a:ia,b:ib,first:first,text:text};
if(so){f.r.so=so.n;f.r.tied=true;}
if(o.test){f.r.test=o.story||null;if(o.drawn)f.r.drawn=true;if(o.tied)f.r.tied=true;}
var key=f.st==='series'?'S':f.g;
if(key&&mk.tables[key]){
var T=mk.tables[key];
CP().book(T[f.a],T[f.b],f.a,f.b,{winner:w,drawn: !!o.drawn,scores:o.test?[]:[scoreOf(mk,f.a,ia),scoreOf(mk,f.b,ib)]},mk.overs*6);
}
if(f.st==='final'){mk.champion=w;mk.done=true;}
if(mk.kind==='tour'&&f.st!=='group'&&his(mk,f)&&w!==mk.team)mk.out=true;
if(mk.kind==='series'&& !mk.fixtures.some(function(x){return!x.played;})){
mk.done=true;
var t=mk.tables.S,us=t[mk.team],them=t[mk.sides[1].id===mk.team?mk.sides[0].id:mk.sides[1].id];
mk.champion=us.w>them.w?mk.team:them.w>us.w?(mk.sides[1].id===mk.team?mk.sides[0].id:mk.sides[1].id):null;
}
resolve(mk);
}
function playQuick(mk,f){
var rng=rngOf(mk.seed,600+mk.fixtures.indexOf(f)),A=sideOf(mk,f.a),B=sideOf(mk,f.b);
var aFirst=rng()<0.5,first=aFirst?A:B,second=aFirst?B:A;
var i1=quick(rng,mk,first,second,null),i2=quick(rng,mk,second,first,i1.runs+1);
book(mk,f,aFirst?i1:i2,aFirst?i2:i1,first.id,null);
}

function simulateTo(mk){
var played=[];
for(var guard=0;guard<200;guard++){
resolve(mk);
if(mk.done)break;
var f=nextOpen(mk);
if(!f)break;
if(!mk.out&&his(mk,f))break;
playQuick(mk,f);
played.push(f);
}
resolve(mk);
return played;
}
SR.simulateTo=simulateTo;


var CUP_VENUES=['koppie','saltspray','docks','camelthorn','grand','highrise','beach','castlecrag'];
function venueOk(id){
var L=TC.Stadium&&Array.isArray(TC.Stadium.VENUES)?TC.Stadium.VENUES:null;
if(!L)return true;
for(var i=0;i<L.length;i++)if(L[i]&&L[i].id===id)return true;
return false;
}


function venueFor(mk,f){
var P=PD(),N=TC.GroundHomes?TC.GroundHomes.nation(mk.host):null,G=N||(P&&P.HOME_GROUNDS?P.HOME_GROUNDS[mk.host]:null),list=[];
var add=function(v){if(Array.isArray(v))v.forEach(add);else if(typeof v==='string'&&list.indexOf(v)<0&&venueOk(v))list.push(v);};
if(G){if(mk.format==='TEST')add(G.test);add(G.intl);}
if(!list.length)add(CUP_VENUES);
if(!list.length)list=['grand'];
if(f.st==='final'&&N&&venueOk(N.final))return N.final;
if(f.st==='final'){var nf=P&&P.HOME_GROUNDS?P.HOME_GROUNDS.neutralFinal:null;return G?list[0]:(nf&&venueOk(nf[0])?nf[0]:list[0]);}
return list[mk.fixtures.indexOf(f)%list.length];
}


function conditionsOf(m){
if(!m.pitchOf|| !TC.Conditions||typeof TC.Conditions.make!=='function')return null;
try{return TC.Conditions.make({seed:m.matchConfig.seed,venue:m.venue,pitchOf:m.pitchOf});}catch(e){return null;}
}
SR.conditionsOf=conditionsOf;
function fixtureLabel(mk,f){
if(!f)return'';
if(f.st==='series')return(ORD[f.n-1]||'MATCH '+f.n)+' '+FMT_WORD[mk.format];
if(f.st==='group')return mk.groups.length>1?'GROUP '+f.g:'GROUP STAGE';
return STAGE_WORD[f.st]||upper(f.st);
}
SR.fixtureLabel=fixtureLabel;
SR.labelWords=function(l){return labelWords(l);};


function testInn(rng,bat,bowl){return Math.max(110,Math.round((300+70*gauss(rng))*(1+0.45*(bat.s-bowl.s))));}
function testPre(mk,f,me,opp,rng){
var D=C.DIFFICULTY||{},dk=D[mk.difficultyId]&&D.normal&&D.normal.targetRate?D[mk.difficultyId].targetRate/D.normal.targetRate:1;
var N=mk.overs,inHand=3+Math.floor(rng()*4),gap=me.s-opp.s;
var need=Math.max(12,Math.round(N*(4.2+1.4*rng())*dk*(1-0.5*gap)));
var balls4=6*(34+Math.floor(rng()*30)),runs4=Math.round(balls4/6*(2.5+0.9*rng()));
var target=runs4+need;
var i1=testInn(rng,opp,me),i2=testInn(rng,me,opp),i3=target-1-i1+i2,i3w=4+Math.floor(rng()*5);
if(i3<90){i1+=90-i3;i3=90;}
var story={i1:{side:opp.id,runs:i1,wk:10},i2:{side:me.id,runs:i2,wk:10},i3:{side:opp.id,runs:i3,wk:i3w,dec:true},
i4:{side:me.id,runs:runs4,wk:10-inHand,balls:balls4},target:target,need:need,overs:N,inHand:inHand};
var ov4=balls4/6;
var def={id:'mk-'+mk.seed+'-'+f.id,kind:'bat',format:'TEST',team:me.id,opp:opp.id,venue:null,time:null,overs:ov4+N,target:target,
at:{balls:balls4,runs:runs4,wickets:10-inHand,set:20,bowler:rng()<0.5?'spin':'fast'},goal:{type:'chase'},
test:{day:5,session:3,wear:0.75,ballOvers:ov4%80,inn:4,lead:runs4-target}};
return{toss:{winner:'ai',battingFirst:'ai'},ai:null,test:{story:story,def:def}};
}

function next(mk){
simulateTo(mk);
if(mk.done||mk.out)return null;
var f=nextOpen(mk);
if(!f|| !his(mk,f))return null;
var me=sideOf(mk,mk.team),opp=sideOf(mk,f.a===mk.team?f.b:f.a),idx=mk.fixtures.indexOf(f);
if(!f.pre){
var rng=rngOf(mk.seed,300+idx);
if(mk.format==='TEST')f.pre=testPre(mk,f,me,opp,rng);
else{
var tossMine=rng()<0.5,batFirst=tossMine?(rng()<0.4?'player':'ai'):(rng()<0.6?'player':'ai');
f.pre={toss:{winner:tossMine?'player':'ai',battingFirst:batFirst},ai:batFirst==='ai'?quick(rng,mk,opp,me,null):null};
}
}
var venue=venueFor(mk,f),pre=f.pre;
if(pre.test)pre.test.def.venue=venue;
var cfg={mode:'chase',overs:mk.overs,wickets:mk.wl,battingTeam:mk.team,bowlingTeam:opp.id,difficultyId:mk.difficultyId,
seed:(mk.seed^Math.imul(idx+1,0x9E3779B1))>>>0,final:f.st==='final'};
if(pre.ai)cfg.target=pre.ai.runs+1;else if(!pre.test)cfg.setTotal=true;
var label=fixtureLabel(mk,f),laid=TC.GroundHomes?TC.GroundHomes.pitch(mk.host,venue,mk.format):null,test=pre.test?clone(pre.test):null;
if(test&&laid)test.def.pitchOf=laid;
return{fixture:f.id,opp:opp,me:me,stage:f.st,label:label,toss:pre.toss,aiInnings:pre.ai||null,matchConfig:cfg,test:test,
venue:venue,pitchOf:laid,title:upper(mk.name)+(f.st==='final'?' FINAL':f.st==='semi'?' SEMI-FINAL':''),
soDue:f.soDue?{playerFirst:f.soDue.first!==mk.team,mine:f.soDue.mine,ai:f.soDue.ai}:null};
}
SR.next=next;

function record(mk,x,o){
var f=nextOpen(mk);
if(!f|| !f.pre|| !his(mk,f))return null;
var so=o&&o.so,oppId=f.a===mk.team?f.b:f.a,opp=sideOf(mk,oppId),me=sideOf(mk,mk.team),mine,ai,first,out={opp:oppId,stage:f.st,fixture:f.id};
if(f.pre.test){
var S=f.pre.test.story,line=inn(x),runs=line.runs,wk=line.wickets;
var won=runs>=S.target,lost= !won&&wk>=10,tied=lost&&runs===S.target-1,drawn= !won&& !lost;
book(mk,f,f.a===mk.team?line:{runs:S.i3.runs,wickets:S.i3.wk,balls:0},f.a===mk.team?{runs:S.i3.runs,wickets:S.i3.wk,balls:0}:line,oppId,null,
{test:true,won:won?mk.team:lost&& !tied?oppId:null,drawn:drawn,tied:tied,wk:wk,margin:S.target-1-runs,story:{i1:S.i1,i2:S.i2,i3:S.i3,i4:{side:mk.team,runs:runs,wk:wk},target:S.target}});
out.won=won;out.lost=lost&& !tied;out.drawn=drawn;out.tied=tied;out.mine=line;out.theirs=null;out.text=f.r.text;out.test=f.r.test;
}else{
if(f.soDue&&so){mine=f.soDue.mine;ai=f.soDue.ai;first=f.soDue.first;}
else{
mine=inn(x);ai=f.pre.ai;
if(!ai)ai=quick(rngOf(mk.seed,500+mk.fixtures.indexOf(f)),mk,opp,me,mine.runs+1);
first=f.pre.ai?oppId:mk.team;
}

if(mine.runs===ai.runs&& !so){
f.soDue={mine:mine,ai:ai,first:first};
return{soDue:true,playerFirst:first!==mk.team,mine:mine,ai:ai,opp:oppId,stage:f.st,fixture:f.id};
}
book(mk,f,f.a===mk.team?mine:ai,f.a===mk.team?ai:mine,first,so==='player'?mk.team:so==='ai'?oppId:null);
out.won=f.r.w===mk.team;out.lost= !out.won;out.drawn=false;out.tied= !!f.r.tied;out.mine=mine;out.theirs=ai;out.text=f.r.text;out.so=f.r.so||0;
}
mk.myLog.push({id:f.id,st:f.st,label:fixtureLabel(mk,f),opp:oppId,won: !!out.won,drawn: !!out.drawn,text:out.text});
if(mk.myLog.length>20)mk.myLog.shift();
out.done=mk.done;out.out=mk.out;out.champion=mk.champion;
return out;
}
SR.record=record;


function raceOf(mk,g,rows){
var left=[];
mk.fixtures.forEach(function(f){if(!f.played&&f.st==='group'&&f.g===g.id)left.push([f.a,f.b]);});
var cut=mk.groups.length>1?2:mk.po==='semis'?4:2;
return{rows:rows.map(function(r){return{ref:r.id,pts:r.pts,w:r.w,nrr:r.nrr};}),left:left,cut:cut,noWins:true};
}
function line(x){return x?x.runs+'/'+x.wickets:'';}
function view(mk){
var me=sideOf(mk,mk.team),out={kind:mk.kind,name:mk.name,format:mk.format,fmtWord:FMT_WORD[mk.format],overs:mk.overs,difficultyId:mk.difficultyId,
host:mk.host,hostName:hostName(mk.host),team:me,sides:clone(mk.sides),done: !!mk.done,out: !!mk.out,champion:mk.champion?sideOf(mk,mk.champion):null};
var played=mk.fixtures.filter(function(f){return f.played;});
out.played=played.length;out.total=mk.fixtures.length;
var won=0,lost=0,drawn=0;
mk.fixtures.forEach(function(f){if(f.played&&his(mk,f)){if(f.r.w===mk.team)won++;else if(f.r.w)lost++;else drawn++;}});
out.summary={won:won,lost:lost,drawn:drawn};
if(mk.kind==='series'){
var oppS=mk.sides[0].id===mk.team?mk.sides[1]:mk.sides[0],T=mk.tables.S,us=T[mk.team],th=T[oppS.id];
var left=mk.fixtures.filter(function(f){return!f.played;}).length;
var stakes= !mk.done&&CP().seriesStakes?CP().seriesStakes(us.w,th.w,left):null;
out.series={us:me,them:oppS,uw:us.w,tw:th.w,d:us.d+us.t,n:mk.fixtures.length,left:left,
matches:mk.fixtures.map(function(f){
return{id:f.id,n:f.n,label:fixtureLabel(mk,f),played:f.played,w:f.r?f.r.w:null,text:f.r?f.r.text:'',drawn: !!(f.r&&f.r.drawn),
sa:f.r&& !f.r.test?line(f.r.a):'',sb:f.r&& !f.r.test?line(f.r.b):'',a:f.a,b:f.b,test:f.r?f.r.test||null:null};
}),
stakes:stakes&&stakes.line?{line:stakes.line,status:stakes.status,dead: !!stakes.dead}:null,
result:mk.done?(us.w>th.w?'won':th.w>us.w?'lost':'drawn'):null};
out.stageLabel=mk.done?'THE SERIES':'MATCH '+Math.min(out.total,out.played+1)+' OF '+out.total;
return out;
}
out.groups=mk.groups.map(function(g){
var rows=table(mk,g.id),mine=g.sides.indexOf(mk.team)>=0;
var cut=mk.groups.length>1?2:mk.po==='semis'?4:2;
if(rows.some(function(r){return r.p>0;})&&typeof CP().marks==='function'){
var st=raceOf(mk,g,rows),mk2=null;
try{mk2=CP().marks(st);}catch(e){mk2=null;}
if(mk2)rows.forEach(function(r){var m=mk2[r.id];r.mark=m?(m.q?'Q':m.e?'E':''):'';});
if(mine&& !out.race&& !mk.out&& !groupDone(mk,g.id)){
var nx=null,sc=null;
mk.fixtures.forEach(function(f){if(!nx&& !f.played&&f.st==='group'&&f.g===g.id&&his(mk,f))nx=f;});
try{sc=CP().scenarios(st,mk.team,{next:nx?[nx.a,nx.b]:null,name:function(id){var x=sideOf(mk,id);return x?x.short:id;}});}catch(eS){sc=null;}
if(sc&&sc.line&&(nx||sc.q||sc.e))out.race={status:sc.status,line:sc.line,dead: !!sc.dead};
}
}
return{id:g.id,label:mk.groups.length>1?'GROUP '+g.id:'TEAM',rows:rows,cut:cut,mine:mine,done:groupDone(mk,g.id)};
});
out.knockouts=mk.fixtures.filter(function(f){return f.st!=='group';}).map(function(f){
var A=f.a?sideOf(mk,f.a):null,B=f.b?sideOf(mk,f.b):null;
return{id:f.id,st:f.st,label:STAGE_WORD[f.st],a:A,b:B,played:f.played,w:f.r?f.r.w:null,text:f.r?f.r.text:'',mine:his(mk,f)};
});
out.results=played.slice(-8).reverse().map(function(f){
return{id:f.id,label:fixtureLabel(mk,f),a:sideOf(mk,f.a),b:sideOf(mk,f.b),sa:line(f.r.a),sb:line(f.r.b),text:f.r.text,mine:his(mk,f)};
});
var groupLeft=mk.fixtures.some(function(f){return f.st==='group'&& !f.played;}),nk=nextOpen(mk);
out.groupsLabel=groupLeft?(mk.groups.length>1?'THE GROUPS':'THE TABLE'):mk.groups.length>1?'THE TABLES':'THE TABLE';
out.stageLabel=mk.done?'FINISHED':groupLeft?(mk.groups.length>1?'THE GROUPS':'THE TABLE'):nk?STAGE_WORD[nk.st]+(nk.st==='final'?'':'S'):'THE KNOCKOUTS';
return out;
}
SR.view=view;

function finishOf(mk){
if(mk.kind==='series'){var v=view(mk).series;return v.result==='won'?'Series won':v.result==='lost'?'Series lost':'Series drawn';}
if(mk.champion===mk.team)return'Champions';
var last=null;
mk.fixtures.forEach(function(f){if(f.played&&his(mk,f))last=f.st;});
return last==='final'?'Runners-up':last==='semi'?'Semi-finals':last==='qf'?'Quarter-finals':'Group stage';
}
SR.finishOf=finishOf;
function store(){var M=TC.Modes;try{return M&&M.store?M.store():null;}catch(e){return null;}}


SR.finish=function(mk,o){
var dry= !!(o&&o.dry);
for(var g=0;g<200&& !mk.done;g++){
resolve(mk);
var f=nextOpen(mk);
if(!f)break;
if(his(mk,f)&& !mk.out)break;
playQuick(mk,f);
}
var v=view(mk),fin=finishOf(mk),S=store(),M=TC.Modes,rec=S?S.make||(S.make={played:0,titles:0,series:0,history:[]}):null;
if(dry)rec=clone(rec||{played:0,titles:0,series:0,history:[]});
var path=mk.fixtures.filter(function(f){return f.played&&his(mk,f);}).map(function(f){
return{label:fixtureLabel(mk,f),opp:f.a===mk.team?f.b:f.a,won:f.r.w===mk.team,drawn: !f.r.w,text:f.r.text};
});
var out={finish:fin,won:v.summary.won,lost:v.summary.lost,drawn:v.summary.drawn,path:path,view:v,prevBest:'',pb:false,titles:0,series:0};
if(rec){
if(!Array.isArray(rec.history))rec.history=[];
rec.played=(rec.played|0)+1;
if(mk.kind==='tour'&&fin==='Champions')rec.titles=(rec.titles|0)+1;
if(mk.kind==='series'&&fin==='Series won')rec.series=(rec.series|0)+1;
var prevBest=rec.best||'';
out.prevBest=prevBest;
if(mk.kind==='tour'){out.pb=(FIN_RANK[fin]|0)>(FIN_RANK[prevBest]|0);if(out.pb)rec.best=fin;}
out.titles=rec.titles|0;out.series=rec.series|0;
var ch=mk.champion?sideOf(mk,mk.champion):null,ru=null;
mk.fixtures.forEach(function(f){if(f.st==='final'&&f.played&&f.r)ru=f.r.w===f.a?f.b:f.a;});
var sv=v.series;
rec.history.unshift({name:mk.name,kind:mk.kind,format:mk.format,team:mk.team,finish:fin,champion:mk.champion||null,ru:ru,at:today(),df:mk.difficultyId,
score:sv?sv.uw+'-'+sv.tw+(sv.d?' ('+plural(sv.d,'draw').toUpperCase()+')':''):null,n:mk.sides.length,
names:[mk.team,mk.champion,ru].filter(Boolean).map(function(id){var x=sideOf(mk,id);return[id,x?x.abbr:id,x?x.flag:null];})});
rec.history=rec.history.slice(0,20);
if(!dry){try{if(M&&M.save)M.save();}catch(eS){}}
}
if(!dry)SR.clear();
return out;
};

SR.inProgress=function(){
var mk=SR.load();
if(!mk||mk.done||mk.out)return null;
var v=view(mk),me=v.team;
var line=mk.kind==='series'?upper(me.abbr)+' '+v.series.uw+'-'+v.series.tw+' '+upper(v.series.them.abbr)+' · '+v.stageLabel:upper(me.abbr)+' · '+v.stageLabel+' · WON '+v.summary.won+', LOST '+v.summary.lost;
return{name:mk.name,line:line,kind:mk.kind};
};



SR.debugMake=function(o){
o=o||{};
var mk=create(o.setup||{},(o.seed>>>0)||7),rng=rngOf(mk.seed,77),last=null,n=typeof o.n==='number'?o.n: -1,win=num(o.win,0.6);
for(var i=0;(n<0||i<n)&&i<60;i++){
var m=next(mk),x;
if(!m)break;
if(m.test){var T=m.test.story,u=rng();x=u<win*0.6?{runs:T.target,wickets:10-T.inHand+1,balls:0}:u<win?{runs:T.target-9,wickets:10-T.inHand+2,balls:0}:{runs:T.target-20,wickets:10,balls:0};}
else if(m.aiInnings)x=rng()<win?{runs:m.aiInnings.runs+2,wickets:Math.max(0,mk.wl-2),balls:mk.overs*6-3}:{runs:Math.max(0,m.aiInnings.runs-12),wickets:mk.wl,balls:mk.overs*6-4};
else x={runs:Math.round(mk.overs*6*(win>=1?5:rng()<win?3.2:1.2)),wickets:Math.min(mk.wl-1,3),balls:mk.overs*6};
last=record(mk,x);
if(last&&last.soDue)last=record(mk,null,{so:'player'});
}
return{mk:mk,last:last,m:mk.done||mk.out?null:next(mk)};
};








var NAMED=[
{a:'AUS',b:'IND',by:['rd-30a45b23','rd-ba607b88']},
{a:'ENG',b:'IND',by:['rd-e087956b','rd-740742ef']},
{a:'AUS',b:'NZL',by:['rd-3fb19989','rd-a818c1be']},
{a:'AUS',b:'SRI',by:['rd-14f96089','rd-a97c8ec2']},
{a:'ENG',b:'WIN',by:['rd-99b75528','rd-0f721006']},
{a:'WIN',b:'SRI',by:['rd-bbd41817','rd-f21043a5']}
];
SR.NAMED=NAMED;
function nationCode(x){var s=upper(x).replace(/^GR-/,'');return/^[A-Z]{3}$/.test(s)?s:'';}

function greatOf(id,code){
var R=TC.RealData,D=TC.Data,p=null;
try{p=R&&typeof R.player==='function'?R.player(id):null;}catch(e){p=null;}
if(!p||p.nation!==code)return null;
var q=null;
try{q=D&&typeof D.realPlayer==='function'?D.realPlayer(p):null;}catch(e2){q=null;}
var nm=String(q&&q.name||p.name||'').replace(/\s+/g,' ').trim();
return nm?{id:id,name:nm,nation:code}:null;
}



function namedTrophy(x,y){
var a=nationCode(x),b=nationCode(y);
if(!a|| !b||a===b)return null;
for(var i=0;i<NAMED.length;i++){
var N=NAMED[i];
if(!((N.a===a&&N.b===b)||(N.a===b&&N.b===a)))continue;
var g1=greatOf(N.by[0],N.a),g2=greatOf(N.by[1],N.b);
if(!g1|| !g2)return null;
var sur=function(g){var w=g.name.split(' ');return upper(w[w.length-1]);};
return{name:'THE '+sur(g1)+'-'+sur(g2)+' TROPHY',by:[g1,g2]};
}
return null;
}
SR.namedTrophy=namedTrophy;

SR.trophyFor=function(mk){
if(!mk||mk.kind!=='series'|| !Array.isArray(mk.sides)||mk.sides.length!==2)return null;
var P=PS(),women=mk.sides.some(function(s){return!s||(P&&typeof P.line==='function'&&P.line(s.id)==='f');});
return women?null:namedTrophy(mk.sides[0].flag||mk.sides[0].id,mk.sides[1].flag||mk.sides[1].id);
};


var INFO={id:'make',group:'cup',name:'MAKE A SERIES',short:'SERIES',tag:'Any two sides, a series. Or a tournament of your own.',icon:'trophy',
line:function(s){return(s.kind==='tour'?'TOURNAMENT · '+s.size+' SIDES':s.matches+'-MATCH SERIES')+' · '+FMT_WORD[s.format]+' · '+upper((sideInfo(s.team)||{abbr:s.team}).abbr);}};
function defaults(q){
var team=q&&sideInfo(q.team)&&sideInfo(q.team).flag?q.team:'IND';
return{kind:'series',format:'T20',team:team,opp:team==='AUS'?'ENG':'AUS',matches:3,size:4,shape:'groups',sides:[],host:null,overs:5,
difficultyId:q?q.difficultyId:'normal'};
}
SR.INFO=INFO;
SR.defaults=defaults;
function addMode(flow){var M=TC.Modes;if(M&&typeof M.addMode==='function')M.addMode(INFO,defaults,flow||null);}


if(typeof root.document==='undefined'|| !root.document){addMode(null);return;}
function K(){return TC.Modes&&TC.Modes._kit?TC.Modes._kit:null;}
function RUNNOW(){var k=K();return k?k.run():null;}
function ui(){var k=K();return k?k.ui.apply(null,arguments):undefined;}
function trophyOf(mk){return mk.format==='TEST'?'plate':mk.kind==='series'?'bowl':'bowl';}
function eventOf(mk,m){
var flags=mk.sides.map(function(x){return x.flag;}).filter(Boolean);
return{kind:'continental_cup',final:m.stage==='final',nations:flags,teams:[m.me.flag||mk.team,m.opp.flag||m.opp.id].filter(Boolean),title:m.title,trophy:trophyOf(mk),stage:m.stage};
}


function labelWords(label){
return String(label||'').toLowerCase().replace(/^\w/,function(c){return c.toUpperCase();})
.replace(/\b(t20i?|t10|odis?)\b/g,function(w){return w.toUpperCase().replace(/S$/,'s');}).replace(/\btest\b/g,'Test');
}

function postRec(mk,r,v,nxM,mission){
var k=K(),tags=[],me=sideOf(mk,mk.team);
var sv=v.series;
if(sv&&sv.result==='won')tags.push({t:'SERIES WON '+sv.uw+'-'+sv.tw,k:'lime'});
else if(sv&&sv.result==='drawn')tags.push({t:'SERIES DRAWN',k:'amber'});
if(v.race&&v.race.status==='through')tags.push({t:'THROUGH',k:'lime'});
var hook=nxM?'Next: '+labelWords(nxM.label)+' against '+nxM.opp.name+'.':'';
var share=k?k.recShare(['MATCHDAY CRICKET · '+upper(mk.name),upper(me.abbr)+' '+(r.mine?r.mine.runs+'/'+r.mine.wickets:'')+' v '+upper((sideOf(mk,r.opp)||{}).abbr||r.opp)+(r.theirs?' '+r.theirs.runs+'/'+r.theirs.wickets:''),r.text+'.']):null;
return{tags:tags,hook:hook,mission:mission||'',share:share};
}
function endRec(mk,sum){
var k=K(),tags=[];
if(mk.kind==='tour'){
if(sum.finish==='Champions')tags.push({t:sum.titles>1?plural(sum.titles,'TITLE'):'FIRST TITLE',k:'lime'});
else if(sum.pb&&sum.prevBest)tags.push({t:'YOUR BEST: '+upper(sum.finish),k:'lime'});
}else if(sum.finish==='Series won')tags.push({t:sum.series>1?plural(sum.series,'SERIES')+' WON':'FIRST SERIES WON',k:'lime'});
var me=sideOf(mk,mk.team);
return{tags:tags,hook:mk.kind==='series'?'Another series: any two sides.':'Another tournament: a new draw.',mission:'',
share:k?k.recShare(['MATCHDAY CRICKET · '+upper(mk.name),upper(me.abbr)+': '+upper(sum.finish)+(sum.view.series?' '+sum.view.series.uw+'-'+sum.view.series.tw:'')+'.']):null};
}
var FLOW={
start:function(run,opts){
var mk=SR.load();
if(!mk||(opts&&opts.fresh)){mk=create(run.setup,K().newSeed());SR.save(mk);}
run.data={mk:mk};
FLOW.hub(run);
},

hub:function(run){
if(RUNNOW()!==run)return;
var mk=run.data.mk,m=next(mk);
SR.save(mk);
run.data.m=m;
if(!m){FLOW.end(run);return;}
ui('show','mk_hub',{view:view(mk),next:m,play:function(){FLOW.play(run);}});
if(K().autoplay())K().later(600,function(){if(RUNNOW()===run&&run.data.m===m)FLOW.play(run);});
},
play:function(run){
var m=run.data.m,mk=run.data.mk,k=K();
if(!m)return;
if(m.soDue){FLOW.tie(run,m.soDue,null);return;}
var D=C.DIFFICULTY&&C.DIFFICULTY[mk.difficultyId]||{},ev=eventOf(mk,m);
if(m.test){
var cfgT=null,SC=TC.Scenarios;
try{cfgT=SC&&SC.matchForDef?SC.matchForDef(m.test.def,m.matchConfig.seed):null;}catch(e){k.report(e,'make.test');cfgT=null;}
if(!cfgT){ui('toast','That match would not start. Try again.');return;}
k.launch({mode:'chase',team:mk.team,opponent:m.opp.id,venue:m.venue,difficulty:mk.difficultyId,seed:cfgT.seed,target:cfgT.target,
match:cfgT.match,setup:cfgT.setup,heat:true,marker: !!D.pitchMarker,sim:false,restartLabel:'START OVER',quitLabel:'BACK TO THE SERIES',event:ev});
return;
}
var mc=m.matchConfig,match={overs:mc.overs,wickets:mc.wickets,final: !!mc.final,battingTeam:mc.battingTeam,bowlingTeam:mc.bowlingTeam};
if(mc.setTotal)match.setTotal=true;else match.target=mc.target;
var cond=conditionsOf(m);
if(cond)match.conditions=cond;
k.launch({mode:'chase',team:mk.team,opponent:m.opp.id,venue:m.venue,difficulty:mk.difficultyId,seed:mc.seed,target:mc.target,match:match,
marker: !!D.pitchMarker,sim:true,restartLabel:'START OVER',quitLabel:mk.kind==='series'?'BACK TO THE SERIES':'BACK TO THE TOURNAMENT',event:ev});
},
onStart:function(){
var run=RUNNOW(),m=run&&run.data.m;
if(!m)return;
var sub=m.test?'Need '+m.test.story.need+' off '+plural(m.test.story.overs,'over')+'. '+plural(m.test.story.inHand,'wicket')+' left.'
:m.aiInnings?upper(m.opp.short)+' MADE '+m.aiInnings.runs+'/'+m.aiInnings.wickets+'. CHASE '+(m.aiInnings.runs+1)+'.':'You bat first. Set a total.';
try{TC.UI.callout('cup',{text:m.test?m.label+' · THE LAST DAY':m.label,sub:sub,tone:'navy',duration:2400});}catch(e){}
},
hud:function(){
var run=RUNNOW(),m=run&&run.data.m,mk=run&&run.data.mk;
var sv=mk.kind==='series'?view(mk).series:null;
return m?{title:m.label+' · '+(sv?'SERIES '+sv.uw+'-'+sv.tw:CUP_WORD[mk.format]),items:[{k:'V',v:upper(m.opp.abbr),flag:m.opp.flag||undefined}]}:null;
},
onResult:function(info){
var run=RUNNOW(),mk=run.data.mk,st=info.match;
var r=record(mk,st,info.simmed&& !run.data.m.test?{so:'sim'}:null);
SR.save(mk);

if(run.data.m&&run.data.m.test){try{if(TC.Seasons&&typeof TC.Seasons.onSeries==='function')TC.Seasons.onSeries(st,!!(r&&r.won),!!info.simmed);}catch(eS){}}
if(!r){FLOW.hub(run);return true;}
if(r.soDue){FLOW.tie(run,r,st);return true;}
FLOW.post(run,r,st,!!info.simmed);
return true;
},

tie:function(run,due,st){
var mk=run.data.mk,m=run.data.m,k=K();
if(!m)return;
var mine=due.mine||(st?{runs:st.runs,wickets:st.wickets,balls:st.balls}:{runs:0,wickets:0,balls:0});
var after=function(res){
if(RUNNOW()!==run)return;
var r2=record(mk,null,{so:res&&res.winner?res.winner:'sim'});
SR.save(mk);
if(!r2){FLOW.hub(run);return;}
FLOW.post(run,r2,mine,false);
};
k.tieSO({head:m.label,line:'Tied on '+mine.runs+'. A Super Over decides it.',team:mk.team,opponent:m.opp.id,venue:m.venue,conditions:conditionsOf(m),
difficultyId:mk.difficultyId,playerFirst: !!due.playerFirst,back:after,
quit:function(){k.stadiumEvent(null);k.toMenuScene();k.later(30,function(){if(RUNNOW()===run)FLOW.hub(run);});return true;}});
},

post:function(run,r,st,simmed){
var mk=run.data.mk,m=run.data.m,k=K();
try{if(TC.Achievements&&typeof TC.Achievements.moment==='function')TC.Achievements.moment('make_match',{won: !!r.won,opp:m&&m.opp?m.opp.id:null,simmed: !!simmed});}catch(eA){}
k.sfx(r.won?'crowd_cheer':'crowd_groan',{intensity:r.won?0.8:0.5});
var ms=simmed?'':k.dailyMode({kind:'quick',won: !!r.won,runs:r.mine?r.mine.runs:0,sixes:st&&st.stats?st.stats.sixes|0:0,fours:st&&st.stats?st.stats.fours|0:0},true);
var v=view(mk),finalWon=r.won&&m&&m.stage==='final';
run.data.lifted= !!(finalWon&&k.stageUp());
var nxM=null;
if(!(mk.done||mk.out)){try{nxM=next(mk);SR.save(mk);}catch(eN){nxM=null;}v=view(mk);}
k.showGo('mk_result',{rec:postRec(mk,r,v,nxM,ms),result:r,match:m,view:v,
innings:st?{runs:st.runs|0,wickets:st.wickets|0,balls:st.balls|0}:null,
go:function(){if(mk.done||mk.out)FLOW.end(run);else FLOW.hub(run);}});
},

end:function(run){
var mk=run.data.mk,k=K(),mine=mk.champion===mk.team,sum=SR.finish(mk),me=sideOf(mk,mk.team);
try{if(TC.Achievements&&typeof TC.Achievements.moment==='function')TC.Achievements.moment('make_done',{finish:sum.finish});}catch(eA){}
var title=upper(mk.name);
var show=function(){if(RUNNOW()===run)ui('show','mk_end',{summary:sum,view:sum.view,champion:mine,title:title,frame:endRec(mk,sum),kind:mk.kind});};
if(mine){
k.sfx('ovation',{intensity:1});k.buzz([40,60,40,60,120]);
if(!run.data.lifted){
run.data.lifted=true;

var nt=null;
try{nt=SR.trophyFor(mk);}catch(eT){nt=null;}
var how=k.trophyLift({trophy:trophyOf(mk),title:nt?nt.name:title,winner:me.name,nation:me.flag||mk.team,kind:'continental_cup',tier:'stage',mode:'make',
by:nt?nt.by:null,onDone:show});
if(how==='game')return;
if(how==='stage'){k.later(4200,show);return;}
}
}
show();
},
leave:function(){var k=K();if(k)k.stadiumEvent(null);},
restart:function(){FLOW.play(RUNNOW());},
quit:function(){var run=RUNNOW(),k=K();k.stadiumEvent(null);k.toMenuScene();k.later(30,function(){if(RUNNOW()===run)FLOW.hub(run);});return true;}
};
addMode(FLOW);

SR.startNew=function(setup){var M=TC.Modes;SR.clear();return M.start('make',norm(setup),{fresh:true});};
SR.resume=function(){var M=TC.Modes;return M.start('make',M.setup('make'),{});};
})(typeof window!=='undefined'?window:globalThis);
