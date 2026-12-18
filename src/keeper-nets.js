




























(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var KN=TC.KeeperNets={};

var DRILL={id:'keeper',name:'THE KEEPER\'S NETS',desc:'Standing up in the nets: takes, nicks, the leg side, two dives, then three stumpings off the machine.',
balls:10,bowler:'coach',skills:{keeping:1},catches:true,keeper:true};

var FEED={x:0.1,z:2.6,y:0.95};
var STAND={x:0.28,z:10.95};



var LADDER=[
{id:'take',name:'A TAKE',line:'The coach feeds it through. Gloves together, let it come.',kind:'regular',d:0.15,at:[0.48,0.8,10.42],speed:11},
{id:'nick',name:'A NICK',line:'He edges it at you. Quicker this time.',kind:'regular',d:0.32,at:[0.62,0.68,10.44],speed:15},
{id:'leg',name:'DOWN THE LEG SIDE',line:'Past the leg stump. Move your feet across first.',kind:'regular',d:0.4,at:[-0.56,0.78,10.44],to:[-0.34,10.95],speed:12.5},
{id:'nick_low',name:'A LOW NICK',line:'Down by your knees, outside off.',kind:'regular',d:0.52,at:[0.58,0.36,10.46],speed:13},
{id:'leg_low',name:'LOW DOWN THE LEG SIDE',line:'Low and past the pads. Stay down with it.',kind:'regular',d:0.6,at:[-0.6,0.42,10.46],to:[-0.38,10.95],speed:13},
{id:'dive_off',name:'A DIVING NICK',line:'A thick edge, wide of you. Press DIVE, then CATCH.',kind:'dive',side:'R',d:0.55,at:[1.92,0.62,10.72],speed:14},
{id:'dive_leg',name:'A DIVE DOWN THE LEG SIDE',line:'Wide down the leg side. Press DIVE, then CATCH.',kind:'dive',side:'L',d:0.64,at:[-1.42,0.55,10.74],speed:14},
{id:'stump',name:'A STUMPING',line:'The machine bowls spin. He charges and misses. Take it, bails off.',kind:'stump',d:0.3,x:0.3,y:0.5,speed:21,pitch:5.6},
{id:'stump_leg',name:'A STUMPING DOWN THE LEG SIDE',line:'It turns past his pads. You lose it behind him for a moment.',kind:'stump',d:0.45,x: -0.3,y:0.46,speed:20,pitch:5.4},
{id:'stump_quick',name:'THE QUICKER ONE',line:'Flatter and faster. Less time to get the bails off.',kind:'stump',d:0.55,x:0.27,y:0.56,speed:24,pitch:6.2}
];
var TUNING={
perfect:10,good:7,
near:{touch:3,plain:1.5,way:0},
wrongWay:0,short:0,
keeping:60,
cardS:2.6,firstCardS:2.2,
lead:0.9,
charge:0.74,
open:0.45,
ringGrow:92,
bails:0.18,
after:1.5,
ballStars:[2.5,5,8],drillStars:[0.45,0.62,0.8],xp:[5,15,30,45],skillXp:40
};
function NT(){var N=TC.Nets&&TC.Nets.TUNING;return N||TUNING;}
KN.DRILL=DRILL;
KN.LADDER=LADDER;
KN.TUNING=TUNING;
KN.FEED=FEED;
KN.STAND=STAND;

function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function r4(v){return Math.round(v*10000)/10000;}
function keepWinFor(id){var K=TC.Keeper;return r4(K&&typeof K.diffScale==='function'?K.diffScale(id):1);}
function catchWinFor(id){var C=TC.CatchNets;return C&&typeof C.catchWinFor==='function'?C.catchWinFor(id):1;}


var GEO={};

function solve(i){
if(GEO[i])return GEO[i];
var R=LADDER[i],Ph=TC.Physics,g=9.81;
var L={x:FEED.x,y:FEED.y,z:FEED.z+0.45},T={x:R.at[0],y:R.at[1],z:R.at[2]};
var dist=Math.sqrt((T.x-L.x)*(T.x-L.x)+(T.z-L.z)*(T.z-L.z)),tau=dist/R.speed;
var aim={x:T.x,y:T.y,z:T.z},best=null;
function fly(a){
var launch={pos:{x:L.x,y:L.y,z:L.z},vel:{x:(a.x-L.x)/tau,y:(a.y-L.y)/tau+0.5*g*tau,z:(a.z-L.z)/tau}};
var hit=Ph.simulateHit(launch),p={x:0,y:0,z:0},t=0,prev=null;
for(t=0.01;t<4;t+=0.004){
hit.sample(t,p);
if(p.z>=T.z)break;
prev=t;
}
return{launch:launch,hit:hit,t:t,at:{x:p.x,y:p.y,z:p.z},prev:prev};
}
for(var k=0;k<6;k++){
best=fly(aim);
aim.x+=T.x-best.at.x;aim.y+=T.y-best.at.y;
}
var to=R.to?{x:R.to[0],z:R.to[1]}:{x:STAND.x,z:STAND.z},at=best.at;
var dx=at.x-L.x,dz=at.z-L.z,dl=Math.sqrt(dx*dx+dz*dz)||1;
GEO[i]={launch:best.launch,catchT:r4(best.t),at:at,from:{x:STAND.x,z:STAND.z},to:to,
run:Math.sqrt((to.x-STAND.x)*(to.x-STAND.x)+(to.z-STAND.z)*(to.z-STAND.z)),
apexY:best.hit.apex?best.hit.apex.y:at.y,apexT:best.hit.apex?best.hit.apex.t:null,dir:{x:dx/dl,z:dz/dl}};
return GEO[i];
}

function chance(i,o){
o=o||{};
var R=LADDER[i];
if(!R||R.kind==='stump')return null;
var g=solve(i),cp=function(v){return v?{x:v.x,y:v.y,z:v.z}:v;};
return{
toPlayer:true,practice:true,keeper:true,kind:R.kind,side:R.side||null,difficulty:R.d,pressure:0,
catching:clamp(num(o.keeping,TUNING.keeping),1,99),keepWin:keepWinFor(o.difficultyId),catchWin:catchWinFor(o.difficultyId),
engine:'caught',batter:{id:'coach'},rung:i,
fielder:{id:null,short:'YOU',name:o.name||'You',index: -1,position:'keeper',label:'BALL '+(i+1)+' OF '+LADDER.length,g:o.g==='f'?'f':undefined},
ball:{launch:{pos:cp(g.launch.pos),vel:cp(g.launch.vel)},catchT:g.catchT,catch:cp(g.at),from:{x:g.from.x,z:g.from.z},
to:{x:g.to.x,z:g.to.z},run:g.run,speed:R.speed,apexY:g.apexY,apexT:g.apexT,boundary:false,
dive:R.kind==='dive',dir:{x:g.dir.x,z:g.dir.z}}
};
}
KN.chance=chance;

KN.ballFor=function(){return{striker:{player:{id:'coach',bat:'R'}}};};


var MOUTH={x:0.3,y:2.0,z: -9.0};



function stumpPath(i,mouth){
var R=LADDER[i];
if(!R||R.kind!=='stump')return null;
var m=mouth||MOUTH,g=9.81,r=0.036;
var A={x:m.x,y:m.y,z:m.z},B={x:R.x*0.4,y:r,z:R.pitch},K={x:R.x,y:R.y,z:10.5};
var d1=Math.sqrt((B.x-A.x)*(B.x-A.x)+(B.z-A.z)*(B.z-A.z)),d2=Math.sqrt((K.x-B.x)*(K.x-B.x)+(K.z-B.z)*(K.z-B.z));
var t1=d1/R.speed,t2=d2/(R.speed*0.82);
var V1={x:(B.x-A.x)/t1,y:(B.y-A.y)/t1+0.5*g*t1,z:(B.z-A.z)/t1};
var V2={x:(K.x-B.x)/t2,y:(K.y-B.y)/t2+0.5*g*t2,z:(K.z-B.z)/t2};
var T=t1+t2;
return{
T:r4(T),t1:r4(t1),release:A,bounce:B,take:K,
pos:function(t,out){
out=out||{};
if(t<=t1){out.x=A.x+V1.x*t;out.y=A.y+V1.y*t-0.5*g*t*t;out.z=A.z+V1.z*t;}
else{var u=Math.min(t,T)-t1;out.x=B.x+V2.x*u;out.y=B.y+V2.y*u-0.5*g*u*u;out.z=B.z+V2.z*u;}
return out;
}
};
}
KN.stumpPath=stumpPath;

function stumpChance(o){
o=o||{};
return{toPlayer:true,kind:'stumping',keeper:true,practice:true,keeping:Math.round(clamp(num(o.keeping,TUNING.keeping),1,99)),
pressure:0,keepWin:keepWinFor(o.difficultyId),difficulty:num(o.difficulty,0.3)};
}
KN.stumpChance=stumpChance;


function band(off,half){
var R=TC.TimingRead;
if(R&&typeof R.band==='function')return R.band(off,half);
var hw=Math.max(half||0,10),a=Math.abs(off||0);
return a<=hw*0.5?'touch':a<=hw*2?'plain':'way';
}
function phrase(side,b){
var R=TC.TimingRead;
if(R&&typeof R.phrase==='function')return R.phrase(side,b);
return({touch:'A TOUCH ',plain:'',way:'WAY TOO '}[b]||'')+(side==='early'?'EARLY':'LATE');
}
function goodWords(d){
var S=TC.Shots;
if(S&&typeof S.timingWords==='function')return S.timingWords('good',d);
return d<0?'A TOUCH EARLY':d>0?'A TOUCH LATE':'DEAD ON';
}





function words(res,rung){
res=res||{};
var R=LADDER[rung]||{},take=R.id==='take'||R.id==='leg'||R.id==='leg_low',d,m;
if(res.stump){
if(res.made){
var hw=res.quality==='clean'?'CLEAN':'GOOD · '+goodWords(num(res.deltaMs,0));
return{head:'STUMPED',how:hw,text:'STUMPED · '+hw,tone:'lime',near:null,
line:res.quality==='clean'?'Clean. The bails were off before he turned round.':'Out. Press STUMP as the ball reaches the gloves for a cleaner one.'};
}
if(res.quality==='missed'||res.deltaMs===null||res.deltaMs===undefined)return{head:'MISSED',how:'NO PRESS',text:'MISSED · NO PRESS',tone:'red',near:null,line:'Press STUMP as the ball hits your gloves.'};
d=num(res.deltaMs,0);var win=num(res.win,120),side=d<0?'early':'late',bd=band(Math.abs(d)-win,win);
m=phrase(side,bd);
return{head:'MISSED',how:m,text:'MISSED · '+m,tone:'red',near:bd,
line:side==='early'?'Your hands went before the ball got there. Wait for it.':'He got back in. Press STUMP as it hits the gloves.'};
}
var head=take?'TAKEN':'CAUGHT',q=res.quality;
if(res.caught){
var how=q==='perfect'?'PERFECT':'GOOD · '+goodWords(num(res.deltaMs,0));
return{head:head,how:how,text:head+' · '+how,tone:'lime',near:null,
line:q==='perfect'?'Clean. That is the timing.':'Taken. Press CATCH as the rings meet for a cleaner one.'};
}
if(q==='wrong_way')return{head:'DROPPED',how:'DIVED THE WRONG WAY',text:'DROPPED · DIVED THE WRONG WAY',tone:'red',near:null,line:'Swipe towards the arrow.'};
var win2=num(res.windowMs,120),dd=q==='early'?res.deltaMs:res.lateMs;
if(typeof dd!=='number'|| !isFinite(dd))return{head:'DROPPED',how:'NO PRESS',text:'DROPPED · NO PRESS',tone:'red',near:null,line:'Press CATCH when the rings meet.'};
var sd=dd< -win2?'early':'late',b2=band(sd==='early'? -win2-dd:dd-win2,win2);
m=phrase(sd,b2);
return{head:'DROPPED',how:m,text:'DROPPED · '+m,tone:'red',near:b2,
line:sd==='early'?'Gloves closed too soon. Let the rings meet.':'Press CATCH as the rings meet, not after.'};
}
KN.words=words;
function pointsOf(res,w){
var T=TUNING;
if(w.tone==='lime')return(res.stump?res.quality==='clean':res.quality==='perfect')?T.perfect:T.good;
if(res.quality==='wrong_way')return T.wrongWay;
return w.near?num(T.near[w.near],0):0;
}
KN.create=function(o){
o=o||{};
return{mode:'keepernets',v:1,drill:DRILL.id,difficultyId:o.difficultyId||'normal',keeping:clamp(num(o.keeping,TUNING.keeping),1,99),
balls:LADDER.length,ball:0,points:0,max:0,caught:0,perfect:0,dropped:0,stumped:0,streak:0,bestStreak:0,log:[]};
};

KN.score=function(ns,res){
res=res||{};
var i=ns.ball,R=LADDER[i]||LADDER[LADDER.length-1],w=words(res,i),pts=clamp(Math.round(pointsOf(res,w)*10)/10,0,10),BS=NT().ballStars||TUNING.ballStars;
var ok=w.tone==='lime',clean=ok&&(res.stump?res.quality==='clean':res.quality==='perfect');
var fb={n:i+1,of:ns.balls,rung:R.id,name:R.name,kind:R.kind,caught:ok,quality:res.quality||'missed',points:pts,
stars:pts>=BS[2]?3:pts>=BS[1]?2:pts>=BS[0]?1:0,words:w};
ns.ball++;ns.max+=10;ns.points=Math.round((ns.points+pts)*10)/10;
if(ok){ns.caught++;ns.streak++;if(ns.streak>ns.bestStreak)ns.bestStreak=ns.streak;if(clean)ns.perfect++;if(res.stump)ns.stumped++;}
else{ns.dropped++;ns.streak=0;}
ns.log.push({n:fb.n,rung:R.id,caught:ok,q:fb.quality,pts:pts,text:w.text});
return fb;
};
KN.isOver=function(ns){return!!ns&&ns.ball>=ns.balls;};

KN.summary=function(ns){
var pct=ns.max?ns.points/ns.max:0,tips=[],early=0,late=0,legDrop=0,stMiss=0;
var grade=pct>=0.85?'A+':pct>=0.75?'A':pct>=0.62?'B':pct>=0.5?'C':pct>=0.38?'D':'E';
ns.log.forEach(function(l){
if(l.caught)return;
if(/EARLY/.test(l.text))early++;else if(/LATE|NO PRESS/.test(l.text))late++;
if(l.rung==='leg'||l.rung==='leg_low')legDrop++;
if(/^stump/.test(l.rung))stMiss++;
});
if(legDrop)tips.push('Down the leg side, move your feet across first, so the ball comes to your body.');
if(stMiss)tips.push('A stumping: press STUMP as the ball reaches your gloves. The bails come off with the same press.');
if(late>early&&late>=2)tips.push('Most misses were late. Press as the rings meet, not after.');
if(early>late&&early>=2)tips.push('Most misses were early. Let the ball come to you.');
if(!tips.length)tips.push(ns.caught>=ns.ball-1?'Tidy gloves. The coach has stopped looking for mistakes.':'Keep at it. Stay low, and let the ball come to you.');
return{chances:ns.ball,caught:ns.caught,perfect:ns.perfect,dropped:ns.dropped,stumped:ns.stumped,points:ns.points,max:ns.max,
pct:Math.round(pct*1000)/1000,grade:grade,bestStreak:ns.bestStreak,tips:tips.slice(0,2)};
};

KN.drillResult=function(ns){
if(!ns)return null;
var N=NT(),S=N.drillStars||TUNING.drillStars,max=DRILL.balls*10,pct=Math.min(1,ns.points/max);
var stars=ns.ball<DRILL.balls?0:pct>=S[2]?3:pct>=S[1]?2:pct>=S[0]?1:0;
return{drill:DRILL.id,name:DRILL.name,balls:ns.ball,score:ns.points,max:max,pct:Math.round(pct*1000)/1000,stars:stars,
passed:stars>=1,xp:(N.xp||TUNING.xp)[stars],skillXp:{keeping:Math.round(num(N.skillXp,TUNING.skillXp)*pct)},
complete:ns.ball>=DRILL.balls,practice:false,caught:ns.caught};
};


var RUN=null,SEQ=0;
function G(){return TC.Game||null;}
function W(){try{return G()&&G().world?G().world():null;}catch(e){return null;}}
function report(e,where){try{if(TC.Game&&TC.Game.reportError)TC.Game.reportError(e,'keepernets.'+where);else if(root.console)console.error(e);}catch(e2){}}
function h(tag,cls,text){
var el=document.createElement(tag);
if(cls)el.className=cls;
if(text!==undefined&&text!==null)el.textContent=text;
return el;
}
function later(ms,fn){return setTimeout(fn,ms);}
function sfx(name,o){try{if(TC.Audio&&(!TC.Audio.has||TC.Audio.has(name)))TC.Audio.play(name,o);}catch(e){}}
function nowMs(){return root.performance&&root.performance.now?root.performance.now():Date.now();}
function vec(x,y,z){return new THREE.Vector3(x,y,z);}

function buildLayer(R){
var el=h('div','tcn tcn--keeper');
el.setAttribute('role','region');
el.setAttribute('aria-label','The keeper\'s nets');
var bar=h('div','tcn-bar');
var quit=h('button','tcn-quit');
quit.type='button';
quit.setAttribute('aria-label','End the keeper\'s nets');
quit.textContent='×';
quit.addEventListener('click',function(ev){ev.stopPropagation();KN.quit();});
var t=h('b','tcn-t','THE KEEPER\'S NETS'),n=h('span','tcn-n num'),p=h('span','tcn-p num');
bar.appendChild(quit);bar.appendChild(t);bar.appendChild(n);bar.appendChild(p);
var card=h('div','tcn-card');
card.setAttribute('role','status');
var last=h('div','tcn-last'),lv=h('b','tcn-v'),lp=h('span','tcn-pts num'),ll=h('p','tcn-tip');
last.appendChild(lv);last.appendChild(lp);last.appendChild(ll);
var eb=h('p','tcn-eb num'),nm=h('h2','tcn-name'),ln=h('p','tcn-line'),go=h('p','tcn-go','TAP TO GO NOW');
card.appendChild(last);card.appendChild(eb);card.appendChild(nm);card.appendChild(ln);card.appendChild(go);
el.appendChild(bar);el.appendChild(card);
el.addEventListener('click',function(){if(RUN===R&&R.phase==='card')next(R);});
var host=document.getElementById('app')||document.body;
host.appendChild(el);
R.E={el:el,n:n,p:p,card:card,last:last,lv:lv,lp:lp,ll:ll,eb:eb,nm:nm,ln:ln};
}
function paintBar(R){
R.E.n.textContent=Math.min(R.ns.ball+1,R.ns.balls)+'/'+R.ns.balls;
R.E.p.textContent='POINTS '+Math.round(R.ns.points);
}
function showCard(R,fb,note){
var E=R.E,i=R.ns.ball,Rg=LADDER[i];
R.phase='card';
paintBar(R);
E.last.hidden= !fb;
if(fb){
E.last.className='tcn-last tcn-last--'+fb.words.tone;
E.lv.textContent=fb.words.text.replace(/ · /g,' · ');
E.lp.textContent='+'+(Math.round(fb.points*10)/10);
E.ll.textContent=fb.words.line;
}
E.eb.textContent=note||((Rg&&Rg.kind==='stump'?'OFF THE MACHINE · BALL ':'BALL ')+(i+1)+' OF '+R.ns.balls);
E.nm.textContent=Rg?Rg.name:'';
E.ln.textContent=Rg?Rg.line:'';
E.el.classList.add('is-on');
E.el.classList.remove('is-catching');
if(Rg)setScene(R,Rg.kind==='stump');
var k= ++R.cardSeq,s=fb?TUNING.cardS:TUNING.firstCardS;
if(R.timer)clearTimeout(R.timer);
R.timer=later(s*1000,function(){if(RUN===R&&R.phase==='card'&&R.cardSeq===k&& !R.held)next(R);});
}


function castUp(R){
var Ch=TC.Characters,w=W();
if(!Ch|| !w|| !w.scene||typeof THREE==='undefined')return;
try{
var kc=Ch.create(R.who.look||null,{role:'keeper',quality:'low'});
w.scene.add(kc.root);
kc.play('keeper_crouch',{fade:0});
R.keeper=kc;
var look=Ch.randomAppearance?Ch.randomAppearance(41707):null;
var cc=Ch.create(look,{role:'batter',quality:'low',headwear:'cap'});
w.scene.add(cc.root);
cc.play('idle',{fade:0});
R.coach=cc;
}catch(e){report(e,'cast');}
var last=0;
(function tick(t){
if(RUN!==R)return;
var dt=last?Math.min(0.1,(t-last)/1000):0;
last=t;
try{frame(R,dt,t);}catch(e1){report(e1,'frame');}
R.raf=requestAnimationFrame(tick);
})(0);
}

function setScene(R,stump){
var kc=R.keeper,cc=R.coach;
if(kc){
kc.root.visible=true;
kc.root.position.set(STAND.x,0,STAND.z);
kc.faceTowards(STAND.x,0,true);
kc.play('keeper_crouch',{fade:0.1});
try{kc.setHeldBall(false);kc.setExpression('neutral');}catch(e){}
}
if(cc){
var P=TC.Config&&TC.Config.POS;
if(stump){cc.root.position.set(P?P.STRIKER.x: -0.42,0,P?P.STRIKER.z:9.45);cc.faceTowards(10,P?P.STRIKER.z:9.45,true);cc.play('stance',{fade:0.1});}
else{cc.root.position.set(FEED.x,0,FEED.z);cc.faceTowards(STAND.x,STAND.z,true);cc.play('idle',{fade:0.1});}
}
if(stump&& !R.mach){try{if(TC.Modes&&TC.Modes.machine){TC.Modes.machine.show('spin');R.mach=true;}}catch(e2){report(e2,'machine');}}

try{var w=W();if(w&&w.stadium&&w.stadium.stumps){w.stadium.stumps.striker.reset();w.stadium.stumps.striker.group.visible=true;}}catch(e3){}
view(R,stump);
}

function view(R,stump){
var w=W(),d=w&&w.director;
if(!d||typeof THREE==='undefined')return;
var tall=(root.innerHeight||800)>(root.innerWidth||400);

var band=tall?{top:0.1,bottom:0.66}:{top:0.14,bottom:0.9,left:0.0,right:0.56};
try{

if(stump)d.setMode('menu',{focus:vec(0.05,0,10.0),radius:tall?6.8:5.6,azimuthDeg:168,band:band,subjectHeight:1.6},0);
else d.setMode('menu',{focus:vec(0.15,0,9.4),radius:tall?12:10,azimuthDeg:175,band:band,subjectHeight:1.7},0);
}catch(e){report(e,'view');}
}
function frame(R,dt,t){
if(R.keeper&& !(R.phase==='chance'))R.keeper.update(R.freeze?0:dt*(R.st?R.st.rate:1));
if(R.coach)R.coach.update(R.freeze?0:dt*(R.st?R.st.rate:1));
if(R.st)stumpFrame(R,dt,t);
else if(R.mach&&TC.Modes&&TC.Modes.machine){try{TC.Modes.machine.tick(dt,'PRE_BALL');}catch(e){}}
}
function coachHit(R,ch){
var c=R.coach,Ch=TC.Characters;
if(!c)return;
try{
c.faceTowards(ch.ball.catch.x,ch.ball.catch.z,true);
var def=Ch.clipDef?Ch.clipDef('drive_straight'):null,ce=def&&def.events&&typeof def.events.contact==='number'?def.events.contact:0.3;
var introS=TC.CatchMode&&TC.CatchMode.TUNING?TC.CatchMode.TUNING.introS:0.55;
later(Math.max(0,introS-ce)*1000,function(){if(RUN===R&&R.coach===c){try{c.play('drive_straight',{fade:0.05,time:Math.max(0,ce-introS)});}catch(e){}}});
}catch(e2){report(e2,'coach.hit');}
}
function next(R){
if(RUN!==R||(R.phase!=='card'))return;
if(R.timer){clearTimeout(R.timer);R.timer=null;}
var i=R.ns.ball,Rg=LADDER[i];
if(!Rg){end(R,false);return;}
R.E.el.classList.add('is-catching');
if(Rg.kind==='stump'){stumpStart(R,i);return;}
R.phase='chance';
if(R.keeper)R.keeper.root.visible=false;
var ch=chance(i,{keeping:R.ns.keeping,difficultyId:R.ns.difficultyId,name:R.who.name,g:R.who.g});
var seq= ++SEQ;
R.seq=seq;
coachHit(R,ch);
try{
G().playCatch(ch,KN.ballFor(),function(res){if(RUN===R&&R.seq===seq)done(R,res);},{look:R.who.look||null});
var a=Array.isArray(R.auto)?R.auto[i]:R.auto;
if(a&&TC.CatchMode&&TC.CatchMode.autoplay)TC.CatchMode.autoplay(a==='drop'?'drop':a);
}catch(e){report(e,'play');done(R,{caught:false,quality:'missed'});}
}


var PROBE={x:0,y:0,z:0};
function stumpStart(R,i){
var Rg=LADDER[i],ms=null,Kp=TC.Keeper;
try{ms=TC.Modes&&TC.Modes.machine?TC.Modes.machine.state():null;}catch(e){ms=null;}
var P=stumpPath(i,ms?{x:ms.tx,y:ms.ty,z: -9.0}:null),ch=stumpChance({keeping:R.ns.keeping,difficultyId:R.ns.difficultyId,difficulty:Rg.d});
R.phase='stump';
R.st={i:i,P:P,ch:ch,win:Kp?Kp.stumpWindow(ch):120,td: -TUNING.lead,rate:1,slow:Kp&&Kp.TUNE?Kp.TUNE.moment.slow:0.3,
verdict:null,opened:false,charged:false,taken:false,released:false,whip:null,broke:false,cued:false,
doneAt:null,lastReal:nowMs(),z0:R.coach?R.coach.root.position.z:9.45,auto:Array.isArray(R.auto)?R.auto[i]:R.auto};
var w=W();
if(w&&w.ball){try{w.ball.setTrail(false);w.ball.setVisible(false);}catch(e2){}}
}

function stumpTap(R,ms){
var s=R.st;
if(!s||s.verdict||RUN!==R)return;
var tD=s.td+Math.max(-0.05,(num(ms,s.lastReal)-s.lastReal)/1000)*s.rate;
stumpVerdict(R,TC.Keeper.stumpVerdict(s.ch,(tD-s.P.T)*1000/s.slow),Math.max(tD,s.td));
}
function stumpVerdict(R,v,tD){
var s=R.st,M=TC.Keeper.moment,kc=R.keeper,cc=R.coach;
if(!s||s.verdict)return;
s.verdict=v;
if(v.made){
s.whip=Math.max(tD,s.P.T-0.02);
M.ring(null);
M.prompt('BAILS OFF!','','go');
sfx('glove_thud',{volume:0.8});
}else{
M.result({tone:'red',title:'MISSED!',line:TC.Keeper.line(v.quality==='early'||v.quality==='late'?v.quality:'missed',s.i*7+R.ns.ball)});
if(cc){try{cc.play('stretch_back',{fade:0.1});}catch(e){}}
if(kc){try{kc.setExpression('sad');}catch(e2){}}
sfx('crowd_ooh',{intensity:0.5,volume:0.6});
s.doneAt=nowMs()+TUNING.after*1000;
}
}
function stumpFrame(R,dt,tReal){
var s=R.st,P=s.P,Kp=TC.Keeper,M=Kp.moment,w=W(),kc=R.keeper,cc=R.coach;
s.lastReal=nowMs();
if(R.freeze){if(s.doneAt!==null)s.doneAt+=dt*1000;return;}
if(s.doneAt!==null&&s.lastReal>=s.doneAt){stumpDone(R);return;}

var open=P.T-TUNING.open;
s.rate=s.td>=open&&(!s.verdict||s.td<P.T+0.2)?s.slow:1;
s.td+=dt*s.rate;
if(R.mach&&TC.Modes&&TC.Modes.machine){try{TC.Modes.machine.tick(dt,s.td<0?'RUNUP':'DELIVERY');}catch(e){}}

if(s.td>=0&& !s.taken){
if(!s.released){s.released=true;if(w&&w.ball){try{w.ball.setVisible(true);if(w.ball.resetTrail)w.ball.resetTrail();}catch(e1){}}sfx('glove_thud',{volume:0.6,pitch:0.55});}
P.pos(Math.min(s.td,P.T),PROBE);
if(w&&w.ball)w.ball.setPosition(PROBE.x,PROBE.y,PROBE.z);
}

if(!s.charged&&s.td>=P.T-TUNING.charge){
s.charged=true;
if(cc){try{cc.play('charge',{fade:0.08});cc.setExpression('determined');}catch(e2){}}
}
if(cc&&s.charged&& !s.backed){var u=clamp((s.td-(P.T-TUNING.charge))/0.6,0,1);cc.root.position.z=s.z0-1.05*u;}

if(!s.opened&&s.td>=open){
s.opened=true;
var coach=null;
try{coach=Kp.coach('stump');}catch(e3){coach=null;}
M.open({coach:coach,onTap:function(ms){stumpTap(R,ms);}});
}

if(!s.taken&&s.td>=P.T){
s.taken=true;
if(w&&w.ball){try{w.ball.setVisible(false);}catch(e4){}}
if(kc){try{kc.setHeldBall(true);if(!s.whip)kc.play('keeper_catch',{fade:0.05});}catch(e5){}}
sfx('glove_thud',{volume:0.7});
}
if(s.whip!==null&& !s.whipped&&s.td>=s.whip-0.04){
s.whipped=true;
var PT=TC.Config&&TC.Config.PITCH;
if(kc){try{kc.play('keeper_stump',{fade:0.05,reach:{x:0.04,y:(PT?PT.STUMP_HEIGHT:0.711)+0.01,z:(PT?PT.STRIKER_STUMPS_Z:10.06)+0.03},reachHold:0.06});}catch(e6){}}
}
if(s.whip!==null&& !s.broke&&s.td>=s.whip+TUNING.bails){
s.broke=true;
try{if(w&&w.stadium&&w.stadium.stumps)w.stadium.stumps.striker.shatter(vec(0,0,-1),0.45,{hitX:0});}catch(e7){report(e7,'bails');}
sfx('stumps',{intensity:0.5});
M.result({tone:'lime',title:'STUMPED!',line:Kp.line('stumped',s.i*7+R.ns.ball)});
try{if(TC.Achievements&&typeof TC.Achievements.moment==='function')TC.Achievements.moment('knets_stump',{auto: !!s.auto,pro:R.pro});}catch(eA){}
if(cc&& !s.backed){s.backed=true;try{cc.play('stretch_back',{fade:0.1});cc.setExpression('shocked');}catch(e8){}}
if(kc){try{kc.setExpression('happy');}catch(e9){}}
s.doneAt=nowMs()+TUNING.after*1000;
}
if(s.verdict&& !s.verdict.made&&cc)s.backed=true;
if(s.verdict)return;

var PT2=TC.Config&&TC.Config.PITCH,sp=Kp.toScreen(w,0.02,(PT2?PT2.STUMP_HEIGHT:0.711)*0.82,PT2?PT2.STRIKER_STUMPS_Z:10.06);
var span=Kp.TUNE.moment.ringS*s.slow,tau=P.T-s.td;
if(s.opened&&sp){
var core=clamp(0.3*sp.ppm,18,34),r=tau>=0?core+TUNING.ringGrow*clamp(tau/span,0,1):core*Math.max(0.55,1+tau/0.1);
var live=Math.abs(tau)*1000/s.slow<=s.win;
M.ring({on:tau<=span*1.15,x:sp.x,y:sp.y,r:r,core:core,state:live?'live':'wait'});
if(!s.cued&&tau<=span){s.cued=true;M.prompt('NOW!','PRESS AS IT HITS THE GLOVES','go');}
}

if(s.auto&&s.opened&&s.td>=P.T&&s.auto!=='drop'){stumpVerdict(R,Kp.stumpVerdict(s.ch,(s.td-P.T)*1000/s.slow),s.td);return;}

if(s.td>P.T+s.win/1000*s.slow)stumpVerdict(R,Kp.stumpVerdict(s.ch,null),s.td);
}
function stumpDone(R){
var s=R.st,v=s.verdict||{made:false,quality:'missed',deltaMs:null,win:s.win};
R.st=null;
try{TC.Keeper.moment.close(false);}catch(e){report(e,'moment.close');}
done(R,{stump:true,made: !!v.made,quality:v.quality,deltaMs:v.deltaMs,win:v.win});
}

function done(R,res){
R.seq= -1;
var fb=KN.score(R.ns,res||{});
R.lastFb=fb;
if(fb.stars>=3)sfx('star_pop',{volume:0.5});
if(KN.isOver(R.ns)){showCard(R,fb,'THAT IS TEN');R.phase='over';if(R.timer)clearTimeout(R.timer);R.timer=later(TUNING.cardS*1000,function(){if(RUN===R)end(R,false);});return;}
showCard(R,fb);
}
function teardown(R){
if(R.timer){clearTimeout(R.timer);R.timer=null;}
if(R.raf){try{cancelAnimationFrame(R.raf);}catch(e){}}
R.st=null;
try{if(TC.Keeper&&TC.Keeper.moment&&TC.Keeper.moment.isOpen())TC.Keeper.moment.close(true);}catch(e1){report(e1,'moment.off');}
[R.keeper,R.coach].forEach(function(c){
if(!c)return;
try{if(c.root.parent)c.root.parent.remove(c.root);c.dispose();}catch(e2){report(e2,'cast.dispose');}
});
R.keeper=R.coach=null;
if(R.mach){try{TC.Modes.machine.hide();}catch(e3){report(e3,'machine.hide');}R.mach=false;}
try{var w=W();if(w&&w.stadium&&w.stadium.stumps){w.stadium.stumps.striker.reset();w.stadium.stumps.striker.group.visible=R.stumps0;}if(w&&w.ball)w.ball.setVisible(false);}catch(e4){}
if(R.E&&R.E.el&&R.E.el.parentNode)R.E.el.parentNode.removeChild(R.E.el);
try{if(G()&&G().catchStage)G().catchStage(false);}catch(e5){report(e5,'stage.off');}
}
function end(R,quit){
if(RUN!==R)return;
RUN=null;
teardown(R);
var out={drill:KN.drillResult(R.ns),summary:KN.summary(R.ns),session:R.ns,quit: !!quit};
if(typeof R.onEnd==='function'){try{R.onEnd(out);}catch(e){report(e,'onEnd');}}
}


KN.run=function(o){
o=o||{};
if(RUN)KN.quit(true);
var Gm=G();
if(!Gm||typeof Gm.catchStage!=='function'||typeof Gm.playCatch!=='function'|| !TC.CatchMode|| !TC.Keeper||typeof document==='undefined')return false;
var who=null;
try{who=Gm.catchStage(true,{lights:false,view:true});}catch(e){report(e,'stage');who=null;}
if(!who)return false;
var R={ns:KN.create({difficultyId:o.difficultyId,keeping:o.keeping}),who:who,pro: !!o.pro,onEnd:o.onEnd,auto:o.auto||null,
phase:'card',timer:null,cardSeq:0,seq: -1,held:false,keeper:null,coach:null,mach:false,raf:0,st:null};
RUN=R;
try{var w0=W();R.stumps0= !!(w0&&w0.stadium&&w0.stadium.stumps&&w0.stadium.stumps.striker.group.visible);}catch(e1){R.stumps0=false;}
buildLayer(R);
castUp(R);
showCard(R,null);
return true;
};
KN.quit=function(silent){
var R=RUN;
if(!R)return false;
R.seq= -1;
try{if(TC.CatchMode&&TC.CatchMode.isActive&&TC.CatchMode.isActive())TC.CatchMode.cancel();}catch(e){report(e,'cancel');}
if(silent){RUN=null;teardown(R);return true;}
end(R,true);
return true;
};
KN.active=function(){return!!RUN;};
KN.backFirst=function(){if(!RUN)return false;KN.quit();return true;};
KN.hold=function(on){if(RUN){RUN.held= !!on;if(!on&&RUN.phase==='card')next(RUN);}return!!(RUN&&RUN.held);};

KN.freeze=function(on){if(RUN)RUN.freeze= !!on;return!!(RUN&&RUN.freeze);};
KN.autoplay=function(a){if(RUN){RUN.auto=a||null;if(RUN.st)RUN.st.auto=Array.isArray(a)?a[RUN.st.i]:a||null;}return RUN?RUN.auto:null;};
KN.go=function(){if(RUN&&RUN.phase==='card'){next(RUN);return true;}return false;};

KN.skipTo=function(i){
var R=RUN;
if(!R||R.phase!=='card')return false;
R.ns.ball=clamp(i|0,0,LADDER.length-1);
showCard(R,null);
return true;
};
KN.state=function(){
var R=RUN;
if(!R)return{active:false};
return{active:true,phase:R.phase,ball:R.ns.ball,points:R.ns.points,caught:R.ns.caught,last:R.lastFb?R.lastFb.words.text:null,
catching: !!(TC.CatchMode&&TC.CatchMode.isActive&&TC.CatchMode.isActive()),machine: !!R.mach,
stump:R.st?{td:Math.round(R.st.td*1000)/1000,T:R.st.P.T,opened:R.st.opened,verdict:R.st.verdict?R.st.verdict.quality:null}:null,
keeper:R.keeper?{x:Math.round(R.keeper.root.position.x*100)/100,z:Math.round(R.keeper.root.position.z*100)/100,visible: !!R.keeper.root.visible}:null,
coach:R.coach?{z:Math.round(R.coach.root.position.z*100)/100}:null};
};
})(typeof window!=='undefined'?window:this);
