


























(function(root){
'use strict';
var TC=root.TC=root.TC||{};
function M(){return TC.Manager||null;}
function Wd(){var W=TC.World;return W&&typeof W.player==='function'&&typeof W.list==='function'?W:null;}
function PD(){return TC.ProData||{};}
function isObj(v){return!!v&&typeof v==='object'&& !Array.isArray(v);}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function arr(v){return Array.isArray(v)?v:[];}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function info(ref){var m=M();try{return(m&&m.teamInfo(ref))||null;}catch(e){return null;}}
function hash(s){s=String(s);var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function rngOf(seed){var U=TC.Util;return U&&U.makeRng?U.makeRng((seed>>>0)||1):Math.random;}
var RK=['timing','power','placement','vsPace','vsSpin','temperament','accuracy','pace','movement','variation','stamina','catching'];
var WORLD_KIT={shirt:'#0B1733',trousers:'#F4ECD8',accent:'#E2B23A',helmet:'#0B1733',cap:'#0B1733'};



function best(v){
var R={},w=num(v.worth,0),pk=Math.max(w,num(v.peak,0)),up=Math.max(0,pk-w);
RK.forEach(function(k){R[k]=clamp(Math.round(num(v.ratings&&v.ratings[k],30)+up),10,99);});
return{R:R,pk:pk,up:up};
}
function batV(R,f){
if(f==='TEST')return 0.24*R.timing+0.04*R.power+0.14*R.placement+0.2*R.vsPace+0.16*R.vsSpin+0.22*R.temperament;
if(f==='ODI')return 0.24*R.timing+0.16*R.power+0.16*R.placement+0.15*R.vsPace+0.14*R.vsSpin+0.15*R.temperament;
return 0.22*R.timing+0.3*R.power+0.16*R.placement+0.12*R.vsPace+0.12*R.vsSpin+0.08*R.temperament;
}
function bowlV(R,spin,f){
var a=spin?0.34*R.accuracy+0.28*R.movement+0.28*R.variation+0.1*R.stamina:0.34*R.accuracy+0.24*R.pace+0.24*R.movement+0.1*R.variation+0.08*R.stamina;
if(f==='TEST')a+=0.04*R.stamina+(spin?0.02*R.movement:0.02*R.movement);
else if(f!=='ODI')a+=0.04*R.variation;
return a;
}
var ROLE_GROUP={batter:'bat',pace:'pace',spin:'spin',allrounder_pace:'ar',allrounder_spin:'ar'};
function cand(id,f){
var W=Wd(),v=null;
try{v=W?W.player(id):null;}catch(e){v=null;}
if(!v|| !v.ratings||v.you)return null;
var b=best(v),spin=v.role==='spin'||v.role==='allrounder_spin'||v.style==='offspin'||v.style==='legspin';
var g=v.keeper?'wk':ROLE_GROUP[v.role]||'bat';
var bt=batV(b.R,f),bw=bowlV(b.R,spin,f);
var val=g==='wk'?bt+0.25*b.R.catching:g==='bat'?bt:g==='ar'?(bt+bw)/2+4:bw;
return{id:id,v:v,R:b.R,pk:b.pk,up:b.up,g:g,spin:spin,bat:bt,bowl:bw,val:val+b.pk*0.35,keeper: !!v.keeper};
}


function pickXI(pool,f){
var G={wk:[],bat:[],ar:[],pace:[],spin:[]},seen={};
pool.forEach(function(c){if(c&& !seen[c.id]){seen[c.id]=1;G[c.g].push(c);}});
Object.keys(G).forEach(function(k){G[k].sort(function(a,b){return b.val-a.val||(a.id<b.id? -1:1);});});
var xi=[],take=function(g,n){for(var i=0;i<n&&G[g].length;i++)xi.push(G[g].shift());};
var keeper=G.wk.shift()||null;
if(!keeper){

var b2=G.bat.slice().sort(function(a,b){return b.R.catching-a.R.catching||b.val-a.val;})[0];
if(b2){G.bat.splice(G.bat.indexOf(b2),1);keeper=b2;}
}
if(keeper)xi.push(keeper);
take('bat',4);take('ar',1);take('pace',2);take('spin',1);

var bowlers=function(){return xi.filter(function(c){return c.g==='pace'||c.g==='spin';}).length;};
var options=function(){return xi.filter(function(c){return c.g==='pace'||c.g==='spin'||c.g==='ar';}).length;};
var rest=function(gs){var all=[];gs.forEach(function(g){all=all.concat(G[g]);});return all.sort(function(a,b){return b.val-a.val||(a.id<b.id? -1:1);});};
while(xi.length<11){
var gs=bowlers()<4?['pace','spin']:options()<5?['pace','spin','ar']:['bat','ar','pace','spin','wk'];
var nx=rest(gs)[0]||(bowlers()<4?rest(['ar'])[0]:null)||rest(['bat','ar','pace','spin','wk'])[0];
if(!nx)break;
G[nx.g].splice(G[nx.g].indexOf(nx),1);
xi.push(nx);
}
if(xi.length<11)return null;
var order=function(g){return xi.filter(function(c){return c!==keeper&&c.g===g;}).sort(function(a,b){return b.bat-a.bat||(a.id<b.id? -1:1);});};
var top=order('bat'),ars=order('ar'),wkx=order('wk'),bw=order('pace').concat(order('spin')).sort(function(a,b){return b.bat-a.bat||(a.id<b.id? -1:1);});
var lineUp=top.concat(wkx).slice(0,5).concat(keeper?[keeper]:[]).concat(top.concat(wkx).slice(5)).concat(ars).concat(bw);
return{xi:lineUp,keeper:keeper};
}


var MEMO={k:null,v:{}};
function memoKey(mgr){var W=Wd(),c=null;try{c=W&&W.current?W.current():null;}catch(e){c=null;}return(mgr?mgr.id+':'+mgr.season:'')+':'+(c&&c.season?c.season:'');}
function listAll(){
var W=Wd(),k='all';
if(MEMO.v[k])return MEMO.v[k];
var rows=[];
try{rows=W.list({status:'all',limit:30000}).rows;}catch(e){rows=[];}
MEMO.v[k]=rows;
return rows;
}
function poolFor(mgr,key){
var W=Wd();
if(!W)return[];
var ids={},add=function(id){if(id)ids[id]=1;},rows=listAll();
if(key==='world')rows.forEach(function(r){if(r.caps>0&& !r.you)add(r.id);});
else if(/^nat:/.test(key)){
var code=key.split(':')[1],capped=rows.filter(function(r){return r.nation===code&&r.caps>0&& !r.you;});
capped.forEach(function(r){add(r.id);});

if(capped.length<14)rows.filter(function(r){return r.nation===code&& !(r.caps>0)&& !r.you;}).sort(function(a,b){return b.ovr-a.ovr;}).slice(0,20).forEach(function(r){add(r.id);});
}else if(/^mine:/.test(key)){
var ref=key.slice(5),L=mgr&&isObj(mgr.legacy)&&isObj(mgr.legacy.sides)?mgr.legacy.sides[ref]:null;
if(L){Object.keys(L.bat||{}).forEach(add);Object.keys(L.bowl||{}).forEach(add);}
var H=mgr&&isObj(mgr.hx)?mgr.hx:null,si=H?H.r.indexOf(ref): -1;
if(H&&si>=0&&H.cb&&H.cb[si])Object.keys(H.cb[si].p||{}).forEach(add);
if(mgr&&arr(mgr.posts).some(function(p){return p.ref===ref;})){try{M().squad(mgr,ref).forEach(function(r){add(r.id);});}catch(e){}}
}else{
rows.forEach(function(r){if(r.team===key&& !r.you)add(r.id);});
try{arr(W.roster(key)).forEach(add);}catch(e){}
}
return Object.keys(ids);
}

function sides(mgr){
var Mo=M(),out={world:{key:'world',name:'World XI',short:'WORLD XI',kind:'world'},nations:[],clubs:[],mine:[]};
(PD().NATION_CODES||[]).forEach(function(c){var t=info('nat:'+c);if(t)out.nations.push({key:'nat:'+c,name:t.name,short:t.short||t.name,code:c,kind:'national'});});
var seen={},H=TC.ManagerHistory;
var refs=[];
try{refs=H?H.sides(mgr).map(function(x){return x.ref;}):[];}catch(e){refs=[];}
if(mgr&&mgr.cur&&isObj(mgr.cur.comps))Object.keys(mgr.cur.comps).forEach(function(k){var c=mgr.cur.comps[k];if(c&&c.type==='league')refs=refs.concat(arr(c.teams));});
refs.forEach(function(r){
if(seen[r]|| /^nat/.test(r))return;
seen[r]=1;
var t=info(r);
if(t)out.clubs.push({key:r,name:t.name,short:t.short||t.name,kind:({club:'club',dom:'domestic',tpl:'franchise'})[r.split(':')[0]]||'club'});
});
var KO={domestic:0,franchise:1,club:2};
out.clubs.sort(function(a,b){return(KO[a.kind]||0)-(KO[b.kind]||0)||(a.name<b.name? -1:1);});
var mine={};
arr(mgr&&mgr.posts).forEach(function(p){mine[p.ref]=1;});
if(mgr&&isObj(mgr.legacy)&&isObj(mgr.legacy.sides))Object.keys(mgr.legacy.sides).forEach(function(r){mine[r]=1;});
Object.keys(mine).forEach(function(r){var t=info(r);if(t)out.mine.push({key:'mine:'+r,ref:r,name:t.name,short:t.short||t.name,kind:r.split(':')[0],now:arr(mgr.posts).some(function(p){return p.ref===r;})});});
out.mine.sort(function(a,b){return(b.now?1:0)-(a.now?1:0)||(a.name<b.name? -1:1);});
return out;
}

function xi(mgr,key,f){
var Mo=M();
if(!Mo|| !Wd())return null;
f=f==='TEST'||f==='ODI'||f==='T10'?f:'T20';
var mk=memoKey(mgr);
if(MEMO.k!==mk)MEMO={k:mk,v:{}};
var ck='xi|'+key+'|'+f;
if(MEMO.v[ck]!==undefined)return MEMO.v[ck];
var pool=poolFor(mgr,key).map(function(id){return cand(id,f);}).filter(Boolean);
var pk=pickXI(pool,f),out=null;
if(pk){
var ref=key==='world'?'world': /^mine:/.test(key)?key.slice(5):key,t=info(ref)||{};
var ids=pk.xi.map(function(c){return c.id;}),team=null;
try{team=Mo._buildTeam(ref==='world'?'nat:'+(pk.xi[0].v.nation||'ENG'):ref,ids,f,{keeper:pk.keeper?pk.keeper.id:null});}catch(e){team=null;}
if(team){

team.players.forEach(function(pl){var c=pk.xi.filter(function(x){return x.id===pl.id;})[0];if(c){pl.ratings={};RK.forEach(function(k){pl.ratings[k]=c.R[k];});pl.form=Math.max(num(pl.form,50),60);}});
var nm=key==='world'?'World XI':t.name||ref,sh=key==='world'?'WORLD':t.short||t.name||ref;
team.name=nm;team.short=sh;team.ref=key==='world'?'leg:world':ref;team.level='international';
if(key==='world'){team.id='WLD';team.kit=WORLD_KIT;}
else if(/^mine:/.test(key))team.id=String(t.code||team.id||'YOU');
out={key:key,ref:ref,name:nm,short:sh,code:key==='world'?'WLD':t.code||'',kit:key==='world'?WORLD_KIT:t.kit||{},fmt:f,mine: /^mine:/.test(key),
players:pk.xi.map(function(c){return{id:c.id,name:c.v.name,short:c.v.short||c.v.name,role:c.v.role,style:c.v.style,keeper:c===pk.keeper,best:Math.round(c.pk),retired:c.v.status==='retired',real: !!c.v.real,nation:c.v.nation};}),
team:team};
}
}
MEMO.v[ck]=out;
return out;
}
function seedOf(mgr,a,b,f,n){return hash((mgr?mgr.id:'')+':lg:'+a+':'+b+':'+f+':'+(n|0))>>>0;}
function copy(o){return JSON.parse(JSON.stringify(o));}

function match(mgr,o){
o=o||{};
var Mo=M(),f=o.format==='TEST'||o.format==='ODI'||o.format==='T10'?o.format:'T20';
if(!Mo)return{error:'manager'};
if(!o.a|| !o.b||o.a===o.b||(o.a.replace(/^mine:/,'')===o.b.replace(/^mine:/,'')))return{error:'same'};
var A=xi(mgr,o.a,f),B=xi(mgr,o.b,f);
if(!A|| !B)return{error:'short'};
var tA=copy(A.team),tB=copy(B.team);
if(tA.id===tB.id)tB.id=tB.id+'2';
var mm=Mo.match.create({teamA:tA,teamB:tB,format:f,days:f==='TEST'?5:undefined,seed:num(o.seed,seedOf(mgr,o.a,o.b,f,Date.now()%997)),tac:{},key:'legends:'+o.a+':'+o.b+':'+f});
mm.legends={kind:o.kind==='club'?'club':'xi',a:o.a,b:o.b,f:f,an:A.name,bn:B.name};
return{mm:mm,a:A,b:B,kind:mm.legends.kind};
}





var MOMENTS=[
{id:'lastday',title:'THE LAST DAY',format:'TEST',opp:1,goal:'save',first:'them',
inns:[{by:'them',runs:412,wickets:10,balls:828},{by:'us',runs:318,wickets:10,balls:672},{by:'them',runs:236,wickets:5,balls:348,dec:true}],
at:{by:'us',runs:198,wickets:6,left:34},line:'Day five. Four wickets left, thirty-four overs to bat.',
intro:'Day five, the last session coming. Four wickets left and thirty-four overs to get through. Nobody in the dressing room has said the word "win". Somebody has said the word "pads".'},
{id:'sixty',title:'SIXTY OFF THIRTY',format:'T20',opp:2,goal:'win',first:'them',final:true,
inns:[{by:'them',runs:176,wickets:7,balls:120}],at:{by:'us',runs:117,wickets:4,balls:90},line:'A final. Sixty needed off the last thirty balls.',
intro:'A final. Sixty needed off thirty balls, six wickets in hand. The dressing room has gone very quiet, apart from the physio, who is eating a sandwich with real commitment.'},
{id:'eleven',title:'ELEVEN TO DEFEND',format:'T20',opp:3,goal:'win',first:'us',
inns:[{by:'us',runs:167,wickets:8,balls:120}],at:{by:'them',runs:157,wickets:6,balls:114},line:'The last over. They need eleven.',
intro:'The last over. They need eleven, with four wickets left. Your best quick has one over in {him}. {He} has asked for a towel, then a second towel.'},
{id:'lastpair',title:'THE LAST PAIR',format:'ODI',opp:4,goal:'win',first:'them',
inns:[{by:'them',runs:253,wickets:8,balls:300}],at:{by:'us',runs:232,wickets:9,balls:274},line:'Nine down. Twenty-two to win off twenty-six balls.',
intro:'Nine down. Twenty-two to win off twenty-six balls. The number eleven has been told to watch the ball. {He} is watching it now, on a phone, in the dressing room. Someone is fetching {him}.'},
{id:'collapse',title:'THE COLLAPSE',format:'T20',opp:2,goal:'win',first:'us',
inns:[],at:{by:'us',runs:28,wickets:5,balls:36},line:'Twenty-eight for five after six overs. Then win it.',
intro:'Twenty-eight for five after the powerplay. The ball is doing things. Your captain has asked the umpire whether that is allowed. It is. Post a score, then defend it.'},
{id:'bowlout',title:'BOWL THEM OUT',format:'TEST',opp:1,goal:'win',first:'us',
inns:[{by:'us',runs:455,wickets:7,balls:900,dec:true},{by:'them',runs:312,wickets:10,balls:690},{by:'us',runs:186,wickets:4,balls:270,dec:true}],
at:{by:'them',runs:96,wickets:4,left:65},line:'Day five. Six wickets to take in sixty-five overs.',
intro:'The last day. Six wickets to take and sixty-five overs to take them in. They have stopped playing shots. They may never play one again. The draw is theirs to lose, slowly.'},
{id:'bigchase',title:'THE BIG CHASE',format:'ODI',opp:3,goal:'win',first:'them',
inns:[{by:'them',runs:320,wickets:6,balls:300}],at:{by:'us',runs:227,wickets:5,balls:240},line:'Three hundred and twenty-one. Ninety-four off the last ten.',
intro:'Three hundred and twenty-one to win. Ninety-four off the last ten overs. The set batter has cramp. The other one has never been set in {his} life and is not starting now.'},
{id:'lastball',title:'THE LAST BALL',format:'T20',opp:4,goal:'win',first:'them',
inns:[{by:'them',runs:164,wickets:6,balls:120}],at:{by:'us',runs:160,wickets:7,balls:119},line:'Five to win off the last ball. Four ties it.',
intro:'Five to win off the last ball. Four ties it. Everyone in the ground knows what is coming, the bowler most of all. {He} has asked to see the field again. It has not changed.'}
];
var BY_ID={};
MOMENTS.forEach(function(d){BY_ID[d.id]=d;});
function fmtName(f){return f==='TEST'?'Test':f==='ODI'?'ODI':'T20I';}

function oppOf(mgr,f,n){
var W=Wd(),list=[];
try{list=W&&W.teamRankings?W.teamRankings(fmtName(f)):[];}catch(e){list=[];}
var codes=arr(list).map(function(r){return r.code;}).filter(function(c){return c&&c!==mgr.nation&&info('nat:'+c);});
if(!codes.length)codes=['AUS','IND','ENG','NZL','PAK','RSA'].filter(function(c){return c!==mgr.nation;});
return codes[clamp((n|0)-1,0,codes.length-1)];
}
function natTeam(code,f){
var W=Wd(),Mo=M(),sq=null,ref='nat:'+code;
try{sq=W.squad(ref,f==='TEST'?'TEST':f);}catch(e){sq=null;}
if(!sq|| !sq.players||sq.players.length<11)return null;
var ids=sq.players.slice(0,11).map(function(p){return p.id;}),kp=sq.players[sq.keeper]?sq.players[sq.keeper].id:null;
return Mo._buildTeam(ref,ids,f,{keeper:kp});
}

function ballOf(inn,it,rng){
var Mt=TC.Match;
if(it.wide)return{runs:0,extras:1,extrasType:'wide',legal:false,boundary:null,dismissal:null,timingGrade:null,callout:null};
var br={runs:it.w?0:it.r,extras:0,extrasType:null,legal:true,boundary: !it.w&&(it.r===4||it.r===6)?it.r:null,dismissal:null,timingGrade:null,callout:null};
if(it.w){
var bw=null;
try{bw=Mt.currentBowler(inn);}catch(e){bw=null;}
var spin= !!bw&&bw.type==='spin',x=rng(),how=x<0.52?'caught':x<0.69?'bowled':x<0.83?'lbw':x<0.92?'caught_behind':spin&&x<0.97?'stumped':x<0.97?'caught':'run_out';
var d={how:how};
try{
if(how==='caught'||how==='run_out'){var fs=Mt.fieldingPlayers(inn)||[];if(fs.length)d.fielder=fs[Math.floor(rng()*fs.length)].short;}
else if(how==='caught_behind'||how==='stumped'){var kp=Mt.keeperPlayer(inn);if(kp)d.fielder=kp.short;}
}catch(e2){}
br.dismissal=d;
}
return br;
}

function scriptInn(fm,at,seed,f){
var SC=TC.Scenarios,FM=TC.FullMatch;
var items=SC.script({balls:at.balls,runs:at.runs,wickets:at.wickets,lastWickets:at.wickets>=10?1:0},seed,f==='TEST'?'test':f==='ODI'?'odi':'t20');
var start=fm.current,rng=rngOf(seed^0x5EED);
for(var i=0;i<items.length;i++){
var inn=FM.currentInnings(fm);
if(!inn||fm.result||fm.current!==start||inn.status!=='in_progress')return false;
FM.applyBall(fm,ballOf(inn,items[i],rng),{sim:true});
}
return true;
}


function moment(mgr,id,o){
var d=BY_ID[id],Mo=M(),FM=TC.FullMatch,SC=TC.Scenarios;
if(!d|| !Mo|| !FM|| !SC||typeof SC.script!=='function'|| !mgr)return null;
var f=d.format,code=oppOf(mgr,f,d.opp),A=natTeam(mgr.nation,f),B=natTeam(code,f);
if(!A|| !B)return null;
var first=d.first==='us'?'A':'B';
for(var k=0;k<24;k++){
var seed=hash('moment:'+id+':'+mgr.id+':'+k)>>>0,mm=null;
try{mm=Mo.match.create({teamA:copy(A),teamB:copy(B),format:f,days:f==='TEST'?5:undefined,seed:seed,battingFirst:first,knockout: !!d.final,tac:{},key:'moment:'+id});}catch(e){mm=null;}
if(!mm)continue;
var fm=mm.fm,ok=true;
for(var i=0;i<d.inns.length&&ok;i++){
var q=d.inns[i],want=q.by==='us'?'A':'B',inn=FM.currentInnings(fm);
if(!inn||inn.battingSide!==want||fm.current!==i){ok=false;break;}
var whole=scriptInn(fm,q,seed+i*7919,f),done=fm.innings[i];
inn=FM.currentInnings(fm);
if(whole&&q.dec&&inn&&inn===done&&inn.status==='in_progress'){var r0=FM.declare(fm);if(!r0)ok=false;}


if(!ok||fm.current!==i+1||fm.result|| !done){ok=false;break;}
if(q.dec? !(done.declared&&done.runs>=q.runs*0.7):(!whole||done.runs!==q.runs||done.wickets!==q.wickets))ok=false;
}
if(!ok)continue;
var cur=FM.currentInnings(fm),at=d.at;
if(!cur||cur.battingSide!==(at.by==='us'?'A':'B')||fm.current!==d.inns.length)continue;
var balls=at.balls;
if(at.left!==undefined){
var left=FM.ballsLeft(fm);
balls=(left|0)-at.left*6;
if(!(balls>=180))continue;
}
if(!scriptInn(fm,{balls:balls,runs:at.runs,wickets:at.wickets},seed+104729,f))continue;
cur=FM.currentInnings(fm);
if(!cur||fm.result||cur.status!=='in_progress'||cur.runs!==at.runs||cur.wickets!==at.wickets||fm.current!==d.inns.length)continue;
if(at.left!==undefined&&Math.abs((FM.ballsLeft(fm)|0)-at.left*6)>6)continue;
fm.log=[];
mm.legends={kind:'moment',id:id,a:'nat:'+mgr.nation,b:'nat:'+code,f:f,an:A.name,bn:B.name};
return{mm:mm,id:id,def:d,title:d.title,intro:said(mgr,d.intro),line:said(mgr,d.line),a:{key:'nat:'+mgr.nation,name:A.name,kit:A.kit,code:mgr.nation},b:{key:'nat:'+code,name:B.name,kit:B.kit,code:code},score:scoreOf(mm),need:needOf(mm)};
}
return null;
}
function scoreOf(mm){var FM=TC.FullMatch,inn=FM.currentInnings(mm.fm);return inn?{runs:inn.runs,wickets:inn.wickets,balls:inn.balls,overs:Math.floor(inn.balls/6)+'.'+(inn.balls%6),side:inn.battingSide}:null;}

function needOf(mm){
var FM=TC.FullMatch,fm=mm.fm,inn=FM.currentInnings(fm);
if(!inn)return'';
if(FM.isTest(fm)){
var left=Math.floor((FM.ballsLeft(fm)|0)/6),t=typeof inn.target==='number'?inn.target:null;
return(t?'NEED '+Math.max(0,t-inn.runs)+' · ':'')+(10-inn.wickets)+(inn.wickets===9?' WICKET LEFT · ':' WICKETS LEFT · ')+left+' OVERS TO GO';
}
if(typeof inn.target==='number'){var bl=fm.overs*6-inn.balls,n=inn.target-inn.runs;return'NEED '+n+' OFF '+bl+(bl===1?' BALL':' BALLS');}
return inn.runs+'/'+inn.wickets+' AFTER '+Math.floor(inn.balls/6)+(inn.balls%6?'.'+(inn.balls%6):'')+' OVERS';
}

function said(mgr,t){var P=TC.Pron;return P&&typeof P.fill==='function'?P.fill(String(t),mgr&&mgr.g==='f'?'f':'m',{}):String(t).replace(/\{(\w+)\}/g,'$1');}
function moments(mgr){
var R=recOf(mgr);
return MOMENTS.map(function(d){
var b=R.mo[d.id];
return{id:d.id,title:d.title,format:d.format,line:said(mgr,d.line),intro:said(mgr,d.intro),goal:d.goal,final: !!d.final,best:b?b[0]:null,tries:b?b[1]:0};
});
}


function verdict(mm,id){
var fm=mm&&mm.fm,r=fm&&fm.result,d=id?BY_ID[id]:mm&&mm.legends&&mm.legends.kind==='moment'?BY_ID[mm.legends.id]:null;
if(!r)return{done:false};
var side=mm.side||'A',won=r.winner===side,lost= !!r.winner&& !won,drawn= !!r.drawn,tied= !r.winner&& !!r.tied;
var save=d&&d.goal==='save',ok=won||(save&&drawn);
var m=r.margin||{},mt=m.innings?'an innings and '+m.runs+' runs':m.runs!==undefined?m.runs+(m.runs===1?' run':' runs'):m.wickets!==undefined?m.wickets+(m.wickets===1?' wicket':' wickets'):'';
var word=won?'WON':drawn?(save?'SAVED':'DRAWN'):tied?'TIED':'LOST';
var LINES={WON:['They will tell this one at the dinners. Badly, and for years.','The scorer underlined it twice. He never underlines anything.'],
SAVED:['Saved. Four hours of forward defence.','The draw. The forward defensive will be framed.'],
DRAWN:['A draw. Both sides shook hands as if they meant it.'],TIED:['A tie. The rarest result in cricket.'],
LOST:['Not this time. The history books have a short memory, unlike the groundsman, who remembers everything.','Lost. The legends have been told. They took it well.']};
var L=LINES[word],line=L[hash((mm.key||'')+':'+word)%L.length];
return{done:true,won:won,lost:lost,drawn:drawn,tied:tied,ok:d?ok:won,word:word,line:line,margin:mt,text:r.text||''};
}
function recOf(mgr){
var g=mgr&&mgr.lg;
if(!isObj(g)||g.v!==1)g={v:1,w:0,l:0,d:0,t:0,n:0,mo:{},last:[],seen:[]};
['w','l','d','t','n'].forEach(function(k){g[k]=Math.max(0,Math.floor(num(g[k],0)));});
g.mo=isObj(g.mo)?g.mo:{};
for(var k in g.mo)if(Object.prototype.hasOwnProperty.call(g.mo,k)&&(!BY_ID[k]|| !Array.isArray(g.mo[k])))delete g.mo[k];
g.last=arr(g.last).filter(Array.isArray).slice(0,6);
g.seen=arr(g.seen).filter(function(s){return typeof s==='string';}).slice(-12);
if(mgr)mgr.lg=g;
return g;
}

function record(mgr){
var g=recOf(mgr),mo={},done=0;
Object.keys(g.mo).forEach(function(k){var b=g.mo[k];mo[k]={best:b[0],tries:b[1]};if(b[0]==='W'||b[0]==='S')done++;});
return{w:g.w,l:g.l,d:g.d,t:g.t,n:g.n,moments:mo,done:done,of:MOMENTS.length,
last:g.last.map(function(x){return{kind:x[0],a:x[1],b:x[2],word:x[3],season:x[4],id:x[5]||null};})};
}
var RANK={W:3,S:3,T:2,D:1,L:0};

function book(mgr,o){
o=o||{};
var mm=o.mm,v=verdict(mm,o.id);
if(!mgr|| !v.done)return{record:record(mgr),verdict:v};
var g=recOf(mgr),stamp=String(mm.key||'')+':'+(mm.fm&&mm.fm.seed)+':'+(mm.fm.result.text||'');
if(g.seen.indexOf(stamp)>=0)return{record:record(mgr),verdict:v,again:true};
g.seen.push(stamp);
if(g.seen.length>12)g.seen.splice(0,g.seen.length-12);
g.n++;
if(v.won)g.w++;else if(v.lost)g.l++;else if(v.drawn)g.d++;else g.t++;
var L=mm.legends||{},ch=v.won?'W':v.drawn&&v.ok?'S':v.drawn?'D':v.tied?'T':'L';
if(L.kind==='moment'&&BY_ID[L.id]){
var b=g.mo[L.id]||(g.mo[L.id]=['L',0]);
b[1]++;
if(RANK[ch]>RANK[b[0]]||b[1]===1)b[0]=ch;
}
g.last.unshift([L.kind||'xi',L.an||'',L.bn||'',v.word,mgr.season,L.id||null]);
if(g.last.length>6)g.last.length=6;
return{record:record(mgr),verdict:v};
}






var RD_G={keeper:'wk',batter:'bat',allrounder:'ar'},AT={v:null,m:{}};
function rdCand(p,f){
var RD=TC.RealData,R=null;
try{R=RD&&typeof RD.flatRatings==='function'?RD.flatRatings(p):null;}catch(e){R=null;}
if(!R|| !p|| !p.id)return null;
var spin=p.bowl==='offspin'||p.bowl==='legspin',g=RD_G[p.role]||(spin?'spin':'pace');
var st=p.stats||{},games=0;
['T20I','ODI','Test'].forEach(function(k){if(st[k]&&st[k].m)games+=st[k].m;});
var bt=batV(R,f),bw=bowlV(R,spin,f);
var val=g==='wk'?bt+0.25*R.catching:g==='bat'?bt:g==='ar'?(bt+bw)/2+4:bw;
return{id:p.id,p:p,R:R,g:g,spin:spin,bat:bt,bowl:bw,val:val+Math.min(8,games/25),keeper:g==='wk'};
}
function allTime(key,f){
var RD=TC.RealData;
if(!RD|| !RD.nations)return null;
f=f==='TEST'||f==='ODI'||f==='T10'?f:'T20';
var ver=String(RD.version||'')+'|'+String(RD.generatedAt||'');
if(AT.v!==ver)AT={v:ver,m:{}};
var mk=key+'|'+f;
if(AT.m[mk]!==undefined)return AT.m[mk];
var codes=key==='world'?Object.keys(RD.nations): /^nat:[A-Z]{3}$/.test(key)&&RD.nations[key.slice(4)]?[key.slice(4)]:[];
var pool=[];
codes.forEach(function(c){arr(RD.nations[c].players).forEach(function(p){var x=rdCand(p,f);if(x)pool.push(x);});});
var pk=pool.length>=11?pickXI(pool,f):null,out=null;
if(pk&&pk.xi.length===11){
var code=key==='world'?'WLD':key.slice(4),n=key==='world'?null:(PD().nation?PD().nation(code):null);
out={key:key,code:code,name:key==='world'?'World XI':(n?n.name:code)+' Greats',short:key==='world'?'WORLD XI':(n?n.short||n.name:code)+' Greats',
players:pk.xi.map(function(c){return c.p;}),keeper:pk.keeper?pk.xi.indexOf(pk.keeper): -1};
}
AT.m[mk]=out;
return out;
}

TC.ManagerLegends={
allTime:allTime,
sides:sides,xi:xi,match:match,MOMENTS:MOMENTS,moments:moments,moment:moment,verdict:verdict,book:book,record:record,
need:needOf,score:scoreOf,said:said,_pick:pickXI,_cand:cand,_pool:poolFor,_reset:function(){MEMO={k:null,v:{}};}
};
})(typeof window!=='undefined'?window:globalThis);
