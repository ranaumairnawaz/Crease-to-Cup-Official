























(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var CB=TC.CallBack={};
var MAX_BALLS=18,GUIDED=3,KEY='tonk.callback.v1',ARM_MS=600;
var SCHEME_BLOCK={normal:'tap',swipe:'swipe',advanced:'aim'};

function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function isObj(v){return!!v&&typeof v==='object'&& !Array.isArray(v);}
function copy(o){var r={},k;for(k in o)if(Object.prototype.hasOwnProperty.call(o,k))r[k]=o[k];return r;}
function emit(name,o){try{if(TC.Events&&typeof TC.Events.emit==='function')TC.Events.emit('callback:'+name,o);}catch(e){}}


function mark(){try{var r=TC.Util.store.get(KEY,null);return isObj(r)?r:{};}catch(e){return{};}}
function markSet(k){try{var r=mark();if(r[k])return;r[k]=1;TC.Util.store.set(KEY,r);}catch(e){}}



function first(p,env){
if(!p||p.cheat||p.legacy|| !p.stats||num(p.stats.matches,0)>0)return false;
var m=mark(),i,j,k;
if(m.used||m.played)return false;
env=env||{};
var slots=env.slots;
if(!slots){try{slots=TC.Pro.slots();}catch(e){slots=[];}}
for(i=0;slots&&i<slots.length;i++){
var s=slots[i];
if(!s)continue;
if(s.card&&num(s.card.matches,0)>0)return false;
for(j=0;s.backups&&j<s.backups.length;j++)if(num(s.backups[j].matches,0)>0)return false;
}
var seen=env.seen;
if(!seen){try{seen=JSON.parse((TC.Saves&&TC.Saves.getItem?TC.Saves:root.localStorage).getItem('tonk.analytics.v1')||'null');}catch(e2){seen=null;}}
if(isObj(seen))for(k in seen)if(k.indexOf('pro:')===0&&isObj(seen[k])&&num(seen[k].m,0)>0)return false;
return true;
}

function arm(fm){
if(!fm||fm.callBack||fm.result||fm.so||fm.exhibition)return false;
fm.callBack={v:1,st:'armed',left:0};
return true;
}


function innOf(fm){return fm&&fm.innings?fm.innings[fm.current]||null:null;}
function isHim(fm,b){return!!(b&&b.player&&b.player.id===fm.playerId);}
function himOf(fm,inn){for(var i=0;inn&&inn.batters&&i<inn.batters.length;i++)if(isHim(fm,inn.batters[i]))return inn.batters[i];return null;}
function striker(inn){return inn&&inn.batters?inn.batters[inn.strikerIdx]||null:null;}


var OK_NOBALL=['run_out','obstructing','hit_twice'],OK_WIDE=['run_out','stumped','hit_wicket','obstructing'];
function takes(inn,br){
var dm=br&&br.dismissal&&br.dismissal.how?br.dismissal:null,ex=br&&br.extrasType;
if(!dm)return null;
if(inn.freeHit||ex==='noball'){if(OK_NOBALL.indexOf(dm.how)<0)return null;}
else if(ex==='wide'&&OK_WIDE.indexOf(dm.how)<0)return null;
return dm.how==='run_out'&&dm.nonStriker?'non':'striker';
}


function strip(br,kind,dm){
var r=copy(br),T=TC.Match;
r.dismissal=null;
delete r.playerRunOut;
if(dm.how!=='run_out'){r.runs=0;r.boundary=null;}
if(r.callout!==undefined&&T&&typeof T.calloutFor==='function')r.callout=T.calloutFor(r);
r.callBack={kind:kind,how:String(dm.how),ns: !!(dm.how==='run_out'&&dm.nonStriker)};
return r;
}

function goesOn(inn,r){
var legal= !r.extrasType&&r.legal!==false;
var runs=(r.extrasType==='wide'?0:num(r.runs,0))+(r.extrasType?Math.max(1,num(r.extras,1)):0)+num(r.byes,0);
if(inn.oversLimit>0&&isFinite(inn.oversLimit)&&inn.balls+(legal?1:0)>=inn.oversLimit*6)return false;
return!(num(inn.target,0)>0&&inn.runs+runs>=inn.target);
}


function due(fm,br,o){
var C=fm&&fm.callBack,inn=innOf(fm),sim= !!(o&&o.sim);
if(!C|| !br|| !inn||inn.status!=='in_progress'||fm.result||C.st==='done')return null;
if(br.callBack)return br.callBack;
var who=takes(inn,br);
if(!who||sim)return null;
var s=striker(inn),out=who==='non'?inn.batters[inn.nonStrikerIdx]:s,dm=br.dismissal,his=isHim(fm,out);
if(C.st==='armed'){
if(!his)return null;
if(num(out.balls,0)+(who==='striker'&&br.extrasType!=='wide'?1:0)>MAX_BALLS)return null;
return goesOn(inn,strip(br,'call',dm))?{kind:'call',how:String(dm.how),ns:who==='non'}:null;
}

if(C.left>0&&C.inn===fm.current&&(his||isHim(fm,s)))return{kind:'safe',how:String(dm.how),ns:who==='non'};
return null;
}
function fix(fm,br,o){
var d=br&&br.dismissal?due(fm,br,o):null;
return d?strip(br,d.kind,br.dismissal):br;
}

function before(fm){
if(!fm|| !fm.callBack||fm.callBack.st==='done')return null;
return{inn:fm.current,faced:isHim(fm,striker(innOf(fm)))};
}

function applied(fm,br,was){
var C=fm&&fm.callBack;
if(!C|| !was|| !br)return;
var inn=fm.innings[was.inn],him=himOf(fm,inn),tag=br.callBack;
if(C.st==='armed'){
if(!tag||tag.kind!=='call')return;
C.st='due';C.left=GUIDED;C.inn=was.inn;C.after=0;
C.how=tag.how;C.runs=him?num(him.runs,0):0;C.balls=him?num(him.balls,0):0;
markSet('used');
}else if(was.faced&&C.inn===was.inn&&br.extrasType!=='wide'){
C.after=num(C.after,0)+1;
if(C.left>0)C.left-=1;
}
if(fm.current!==was.inn||fm.result|| !him||him.out||inn.status!=='in_progress')finish(fm);
}

function finish(fm){
var C=fm&&fm.callBack;
if(!C||C.st==='done')return;
var used=C.inn!==undefined,him=used?himOf(fm,fm.innings[C.inn]):null;
C.st='done';C.left=0;
if(used)emit('end',{how:C.how,faced:num(C.after,0),runs:him?Math.max(0,num(him.runs,0)-num(C.runs,0)):0,out: !!(him&&him.out)});
}

function live(fm){
var C=fm&&fm.callBack;
if(!C||C.st==='done'||C.st==='armed')return null;
var him=himOf(fm,innOf(fm));
if(fm.result||C.inn!==fm.current|| !him||him.out){finish(fm);return null;}
return C;
}
function pending(fm){var C=live(fm);return!!C&&C.st==='due';}
function answered(fm){var C=fm&&fm.callBack;if(!C||C.st!=='due')return;C.st='on';emit('back',{how:C.how});}
function guided(fm){var C=live(fm);return!!C&&C.left>0&&isHim(fm,striker(innOf(fm)));}





var BALLS=[
{aim:'off',line:'off',lineX:0.2,length:'full',speedScale:0.84},
{aim:'leg',line:'leg',lineX: -0.18,length:'full',speedScale:0.88},
{aim:'off',line:'middle',lineX:0.05,length:'full',speedScale:0.92}
];
var SAY={
tap:[
{say:'THIS BALL STOPS. THEN TAP OFF.',keys:'THIS BALL STOPS. THEN PRESS \u2192.',glow:['off']},
{say:'AT YOUR PADS. TAP LEG WHEN IT STOPS.',keys:'AT YOUR PADS. PRESS \u2190 WHEN IT STOPS.',glow:['leg']},
{say:'LAST ONE. TAP LOFT FIRST FOR A SIX.',keys:'LAST ONE. HOLD SHIFT FOR A SIX.',glow:['loft'],loft:true}
],
swipe:[
{say:'THIS BALL STOPS. SWIPE TO THE OFF SIDE.',glow:null},
{say:'AT YOUR PADS. SWIPE TO THE LEG SIDE.',glow:null},
{say:'LAST ONE. SWIPE WHERE YOU LIKE.',glow:null}
],
aim:[
{say:'STICK TO OFF, THEN PLAY.',glow:['stick','play']},
{say:'STICK TO LEG, THEN PLAY.',glow:['stick','play']},
{say:'AIM ANYWHERE, THEN PLAY.',glow:['stick','play']}
]
};

function index(fm){return guided(fm)?Math.max(0,Math.min(GUIDED-1,GUIDED-fm.callBack.left)): -1;}

function step(fm,scheme){
var i=index(fm);
if(i<0)return null;
var block=SCHEME_BLOCK[scheme]||'tap',s=copy(SAY[block][i]),b=BALLS[i];
s.id='cb-'+(i+1);s.aim=b.aim;s.line=b.line;s.length=b.length;s.speedScale=b.speedScale;
s.now=true;s.hold=true;s.help='hold';s.name=true;
return{block:block,i:i,step:s};
}

function ball(fm,plan){
var i=index(fm);
if(i<0|| !plan)return plan;
var b=BALLS[i],r=copy(plan);
r.plan='stock';
r.opts={line:b.line,lineX:b.lineX,length:b.length,variation:'stock',speedScale:b.speedScale,allowExtras:false};
delete r.uneven;
return r;
}


var HOW={bowled:'BOWLED',played_on:'BOWLED',lbw:'LBW',caught:'CAUGHT',caught_behind:'CAUGHT BEHIND',stumped:'STUMPED',run_out:'RUN OUT',hit_wicket:'HIT WICKET'};

function captain(fm){
var C=fm&&fm.callBack,inn=fm&&fm.innings?fm.innings[C&&C.inn!==undefined?C.inn:fm.current]:null;
var t=inn&&fm.teams?fm.teams[inn.bowlingSide]:null,i,p;
for(i=0;t&&t.players&&i<t.players.length;i++){p=t.players[i];if(p&&p.captain&&p.id!==fm.playerId)return calm(p);}
return'';
}

function calm(p){
var s=String(p.short||''),n=String(p.name||''),i=s?n.toUpperCase().lastIndexOf(s.toUpperCase()): -1;
return i>=0?n.slice(i,i+s.length):n||s;
}
function words(fm){
var C=fm.callBack||{},inn=fm.innings[C.inn!==undefined?C.inn:fm.current],cap=captain(fm),left=GUIDED;
if(inn&&inn.oversLimit>0&&isFinite(inn.oversLimit))left=Math.min(GUIDED,Math.max(1,inn.oversLimit*6-inn.balls));
return{
tab:'NOT OUT',title:'YOU\u2019RE CALLED BACK',
strap:(HOW[C.how]||'OUT')+' FOR '+num(C.runs,0),
line:(cap?'Their captain, '+cap+',':'Their captain')+' feels bad. It\u2019s your first match, so you can carry on batting.',
next:left===1?'The next ball will stop and wait for you to play the shot.':'The next '+(left===2?'two':'three')+' balls will stop and wait for you to play the shot.',
go:'BAT ON',
log:'Called back. Their captain felt bad about it.'
};
}


var UI={el:null,done:null,at:0,ax:null};
function h(tag,cls,text){var e=root.document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;}


function open(o){
if(!root.document||UI.el|| !o|| !o.fm)return false;
var host=root.document.getElementById('ui-root')||root.document.body;
if(!host)return false;
var C=o.fm.callBack||{},w=words(o.fm),layer=h('div','tc-ui clb-layer'),modal=h('div','clb-modal'),card=h('div','clb-card is-arming');
card.setAttribute('role','dialog');
card.setAttribute('aria-modal','true');
card.setAttribute('aria-labelledby','clb-title');
var tab=h('div','clb-tab');
tab.appendChild(h('span','',w.tab));
var title=h('h3','clb-title',w.title);
title.id='clb-title';
var go=h('button','btn btn-primary btn-block clb-go',w.go);
go.type='button';
[tab,title,h('p','clb-strap num',w.strap),h('p','clb-line',w.line),h('p','clb-next',w.next),go].forEach(function(n){card.appendChild(n);});
modal.appendChild(card);
layer.appendChild(modal);
host.appendChild(layer);
UI.el=layer;UI.done=typeof o.onDone==='function'?o.onDone:null;UI.at=Infinity;


var drawn=function(){
if(UI.el!==layer||UI.at!==Infinity)return;
UI.at=Date.now()+ARM_MS;
setTimeout(function(){card.classList.remove('is-arming');},ARM_MS);
};
if(typeof root.requestAnimationFrame==='function'){
root.requestAnimationFrame(function(){root.requestAnimationFrame(drawn);});
setTimeout(drawn,1000);
}else drawn();
go.addEventListener('click',function(ev){if(ev)ev.stopPropagation();back();});
modal.addEventListener('pointerdown',function(ev){ev.stopPropagation();});
modal.addEventListener('click',function(ev){ev.stopPropagation();});
void layer.offsetWidth;
layer.classList.add('is-in');
try{root.document.documentElement.classList.add('clb-up');}catch(e){}
if(TC.A11y&&typeof TC.A11y.dialog==='function'){try{UI.ax=TC.A11y.dialog(card,{wrap:layer});}catch(e2){UI.ax=null;}}
try{TC.Audio.play('ui_swish');}catch(e3){}
emit('shown',{how:C.how,balls:num(C.balls,0),runs:num(C.runs,0)});
return true;
}
function isOpen(){return!!UI.el;}

function back(){
if(!UI.el||Date.now()<UI.at)return false;
try{TC.Audio.play('ui_tap');}catch(e){}
close(true);
return true;
}

function close(ok){
var el=UI.el,cb=UI.done,ax=UI.ax;
if(!el)return;
UI.el=null;UI.done=null;UI.ax=null;
try{root.document.documentElement.classList.remove('clb-up');}catch(e){}
if(ax&&typeof ax.close==='function'){try{ax.close();}catch(e2){}}
el.classList.remove('is-in');
el.classList.add('is-leaving');
setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el);},200);
if(ok&&cb)cb();
}


if(TC.Events&&typeof TC.Events.on==='function')TC.Events.on('pro:match',function(p,fm){markSet('played');if(fm&&fm.callBack)finish(fm);});

CB.MAX_BALLS=MAX_BALLS;CB.GUIDED=GUIDED;CB.KEY=KEY;CB.BALLS=BALLS;CB.SAY=SAY;CB.ARM_MS=ARM_MS;
CB.first=first;CB.arm=arm;CB.due=due;CB.fix=fix;CB.before=before;CB.applied=applied;CB.finish=finish;
CB.pending=pending;CB.answered=answered;CB.guided=guided;CB.step=step;CB.ball=ball;CB.words=words;CB.captain=captain;
CB.open=open;CB.isOpen=isOpen;CB.back=back;CB.close=close;
})(typeof window!=='undefined'?window:globalThis);
