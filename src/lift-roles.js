



































(function(TC){
'use strict';



var ROLES={
kneel:{id:'kneel',seq:[{clip:'ms_kneel'}],loop:null,expr:'happy',fact:true},
roar:{id:'roar',seq:[{clip:'ms_roar'}],loop:'clap',expr:'shocked',fact:true},
own:{id:'own',seq:[],loop:'clap',expr:'happy',fact:true},

sky:{id:'sky',seq:[{clip:'celebrate_point_sky',from:0.9,to:2.4}],loop:'clap',expr:'happy',fact:true},
head:{id:'head',seq:[{clip:'hands_on_head',to:1.7},{clip:'celebrate'}],loop:'clap',expr:'shocked',fact:true},

hold:{id:'hold',seq:[{clip:'hands_on_head',to:1.3}],loop:'clap',expr:'shocked',fact:true,hold:true},
five:{id:'five',seq:[{clip:'cel_high_five',from:0.2,to:0.5}],loop:'clap',expr:'happy',pair:true,gap:1.1,face:true},
up:{id:'up',seq:[{clip:'celebrate'}],loop:'clap',expr:'happy'},
pump:{id:'pump',seq:[{clip:'cel_fist_pump'}],loop:'clap',expr:'happy'},
shout:{id:'shout',seq:[{clip:'cel_shout'}],loop:'clap',expr:'shocked'},
bat:{id:'bat',seq:[],loop:'ms_bat_aloft',expr:'happy',bat:true},
batroar:{id:'batroar',seq:[{clip:'ms_roar'}],loop:'ms_bat_aloft',expr:'shocked',bat:true},


applaud:{id:'applaud',seq:[],loop:'clap',expr:'happy',calm:true},
batclap:{id:'batclap',seq:[],loop:'clap',expr:'happy',bat:true,calm:true},
batcalm:{id:'batcalm',seq:[{clip:'ms_roar'}],loop:'clap',expr:'shocked',bat:true,calm:true}
};
var REST=['up','pump','shout'],BATS=['bat','batroar'],PAIRS=['five'],CAPT=['receive_award'];





var T={SPREAD:0.6,SHORT:0.35,GAP:0.05,LEAD:0.4,PACE:0.08,ROW:0.2,MAX:2.2,DH:0.06,OLD:30,YOUNG:24,NEAR:1.2};

function rngOf(seed){
var s=(+seed||0)>>>0;
return function(){s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
}
function shuffle(a,rnd){for(var i=a.length-1;i>0;i--){var j=Math.floor(rnd()*(i+1)),x=a[i];a[i]=a[j];a[j]=x;}return a;}
function copy(o){return JSON.parse(JSON.stringify(o));}

function neighbours(men){
var nb=men.map(function(){return[];}),i,j;
for(i=0;i<men.length;i++){
var L= -1,R= -1,dl=1e9,dr=1e9;
for(j=0;j<men.length;j++){
if(j===i||Math.abs((men[j].z||0)-(men[i].z||0))>T.ROW)continue;
var dx=(men[j].x||0)-(men[i].x||0);
if(dx<0&& -dx<dl){dl= -dx;L=j;}
if(dx>0&&dx<dr){dr=dx;R=j;}
}
if(L>=0)nb[i].push(L);
if(R>=0)nb[i].push(R);
}
return nb;
}


function nearby(men,nb){
return men.map(function(a,i){
var out=nb[i].slice();
for(var j=0;j<men.length;j++){
if(j===i||out.indexOf(j)>=0||Math.abs((men[j].z||0)-(a.z||0))<=T.ROW)continue;
if(Math.abs((men[j].x||0)-(a.x||0))<=T.NEAR)out.push(j);
}
return out;
});
}



function clearBehind(men,i,k,id){
var r=ROLES[id],a=men[i],b=men[k];
if(!r|| !(r.clear>0))return true;
var g=pairGap(id,((a.h||1)+(b.h||1))/2),mx=((a.x||0)+(b.x||0))/2,z=((a.z||0)+(b.z||0))/2;
for(var q=0;q<men.length;q++){
if(q===i||q===k||(men[q].z||0)>=z-T.ROW)continue;
var dz=z-(men[q].z||0),dl=mx-g/2-(men[q].x||0),dr=mx+g/2-(men[q].x||0);
if(Math.sqrt(dl*dl+dz*dz)<r.clear||Math.sqrt(dr*dr+dz*dz)<r.clear)return false;
}
return true;
}











var WIDE=['celebrate','ms_kneel','lc_bat_pump'],BROAD=['heavy','stocky'],
REACH=['cel_fist_pump','lc_fist_pump','hands_on_head','cel_shout','lc_wave','lc_blow_kiss','ms_bat_aloft'];


var NARROW={kneel:[{clip:'celebrate_point_sky',from:0.9,to:2.4}],head:[{clip:'hands_on_head',to:1.7}]};
T.ROOM=1.3;T.CLOSE=0.95;T.MANY=6;
function clipsIn(list,seq,loop){
for(var i=0;i<(seq||[]).length;i++)if(list.indexOf(seq[i].clip)>=0)return true;
return list.indexOf(loop)>=0;
}

function wideEntry(e){return!!e&&clipsIn(WIDE,e.seq,e.loop);}
function reachEntry(e){return!!e&&(clipsIn(REACH,e.seq,e.loop)||wideEntry(e));}

function nextTo(a,bx,bz){
var dx=bx-(a.x||0),dz=bz-(a.z||0);
if(Math.abs(dz)<=T.ROW)return Math.abs(dx)<T.ROOM?'row':'';
return dx*dx+dz*dz<T.CLOSE*T.CLOSE?'close':'';
}


function roomFor(men,out,i,e,am,broadOnly){
var w=wideEntry(e),r=reachEntry(e),a=men[i];
if(!w&& !r)return true;
for(var q=0;q<men.length;q++){
if(q===i)continue;
var where=nextTo(a,men[q].x||0,men[q].z||0),o=out[q],ro=reachEntry(o);
if(where==='row'&&w&&BROAD.indexOf(men[q].b)>=0)return false;
if(broadOnly|| !where)continue;
if(where==='row'&&(w?ro:wideEntry(o)))return false;
if(where==='close'&&ro)return false;
}
var wa=am?nextTo(a,am.x,am.z):'';
if(wa==='row'&&w&&BROAD.indexOf(am.b)>=0)return false;
return!(!broadOnly&&wa==='close');
}

function crampedOf(men,out,am){
var c=[];
for(var q=0;q<men.length;q++)if(out[q]&& !roomFor(men,out,q,out[q],am))c.push(q);
return c;
}

function lookOf(id){var r=ROLES[id];return r&&r.like?r.like:id;}

function entry(role,man){
var r=ROLES[role],o={id:r.id,role:r.id,seq:copy(r.seq),loop:r.loop,expr:r.expr,pair: -1,side:'',lead: !!r.lead};
if(role==='own'&&man&&man.own)o.seq=[{clip:String(man.own)}];
return o;
}

function plan(men,opts){
opts=opts||{};
men=Array.isArray(men)?men:[];
var rnd=rngOf(opts.seed),n=men.length,out=[],i,j,k;
var nb=neighbours(men),near=nearby(men,nb),force=opts.force&&ROLES[opts.force]?ROLES[opts.force]:null;
for(i=0;i<n;i++)out.push(null);
var free=function(ix){return ix>=0&& !out[ix];};

var pickBy=function(score){
var best= -1,bs= -1e9;
for(var q=0;q<n;q++){if(!free(q))continue;var s=score(men[q]);if(s!==null&&s>bs){bs=s;best=q;}}
return best;
};

var hx=typeof opts.holder==='number'&&opts.holder>=0&&opts.holder<n&& !men[opts.holder].bat?opts.holder: -1;
if(hx>=0)out[hx]=entry('hold',men[hx]);
if(!force){
var ix=pickBy(function(m){return m.potm?1:null;});
if(ix>=0)out[ix]=entry('kneel',men[ix]);
ix=pickBy(function(m){return!m.bat&&m.wkts>0?m.wkts:null;});
if(ix>=0)out[ix]=entry('roar',men[ix]);
ix=pickBy(function(m){return m.own?1:null;});
if(ix>=0)out[ix]=entry('own',men[ix]);
ix=pickBy(function(m){return!m.bat&&m.age>=T.OLD?m.age:null;});
if(ix>=0)out[ix]=entry('sky',men[ix]);
ix=pickBy(function(m){return!m.bat&&m.age>0&&m.age<=T.YOUNG? -m.age:null;});
if(ix>=0)out[ix]=entry('head',men[ix]);
}




var swaps=[],am0=opts.among&&isFinite(opts.among.x)&&isFinite(opts.among.z)?opts.among:null;
if(!force){
men=men.map(function(m){var o={};for(var kk in m)if(Object.prototype.hasOwnProperty.call(m,kk))o[kk]=m[kk];return o;});
var swapAt=function(a,b){var x=men[a].x,z=men[a].z;men[a].x=men[b].x;men[a].z=men[b].z;men[b].x=x;men[b].z=z;};
var cramped=function(){return crampedOf(men,out,am0);};
var bad=cramped();
for(var guard=0;bad.length&&guard<n;guard++){
var w= -1,best= -1,bestN=bad.length,others=[];
for(j=0;j<bad.length&&w<0;j++)if(wideEntry(out[bad[j]])&&bad[j]!==hx)w=bad[j];
if(w<0)break;
for(j=0;j<n;j++)if(j!==w&&j!==hx)others.push(j);
shuffle(others,rnd);
for(j=0;j<others.length;j++){
swapAt(w,others[j]);
var c2=cramped().length;
swapAt(w,others[j]);
if(c2<bestN){bestN=c2;best=others[j];if(!c2)break;}
}
if(best<0)break;
swapAt(w,best);
swaps.push([w,best]);
bad=cramped();
}

bad.forEach(function(q){
var nw=NARROW[out[q].id];
if(!nw|| !wideEntry(out[q]))return;
out[q].seq=copy(nw);out[q].loop='clap';out[q].narrow=true;
if(!roomFor(men,out,q,out[q],am0))out[q].seq=[];
});
if(swaps.length){nb=neighbours(men);near=nearby(men,nb);}
}

var pairs=[],pairIds=force?(force.pair?[force.id]:[]):PAIRS.slice();
var wantPairs=force?(force.pair?n:0):n>=4?1:0;
if(wantPairs>0&&pairIds.length){
var cand=[],am=opts.among&&isFinite(opts.among.x)&&isFinite(opts.among.z)?opts.among:null;
for(i=0;i<n;i++)for(j=0;j<nb[i].length;j++){
k=nb[i][j];
var a=men[i],b=men[k];
if(!((b.x||0)>(a.x||0))||a.bat||b.bat|| !free(i)|| !free(k))continue;
if(Math.abs((a.h||1)-(b.h||1))>T.DH||Math.abs((b.x||0)-(a.x||0))>T.MAX)continue;

if(am&&Math.abs(am.z-(a.z||0))<=T.ROW&&am.x>(a.x||0)&&am.x<(b.x||0))continue;
cand.push([i,k]);
}
shuffle(cand,rnd);
var pid=pairIds[Math.floor(rnd()*pairIds.length)];
for(i=0;i<cand.length&&pairs.length<wantPairs;i++){
if(!free(cand[i][0])|| !free(cand[i][1])|| !clearBehind(men,cand[i][0],cand[i][1],pid))continue;
var ea=entry(pid,men[cand[i][0]]),eb=entry(pid,men[cand[i][1]]),r=ROLES[pid];
ea.pair=cand[i][1];ea.side='a';ea.group=pairs.length;if(r.loopB)eb.loop=r.loopB;
eb.pair=cand[i][0];eb.side='b';eb.group=pairs.length;
out[cand[i][0]]=ea;out[cand[i][1]]=eb;
pairs.push(cand[i]);
}
}

var order=[];
for(i=0;i<n;i++)if(!out[i])order.push(i);
order.sort(function(p,q){return(men[p].x||0)-(men[q].x||0)||(men[p].z||0)-(men[q].z||0);});
var decks={bat:[],rest:[]};
order.forEach(function(ix2){
var isBat= !!men[ix2].bat,src=isBat?BATS:REST,d=decks[isBat?'bat':'rest'],pick=null;
if(force&& !force.pair&& !!force.bat===isBat)pick=force.id;
if(!pick){
if(!d.length)shuffle(src.slice(),rnd).forEach(function(e){d.push(e);});



var room=function(id){return roomFor(men,out,ix2,entry(id,men[ix2]),am0);};
var roomB=function(id){return roomFor(men,out,ix2,entry(id,men[ix2]),am0,true);};
var takenOf=function(list){var t={};list.forEach(function(k2){if(out[k2])t[lookOf(out[k2].id)]=true;});return t;};
var tryIn=function(list,deck,taken,ok){
for(var q=0;q<list.length;q++)if(!taken[lookOf(list[q])]&&ok(list[q]))return deck?list.splice(q,1)[0]:list[q];
return null;
};
var tN=takenOf(near[ix2]),tR=takenOf(nb[ix2]),none={};
if(REST.length>=T.MANY){

var calm=isBat?['batclap','batcalm']:['applaud'];
pick=tryIn(d,true,tN,room)||tryIn(src,false,tN,room)||tryIn(calm,false,tN,room)||
tryIn(d,true,tR,room)||tryIn(src,false,tR,room)||tryIn(calm,false,tR,room)||tryIn(src,false,none,room)||calm[0];
}else{
pick=tryIn(d,true,tN,room)||tryIn(d,true,tN,roomB)||tryIn(src,false,tN,room)||tryIn(src,false,tN,roomB)||

tryIn(d,true,tR,room)||tryIn(d,true,tR,roomB)||tryIn(src,false,tR,room)||tryIn(src,false,tR,roomB)||
tryIn(src,false,none,roomB);
}
if(!pick)pick=d.splice(0,1)[0]||src[0];
}
out[ix2]=entry(pick,men[ix2]);
});

var spread=opts.short?T.SHORT:T.SPREAD,groups=[],gi={};
for(i=0;i<n;i++){
var key=out[i].pair>=0?'p'+out[i].group:'m'+i;
if(gi[key]===undefined){gi[key]=groups.length;groups.push([]);}
groups[gi[key]].push(i);
}
var slots=[],step=groups.length>1?spread/(groups.length-1):0;
for(i=0;i<groups.length;i++)slots.push(i*step+(i>0&&i<groups.length-1?(rnd()-0.5)*step*0.4:0));
shuffle(slots,rnd);
groups.forEach(function(g,gx){
var sp=1+(rnd()*2-1)*T.PACE,tm=rnd();
g.forEach(function(ix3){
var o=out[ix3];
o.delay=Math.round(slots[gx]*1000)/1000-(o.lead?T.LEAD:0);
o.speed=Math.round(sp*1000)/1000;
o.time=Math.round(tm*1000)/1000;
});
});
var capt=opts.capt&&CAPT.indexOf(String(opts.capt))>=0?String(opts.capt):CAPT[Math.floor(rnd()*CAPT.length)];
return{capt:capt,men:out,pairs:pairs,ids:out.map(function(o){return o.id;}),swaps:swaps};
}

function pairGap(id,h){var r=ROLES[id];return(r&&r.gap>0?r.gap:0.9)*(h>0?h:1);}






function youngest(men){
var best= -1,ba=1e9,last= -1,i;
men=Array.isArray(men)?men:[];
for(i=0;i<men.length;i++){
var m=men[i];
if(!m||m.bat)continue;
last=i;
if(m.age>0&&m.age<ba){ba=m.age;best=i;}
}
return best>=0?best:last;
}


var HAND={CAPT_GIVE:'receive_award',GIVE:0.7,TAKE:'receive_award',TAKE_AT:0.15,CAPT_AFTER:'clap'};




var CAPT_LIFT={receive_award:{clip:'receive_award',top:1.5}};
function captLift(c){return CAPT_LIFT[c]?copy(CAPT_LIFT[c]):null;}

























var LAP={SLOTS:[[0,0.25],[-0.7,1.0],[-0.65,-0.5],[-1.35,-1.25],[-2.0,0.25],[-2.6,1.0],[-2.6,-0.5],[-3.25,-1.25]],
LANE:0.75,GAP:1.85,BATS:[5,4],
JIT:0.08,JITZ:0.025,PACE:1.35,LEN:[1.2,4.5],SHOW:{clip:'receive_award',from:1.0,dur:0.95,two:3.0},
WAVE:{clip:'ms_ball_aloft'},LIE:{clip:'celebrate_lie_down',odds:0.5,minT:2.9,face:[1,0]}};
function r2(v){return Math.round(v*100)/100;}


function lapPlaces(n,bat){
var out=[],used={},i,k;
for(i=0;i<n;i++)out.push(-1);
for(i=0;i<Math.min(2,n);i++){out[i]=i;used[i]=true;}
for(i=2;i<n;i++){
if(!(bat&&bat[i]))continue;
for(k=0;k<LAP.BATS.length;k++)if(!used[LAP.BATS[k]]){out[i]=LAP.BATS[k];used[out[i]]=true;break;}
}
for(i=2;i<n;i++){
if(out[i]>=0)continue;
for(k=2;k<LAP.SLOTS.length;k++)if(!used[k]){out[i]=k;used[k]=true;break;}
}
return out;
}
function lap(n,o){
o=o||{};
var T=o.T>0? +o.T:3,rnd=rngOf((o.seed>>>0)^0x5A17),slots=[],beats=[],i;
n=Math.max(0,Math.min(LAP.SLOTS.length,n|0));
var at=lapPlaces(n,Array.isArray(o.bat)?o.bat:null),jit=[];
for(i=0;i<LAP.SLOTS.length;i++)jit.push([(rnd()*2-1)*(i<2?0:LAP.JIT),(rnd()*2-1)*(i<2?0:LAP.JITZ)]);
for(i=0;i<n;i++){
var s=LAP.SLOTS[at[i]],q=jit[at[i]];
slots.push({dx:s[0]+q[0],dz:s[1]+q[1],place:at[i]});
}

var D=Math.min(LAP.SHOW.dur,T/3),shows=[];
if(!o.short&&T>=LAP.SHOW.two)shows.push({at:0,dur:r2(D)});
shows.push({at:r2(T-D-0.05),dur:r2(D)});
var walk=Math.max(0.3,T-D*shows.length-0.05);
var len=Math.max(LAP.LEN[0],Math.min(LAP.LEN[1],LAP.PACE*walk));
var free=[];
for(i=2;i<n;i++)free.push(i);
shuffle(free,rnd);

var near=free.slice().sort(function(a,b){return slots[b].dz-slots[a].dz;});
near=shuffle(near.slice(0,3),rnd).concat(near.slice(3));
var used={},set=shows.length>1?shows[0].at+shows[0].dur:0;


var batOf=Array.isArray(o.bat)?o.bat:[];
var last=free.filter(function(a){
var la=LAP.SLOTS[at[a]];
if(batOf[a])return false;
for(var q=0;q<n;q++){var lq=LAP.SLOTS[at[q]];if(q!==a&&Math.abs(lq[1]-la[1])<LAP.LANE/2&&lq[0]<la[0])return false;}
return true;
}).sort(function(a,b){return slots[b].dz-slots[a].dz||a-b;});
var lie= !o.short&&T>=LAP.LIE.minT&&n>=5&&rnd()<LAP.LIE.odds&&last.length?last[0]: -1;
if(lie>=0){used[lie]=true;beats.push({i:lie,kind:'lie',clip:LAP.LIE.clip,at:r2(set+0.15),dur:r2(T-set-0.15)});}


var lensZ=LAP.SLOTS[1][1]-LAP.LANE/2;
shows.forEach(function(sh,k){
var w=o.short?1:k?2:1;
for(var q=0;q<near.length&&w>0;q++){
var m=near[q];
if(used[m]||(batOf[m]&&LAP.SLOTS[at[m]][1]<lensZ))continue;
used[m]=true;
beats.push({i:m,kind:'wave',clip:LAP.WAVE.clip,at:sh.at,dur:sh.dur});
w--;
}
});
return{slots:slots,shows:shows,beats:beats,pass:null,len:r2(len),pace:Math.round(len/walk*1000)/1000};
}







function extend(o){
var added=[];
o=o||{};
var roles=o.roles||{};
for(var id in roles){
if(!Object.prototype.hasOwnProperty.call(roles,id)||ROLES[id]|| !/^[a-z0-9_]+$/.test(id))continue;
var r=copy(roles[id]);
r.id=id;r.seq=r.seq||[];r.loop=r.loop||null;
ROLES[id]=r;
(r.pair?PAIRS:r.bat?BATS:REST).push(id);
added.push(id);
}
(o.capt||[]).forEach(function(c){if(typeof c==='string'&&CAPT.indexOf(c)<0)CAPT.push(c);});
var cl=o.captLift||{};
for(var c in cl){
if(Object.prototype.hasOwnProperty.call(cl,c)&& !CAPT_LIFT[c]&&cl[c]&&typeof cl[c].clip==='string'&&cl[c].top>=0)CAPT_LIFT[c]={clip:cl[c].clip,top: +cl[c].top};
}
return added;
}

TC.LiftRoles={
plan:plan,pairGap:pairGap,extend:extend,T:T,youngest:youngest,HAND:HAND,captLift:captLift,
lap:lap,LAP:LAP,
ROOM:{wide:WIDE,reach:REACH,broad:BROAD},

pools:function(){return{FACTS:['kneel','roar','own','sky','head'],REST:REST.slice(),BATS:BATS.slice(),PAIRS:PAIRS.slice(),CAPT:CAPT.slice()};},

role:function(id){return ROLES[id]?copy(ROLES[id]):null;},

clips:function(){
var out=[];
for(var id in ROLES)if(Object.prototype.hasOwnProperty.call(ROLES,id)){
var r=ROLES[id];
(r.seq||[]).forEach(function(s){if(out.indexOf(s.clip)<0)out.push(s.clip);});
[r.loop,r.loopB].forEach(function(c){if(c&&out.indexOf(c)<0)out.push(c);});
}
CAPT.forEach(function(c){if(out.indexOf(c)<0)out.push(c);});
for(var c2 in CAPT_LIFT)if(Object.prototype.hasOwnProperty.call(CAPT_LIFT,c2)&&out.indexOf(CAPT_LIFT[c2].clip)<0)out.push(CAPT_LIFT[c2].clip);
[HAND.CAPT_GIVE,HAND.TAKE,HAND.CAPT_AFTER,LAP.WAVE.clip,LAP.LIE.clip,LAP.SHOW.clip].forEach(function(c){if(out.indexOf(c)<0)out.push(c);});
return out;
}
};
})(window.TC=window.TC||{});
