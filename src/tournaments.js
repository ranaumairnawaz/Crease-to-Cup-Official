



































































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var U=TC.Util;

var VERSION=1;
var DEFS={



t20wc:{id:'t20wc',name:'T20 World Cup',short:'T20 WC',format:'T20',every:2,offset:0,teams:20,shape:'g5s8',window:'wc',tier:1,
fill:{by:'wcq',places:2}},
odiwc:{id:'odiwc',name:'World Cup',short:'WORLD CUP',format:'ODI',every:4,offset:3,teams:10,shape:'rr',window:'wc',tier:1},
champions:{id:'champions',name:'Champions Cup',short:'CHAMPIONS CUP',format:'ODI',every:4,offset:1,teams:8,shape:'g2',window:'wc',tier:2},
tcfinal:{id:'tcfinal',name:'Test Championship final',short:'TC FINAL',format:'TEST',every:2,offset:0,teams:2,shape:'final',window:'tcf',tier:2},







wcq:{id:'wcq',name:'World Cup Qualifier',short:'QUALIFIER',format:'ODI',every:4,offset:2,teams:14,shape:'g2',window:'intl2',tier:3,
qual:{of:'odiwc',places:2}},













u19wc:{id:'u19wc',name:'Under-19 World Cup',short:'U19 WORLD CUP',format:'ODI',every:2,offset:0,teams:16,shape:'g4s8',window:'u19w',tier:3,
youth:true},


u19q:{id:'u19q',name:'Under-19 World Cup Qualifier',short:'U19 QUALIFIER',format:'ODI',every:2,offset:1,teams:10,shape:'g2r',window:'u19q',tier:3,
youth:true,qual:{of:'u19wc',places:4}},




cce:{id:'cce',name:'Monsoon Cup',short:'MONSOON CUP',format:'T20',every:2,offset:1,teams:8,shape:'g2s4',window:'intl1',tier:2,
region:['IND','PAK','SRI','BAN','AFG','AUS','NZL','RSA','NEP','UAE','OMA','PNG'],alt:true},
ccw:{id:'ccw',name:'Atlantic Cup',short:'ATLANTIC CUP',format:'T20',every:2,offset:1,teams:8,shape:'g2s4',window:'intl1',tier:2,
region:['ENG','IRE','NED','SCO','WIN','USA','NAM','ZIM','CAN','ITA'],alt:true}
};
var ORDER=['t20wc','odiwc','champions','tcfinal','wcq','cce','ccw'];

function altFormat(season){return num(season,1)%4===3?'ODI':'T20';}

function cupOf(code){for(var k in DEFS)if(DEFS[k].region&&DEFS[k].region.indexOf(code)>=0)return k;return null;}




var TROPHY={
t20wc:{name:'The Three Bats',shape:'bats',metal:'gold',accent:'#C8146A',kind:'t20_world_cup',line:'Three gold bats holding up a silver ball.'},
odiwc:{name:'The Golden Urn',shape:'urn',metal:'gold',accent:'#123A8C',kind:'world_cup',line:'A chunky gold urn with a red ball on the lid.'},
champions:{name:'The Champions Bowl',shape:'bowl',metal:'gold',accent:'#0B6B4B',kind:'champions_cup',line:'A wide gold bowl. It has held sweets, fruit and, once, a set of car keys.'},
tcfinal:{name:'The Silver Plate',shape:'plate',metal:'silver',accent:'#6E1A2C',kind:'test_final',line:'A silver plate on a stand, with a red circle in the middle. Five days of cricket for a plate. Worth it.'},

u19wc:{name:'The Little Urn',shape:'urn',metal:'silver',accent:'#2E6F9E',kind:'youth',line:'A silver urn about the size of a teapot. The senior one is gold and twice the size. That one comes later.'},

cce:{name:'The Monsoon Bowl',shape:'bowl',metal:'silver',accent:'#0E7C86',kind:'continental_cup',line:'A silver bowl with a lid. The lid is there for the rain.'},
ccw:{name:'The Lighthouse Urn',shape:'urn',metal:'silver',accent:'#1F3F8C',kind:'continental_cup',line:'A tall silver urn shaped a little like a lighthouse. Ships have been known to steer by it.'}
};

var STAGE_KIND={group:'group',league:'group',super8:'super',super6:'super',super4:'super',semi:'semi',final:'final'};

var QUOTA={T20:120,T10:60,ODI:300};
var STAGE={group:'GROUP STAGE',super8:'SUPER 8',super6:'SUPER SIX',super4:'SUPER FOUR',league:'LEAGUE',semi:'SEMI-FINALS',final:'FINAL'};


function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function clone(o){return o===undefined?undefined:JSON.parse(JSON.stringify(o));}
function hash(s){return U.hashString(String(s));}
function rngFor(s){return U.makeRng(hash(s)||1);}
function codeOf(ref){var s=String(ref||'');return s.indexOf(':')>=0?s.slice(s.indexOf(':')+1):s;}
function round2(v){return Math.round(v*100)/100;}
function PD(){return TC.ProData||null;}
function nationName(ref){var D=PD(),n=D&&typeof D.nation==='function'?D.nation(codeOf(ref)):null;return n?n.name:codeOf(ref);}
function nationShort(ref){var D=PD(),n=D&&typeof D.nation==='function'?D.nation(codeOf(ref)):null;return n?(n.short||n.code):codeOf(ref);}
function def(id,season){var d=DEFS[id];if(!d)return null;var c=clone(d);if(c.alt&&season)c.format=altFormat(season);return c;}
function forSeason(season){
var s=num(season,1),out=[];
ORDER.forEach(function(id){
var d=DEFS[id];
if(GW==='f'&&id==='tcfinal')return;
if(s%d.every===d.offset%d.every){var c=clone(d);c.trophy=clone(TROPHY[id]);if(c.alt)c.format=altFormat(s);out.push(c);}
});
return out;
}




var GW='m',W_NAMES={t20wc:"Women's T20 World Cup",odiwc:"Women's World Cup",wcq:"Women's World Cup Qualifier"},M_NAMES={};
var W_SHAPE={t20wc:{teams:16,shape:'g4s8',fill:null}},M_SHAPE={};
function useWorld(g){
g=g==='f'?'f':'m';
if(g===GW)return GW;
Object.keys(W_NAMES).forEach(function(id){
if(!Object.prototype.hasOwnProperty.call(M_NAMES,id))M_NAMES[id]=DEFS[id].name;
DEFS[id].name=g==='f'?W_NAMES[id]:M_NAMES[id];
});
Object.keys(W_SHAPE).forEach(function(id){
if(!Object.prototype.hasOwnProperty.call(M_SHAPE,id))M_SHAPE[id]={teams:DEFS[id].teams,shape:DEFS[id].shape,fill:DEFS[id].fill||null};
var x=g==='f'?W_SHAPE[id]:M_SHAPE[id];
DEFS[id].teams=x.teams;DEFS[id].shape=x.shape;
if(x.fill)DEFS[id].fill=x.fill;else delete DEFS[id].fill;
});
GW=g;
return GW;
}
function mainFor(season){
var list=forSeason(season);
for(var i=0;i<list.length;i++)if(list[i].window==='wc')return list[i];
return null;
}


function qualify(d,ranked,season,qres){
d=typeof d==='string'?DEFS[d]:d;
var codes=(ranked||[]).map(codeOf).filter(function(c,i,a){return c&&a.indexOf(c)===i;});
if(!d||codes.length<d.teams)return null;

if(d.region){
var fr=codes.filter(function(c){return d.region.indexOf(c)>=0;});
d.region.forEach(function(c){if(fr.indexOf(c)<0)fr.push(c);});
fr=fr.slice(0,d.teams);
if(fr.length<d.teams)return null;
return{teams:fr.map(function(c){return'nat:'+c;}),host:fr[hash(d.id+':host:'+season)%fr.length]};
}



if(d.qual){
var Q=DEFS[d.qual.of],dq=directFor(Q,codes,season+1),fieldQ=codes.filter(function(c){return dq.direct.indexOf(c)<0;}).slice(0,d.teams);
if(fieldQ.length<d.teams)return null;
return{teams:fieldQ.map(function(c){return'nat:'+c;}),host:fieldQ[hash(d.id+':host:'+season)%fieldQ.length],direct:dq.direct.slice(),forHost:dq.host};
}
var field=codes.slice(0,d.teams),pool=codes.slice(0,Math.min(12,codes.length));
var host=pool[hash(d.id+':host:'+season)%pool.length];
if(d.shape==='final')host=null;




if(d.fill&&codes.length>d.teams&&qres&& !Array.isArray(qres.direct)&&Array.isArray(qres.qualified)&&qres.qualified.length){
var dn=d.teams-d.fill.places,dir=codes.slice(0,dn);
if(host&&dir.indexOf(host)<0)dir[dn-1]=host;


var qn=qres.qualified.map(codeOf).filter(function(c){return dir.indexOf(c)<0&&codes.indexOf(c)>=0;}).slice(0,d.fill.places);
qres=qn.length?{direct:dir,qualified:qn,host:host}:null;
}
if(qres&&Array.isArray(qres.direct)&&Array.isArray(qres.qualified)&&qres.qualified.length){
var seats=qres.direct.concat(qres.qualified).filter(function(c,i,a){return codes.indexOf(c)>=0&&a.indexOf(c)===i;});
codes.forEach(function(c){if(seats.length<d.teams&&seats.indexOf(c)<0)seats.push(c);});

field=seats.slice(0,d.teams).sort(function(a,b){return codes.indexOf(a)-codes.indexOf(b);});
if(qres.host&&field.indexOf(qres.host)>=0)host=qres.host;
else if(host&&field.indexOf(host)<0)host=field[0];
return{teams:field.map(function(c){return'nat:'+c;}),host:host,qualified:qres.qualified.slice()};
}
if(host&&field.indexOf(host)<0)field[field.length-1]=host;
return{teams:field.map(function(c){return'nat:'+c;}),host:host};
}




function fillFor(dIn,hist,season){
var d=typeof dIn==='string'?DEFS[dIn]:dIn,best=null;
if(!d|| !d.fill|| !Array.isArray(hist))return null;
hist.forEach(function(h){
if(!h||h.id!==d.fill.by|| !(num(h.season,0)<num(season,1))|| !h.champion)return;
if(!best||h.season>best.season)best=h;
});
if(!best)return null;


if(Array.isArray(best.order)&&best.order.length)return{qualified:best.order.map(codeOf).filter(Boolean),from:best.season};
return{qualified:[best.champion,best.runnerUp].filter(Boolean).map(codeOf).slice(0,d.fill.places),from:best.season};
}


function directFor(Q,codes,season){
var pool=codes.slice(0,Math.min(12,codes.length)),host=pool[hash(Q.id+':host:'+season)%pool.length];
var places=2,D=null;
for(var k in DEFS)if(DEFS[k].qual&&DEFS[k].qual.of===Q.id){places=DEFS[k].qual.places;D=DEFS[k];}
var n=Q.teams-places,direct=codes.slice(0,n);
if(direct.indexOf(host)<0)direct[n-1]=host;
return{direct:direct,host:host,qualifier:D?D.id:null};
}
function roundRobin(n){
var list=[],rounds=[],r,i;
for(i=0;i<n;i++)list.push(i);
if(n%2)list.push(-1);
var m=list.length;
for(r=0;r<m-1;r++){
var pairs=[];
for(i=0;i<m/2;i++){var a=list[i],b=list[m-1-i];if(a>=0&&b>=0)pairs.push(r%2?[b,a]:[a,b]);}
rounds.push(pairs);
list.splice(1,0,list.pop());
}
return rounds;
}



function drawGroups(teams,groups,rng,host){
var pots=[],g,i;
for(i=0;i<teams.length;i+=groups){
var pot=teams.slice(i,i+groups);
for(var j=pot.length-1;j>0;j--){var k=Math.floor(rng()*(j+1)),x=pot[j];pot[j]=pot[k];pot[k]=x;}
if(host){var h=pot.indexOf('nat:'+host);if(h>0){var y=pot[0];pot[0]=pot[h];pot[h]=y;}}
pots.push(pot);
}
var out=[];
for(g=0;g<groups;g++)out.push(pots.map(function(p){return p[g];}).filter(Boolean));
return out;
}
function create(dIn,o){
o=o||{};
var d=typeof dIn==='string'?DEFS[dIn]:dIn;
if(!d|| !DEFS[d.id])return null;
var teams=(o.teams||[]).slice(0,d.teams);
if(teams.length<d.teams)return null;
var season=num(o.season,1),seed=(o.seed!==undefined?o.seed:hash(d.id+':'+season))>>>0,rng=U.makeRng(seed||1);
var T={v:VERSION,id:d.id,name:d.name,short:d.short,format:d.format,season:season,host:o.host||null,seed:seed,tier:d.tier,
teams:teams,stages:[],groups:{},fx:[],tb:{},ps:{},champion:null,runnerUp:null,done:false,awards:null};
var days=[];
function addGroup(s,key,label,short,slots,adv){
T.groups[key]={s:s,label:label,short:short,slots:slots,teams:null,adv:adv};
var known=slots.every(function(x){return typeof x==='string';});
if(known){T.groups[key].teams=slots.slice();T.tb[key]={};slots.forEach(function(ref){T.tb[key][ref]=[0,0,0,0,0,0,0,0,0,0];});}
return key;
}
function groupStage(s,keys,pairsIn){

var rr=pairsIn||roundRobin(T.groups[keys[0]].slots.length);
rr.forEach(function(pairs,r){
keys.forEach(function(key){
var G=T.groups[key];
pairs.forEach(function(pr,m){
var A=G.slots[pr[0]],B=G.slots[pr[1]];
T.fx.push({k:'s'+s+key+'r'+r+'m'+m,s:s,g:key,r:r,a:typeof A==='string'?A:null,b:typeof B==='string'?B:null,
sa:typeof A==='string'?null:A,sb:typeof B==='string'?null:B,day:days.length,res:null});
});
});
days.push([s,r]);
});
}
function ko(s,pairs,prefix){
pairs.forEach(function(pr,m){
T.fx.push({k:'s'+s+prefix+(m+1),s:s,g:null,r:0,a:null,b:null,sa:pr[0],sb:pr[1],day:days.length,res:null});
});
days.push([s,0]);
}
var L='ABCDEFGH';
if(d.shape==='g4s8'||d.shape==='g5s8'){


var g4=drawGroups(teams,4,rng,o.host),k0=[];
g4.forEach(function(gt,i){k0.push(addGroup(0,'g'+L[i],'GROUP '+L[i],L[i],gt,2));});
T.stages.push({id:'group',label:STAGE.group,kind:'groups',groups:k0});
groupStage(0,k0);




T.pre={};
k0.forEach(function(key){
var gt=T.groups[key].slots.slice().sort(function(a,b){return teams.indexOf(a)-teams.indexOf(b);});
T.pre[key]=[gt[0],gt[1]];
});
var S8=[[['P','gA',1],['P','gB',2],['P','gC',1],['P','gD',2]],[['P','gB',1],['P','gA',2],['P','gD',1],['P','gC',2]]];
var k1=[addGroup(1,'x1','SUPER 8 · GROUP 1','1',S8[0],2),addGroup(1,'x2','SUPER 8 · GROUP 2','2',S8[1],2)];
T.stages.push({id:'super8',label:STAGE.super8,kind:'groups',groups:k1});
groupStage(1,k1);
T.stages.push({id:'semi',label:STAGE.semi,kind:'ko',groups:[]});
ko(2,[[['G','x1',1],['G','x2',2]],[['G','x2',1],['G','x1',2]]],'sf');
T.stages.push({id:'final',label:STAGE.final,kind:'ko',groups:[]});
ko(3,[[['W','s2sf1'],['W','s2sf2']]],'f');
}else if(d.shape==='rr'){
var kl=[addGroup(0,'lg','THE LEAGUE','L',teams.slice(),4)];
T.stages.push({id:'league',label:STAGE.league,kind:'groups',groups:kl});
groupStage(0,kl);
T.stages.push({id:'semi',label:STAGE.semi,kind:'ko',groups:[]});
ko(1,[[['G','lg',1],['G','lg',4]],[['G','lg',2],['G','lg',3]]],'sf');
T.stages.push({id:'final',label:STAGE.final,kind:'ko',groups:[]});
ko(2,[[['W','s1sf1'],['W','s1sf2']]],'f');
}else if(d.shape==='g3s6'){




var g3=drawGroups(teams,3,rng,o.host),k3=[];
g3.forEach(function(gt,i){k3.push(addGroup(0,'g'+L[i],'GROUP '+L[i],L[i],gt,2));});
T.stages.push({id:'group',label:STAGE.group,kind:'groups',groups:k3});
groupStage(0,k3);
var x6=addGroup(1,'x6','SUPER SIX','6',[['G','gA',1],['G','gA',2],['G','gB',1],['G','gB',2],['G','gC',1],['G','gC',2]],4);
T.groups[x6].carry=0;
T.stages.push({id:'super6',label:STAGE.super6,kind:'groups',groups:[x6]});
groupStage(1,[x6],[[[0,3],[2,5],[4,1]],[[0,5],[2,1],[4,3]]]);
T.stages.push({id:'semi',label:STAGE.semi,kind:'ko',groups:[]});
ko(2,[[['G','x6',1],['G','x6',4]],[['G','x6',2],['G','x6',3]]],'sf');
T.stages.push({id:'final',label:STAGE.final,kind:'ko',groups:[]});
ko(3,[[['W','s2sf1'],['W','s2sf2']]],'f');
}else if(d.shape==='g2r'){


var gr=Array.isArray(o.groups)&&o.groups.length===2?o.groups.map(function(g){return g.slice();}):drawGroups(teams,2,rng,o.host),kr=[];
gr.forEach(function(gt,i){kr.push(addGroup(0,'g'+L[i],'GROUP '+L[i],L[i],gt,2));});
T.stages.push({id:'group',label:STAGE.group,kind:'groups',groups:kr});
groupStage(0,kr);
}else if(d.shape==='g2s4'){


var gc=drawGroups(teams,2,rng,o.host),kc=[];
gc.forEach(function(gt,i){kc.push(addGroup(0,'g'+L[i],'GROUP '+L[i],L[i],gt,2));});
T.stages.push({id:'group',label:STAGE.group,kind:'groups',groups:kc});
groupStage(0,kc);
var x4=addGroup(1,'x4','SUPER FOUR','4',[['G','gA',1],['G','gB',2],['G','gB',1],['G','gA',2]],2);
T.stages.push({id:'super4',label:STAGE.super4,kind:'groups',groups:[x4]});
groupStage(1,[x4]);
T.stages.push({id:'final',label:STAGE.final,kind:'ko',groups:[]});
ko(2,[[['G','x4',1],['G','x4',2]]],'f');
}else if(d.shape==='g2'){
var g2=drawGroups(teams,2,rng,o.host),k2=[];
g2.forEach(function(gt,i){k2.push(addGroup(0,'g'+L[i],'GROUP '+L[i],L[i],gt,2));});
T.stages.push({id:'group',label:STAGE.group,kind:'groups',groups:k2});
groupStage(0,k2);
T.stages.push({id:'semi',label:STAGE.semi,kind:'ko',groups:[]});
ko(1,[[['G','gA',1],['G','gB',2]],[['G','gB',1],['G','gA',2]]],'sf');
T.stages.push({id:'final',label:STAGE.final,kind:'ko',groups:[]});
ko(2,[[['W','s1sf1'],['W','s1sf2']]],'f');
}else{
T.stages.push({id:'final',label:STAGE.final,kind:'ko',groups:[]});
T.fx.push({k:'s0f1',s:0,g:null,r:0,a:teams[0],b:teams[1],sa:null,sb:null,day:0,res:null});
days.push([0,0]);
}

var w0=o.weeks?o.weeks[0]:1,w1=o.weeks?o.weeks[1]:Math.max(1,days.length);
var D=days.length,last=D-1,semis= -1;
days.forEach(function(x,i){if(T.stages[x[0]].id==='semi')semis=i;});
var spreadEnd=semis>=0?Math.max(w0,w1-2):Math.max(w0,w1-1),spreadN=semis>=0?semis:last;
var weekOf=function(i){
if(i===last)return w1;
if(i===semis)return Math.max(w0,w1-1);
return w0+(spreadN<=1?0:Math.floor(i*(spreadEnd-w0+1)/spreadN));
};
T.fx.forEach(function(f,i){f.w=Math.min(w1,weekOf(f.day));f.n=i+1;});
return T;
}


function fxByKey(T,k){for(var i=0;i<T.fx.length;i++)if(T.fx[i].k===k)return T.fx[i];return null;}
function groupDone(T,key){
var any=false;
for(var i=0;i<T.fx.length;i++){var f=T.fx[i];if(f.g===key){any=true;if(!f.res)return false;}}
return any;
}
function stageDone(T,s){
for(var i=0;i<T.fx.length;i++)if(T.fx[i].s===s&& !T.fx[i].res)return false;
return true;
}
function stageNow(T){
for(var s=0;s<T.stages.length;s++)if(!stageDone(T,s))return s;
return T.stages.length-1;
}
function resolveSrc(T,src){
if(!src)return null;
if(typeof src==='string')return src;
if(src[0]==='G'){
if(!groupDone(T,src[1]))return null;
var rows=table(T,src[1]);
return rows[src[2]-1]?rows[src[2]-1].ref:null;
}
if(src[0]==='P'){

if(!groupDone(T,src[1]))return null;
var q=table(T,src[1]).slice(0,2).map(function(r){return r.ref;}),pre=T.pre&&T.pre[src[1]]?T.pre[src[1]]:[q[0],q[1]];
var mine=pre[src[2]-1],theirs=pre[2-src[2]];
if(q.indexOf(mine)>=0)return mine;
var rest=q.filter(function(r){return r!==theirs;});
return q.indexOf(theirs)>=0?rest[0]||null:q[src[2]-1]||null;
}
var f=fxByKey(T,src[1]);
if(!f|| !f.res)return null;
var w=f.res.w;
if(src[0]==='W')return w;
return w===f.a?f.b:f.a;
}

function settleSides(T){
Object.keys(T.groups).forEach(function(key){
var G=T.groups[key];
if(G.teams)return;
var t=G.slots.map(function(x){return resolveSrc(T,x);});
if(t.every(Boolean)){
G.teams=t;
T.tb[key]={};
t.forEach(function(ref){T.tb[key][ref]=[0,0,0,0,0,0,0,0,0,0];});

if(typeof G.carry==='number')T.fx.forEach(function(f){
if(f.s!==G.carry|| !f.res||t.indexOf(f.a)<0||t.indexOf(f.b)<0)return;
bookTable(T,{g:key,a:f.a,b:f.b},{winner:f.res.w,nr: !!f.res.nr,
scores:(f.res.sc||[]).map(function(s){return{side:s[0],runs:s[1],wk:s[2],balls:s[3]};})});
});
}
});
T.fx.forEach(function(f){
if(!f.a&&f.sa)f.a=resolveSrc(T,f.sa);
if(!f.b&&f.sb)f.b=resolveSrc(T,f.sb);
});
}
function seedIdx(T,ref){var i=T.teams.indexOf(ref);return i<0?99:i;}

function strengthOf(ref){var D=PD(),n=D&&typeof D.nation==='function'?D.nation(codeOf(ref)):null;return n&&typeof n.strength==='number'?n.strength:0.5;}
function nrrOf(row){
var f=row[7]>0?row[6]*6/row[7]:0,a=row[9]>0?row[8]*6/row[9]:0;
return row[7]>0||row[9]>0?round2(f-a):0;
}
function table(T,key){
var tb=T.tb[key];
if(!tb){
var G=T.groups[key];
return G?G.slots.map(function(x,i){return{rank:i+1,ref:null,src:x,code:null,p:0,w:0,l:0,t:0,nr:0,pts:0,nrr:0,q:false,out:false};}):[];
}
var done=groupDone(T,key),G2=T.groups[key],adv=G2?G2.adv:2;
var rows=Object.keys(tb).map(function(ref){
var r=tb[ref];
return{ref:ref,code:codeOf(ref),p:r[0],w:r[1],l:r[2],t:r[3],nr:r[4],pts:r[5],nrr:nrrOf(r),seed:seedIdx(T,ref)};
});


var C=TC.Comp;
if(C&&typeof C.order==='function'){
var games=[];
T.fx.forEach(function(f){if(f.res&&f.res.w&&(f.g===key||(G2&&typeof G2.carry==='number'&&f.s===G2.carry&&tb[f.a]&&tb[f.b])))games.push({a:f.a,b:f.b,w:f.res.w});});
C.order(rows,{h2h:C.h2hOf(games)});
}else rows.sort(function(a,b){return b.pts-a.pts||b.nrr-a.nrr||b.w-a.w||a.seed-b.seed;});

var left={};
T.fx.forEach(function(f){if(f.g===key&& !f.res){left[f.a]=(left[f.a]||0)+1;left[f.b]=(left[f.b]||0)+1;}});
var cut=rows[adv-1]?rows[adv-1].pts:0;
rows.forEach(function(r,i){
r.rank=i+1;
r.q=done&&i<adv;
r.out=done?i>=adv:r.pts+2*(left[r.ref]||0)<cut;
delete r.seed;
});
return rows;
}
function sidesKnown(f){return!!(f.a&&f.b);}
function ready(T,upTo){
settleSides(T);
var out=[];
T.fx.forEach(function(f){if(!f.res&&sidesKnown(f)&&(upTo===undefined||f.w<=upTo))out.push(f);});
return out;
}
function nextFor(T,ref){
settleSides(T);
for(var i=0;i<T.fx.length;i++){var f=T.fx[i];if(!f.res&&sidesKnown(f)&&(f.a===ref||f.b===ref))return f;}
return null;
}

function alive(T,ref){
if(T.done)return T.champion===ref?true:false;
settleSides(T);
var i,f;
for(i=0;i<T.fx.length;i++){f=T.fx[i];if(!f.res&&(f.a===ref||f.b===ref))return true;}

for(var key in T.groups){
var G=T.groups[key];
if(G.teams&&G.teams.indexOf(ref)>=0&& !groupDone(T,key)){
var row=table(T,key).filter(function(r){return r.ref===ref;})[0];
return!row|| !row.out;
}
}

for(i=0;i<T.fx.length;i++){
f=T.fx[i];
if(f.res)continue;
var srcs=[f.a?null:f.sa,f.b?null:f.sb];
for(var j=0;j<2;j++){
var s=srcs[j];
if(!s)continue;
if(s[0]==='W'||s[0]==='L'){var g=fxByKey(T,s[1]);if(g&& !g.res&&(g.a===ref||g.b===ref))return true;}
}
}
return false;
}
function quotaOf(T){return QUOTA[T.format]||0;}
function bookTable(T,f,r){
var tb=T.tb[f.g];
if(!tb)return;
[f.a,f.b].forEach(function(ref){if(!tb[ref])tb[ref]=[0,0,0,0,0,0,0,0,0,0];});
var A=tb[f.a],B=tb[f.b];
A[0]++;B[0]++;
if(r.nr){A[4]++;B[4]++;A[5]++;B[5]++;}
else if(r.winner===f.a){A[1]++;B[2]++;A[5]+=2;}
else if(r.winner===f.b){B[1]++;A[2]++;B[5]+=2;}
else{A[3]++;B[3]++;A[5]++;B[5]++;}
if(r.nr)return;
var Q=quotaOf(T);
(r.scores||[]).forEach(function(s){
var bat=s.side===f.a?A:s.side===f.b?B:null,bowl=bat===A?B:bat===B?A:null;
if(!bat)return;

var rr=Array.isArray(s.nrr)?s.nrr:null;
var balls=rr?num(rr[1],0):Q&&num(s.wk,0)>=10?num(s.q,0)||Q:num(s.balls,0),sr=rr?num(rr[0],0):num(s.runs,0);
bat[6]+=sr;bat[7]+=balls;bowl[8]+=sr;bowl[9]+=balls;
});
}

function bookLines(T,lines){
var seen={};
(lines||[]).forEach(function(x){
if(!x||x[0]===undefined||x[0]===null)return;
var id=String(x[0]),L=T.ps[id];
if(!L)L=T.ps[id]=[x[2]||'',x[1]||'',0,0,0,0,0,0,0,0,0,0,0,0,0,0,-1,0,0];
if(x[1])L[1]=x[1];
if(!seen[id]){L[2]++;seen[id]=1;}
var runs=num(x[3],0),balls=num(x[4],0),out= !!x[5];
if(x[12]){
L[3]++;if(!out)L[4]++;
L[5]+=runs;L[6]+=balls;L[9]+=num(x[6],0);L[10]+=num(x[7],0);
if(runs>L[7]||(runs===L[7]&& !out)){L[7]=runs;L[8]=out?0:1;}
if(runs>=100)L[12]++;else if(runs>=50)L[11]++;
}
var wk=num(x[8],0),bb=num(x[9],0),br=num(x[10],0);
if(bb>0||br>0){
L[13]+=wk;L[14]+=bb;L[15]+=br;
if(wk>L[16]||(wk===L[16]&&br<L[17])){L[16]=wk;L[17]=br;}
}
L[18]+=num(x[11],0);
});
}




function topOf(scores,lines,n){
var sc=Array.isArray(scores)?scores:[],ls=Array.isArray(lines)?lines:[],blocks=[],cur=null,names={};
n=n>0?n|0:2;
if(!sc.length|| !ls.length)return null;
ls.forEach(function(x){
if(!Array.isArray(x)||x[0]===undefined||x[0]===null)return;
var bat= !!x[12];
if(bat&&(!cur||cur.after)){cur={bats:[],bowls:[],after:false};blocks.push(cur);}
if(!cur)return;
if(bat)cur.bats.push(x);
else{cur.after=true;if(num(x[9],0)>0||num(x[10],0)>0)cur.bowls.push(x);}
if(x[1])names[String(x[0])]=String(x[1]);
});
if(blocks.length!==sc.length)return null;
var inns=blocks.map(function(b){
var bats=b.bats.slice().sort(function(p,q){return num(q[3],0)-num(p[3],0)||num(p[4],0)-num(q[4],0);}).slice(0,n)
.map(function(x){return[x[0],num(x[3],0),num(x[4],0),x[5]?1:0];});
var bowls=b.bowls.slice().sort(function(p,q){return num(q[8],0)-num(p[8],0)||num(p[10],0)-num(q[10],0)||num(q[9],0)-num(p[9],0);}).slice(0,n)
.map(function(x){return[x[0],num(x[8],0),num(x[10],0),num(x[9],0)];});
return[bats,bowls];
});
return{inns:inns,names:names};
}

function record(T,k,r){
var f=fxByKey(T,k);
settleSides(T);
if(!f||f.res|| !sidesKnown(f)|| !r)return null;
var w=r.winner===f.a||r.winner===f.b?r.winner:null,so= !!r.so,dr=false,son=0;


if(!w&& !r.nr&&(!f.g||(T.format!=='TEST'&& !r.drawn))){



if(T.format==='TEST'){w=seedIdx(T,f.a)<=seedIdx(T,f.b)?f.a:f.b;dr=true;}
else{
var rs=U.makeRng(hash(T.seed+':so:'+k)||1),C2=TC.Comp;
if(C2&&typeof C2.settle==='function'){var sx=C2.settle(rs,{comp:T.id,ko: !f.g,sa:strengthOf(f.a),sb:strengthOf(f.b),first:'b'});w=sx.w==='a'?f.a:f.b;son=sx.n;}
else w=rs()<0.5?f.a:f.b;
so=true;
}
}
f.res={w:w,t:(!w||r.tied)&& !dr?1:0,so:so?1:0,dr:dr||r.drawn?1:0,nr:r.nr?1:0,
sc:(r.scores||[]).map(function(s){return[s.side,num(s.runs,0),num(s.wk,0),num(s.balls,0)];}),
tx:typeof r.text==='string'?r.text.slice(0,120):'',my:r.mine?1:0};
if(w&&r.tied)f.res.t=1;
if(dr)f.res.tx='Match drawn: '+nationName(w)+' take it, top of the table';
if(son){f.res.t=1;f.res.tx='Match tied. '+nationName(w)+' '+(TC.Comp?TC.Comp.soText('',son).trim():'won the Super Over');}


var tp=topOf(r.scores,r.lines,2);
if(tp)f.res.tp=tp.inns;
if(num(r.m,0)>0)f.res.m=r.m|0;
if(f.g)bookTable(T,f,{winner:w,nr: !!r.nr,scores:r.scores});
bookLines(T,r.lines);
settleSides(T);

for(var li=0;li<HOOKS.length;li++){try{HOOKS[li](T,f,r);}catch(eH){}}
var st=T.stages[f.s];
if(st&&st.id==='final'&&f.s===T.stages.length-1){
T.champion=w;
T.runnerUp=w===f.a?f.b:f.a;
T.done=true;
T.awards=awards(T);
}else if(!T.done&&T.stages[T.stages.length-1].kind==='groups'&&T.fx.every(function(x){return!!x.res;})){

T.done=true;
T.awards=awards(T);
}
return f;
}



var HOOKS=[];
function onRecord(fn){if(typeof fn==='function'&&HOOKS.indexOf(fn)<0)HOOKS.push(fn);return HOOKS.length;}


var ST_SHORT={group:'GROUP',super8:'SUPER 8',super6:'SUPER SIX',super4:'SUPER FOUR',league:'LEAGUE',semi:'SEMI-FINAL',final:'FINAL'};
function label(T,f){
var st=T.stages[f.s]||{},G=f.g?T.groups[f.g]:null;
if(st.id==='final')return'FINAL';
if(st.id==='semi')return'SEMI-FINAL '+f.k.slice(-1);
if(G)return G.label+' · MATCH '+(f.r+1);
return ST_SHORT[st.id]||'MATCH';
}
function srcLabel(T,s){
if(!s)return'TBC';
if(s[0]==='P'){var GP=T.groups[s[1]];return(GP?GP.short:'?')+s[2];}
if(s[0]==='G'){
var G=T.groups[s[1]],g=G?G.short:'?';
if(G&&T.stages[G.s]&&T.stages[G.s].id==='super6')return'S6 '+s[2];
if(G&&T.stages[G.s]&&T.stages[G.s].id==='super4')return['1ST','2ND'][s[2]-1]+' IN THE SUPER FOUR';
return G&&G.s===0&&T.stages[0].id==='league'?['1ST','2ND','3RD','4TH'][s[2]-1]+' IN THE LEAGUE':(/^\d$/.test(g)?'S8 G'+g+' ':g)+s[2];
}
return(s[0]==='W'?'WINNER ':'LOSER ')+(/sf(\d)$/.test(s[1])?'SF'+s[1].slice(-1):s[1].toUpperCase());
}
function sideLabel(T,f,which){
var ref=which==='a'?f.a:f.b;
return ref?nationName(ref):srcLabel(T,which==='a'?f.sa:f.sb);
}


function lineView(id,L){
var outs=L[3]-L[4];
return{id:id,code:L[0],name:L[1],m:L[2],inns:L[3],no:L[4],runs:L[5],balls:L[6],hs:L[7],hsNotOut: !!L[8],fours:L[9],
sixes:L[10],fifties:L[11],hundreds:L[12],wkts:L[13],bBalls:L[14],bRuns:L[15],bestW:L[16],bestR:L[17],catches:L[18],
avg:outs>0?round2(L[5]/outs):null,sr:L[6]?round2(L[5]*100/L[6]):null,
econ:L[14]?round2(L[15]*6/L[14]):null,bAvg:L[13]?round2(L[15]/L[13]):null,
best:L[16]>=0&&L[14]?L[16]+'/'+L[17]:null};
}
function leaders(T,kind,n){
var all=Object.keys(T.ps).map(function(id){return lineView(id,T.ps[id]);}),test=T.format==='TEST';
var minBalls=test?120:T.format==='ODI'?72:48;
var pick={
runs:[function(x){return x.runs>0;},function(a,b){return b.runs-a.runs||(b.sr||0)-(a.sr||0);},function(x){return x.runs;},function(x){return x.runs+(x.runs===1?' run':' runs')+' · avg '+(x.avg===null?'\u2014':x.avg.toFixed(1));}],
wkts:[function(x){return x.wkts>0;},function(a,b){return b.wkts-a.wkts||(a.econ||99)-(b.econ||99);},function(x){return x.wkts;},function(x){return x.wkts+(x.wkts===1?' wkt':' wkts')+' · econ '+(x.econ===null?'\u2014':x.econ.toFixed(2));}],
hs:[function(x){return x.inns>0;},function(a,b){return b.hs-a.hs||(b.hsNotOut?1:0)-(a.hsNotOut?1:0);},function(x){return x.hs;},function(x){return x.hs+(x.hsNotOut?'*':'');}],
best:[function(x){return x.bestW>0;},function(a,b){return b.bestW-a.bestW||a.bestR-b.bestR;},function(x){return x.bestW;},function(x){return x.best;}],
sixes:[function(x){return x.sixes>0;},function(a,b){return b.sixes-a.sixes||b.runs-a.runs;},function(x){return x.sixes;},function(x){return x.sixes+(x.sixes===1?' six':' sixes');}],
avg:[function(x){return x.inns>=3&&x.avg!==null;},function(a,b){return b.avg-a.avg;},function(x){return x.avg;},function(x){return x.avg.toFixed(2);}],
sr:[function(x){return x.balls>=minBalls;},function(a,b){return b.sr-a.sr;},function(x){return x.sr;},function(x){return x.sr.toFixed(1);}],
econ:[function(x){return x.bBalls>=minBalls;},function(a,b){return a.econ-b.econ;},function(x){return x.econ;},function(x){return x.econ.toFixed(2);}]
}[kind]||null;
if(!pick)return[];
return all.filter(pick[0]).sort(function(a,b){return pick[1](a,b)||(a.id<b.id? -1:1);}).slice(0,n||5).map(function(x,i){
x.rank=i+1;x.value=pick[2](x);x.text=pick[3](x);
return x;
});
}
function awards(T){
var champ=T.champion,ru=T.runnerUp,best=null,bestV= -1;
Object.keys(T.ps).forEach(function(id){
var x=lineView(id,T.ps[id]);
var v=x.runs+22*x.wkts+8*x.catches+25*x.hundreds+10*x.fifties+(x.econ!==null&&x.bBalls>=60?(T.format==='T20'?7.5:5)-x.econ:0)*6;

v*=champ&&x.code===codeOf(champ)?1.15:ru&&x.code===codeOf(ru)?1.05:1;
if(v>bestV){bestV=v;best=x;}
});
var lb=leaders(T,'runs',1)[0]||null,lw=leaders(T,'wkts',1)[0]||null,hs=leaders(T,'hs',1)[0]||null,bb=leaders(T,'best',1)[0]||null;
var short=function(x,line){return x?{id:x.id,name:x.name,code:x.code,line:line}:null;};

var pl=function(n,w){return n+' '+w+(n===1?'':'s');};
return{
champion:champ,runnerUp:ru,
pot:best?short(best,[best.runs?pl(best.runs,'run'):'',best.wkts?pl(best.wkts,'wicket'):''].filter(Boolean).join(', ')||(best.catches===1?'1 catch':(best.catches||0)+' catches')):null,
topBat:lb?short(lb,pl(lb.runs,'run')):null,topBowl:lw?short(lw,pl(lw.wkts,'wicket')):null,
hs:hs?short(hs,hs.hs+(hs.hsNotOut?'*':'')):null,best:bb?short(bb,bb.best):null
};
}

function summary(T){
var A=T.awards||awards(T),fin=null;
T.fx.forEach(function(f){if(T.stages[f.s]&&T.stages[f.s].id==='final')fin=f;});
var lb=leaders(T,'runs',1)[0],lw=leaders(T,'wkts',1)[0];
var out={id:T.id,name:T.name,season:T.season,host:T.host,champion:codeOf(T.champion),runnerUp:codeOf(T.runnerUp),
final:fin&&fin.res?fin.res.tx:'',pot:A.pot,topBat:lb?{id:lb.id,name:lb.name,code:lb.code,runs:lb.runs}:null,
topBowl:lw?{id:lw.id,name:lw.name,code:lw.code,wkts:lw.wkts}:null};

var fed=false;
for(var k in DEFS)if(DEFS[k].fill&&DEFS[k].fill.by===T.id)fed=true;
if(fed)out.order=finishOrder(T);
return out;
}



function finishOrder(T){
var out=[],add=function(c){if(c&&out.indexOf(c)<0)out.push(c);};
add(codeOf(T.champion));add(codeOf(T.runnerUp));
T.fx.forEach(function(f){var st=T.stages[f.s];if(st&&st.id==='semi'&&f.res){add(codeOf(f.a));add(codeOf(f.b));}});
for(var s=T.stages.length-1;s>=0;s--){
var st=T.stages[s];
if(!st||st.kind!=='groups')continue;
var tabs=st.groups.map(function(k){return table(T,k);}),n=0;
tabs.forEach(function(t){n=Math.max(n,t.length);});
for(var i=0;i<n;i++){
tabs.map(function(t){return t[i];}).filter(Boolean).sort(function(a,b){return b.pts-a.pts||b.nrr-a.nrr;})
.forEach(function(r){add(r.code);});
}
}
return out;
}






function teamOf(T,roleOf){
var all=Object.keys(T.ps||{}).map(function(id){return lineView(id,T.ps[id]);}).filter(function(x){return x.m>0;});
if(all.length<11)return[];
all.forEach(function(x){
var r=null;
try{r=roleOf?roleOf(x.id):null;}catch(e){r=null;}
var role=r&&r.role?String(r.role):x.bBalls>=12&&x.bBalls>x.balls?(x.runs>=60?'allrounder':'bowler'):'batter';
x.rl= /allrounder/.test(role)?'ar': /pace|spin|bowl/.test(role)?'bowl':'bat';
x.kp= !!(r&&r.keeper);
});
var picked={},xi=[];
function take(x,slot){picked[x.id]=1;xi.push({x:x,slot:slot});}
var keeper=all.filter(function(x){return x.kp;}).sort(function(a,b){return b.runs-a.runs||(a.id<b.id? -1:1);})[0];
if(keeper)take(keeper,'WK');

var both=function(x){return x.rl==='ar'&&x.wkts>=3&&x.runs>=(T.format==='TEST'?100:60);};
all.filter(function(x){return!picked[x.id]&&x.rl!=='bat'&&x.wkts>0;})
.sort(function(a,b){return b.wkts-a.wkts||(a.econ===null?99:a.econ)-(b.econ===null?99:b.econ)||(a.id<b.id? -1:1);})
.slice(0,4).forEach(function(x){take(x,both(x)?'AR':'BWL');});
if(!xi.some(function(y){return y.slot==='AR';})){
var ar=all.filter(function(x){return!picked[x.id]&&both(x);}).sort(function(a,b){return(b.runs+20*b.wkts)-(a.runs+20*a.wkts)||(a.id<b.id? -1:1);})[0];
if(ar)take(ar,'AR');
}
all.filter(function(x){return!picked[x.id];}).sort(function(a,b){return b.runs-a.runs||(b.sr||0)-(a.sr||0)||(a.id<b.id? -1:1);})
.slice(0,11-xi.length).forEach(function(x){take(x,'BAT');});
var rank={BAT:0,WK:1,AR:2,BWL:3};
xi.sort(function(a,b){return rank[a.slot]-rank[b.slot]||(a.slot==='BWL'?b.x.wkts-a.x.wkts:b.x.runs-a.x.runs);});
return xi.map(function(y){
var x=y.x,bat=x.runs+(x.runs===1?' run':' runs')+(x.avg!==null?' at '+x.avg.toFixed(1):''),bowl=x.wkts+(x.wkts===1?' wkt':' wkts')+(x.bAvg!==null?' at '+x.bAvg.toFixed(1):'');
return{id:x.id,name:x.name,code:x.code,slot:y.slot,runs:x.runs,wkts:x.wkts,
line:y.slot==='BWL'?bowl:y.slot==='AR'?x.runs+(x.runs===1?' run, ':' runs, ')+x.wkts+(x.wkts===1?' wkt':' wkts'):y.slot==='WK'&&x.catches?bat+', '+x.catches+' ct':bat};
});
}




function cardOf(T,f){
var res=f.res,tp=res&&Array.isArray(res.tp)?res.tp:null;
if(!res|| !Array.isArray(res.sc)|| !res.sc.length)return null;
var nm=function(id){var L=T.ps[String(id)];return L&&L[1]?L[1]:String(id);};
return res.sc.map(function(s,i){
var t=tp&&Array.isArray(tp[i])?tp[i]:null;
return{side:s[0],runs:num(s[1],0),wk:num(s[2],0),balls:num(s[3],0),
bats:t&&Array.isArray(t[0])?t[0].map(function(x){return{id:x[0],name:nm(x[0]),runs:num(x[1],0),balls:num(x[2],0),out: !!x[3]};}):[],
bowls:t&&Array.isArray(t[1])?t[1].map(function(x){return{id:x[0],name:nm(x[0]),wkts:num(x[1],0),runs:num(x[2],0),balls:num(x[3],0)};}):[]};
});
}
function fxView(T,f,mine){
var res=f.res,sc=res?res.sc:[];
var scoreOf=function(ref){
var parts=sc.filter(function(s){return s[0]===ref;}).map(function(s){
return s[1]+(s[2]>=10?'':'/'+s[2])+(T.format==='TEST'?'':' ('+U.formatOvers(s[3])+')');
});
return parts.length?parts.join(' & '):'';
};
return{k:f.k,n:f.n,stage:T.stages[f.s]?T.stages[f.s].id:'',label:label(T,f),week:f.w,group:f.g,
a:f.a,b:f.b,aName:sideLabel(T,f,'a'),bName:sideLabel(T,f,'b'),aShort:f.a?nationShort(f.a):srcLabel(T,f.sa),bShort:f.b?nationShort(f.b):srcLabel(T,f.sb),
aScore:f.a?scoreOf(f.a):'',bScore:f.b?scoreOf(f.b):'',played: !!res,winner:res?res.w:null,tied: !!(res&&res.t),
superOver: !!(res&&res.so),text:res?res.tx:'',yours: !!(mine&&(f.a===mine||f.b===mine)),mine: !!(res&&res.my),
m:res&&res.m?res.m:0,cd:res?cardOf(T,f):null};
}



function raceMarks(T,key,rows){
var C=TC.Comp,G=T.groups[key];
if(!C||typeof C.marks!=='function'|| !G|| !T.tb[key]||groupDone(T,key)|| !rows.some(function(r){return r.ref&&r.p>0;}))return rows;
var left=[];
T.fx.forEach(function(f){if(f.g===key&& !f.res&&f.a&&f.b)left.push([f.a,f.b]);});
var mk=null;
try{mk=C.marks({rows:rows.filter(function(r){return!!r.ref;}),left:left,cut:G.adv||2});}catch(e){mk=null;}
if(mk)rows.forEach(function(r){var m=r.ref?mk[r.ref]:null;if(m){r.q= !!m.q;r.out= !!m.e;}});
return rows;
}
function view(T,mine){
if(!T)return null;
settleSides(T);
var s=stageNow(T);
var groups=[];
T.stages.forEach(function(st,si){
st.groups.forEach(function(key){
var G=T.groups[key];
var rows=raceMarks(T,key,table(T,key));
groups.push({key:key,stage:st.id,label:G.label,short:G.short,known: !!G.teams,done:groupDone(T,key),adv:G.adv,rows:rows.map(function(r){
r.name=r.ref?nationName(r.ref):srcLabel(T,r.src);r.short=r.ref?nationShort(r.ref):'';r.you= !!(mine&&r.ref===mine);
return r;
})});
});
});
var knock=[];
T.stages.forEach(function(st,si){
if(st.kind!=='ko')return;
knock.push({stage:st.id,label:st.label,matches:T.fx.filter(function(f){return f.s===si;}).map(function(f){return fxView(T,f,mine);})});
});
return{
id:T.id,name:T.name,short:T.short,format:T.format,season:T.season,host:T.host,hostName:T.host?nationName(T.host):null,
trophy:clone(TROPHY[T.id]||null),stage:{idx:s,id:T.stages[s].id,label:T.stages[s].label},done:T.done,
champion:T.champion,championName:T.champion?nationName(T.champion):null,runnerUp:T.runnerUp,runnerUpName:T.runnerUp?nationName(T.runnerUp):null,
teams:T.teams.slice(),groups:groups,knockouts:knock,fixtures:T.fx.map(function(f){return fxView(T,f,mine);}),
leaders:{runs:leaders(T,'runs',5),wkts:leaders(T,'wkts',5),hs:leaders(T,'hs',5),best:leaders(T,'best',5),sixes:leaders(T,'sixes',5)},
awards:T.done?clone(T.awards):null,alive:mine?alive(T,mine):null,played:T.fx.filter(function(f){return!!f.res;}).length,total:T.fx.length,
prize:DEFS[T.id]&&DEFS[T.id].qual?(DEFS[T.id].shape==='g2r'?DEFS[T.id].qual.places+' places at the '+((DEFS[DEFS[T.id].qual.of]||{}).name||'World Cup')+', for the top two of each group'
:'the last '+DEFS[T.id].qual.places+' places at the '+((DEFS[DEFS[T.id].qual.of]||{}).name||'World Cup')+', for the two finalists'):undefined,
youth: !!(DEFS[T.id]&&DEFS[T.id].youth)||undefined,
preSeeded: !!T.pre||undefined
};
}

function valid(T){
return!!(T&&typeof T==='object'&&DEFS[T.id]&&Array.isArray(T.fx)&&Array.isArray(T.stages)&&T.groups&&typeof T.groups==='object'&&
T.tb&&typeof T.tb==='object'&&T.ps&&typeof T.ps==='object'&&Array.isArray(T.teams));
}




function stadiumEvent(T,k){
var f=T?fxByKey(T,k):null,tro=T?TROPHY[T.id]:null;
if(!f|| !tro)return null;
var st=T.stages[f.s]||{},fin=st.id==='final',semi=st.id==='semi';
var title=T.id==='tcfinal'?'TEST CHAMPIONSHIP FINAL':T.name.toUpperCase()+(fin?' FINAL':semi?' SEMI-FINAL':'');
return{kind:tro.kind,final:fin,stage:STAGE_KIND[st.id]||'group',nations:T.teams.map(codeOf),teams:[codeOf(f.a),codeOf(f.b)].filter(Boolean),
title:title,trophy:tro.shape};
}

TC.Tourney={
VERSION:VERSION,DEFS:DEFS,ORDER:ORDER,TROPHY:TROPHY,STAGE:STAGE,STAGE_KIND:STAGE_KIND,stadiumEvent:stadiumEvent,
def:def,forSeason:forSeason,mainFor:mainFor,qualify:qualify,create:create,valid:valid,directFor:function(id,ranked,season){var Q=DEFS[id];return Q?directFor(Q,(ranked||[]).map(codeOf),season):null;},
altFormat:altFormat,cupOf:cupOf,
fillFor:fillFor,
useWorld:useWorld,world:function(){return GW;},
ready:ready,nextFor:nextFor,alive:alive,record:record,onRecord:onRecord,table:table,stageNow:stageNow,stageDone:stageDone,
groupDone:groupDone,fixture:fxByKey,label:label,sideLabel:sideLabel,srcLabel:srcLabel,
leaders:leaders,awards:awards,summary:summary,finishOrder:finishOrder,view:view,lineView:lineView,topOf:topOf,
teamOf:teamOf,bookLines:bookLines,
trophy:function(id){return TROPHY[id]?clone(TROPHY[id]):null;}
};
})(typeof window!=='undefined'?window:globalThis);
