






























(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var CL=TC.CatchLesson={};

var KEY='tonk.catch.lesson.v1';
var MAX_RETRY=1;


var STEPS=[
{id:'straight',from:'catch',rung:0,name:'STRAIGHT AT YOU',line:'PRESS CATCH WHEN THE RINGS MEET',guide:{tap:true}},
{id:'dive',from:'catch',rung:5,name:'A DIVE',line:'PRESS DIVE, THEN CATCH WHEN THE RINGS MEET',guide:{swipe:true,hand:true}},
{id:'edge',from:'keeper',rung:1,name:'AN EDGE',line:'EDGES COME FAST: PRESS CATCH WHEN THE RINGS MEET',guide:null}
];
var WORDS={
title:'CATCHING',skip:'SKIP',again:'ONE MORE GO',go:'TAP TO GO NOW',
endHead:'THAT IS CATCHING',endName:'PRACTISE MORE',endLine:'NETS \u203a CATCH PRACTICE. It is in TUTORIAL too.',endGo:'TAP TO CARRY ON'
};
var TUNING={cardMin:2.5,cardBase:1.5,cardWord:0.3,endS:6,keeping:60,catching:60};
CL.KEY=KEY;
CL.STEPS=STEPS;
CL.MAX_RETRY=MAX_RETRY;
CL.WORDS=WORDS;
CL.TUNING=TUNING;

function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function store(){var U=TC.Util;return U&&U.store?U.store:null;}



function rec(){
var st=store(),r=null;
try{r=st?st.get(KEY,null):null;}catch(e){r=null;}
if(!r||typeof r!=='object')r={};
return{v:1,lesson:r.lesson==='later'||r.lesson==='skipped'||r.lesson==='done'?r.lesson:null,dive:r.dive?1:0,at:num(r.at,0)};
}

function save(patch){
var r=rec(),k;
for(k in patch)if(Object.prototype.hasOwnProperty.call(patch,k))r[k]=patch[k];
r.at=Date.now();
try{var st=store();if(st)st.set(KEY,r);}catch(e){}
return r;
}
CL.rec=rec;
CL.save=save;

CL.wantOffer=function(){return rec().lesson===null;};

CL.learnRow=function(){return rec().lesson!=='done';};


CL.diveSeen=function(){return!!(TC.FieldButton&&TC.FieldButton.seen('dive'));};
CL.markDive=function(){return!!(TC.FieldButton&&TC.FieldButton.mark('dive'));};

CL.mark=function(state){
if(state!=='later'&&state!=='skipped'&&state!=='done')return rec();
var r=rec();
if(r.lesson==='done'&&state!=='done')return r;
return save({lesson:state});
};



CL.create=function(){return{i:0,tries:STEPS.map(function(){return 0;}),log:[],caught:0,done:false};};

function words(res){
var CN=TC.CatchNets;
if(CN&&typeof CN.words==='function')return CN.words(res||{});
var c= !!(res&&res.caught);
return{head:c?'CAUGHT':'DROPPED',how:'',text:c?'CAUGHT':'DROPPED',tone:c?'lime':'red',line:''};
}
CL.words=words;





CL.record=function(ls,res){
res=res||{};
var i=ls.i,st=STEPS[i];
if(!st||ls.done)return{retry:false,done:true,i:ls.i,caught:false,words:words(res)};
ls.tries[i]++;
var caught=res.caught===true,played=res.caught===true||res.caught===false,w=words(res);
ls.log.push({id:st.id,try:ls.tries[i],caught:caught,q:res.quality||'missed',text:w.text});
if(caught)ls.caught++;
var retry=played&& !caught&&ls.tries[i]<=MAX_RETRY;
if(!retry)ls.i++;
ls.done=ls.i>=STEPS.length;
return{retry:retry,done:ls.done,i:ls.i,caught:caught,words:w};
};

function readS(text){
var n=String(text||'').split(/\s+/).filter(function(w){return!!w;}).length;
return Math.max(TUNING.cardMin,TUNING.cardBase+TUNING.cardWord*n);
}
CL.readS=readS;


CL.chance=function(i,o){
o=o||{};
var st=STEPS[i],src=st?(st.from==='keeper'?TC.KeeperNets:TC.CatchNets):null;
if(!src||typeof src.chance!=='function')return null;
var ch=src.chance(st.rung,{catching:num(o.catching,TUNING.catching),keeping:num(o.keeping,TUNING.keeping),difficultyId:o.difficultyId||'normal',name:o.name,g:o.g});
if(!ch)return null;
ch.lesson=st.id;
ch.guide=st.guide?{swipe: !!st.guide.swipe,tap: !!st.guide.tap,hand: !!st.guide.hand}:null;
if(ch.fielder)ch.fielder.label='CATCH '+(i+1)+' OF '+STEPS.length;
return ch;
};


var RUN=null,SEQ=0;
function G(){return TC.Game||null;}
function W(){try{return G()&&G().world?G().world():null;}catch(e){return null;}}
function report(e,where){try{if(TC.Game&&TC.Game.reportError)TC.Game.reportError(e,'catchlesson.'+where);else if(root.console)console.error(e);}catch(e2){}}
function h(tag,cls,text){
var el=document.createElement(tag);
if(cls)el.className=cls;
if(text!==undefined&&text!==null)el.textContent=text;
return el;
}
function later(ms,fn){return setTimeout(fn,ms);}


function buildLayer(R){
var el=h('div','tcn tcn--lesson');
el.setAttribute('role','region');
el.setAttribute('aria-label','The catching lesson');
var bar=h('div','tcn-bar');
var skip=h('button','tcn-quit tcn-skip',WORDS.skip);
skip.type='button';
skip.setAttribute('data-fid','cl-skip');
skip.setAttribute('aria-label','Skip the catching lesson');
skip.addEventListener('click',function(ev){ev.stopPropagation();CL.skip();});
var t=h('b','tcn-t',WORDS.title),n=h('span','tcn-n num');
bar.appendChild(skip);bar.appendChild(t);bar.appendChild(n);
var card=h('div','tcn-card');
card.setAttribute('role','status');
var last=h('div','tcn-last'),lv=h('b','tcn-v'),ll=h('p','tcn-tip');
last.appendChild(lv);last.appendChild(ll);
var eb=h('p','tcn-eb num'),nm=h('h2','tcn-name'),ln=h('p','tcn-line'),go=h('p','tcn-go',WORDS.go);
card.appendChild(last);card.appendChild(eb);card.appendChild(nm);card.appendChild(ln);card.appendChild(go);
el.appendChild(bar);el.appendChild(card);
el.addEventListener('click',function(){
if(RUN!==R)return;
if(R.phase==='card')next(R);
else if(R.phase==='end')end(R,false);
});
var host=document.getElementById('app')||document.body;
host.appendChild(el);
R.E={el:el,n:n,card:card,last:last,lv:lv,ll:ll,eb:eb,nm:nm,ln:ln,go:go,skip:skip};
}

function showCard(R,fb,retry){
var E=R.E,i=R.ls.i,st=STEPS[i];
R.phase='card';
E.n.textContent=Math.min(i+1,STEPS.length)+'/'+STEPS.length;
E.last.hidden= !fb;
if(fb){
E.last.className='tcn-last tcn-last--'+fb.words.tone;
E.lv.textContent=fb.words.text.replace(/ · /g,' · ');
E.ll.textContent=fb.words.line;
}
E.eb.textContent=retry?WORDS.again:'CATCH '+(i+1)+' OF '+STEPS.length;
E.nm.textContent=st?st.name:'';
E.ln.textContent=st?st.line:'';
E.go.textContent=WORDS.go;
E.el.classList.add('is-on');
E.el.classList.remove('is-catching');
if(st)setScene(R,st.from==='keeper');
var k= ++R.cardSeq,s=readS((st?st.line:'')+(fb?' '+fb.words.line:''));
if(R.timer)clearTimeout(R.timer);
R.timer=later(s*1000,function(){if(RUN===R&&R.phase==='card'&&R.cardSeq===k&& !R.held)next(R);});
}

function showEnd(R,fb){
var E=R.E;
R.phase='end';
E.n.textContent=STEPS.length+'/'+STEPS.length;
E.last.hidden= !fb;
if(fb){
E.last.className='tcn-last tcn-last--'+fb.words.tone;
E.lv.textContent=fb.words.text.replace(/ · /g,' · ');
E.ll.textContent=fb.words.line;
}
E.eb.textContent=WORDS.endHead;
E.nm.textContent=WORDS.endName;
E.ln.textContent=WORDS.endLine;
E.go.textContent=WORDS.endGo;
E.skip.hidden=true;
E.el.classList.add('is-on');
E.el.classList.remove('is-catching');
var k= ++R.cardSeq;
if(R.timer)clearTimeout(R.timer);
R.timer=later(TUNING.endS*1000,function(){if(RUN===R&&R.phase==='end'&&R.cardSeq===k&& !R.held)end(R,false);});
}


function cast(R){
var Ch=TC.Characters,w=W();
if(!Ch|| !w|| !w.scene||typeof THREE==='undefined')return;
try{
var look=Ch.randomAppearance?Ch.randomAppearance(41707):null;
var cc=Ch.create(look,{role:'batter',quality:'low',headwear:'cap'});
w.scene.add(cc.root);
cc.play('idle',{fade:0});
R.coach=cc;
}catch(e){report(e,'cast');R.coach=null;}
var lastT=0;
(function tick(t){
if(RUN!==R)return;
var dt=lastT?Math.min(0.1,(t-lastT)/1000):0;
lastT=t;
try{if(R.coach)R.coach.update(dt);if(R.keeper&&R.phase!=='chance')R.keeper.update(dt);}catch(e1){}
R.raf=requestAnimationFrame(tick);
})(0);
}

function setScene(R,keeper){
var cc=R.coach,CN=TC.CatchNets,KN=TC.KeeperNets,w=W();
if(!keeper){
if(cc&&CN){cc.root.position.set(CN.COACH.x,0,CN.COACH.z);cc.faceTowards(CN.COACH.x+10,CN.COACH.z,true);}
if(R.keeper)R.keeper.root.visible=false;
if(R.keeperView){R.keeperView=false;try{G().catchStage(true,{view:true});}catch(e){report(e,'view');}}
return;
}
if(!KN)return;
if(cc){cc.root.position.set(KN.FEED.x,0,KN.FEED.z);cc.faceTowards(KN.STAND.x,KN.STAND.z,true);try{cc.play('idle',{fade:0.1});}catch(e0){}}

if(!R.keeper&&TC.Characters&&w&&w.scene){
try{R.keeper=TC.Characters.create(R.who.look||null,{role:'keeper',quality:'low'});w.scene.add(R.keeper.root);}catch(e1){report(e1,'keeper');R.keeper=null;}
}
if(R.keeper){
R.keeper.root.visible=true;
R.keeper.root.position.set(KN.STAND.x,0,KN.STAND.z);
R.keeper.faceTowards(KN.STAND.x,0,true);
try{R.keeper.play('keeper_crouch',{fade:0.1});R.keeper.setHeldBall(false);}catch(e2){}
}
try{
if(w&&w.stadium&&w.stadium.stumps){
if(R.stumps0===null)R.stumps0= !!w.stadium.stumps.striker.group.visible;
w.stadium.stumps.striker.reset();w.stadium.stumps.striker.group.visible=true;
}
}catch(e3){}

var d=w&&w.director;
if(d&&typeof THREE!=='undefined'){
var tall=(root.innerHeight||800)>(root.innerWidth||400);
var band=tall?{top:0.1,bottom:0.66}:{top:0.14,bottom:0.9,left:0.0,right:0.56};
try{d.setMode('menu',{focus:new THREE.Vector3(0.15,0,9.4),radius:tall?12:10,azimuthDeg:175,band:band,subjectHeight:1.7},0);}catch(e4){report(e4,'view.keeper');}
R.keeperView=true;
}
}

function coachHit(R,ch,keeper){
var c=R.coach,Ch=TC.Characters,CN=TC.CatchNets;
if(!c|| !Ch)return;
try{
if(keeper)c.faceTowards(ch.ball.catch.x,ch.ball.catch.z,true);
else{var a=ch.ball.dir;c.faceTowards(CN.COACH.x+a.x*10,CN.COACH.z+a.z*10,true);}
var def=Ch.clipDef?Ch.clipDef('drive_straight'):null,ce=def&&def.events&&typeof def.events.contact==='number'?def.events.contact:0.3;
var introS=TC.CatchMode&&TC.CatchMode.TUNING?TC.CatchMode.TUNING.introS:0.55;
var shown=keeper?0:Math.max(0,ch.ball.catchT-(TC.CatchMode&&TC.CatchMode.TUNING?TC.CatchMode.TUNING.showMax:2.6));
if(shown>0.05){c.play('drive_straight',{fade:0,time:ce+0.45});return;}
later(Math.max(0,introS-ce)*1000,function(){if(RUN===R&&R.coach===c){try{c.play('drive_straight',{fade:0.05,time:Math.max(0,ce-introS)});}catch(e){}}});
}catch(e2){report(e2,'coach.hit');}
}
function next(R){
if(RUN!==R||R.phase!=='card')return;
if(R.timer){clearTimeout(R.timer);R.timer=null;}
var i=R.ls.i,st=STEPS[i];
if(!st){showEnd(R,null);return;}
var ch=CL.chance(i,{catching:R.catching,keeping:R.keeping,difficultyId:R.difficultyId,name:R.who.name,g:R.who.g});
if(!ch){done(R,{caught:null,quality:'auto',auto:true});return;}
R.phase='chance';
R.E.el.classList.add('is-catching');
var keeper=st.from==='keeper';
if(keeper&&R.keeper)R.keeper.root.visible=false;
var seq= ++SEQ;
R.seq=seq;
coachHit(R,ch,keeper);
var src=keeper?TC.KeeperNets:TC.CatchNets;
try{
G().playCatch(ch,src.ballFor(),function(res){if(RUN===R&&R.seq===seq)done(R,res);},{look:R.who.look||null});
var a=Array.isArray(R.auto)?R.auto[R.tries++]:R.auto;
if(a&&TC.CatchMode&&TC.CatchMode.autoplay)TC.CatchMode.autoplay(a);
}catch(e){report(e,'play');done(R,{caught:null,quality:'auto',auto:true});}
}
function done(R,res){
R.seq= -1;
var r=CL.record(R.ls,res||{});
R.lastFb=r;
var keeperNext= !r.done&&STEPS[r.i]&&STEPS[r.i].from==='keeper';
if(!keeperNext){try{if(G()&&G().catchStage)G().catchStage(true,{view:true});}catch(e){report(e,'view');}R.keeperView=false;}
if(r.done){showEnd(R,r);return;}
showCard(R,r,r.retry);
}
function teardown(R){
if(R.timer){clearTimeout(R.timer);R.timer=null;}
if(R.raf){try{cancelAnimationFrame(R.raf);}catch(e){}}
[R.coach,R.keeper].forEach(function(c){
if(!c)return;
try{if(c.root.parent)c.root.parent.remove(c.root);c.dispose();}catch(e2){report(e2,'cast.dispose');}
});
R.coach=R.keeper=null;
try{var w=W();if(R.stumps0!==null&&w&&w.stadium&&w.stadium.stumps){w.stadium.stumps.striker.reset();w.stadium.stumps.striker.group.visible=R.stumps0;}}catch(e3){}
if(R.E&&R.E.el&&R.E.el.parentNode)R.E.el.parentNode.removeChild(R.E.el);
try{if(G()&&G().catchStage)G().catchStage(false);}catch(e4){report(e4,'stage.off');}
}
function end(R,skipped){
if(RUN!==R)return;
RUN=null;
var finished= !skipped&&R.ls.done;
CL.mark(finished?'done':'skipped');
teardown(R);
var out={finished:finished,skipped: !!skipped,from:R.from,log:R.ls.log.slice(),caught:R.ls.caught};
if(typeof R.onEnd==='function'){try{R.onEnd(out);}catch(e){report(e,'onEnd');}}
}


CL.start=function(o){
o=o||{};
if(RUN)CL.skip(true);
var Gm=G();
if(!Gm||typeof Gm.catchStage!=='function'||typeof Gm.playCatch!=='function'|| !TC.CatchMode|| !TC.CatchNets|| !TC.KeeperNets||typeof document==='undefined')return false;
var who=null;
try{who=Gm.catchStage(true,{lights:false,view:true});}catch(e){report(e,'stage');who=null;}
if(!who)return false;
var R={ls:CL.create(),who:who,from:o.from==='learn'?'learn':'ftue',onEnd:o.onEnd,auto:o.auto||null,tries:0,
difficultyId:'normal',catching:TUNING.catching,keeping:TUNING.keeping,
phase:'card',timer:null,cardSeq:0,seq: -1,held:false,coach:null,keeper:null,keeperView:false,stumps0:null,raf:0};
RUN=R;
buildLayer(R);
cast(R);
showCard(R,null,false);
return true;
};

CL.skip=function(silent){
var R=RUN;
if(!R)return false;
R.seq= -1;
try{if(TC.CatchMode&&TC.CatchMode.isActive&&TC.CatchMode.isActive())TC.CatchMode.cancel();}catch(e){report(e,'cancel');}
if(silent){RUN=null;CL.mark('skipped');teardown(R);return true;}
end(R,true);
return true;
};
CL.active=function(){return!!RUN;};
CL.backFirst=function(){if(!RUN)return false;if(RUN.phase==='end')end(RUN,false);else CL.skip();return true;};
CL.hold=function(on){if(RUN){RUN.held= !!on;if(!on&&RUN.phase==='card')next(RUN);}return!!(RUN&&RUN.held);};
CL.autoplay=function(a){if(RUN){RUN.auto=a||null;RUN.tries=0;}return RUN?RUN.auto:null;};
CL.go=function(){if(RUN&&RUN.phase==='card'){next(RUN);return true;}if(RUN&&RUN.phase==='end'){end(RUN,false);return true;}return false;};
CL.state=function(){
var R=RUN;
if(!R)return{active:false};
return{active:true,phase:R.phase,i:R.ls.i,tries:R.ls.tries.slice(),caught:R.ls.caught,log:R.ls.log.slice(),from:R.from,
catching: !!(TC.CatchMode&&TC.CatchMode.isActive&&TC.CatchMode.isActive())};
};
})(typeof window!=='undefined'?window:globalThis);
