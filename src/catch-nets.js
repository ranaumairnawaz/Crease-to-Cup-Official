



















(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var CN=TC.CatchNets={};

var DRILL={id:'catches',name:'CATCH PRACTICE',desc:'The coach hits ten catches beside the nets: sitters first, the rope last.',
balls:10,bowler:'coach',skills:{catching:1},catches:true};

var COACH={x:10.6,z:1.5,y:1.0};



var LADDER=[
{id:'sitter',name:'A SITTER',line:'Straight to you, nice and high.',kind:'regular',d:0.12,a:6,r:19,elev:48,y:1.5,side:1},
{id:'sitter2',name:'ANOTHER SITTER',line:'Higher this time. Same again.',kind:'regular',d:0.2,a: -14,r:25,elev:58,y:1.6,side: -1},
{id:'regular',name:'A REGULAR CATCH',line:'Chest high, with some pace on it.',kind:'regular',d:0.32,a:22,r:29,elev:36,y:1.4,side:1},
{id:'flat',name:'FLAT AND HARD',line:'A flat one. Less time to read it.',kind:'regular',d:0.46,a: -4,r:23,elev:18,y:1.2,side: -1},
{id:'half',name:'THE HALF-CHANCE',line:'Low and quick, down by your knees.',kind:'regular',d:0.68,a:30,r:21,elev:14,y:0.7,side:1},
{id:'dive_r',name:'A DIVING CATCH',line:'Wide of you. Press DIVE, then CATCH.',kind:'dive',d:0.55,a: -2,r:18,elev:12,y:0.9,side:1},
{id:'dive_l',name:'THE OTHER SIDE',line:'Wide the other way. Press DIVE, then CATCH.',kind:'dive',d:0.62,a:18,r:19,elev:11,y:0.85,side: -1},
{id:'high',name:'A HIGH ONE UNDER LIGHTS',line:'A steepler under the lights. Get under it first.',kind:'running',d:0.5,a:14,r:34,elev:70,y:1.3,side: -1,lights:true},
{id:'rope',name:'A CATCH ON THE ROPE',line:'Catch it, then stop before your boot finds the rope.',kind:'boundary',d:0.5,a: -8,elev:33,y:1.9,lights:true},
{id:'rope2',name:'THE LAST ONE, ON THE ROPE',line:'The rope again, a little harder.',kind:'boundary',d:0.64,a:16,elev:30,y:1.85,lights:true}
];
var TUNING={
perfect:10,good:7,safeGood:8,
rope:3,
near:{touch:3,plain:1.5,way:0},
spilled:2,wrongWay:0,short:0,
catching:60,
ropeR:60,
cardS:2.6,firstCardS:2.2,lightsS:2.4,
ballStars:[2.5,5,8],drillStars:[0.45,0.62,0.8],xp:[5,15,30,45],skillXp:40
};
function NT(){var N=TC.Nets&&TC.Nets.TUNING;return N||TUNING;}
CN.DRILL=DRILL;
CN.LADDER=LADDER;
CN.TUNING=TUNING;
CN.COACH=COACH;

function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function r4(v){return Math.round(v*10000)/10000;}


function catchWinFor(id){
var C=TC.Config,D=C&&C.DIFFICULTY,k=TC.Diff&&typeof TC.Diff.norm==='function'?TC.Diff.norm(id):(D&&D[id]?id:'normal');
var row=D&&D[k];
return r4(clamp(num(row&&row.catchWin,1),0.8,1.6));
}
CN.catchWinFor=catchWinFor;


var GEO={};
function solve(i){
if(GEO[i])return GEO[i];
var R=LADDER[i],Ph=TC.Physics;
var ar=R.a*Math.PI/180,d={x:Math.cos(ar),z:Math.sin(ar)};
var L={x:COACH.x+0.5*d.x,y:COACH.y,z:COACH.z+0.5*d.z};
var dist=R.r;
if(R.kind==='boundary'){
var b=L.x*d.x+L.z*d.z,c=L.x*L.x+L.z*L.z-TUNING.ropeR*TUNING.ropeR;
dist= -b+Math.sqrt(b*b-c);
}
var e=R.elev*Math.PI/180;
function shoot(v){
var launch={pos:{x:L.x,y:L.y,z:L.z},vel:{x:d.x*v*Math.cos(e),y:v*Math.sin(e),z:d.z*v*Math.cos(e)}};
var hit=Ph.simulateHit(launch),p={x:0,y:0,z:0},prev=null;
var apexT=hit.apex?hit.apex.t:0;
for(var t=apexT;t<9;t+=0.005){
hit.sample(t,p);
if(p.y<=R.y){
var h=Math.sqrt((p.x-L.x)*(p.x-L.x)+(p.z-L.z)*(p.z-L.z));
return{launch:launch,hit:hit,t:t,at:{x:p.x,y:p.y,z:p.z},h:h};
}
prev=t;
}
return{launch:launch,hit:hit,t:prev||1,at:{x:p.x,y:p.y,z:p.z},h:999};
}
var lo=5,hi=52,best=null;
for(var k=0;k<26;k++){
var mid=(lo+hi)/2,s=shoot(mid);
best=s;
if(s.h<dist)lo=mid;else hi=mid;
}
var at=best.at;

var fx=COACH.x-at.x,fz=COACH.z-at.z,fl=Math.sqrt(fx*fx+fz*fz)||1,rx= -fz/fl,rz=fx/fl,sg=R.side||1;
var from,to,side=null;
if(R.kind==='regular'){from={x:at.x+rx*1.6*sg,z:at.z+rz*1.6*sg};to={x:at.x+rx*0.5*sg,z:at.z+rz*0.5*sg};}
else if(R.kind==='dive'){
side=sg>0?'R':'L';
from={x:at.x-rx*4.6*sg,z:at.z-rz*4.6*sg};to={x:at.x-rx*2.4*sg,z:at.z-rz*2.4*sg};
}else if(R.kind==='running'){
side=sg>0?'R':'L';
from={x:at.x+rx*12*sg,z:at.z+rz*12*sg};to={x:at.x+rx*0.8*sg,z:at.z+rz*0.8*sg};
}else{
var rr=Math.sqrt(at.x*at.x+at.z*at.z)||1;
from={x:at.x-at.x/rr*3.2,z:at.z-at.z/rr*3.2};to={x:at.x-at.x/rr*0.6,z:at.z-at.z/rr*0.6};
}
var run=Math.sqrt((to.x-from.x)*(to.x-from.x)+(to.z-from.z)*(to.z-from.z));
var ll=Math.sqrt((at.x-L.x)*(at.x-L.x)+(at.z-L.z)*(at.z-L.z))||1;
GEO[i]={launch:best.launch,catchT:best.t,at:at,from:from,to:to,run:run,side:side,
apexY:best.hit.apex?best.hit.apex.y:at.y,apexT:best.hit.apex?best.hit.apex.t:null,
dir:{x:(at.x-L.x)/ll,z:(at.z-L.z)/ll},dist:dist};
return GEO[i];
}

function chance(i,o){
o=o||{};
var R=LADDER[i];
if(!R)return null;
var g=solve(i),cp=function(v){return v?{x:v.x,y:v.y,z:v.z}:v;};
return{
toPlayer:true,practice:true,kind:R.kind,side:g.side,difficulty:R.d,pressure:0,
catching:clamp(num(o.catching,TUNING.catching),1,99),catchWin:catchWinFor(o.difficultyId),engine:'caught',
batter:{id:'coach'},rung:i,


fielder:{id:null,short:'YOU',name:o.name||'You',index:0,position:'practice',label:'CATCH '+(i+1)+' OF '+LADDER.length,g:o.g==='f'?'f':undefined},
ball:{launch:{pos:cp(g.launch.pos),vel:cp(g.launch.vel)},catchT:g.catchT,catch:cp(g.at),from:{x:g.from.x,z:g.from.z},
to:{x:g.to.x,z:g.to.z},run:g.run,speed:18,apexY:g.apexY,apexT:g.apexT,boundary:R.kind==='boundary',
dive:R.kind==='dive',dir:{x:g.dir.x,z:g.dir.z}}
};
}
CN.chance=chance;

CN.ballFor=function(){return{striker:{player:{id:'coach',bat:'R'}}};};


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

function missOf(d,lo,hi){
if(typeof d!=='number'|| !isFinite(d))return null;
if(d>=lo&&d<=hi)return null;
var side=d<lo?'early':'late',off=side==='early'?lo-d:d-hi,b=band(off,(hi-lo)/2);
return{side:side,band:b,text:phrase(side,b)};
}
function goodWords(d){
var S=TC.Shots;
if(S&&typeof S.timingWords==='function')return S.timingWords('good',d);
return d<0?'A TOUCH EARLY':d>0?'A TOUCH LATE':'DEAD ON';
}




function words(res){
res=res||{};
var q=res.quality,win=num(res.windowMs,120),st=res.stay||null,m;
if(res.caught){
var safe=res.kind==='boundary';
var how=q==='perfect'?'PERFECT':'GOOD · '+goodWords(num(res.deltaMs,0));
return{head:safe?'SAFE':'CAUGHT',how:how,text:(safe?'SAFE':'CAUGHT')+' · '+how,tone:'lime',near:null,
line:q==='perfect'?'Clean. That is the timing.':safe?'Held, and inside the rope.':'Held. Press CATCH as the rings meet for a cleaner one.'};
}
if(res.rope||q==='rope'){
m=st&&st.zone&&typeof st.plantS==='number'?missOf(st.plantS*1000,st.zone[0]*1000,st.zone[1]*1000):null;
return{head:'SIX',how:m?'STOPPED '+m.text:'NEVER STOPPED',text:'SIX · '+(m?'STOPPED '+m.text:'NEVER STOPPED'),tone:'amber',near:null,
line:'You held it. Press STOP the moment it lights up.'};
}
if(q==='spilled'){
m=st&&st.zone&&typeof st.plantS==='number'?missOf(st.plantS*1000,st.zone[0]*1000,st.zone[1]*1000):null;
return{head:'SPILLED',how:m?'STOPPED '+m.text:'STOPPED EARLY',text:'SPILLED · '+(m?'STOPPED '+m.text:'STOPPED EARLY'),tone:'red',near:null,
line:'Let the ball in first. Wait for STEADY to pass.'};
}
if(q==='wrong_way')return{head:'DROPPED',how:'DIVED THE WRONG WAY',text:'DROPPED · DIVED THE WRONG WAY',tone:'red',near:null,line:'Swipe towards the arrow.'};
if(q==='short')return{head:'DROPPED',how:'NOT THERE IN TIME',text:'DROPPED · NOT THERE IN TIME',tone:'red',near:null,line:'Drag all the way to the marker, then press CATCH.'};
var d=q==='early'?res.deltaMs:res.lateMs;
m=missOf(d,-win,win);
if(!m)return{head:'DROPPED',how:'NO PRESS',text:'DROPPED · NO PRESS',tone:'red',near:null,line:'Press CATCH when the rings meet.'};
return{head:'DROPPED',how:m.text,text:'DROPPED · '+m.text,tone:'red',near:m.band,
line:m.side==='early'?'Hands went too soon. Wait for the rings to meet.':'Press CATCH as the rings meet, not after.'};
}
CN.words=words;

function pointsOf(res,w){
var T=TUNING;
if(res.caught)return res.kind==='boundary'?(res.quality==='perfect'?T.perfect:T.safeGood):res.quality==='perfect'?T.perfect:T.good;
if(w.head==='SIX')return T.rope;
if(w.head==='SPILLED')return T.spilled;
if(res.quality==='wrong_way')return T.wrongWay;
if(res.quality==='short')return T.short;
return w.near?num(T.near[w.near],0):0;
}


CN.create=function(o){
o=o||{};
return{mode:'catchnets',v:1,drill:DRILL.id,difficultyId:o.difficultyId||'normal',catching:clamp(num(o.catching,TUNING.catching),1,99),
balls:LADDER.length,ball:0,points:0,max:0,caught:0,perfect:0,dropped:0,streak:0,bestStreak:0,log:[]};
};

CN.score=function(ns,res){
res=res||{};
var i=ns.ball,R=LADDER[i]||LADDER[LADDER.length-1],w=words(res),pts=pointsOf(res,w),BS=NT().ballStars||TUNING.ballStars;
pts=clamp(Math.round(pts*10)/10,0,10);
var fb={n:i+1,of:ns.balls,rung:R.id,name:R.name,kind:R.kind,caught: !!res.caught,quality:res.quality||'missed',points:pts,
stars:pts>=BS[2]?3:pts>=BS[1]?2:pts>=BS[0]?1:0,words:w};
ns.ball++;ns.max+=10;ns.points=Math.round((ns.points+pts)*10)/10;
if(res.caught){ns.caught++;ns.streak++;if(ns.streak>ns.bestStreak)ns.bestStreak=ns.streak;if(res.quality==='perfect')ns.perfect++;}
else{ns.dropped++;ns.streak=0;}
ns.log.push({n:fb.n,rung:R.id,caught:fb.caught,q:fb.quality,pts:pts,text:w.text});
return fb;
};
CN.isOver=function(ns){return!!ns&&ns.ball>=ns.balls;};

CN.summary=function(ns){
var pct=ns.max?ns.points/ns.max:0,tips=[];
var grade=pct>=0.85?'A+':pct>=0.75?'A':pct>=0.62?'B':pct>=0.5?'C':pct>=0.38?'D':'E';
var early=0,late=0;
ns.log.forEach(function(l){if(/EARLY/.test(l.text)&& !l.caught)early++;if(/LATE|NO PRESS/.test(l.text)&& !l.caught)late++;});
if(late>early&&late>=2)tips.push('Most drops were late. Press CATCH as the rings meet, not after.');
if(early>late&&early>=2)tips.push('Most drops were early. Let the rings meet before you press.');
if(ns.log.some(function(l){return l.q==='rope'||l.q==='spilled';}))tips.push('On the rope: catch it, wait for STEADY, then STOP! in the lime.');
if(!tips.length)tips.push(ns.caught>=ns.ball-1?'Safe hands. The coach is running out of balls.':'Keep at it. The ring is the same every time.');
return{chances:ns.ball,caught:ns.caught,perfect:ns.perfect,dropped:ns.dropped,points:ns.points,max:ns.max,
pct:Math.round(pct*1000)/1000,grade:grade,bestStreak:ns.bestStreak,tips:tips.slice(0,2)};
};

CN.drillResult=function(ns){
if(!ns)return null;
var N=NT(),S=N.drillStars||TUNING.drillStars,max=DRILL.balls*10,pct=Math.min(1,ns.points/max);
var stars=ns.ball<DRILL.balls?0:pct>=S[2]?3:pct>=S[1]?2:pct>=S[0]?1:0;
return{drill:DRILL.id,name:DRILL.name,balls:ns.ball,score:ns.points,max:max,pct:Math.round(pct*1000)/1000,stars:stars,
passed:stars>=1,xp:(N.xp||TUNING.xp)[stars],skillXp:{catching:Math.round(num(N.skillXp,TUNING.skillXp)*pct)},
complete:ns.ball>=DRILL.balls,practice:false,caught:ns.caught};
};


var RUN=null,SEQ=0;
function G(){return TC.Game||null;}
function report(e,where){try{if(TC.Game&&TC.Game.reportError)TC.Game.reportError(e,'catchnets.'+where);else if(root.console)console.error(e);}catch(e2){}}
function h(tag,cls,text){
var el=document.createElement(tag);
if(cls)el.className=cls;
if(text!==undefined&&text!==null)el.textContent=text;
return el;
}
function later(ms,fn){return setTimeout(fn,ms);}
function sfx(name,o){try{if(TC.Audio&&(!TC.Audio.has||TC.Audio.has(name)))TC.Audio.play(name,o);}catch(e){}}

function buildLayer(R){
var el=h('div','tcn');
el.setAttribute('role','region');
el.setAttribute('aria-label','Catch practice');
var bar=h('div','tcn-bar');
var quit=h('button','tcn-quit');
quit.type='button';
quit.setAttribute('aria-label','End catch practice');
quit.textContent='×';
quit.addEventListener('click',function(ev){ev.stopPropagation();CN.quit();});
var t=h('b','tcn-t','CATCH PRACTICE'),n=h('span','tcn-n num'),p=h('span','tcn-p num');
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
var E=R.E,ns=R.ns;
E.n.textContent=Math.min(ns.ball+1,ns.balls)+'/'+ns.balls;
E.p.textContent='POINTS '+Math.round(ns.points);
}

function showCard(R,fb,note){
var E=R.E,i=R.ns.ball,Rg=LADDER[i];
R.phase='card';
paintBar(R);
E.last.hidden= !fb;
if(fb){
E.last.className='tcn-last tcn-last--'+fb.words.tone;
E.lv.textContent=fb.words.text.replace(/ \u00b7 /g,'\u00a0\u00b7 ');
E.lp.textContent='+'+(Math.round(fb.points*10)/10);
E.ll.textContent=fb.words.line;
}
E.eb.textContent=note||('CHANCE '+(i+1)+' OF '+R.ns.balls);
E.nm.textContent=Rg?Rg.name:'';
E.ln.textContent=Rg?Rg.line:'';
E.el.classList.add('is-on');
E.el.classList.remove('is-catching');
var k= ++R.cardSeq,s=fb?TUNING.cardS:TUNING.firstCardS;
if(R.timer)clearTimeout(R.timer);
R.timer=later(s*1000,function(){if(RUN===R&&R.phase==='card'&&R.cardSeq===k&& !R.held)next(R);});
}

function coachUp(R){
var Ch=TC.Characters,W=null;
try{W=G()&&G().world?G().world():null;}catch(e){W=null;}
if(!Ch|| !W|| !W.scene||typeof THREE==='undefined')return;
try{
var look=Ch.randomAppearance?Ch.randomAppearance(41707):null;
var c=Ch.create(look,{role:'batter',quality:'low',headwear:'cap'});
W.scene.add(c.root);
c.root.position.set(COACH.x,0,COACH.z);
c.faceTowards(COACH.x+10,COACH.z,true);
c.play('idle',{fade:0});
R.coach=c;
var last=0;
(function tick(t){
if(RUN!==R|| !R.coach)return;
var dt=last?Math.min(0.1,(t-last)/1000):0;
last=t;
try{R.coach.update(dt);}catch(e1){}
R.raf=requestAnimationFrame(tick);
})(0);
}catch(e2){report(e2,'coach');R.coach=null;}
}
function coachHit(R,ch){
var c=R.coach,Ch=TC.Characters;
if(!c)return;
try{
var a=ch.ball.dir;
c.faceTowards(COACH.x+a.x*10,COACH.z+a.z*10,true);
var def=Ch.clipDef?Ch.clipDef('drive_straight'):null,ce=def&&def.events&&typeof def.events.contact==='number'?def.events.contact:0.3;
var introS=TC.CatchMode&&TC.CatchMode.TUNING?TC.CatchMode.TUNING.introS:0.55;
var shown=Math.max(0,ch.ball.catchT-(TC.CatchMode&&TC.CatchMode.TUNING?TC.CatchMode.TUNING.showMax:2.6));
if(shown>0.05){c.play('drive_straight',{fade:0,time:ce+0.45});return;}
var wait=Math.max(0,introS-ce);
later(wait*1000,function(){if(RUN===R&&R.coach===c){try{c.play('drive_straight',{fade:0.05,time:Math.max(0,ce-introS)});}catch(e){}}});
}catch(e2){report(e2,'coach.hit');}
}
function next(R){
if(RUN!==R||R.phase==='chance')return;
if(R.timer){clearTimeout(R.timer);R.timer=null;}
var i=R.ns.ball,Rg=LADDER[i];
if(!Rg){end(R,false);return;}

if(Rg.lights&& !R.lit){
R.lit=true;
R.phase='lights';
R.E.eb.textContent='THE LIGHTS ARE ON';
R.E.last.hidden=true;
later(60,function(){
if(RUN!==R)return;
try{G().catchStage(true,{lights:true});}catch(e){report(e,'lights');}
R.phase='card';
showCard(R,null,'UNDER THE LIGHTS · CHANCE '+(i+1)+' OF '+R.ns.balls);
});
return;
}
R.phase='chance';
R.E.el.classList.add('is-catching');
var ch=chance(i,{catching:R.ns.catching,difficultyId:R.ns.difficultyId,name:R.who.name,g:R.who.g});
var seq= ++SEQ;
R.seq=seq;
coachHit(R,ch);
try{
G().playCatch(ch,CN.ballFor(),function(res){if(RUN===R&&R.seq===seq)done(R,res);},{look:R.who.look||null});
var a=Array.isArray(R.auto)?R.auto[i]:R.auto;
if(a&&TC.CatchMode&&TC.CatchMode.autoplay)TC.CatchMode.autoplay(a);
}catch(e){report(e,'play');done(R,{caught:false,quality:'missed'});}
}
function done(R,res){
R.seq= -1;
var fb=CN.score(R.ns,res||{});
R.lastFb=fb;
if(fb.stars>=3)sfx('star_pop',{volume:0.5});
try{if(G()&&G().catchStage)G().catchStage(true,{view:true});}catch(e){report(e,'view');}
if(CN.isOver(R.ns)){showCard(R,fb,'THAT IS TEN');R.phase='over';if(R.timer)clearTimeout(R.timer);R.timer=later(TUNING.cardS*1000,function(){if(RUN===R)end(R,false);});return;}
showCard(R,fb);
}
function teardown(R){
if(R.timer){clearTimeout(R.timer);R.timer=null;}
if(R.raf){try{cancelAnimationFrame(R.raf);}catch(e){}}
if(R.coach){
try{if(R.coach.root.parent)R.coach.root.parent.remove(R.coach.root);R.coach.dispose();}catch(e2){report(e2,'coach.dispose');}
R.coach=null;
}
if(R.E&&R.E.el&&R.E.el.parentNode)R.E.el.parentNode.removeChild(R.E.el);
try{if(G()&&G().catchStage)G().catchStage(false);}catch(e3){report(e3,'stage.off');}
}
function end(R,quit){
if(RUN!==R)return;
RUN=null;
teardown(R);
var out={drill:CN.drillResult(R.ns),summary:CN.summary(R.ns),session:R.ns,quit: !!quit};
if(typeof R.onEnd==='function'){try{R.onEnd(out);}catch(e){report(e,'onEnd');}}
}


CN.run=function(o){
o=o||{};
if(RUN)CN.quit(true);
var Gm=G();
if(!Gm||typeof Gm.catchStage!=='function'||typeof Gm.playCatch!=='function'|| !TC.CatchMode||typeof document==='undefined')return false;
var who=null;
try{who=Gm.catchStage(true,{lights:false,view:true});}catch(e){report(e,'stage');who=null;}
if(!who)return false;
var R={ns:CN.create({difficultyId:o.difficultyId,catching:o.catching}),who:who,pro: !!o.pro,onEnd:o.onEnd,auto:o.auto||null,
phase:'card',lit:false,timer:null,cardSeq:0,seq: -1,held:false,coach:null,raf:0};
RUN=R;
buildLayer(R);
coachUp(R);
showCard(R,null);
return true;
};

CN.quit=function(silent){
var R=RUN;
if(!R)return false;
R.seq= -1;
try{if(TC.CatchMode&&TC.CatchMode.isActive&&TC.CatchMode.isActive())TC.CatchMode.cancel();}catch(e){report(e,'cancel');}
if(silent){RUN=null;teardown(R);return true;}
end(R,true);
return true;
};
CN.active=function(){return!!RUN;};
CN.backFirst=function(){if(!RUN)return false;CN.quit();return true;};
CN.hold=function(on){if(RUN){RUN.held= !!on;if(!on&&RUN.phase==='card')next(RUN);}return!!(RUN&&RUN.held);};
CN.autoplay=function(a){if(RUN)RUN.auto=a||null;return RUN?RUN.auto:null;};
CN.go=function(){if(RUN&&RUN.phase==='card'){next(RUN);return true;}return false;};
CN.state=function(){
var R=RUN;
if(!R)return{active:false};
return{active:true,phase:R.phase,chance:R.ns.ball,lit:R.lit,points:R.ns.points,caught:R.ns.caught,last:R.lastFb?R.lastFb.words.text:null,
catching: !!(TC.CatchMode&&TC.CatchMode.isActive&&TC.CatchMode.isActive()),
coach:R.coach?{headwear:R.coach.headwear,x:Math.round(R.coach.root.position.x*10)/10,z:Math.round(R.coach.root.position.z*10)/10,visible: !!R.coach.root.visible}:null};
};
})(typeof window!=='undefined'?window:this);
