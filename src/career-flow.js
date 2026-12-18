



























(function(TC){
'use strict';
var Game=TC.Game,C=TC.Career,CD=TC.CareerData;
var Flow=TC.CareerFlow={};
var U=TC.Util,P=TC.Params||{};
if(!Game|| !C|| !CD)return;

var F={
profile:null,uiReady:false,
match:null,
last:null,
lastRewards:null,
quickFromHub:false,
completing:false,
pending:null,
held:[],
intro:null,
draft:null,
screen:'none',lookKey:'',slot:null,
auto:null
};

function CUI(){return TC.CareerUI||null;}

function tourOn(){
if(P.tour==='1'||P.tour==='')return true;
if(P.tour==='0')return false;
var FE=TC.Config&&TC.Config.FEATURES;
return!FE||FE.tonkTour!==false;
}
function report(e,where){try{Game.reportError(e,'career.'+where);}catch(x){if(window.console)console.error(e);}}
function upper(s){return s===null||s===undefined?'':String(s).toUpperCase();}
function clamp(v,a,b){return v<a?a:v>b?b:v;}


if(P.resetCareer!==undefined&&P.resetCareer!=='0'){
try{
var ls=window.localStorage;
if(ls)[C.STORAGE_KEY,C.BACKUP_KEY,C.CORRUPT_KEY].forEach(function(k){if(k)ls.removeItem(k);});
}catch(e){}
}
if(P.fakeDate){try{C.useFakeDate(String(P.fakeDate));}catch(e){report(e,'fakeDate');}}


function profile(){
if(!F.profile){
try{F.profile=C.load();}catch(e){report(e,'load');F.profile=null;}
if(F.profile&&C.lastLoadInfo&&C.lastLoadInfo.status==='restored'){
later(function(){toast('info',{text:'Your save was damaged. The backup from before your last match is back.'});},900);
}
}
return F.profile;
}
function save(){
if(!F.profile)return false;
var ok=false;
try{ok=C.save(F.profile);}catch(e){report(e,'save');}
if(!ok&& !F.saveWarned){F.saveWarned=true;toast('info',{text:'Could not save on this device. Progress lasts until you close the game.'});}
return ok;
}
function later(fn,ms){return setTimeout(function(){try{fn();}catch(e){report(e,'timer');}},ms);}
function toast(kind,data){try{if(CUI())CUI().toast(kind,data);}catch(e){report(e,'toast');}}


function backTrap(){try{if(TC.Input&&TC.Input.enableBackTrap)TC.Input.enableBackTrap(true);}catch(e){}}
function clubKit(){
var t=TC.Data&&TC.Data.getTeam?TC.Data.getTeam(CD.CLUB&&CD.CLUB.team||'WST'):null;
return t&&t.kit?t.kit:null;
}





function routeToast(kind,data){
if(F.completing)return;
if(F.pending){F.pending.push({kind:kind,data:data});return;}
toast(kind,data);
}
if(C.events&&C.events.on){
C.events.on('levelup',function(lu){routeToast('levelup',lu);});
C.events.on('achievement',function(a){routeToast('achievement',a);});
C.events.on('challenge',function(c){routeToast('challenge',c);});
}


function careerLine(){
var p=profile();
if(!p)return{line:'New: make your cricketer'};
var L=CD.LEAGUES[clamp(C.highestUnlocked(p),0,CD.LEAGUES.length-1)];
return{line:'LV '+p.level+' · '+(L?L.short||L.name:'')+(p.daily&&p.daily.loginPending?' · gift waiting':'')};
}
function toTitle(){
closeIntro();
F.quickFromHub=false;
F.draft=null;
try{if(CUI())CUI().hide();}catch(e){report(e,'hide');}
Game.quitToMenu();
}


function open(){
backTrap();
initUI();
F.quickFromHub=false;
try{TC.UI.showScreen('none');}catch(e){}
if(!profile()){showIntro();return;}
showHub();
}


function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;}
function showIntro(){
closeIntro();
var root=document.getElementById('ui-root')||document.body;
var layer=el('div','tc-ui cui cf-layer');
var scrim=el('div','cui-modal-scrim');
var card=el('div','cui-modal cf-intro');
card.setAttribute('role','dialog');card.setAttribute('aria-modal','true');card.setAttribute('aria-label','Cap Tour');
var head=el('div','cui-modal-head');
head.appendChild(el('span','cui-eyebrow','CAP TOUR'));
head.appendChild(el('h2','cui-modal-title','A TOUR OF SUBURBIA'));
var body=el('div','cf-intro-body');
var p1=el('p');
p1.appendChild(document.createTextNode('Five leagues, from the '));
p1.appendChild(el('b',null,'Backyard Bash'));
p1.appendChild(document.createTextNode(' to the '));
p1.appendChild(el('b',null,'World Cap League'));
p1.appendChild(document.createTextNode('. The bowling gets quicker in every league.'));
body.appendChild(p1);
body.appendChild(el('p',null,'Win fixtures, earn stars, level up and open Kit Bags of new gear.'));
body.appendChild(el('p','cf-intro-small','Everything is earned by playing. No real money. No timers.'));
var go=el('button','btn btn-primary btn-block','MAKE MY CRICKETER');
go.type='button';go.setAttribute('data-fid','intro-go');go.setAttribute('data-primary','');
var not=el('button','btn btn-ghost btn-block','NOT NOW');
not.type='button';not.setAttribute('data-fid','intro-back');
go.addEventListener('click',function(ev){ev.stopPropagation();sfx('ui_tap');closeIntro();openCreator();});
not.addEventListener('click',function(ev){ev.stopPropagation();sfx('ui_back');toTitle();});
card.appendChild(head);card.appendChild(body);card.appendChild(go);card.appendChild(not);
scrim.appendChild(card);
layer.appendChild(scrim);
root.appendChild(layer);
F.intro=layer;
void scrim.offsetWidth;
scrim.classList.add('is-in');
try{go.focus({preventScroll:true});}catch(e){}
}
function closeIntro(){
if(!F.intro)return;
var l=F.intro;
F.intro=null;
if(l.parentNode)l.parentNode.removeChild(l);
}
function sfx(name){try{if(TC.Audio)TC.Audio.play(name);}catch(e){}}
function openCreator(){
F.draft=null;
CUI().show('create',{profile:null});
}


function showHub(){
backTrap();
initUI();
closeIntro();
var p=profile();
if(!p){open();return;}
var t=null;
try{t=C.tick(p);}catch(e){report(e,'tick');}
save();
CUI().show('hub',{profile:p});
if(t&&t.loginReward)CUI().show('login',{profile:p});
}


function labels(){return{restart:'RETRY',quit:'QUIT TO CAREER',menu:'HUB'};}
function playFixture(id){
var p=profile();
if(!p)return;
var car=null;
try{car=C.fixtureConfig(p,id);}catch(e){report(e,'fixtureConfig');}
if(!car){toast('info',{text:'Fixture not found. It may have been rained off.'});return;}
F.last={mode:'career',fixtureId:id};
startCareerMatch(car,{mode:'career',fixtureId:id});
}
function playTrial(){
var p=profile();
if(!p)return;
try{C.tick(p);}catch(e){report(e,'tick');}
save();
var car=null;
try{car=C.dailyTrialConfig(p);}catch(e){report(e,'dailyTrialConfig');}
if(!car)return;
F.last={mode:'trial',date:car.date};
startCareerMatch(car,{mode:'trial',date:car.date});
}
function startCareerMatch(car,meta){
backTrap();
F.match={mode:meta.mode,fixtureId:meta.fixtureId||null,done:false,rewards:null};
F.held=[];
F.quickFromHub=false;
try{CUI().hide();}catch(e){report(e,'hide');}
Game.startMatch({career:car,meta:meta,labels:labels()});
}


function abandon(){
var m=F.match;
try{if(Game.clearResume)Game.clearResume();}catch(e){}
if(m&& !m.done){
if(m.mode==='career'&&m.fixtureId){try{C.abandonFixture(profile(),m.fixtureId);}catch(e){report(e,'abandonFixture');}}
m.done=true;
save();
}
}
function retry(){
var l=F.last;
if(!l){showHub();return;}
if(l.mode==='trial')playTrial();
else playFixture(l.fixtureId);
}
function next(){
var p=profile();
var t=p?C.continueTarget(p):null;
if(t&&t.fixtureId)CUI().show('brief',{profile:p,fixtureId:t.fixtureId});
else showHub();
}


function nextMatchInfo(){
var p=profile(),t=null;
try{t=p?C.continueTarget(p):null;}catch(e){report(e,'continueTarget');t=null;}
if(!t|| !t.fixtureId||t.reason==='done')return null;
var info=CD.fixtureById?CD.fixtureById(t.fixtureId):null;
var title=info&&info.fixture?info.fixture.title:'',league=info&&info.league?(info.league.short||info.league.name):'';
return{fixtureId:t.fixtureId,title:title||null,league:league||null,reason:t.reason||'next',
label:'NEXT MATCH'+(title?': '+upper(title):'')};
}

function nextMatch(){
var n=nextMatchInfo();
if(!n){showHub();return;}
playFixture(n.fixtureId);
}

function resumeCtx(cfg){
var p=profile(),m=F.match;
if(!p|| !m||m.done)return null;
var label=m.mode==='trial'?'DAILY TRIAL':m.mode==='quick'?null:'CAP TOUR';
if(m.mode==='career'&&m.fixtureId&&CD.fixtureById){
var info=CD.fixtureById(m.fixtureId);
if(info&&info.fixture&&info.fixture.title)label='CAP TOUR · '+upper(info.fixture.title);
}
return{mode:m.mode,fixtureId:m.fixtureId||null,date:cfg&&cfg.career&&cfg.career.date?cfg.career.date:null,
session:p.session||null,label:label};
}

function resumeTour(rec){
var p=profile(),cfg=rec&&rec.cfg,ctx=rec&&rec.ctx?rec.ctx:{};
if(!p|| !cfg|| !cfg.career|| !CUI())return false;
initUI();
var mode=ctx.mode==='trial'||cfg.careerMode==='trial'?'trial':'career';
var fid=ctx.fixtureId||(cfg.meta&&cfg.meta.fixtureId)||null;
if(mode==='career'&&(!fid|| !CD.fixtureById|| !CD.fixtureById(fid)))return false;
F.last=mode==='trial'?{mode:'trial',date:ctx.date||cfg.career.date||null}:{mode:'career',fixtureId:fid};
F.match={mode:mode,fixtureId:mode==='career'?fid:null,done:false,rewards:null};
F.held=[];
F.quickFromHub=false;
backTrap();
try{CUI().hide();}catch(e){report(e,'hide');}
Game.startMatch({career:cfg.career,meta:cfg.meta||{mode:mode,fixtureId:fid},labels:labels(),seed:cfg.seed,resume:rec});
return true;
}

function resumeDiscard(rec){
var p=profile(),ctx=rec&&rec.ctx?rec.ctx:{};
if(!p|| !rec||rec.mode!=='tour')return;
if(ctx.mode==='career'&&ctx.fixtureId){
try{C.abandonFixture(p,ctx.fixtureId);}catch(e){report(e,'abandonFixture');}
save();
}
}
function openQuickPlay(){
F.quickFromHub=true;
try{CUI().hide();}catch(e){}
try{TC.UI.showScreen('play',U.shallowMerge({},Game.getSettings(),{backTo:'career'}));}catch(e){report(e,'quickPlay');}
}


function prepareMatch(cfg){
if(!cfg||cfg.career)return cfg;
var p=profile();
if(!p){F.match=null;return cfg;}
if(cfg.mode!=='nets')cfg.coinMode='quick';
cfg.meta={mode:'quick',fromHub: !!F.quickFromHub};
if(F.quickFromHub)cfg.labels={quit:'QUIT TO CAREER',menu:'HUB'};
F.match={mode:'quick',fixtureId:null,done:false,rewards:null};
return cfg;
}
function onMatchStart(e){
var p=profile(),meta=e&&e.meta?e.meta:{};
if(!p|| !F.match)return;
F.match.mode=meta.mode==='career'||meta.mode==='trial'?meta.mode:'quick';
F.match.fixtureId=meta.fixtureId||null;
F.match.done=false;
F.match.rewards=null;
F.held=[];

var rs=e&&e.resumed&&e.resumed.ctx?e.resumed.ctx.session:null;
if(rs&&typeof rs==='object'){p.session=rs;return;}
try{C.trackEvent(p,'match_start',{mode:F.match.mode,fixtureId:F.match.fixtureId});}catch(err){report(err,'trackEvent.start');}
}
function onBall(e){
var p=profile(),m=F.match;
if(!p|| !m||m.done)return;
F.pending=[];
try{
var data=C.ballEventFrom(e.match,e.ballResult,e.contact,e.delivery,m.mode);
C.trackEvent(p,'ball',data);
}catch(err){report(err,'trackEvent.ball');}
F.held=(F.held||[]).concat(F.pending);
F.pending=null;


var st=e.match,ev=e.events||[];
if(!st||st.status!=='in_progress'){F.held=[];return;}
if(ev.indexOf('over_complete')>=0&&F.held.length){
var list=F.held;
F.held=[];
list.forEach(function(t){toast(t.kind,t.data);});
}
}
function onMatchEnd(e){
var p=profile(),m=F.match;
if(!p|| !m||m.done|| !e|| !e.match)return;
if(e.match.mode==='nets')return;
if(e.simmed)return;
m.done=true;
F.completing=true;
try{
m.rewards=C.completeMatch(p,{mode:m.mode,fixtureId:m.fixtureId,matchState:e.match});
}catch(err){report(err,'completeMatch');m.rewards=null;}
F.completing=false;
F.lastRewards=m.rewards;
save();
}

function onResult(info){
var m=F.match,p=profile();
if(!m|| !m.rewards|| !p)return false;
if(m.mode==='quick'){
var R=m.rewards,to=R.xp&&R.xp.to?R.xp.to:{level:p.level,xp:p.xp,need:C.xpToNext(p.level)};

later(function(){
(R.challengesCompleted||[]).forEach(function(c){toast('challenge',c);});
(R.achievementsUnlocked||[]).forEach(function(a){toast('achievement',a);});
(R.xp&&R.xp.levelUps||[]).forEach(function(u){toast('levelup',u);});
},700);
return{career:{coins:R.coins?R.coins.total:0,xp:R.xp?R.xp.gained:0,level:to.level,
xpFrac:to.need?to.xp/to.need:1,levelUp: !!(R.xp&&R.xp.levelUps&&R.xp.levelUps.length),
note:'Cap Tour · Play Now pays half'}};
}
var st=info.match,sum=info.summary||{};
var score=st?upper(st.battingTeam.id||st.battingTeam.short)+' '+st.runs+'/'+st.wickets+' ('+U.formatOvers(st.balls)+' OV)':'';
if(st&&st.goal)score+=' · '+st.stats.sixes+'/'+st.goal.sixes+' SIXES';
CUI().show('rewards',{profile:p,rewards:m.rewards,fixtureId:m.fixtureId,mode:m.mode,headline:sum.headline||'',
scoreLine:score,tied: !!(st&&st.status==='tied'),
wagon:info.wagon||null,

nextMatch:m.mode==='career'?nextMatchInfo():null,
playAgain:{label:m.mode==='trial'?'TRY AGAIN':'RETRY',same:true}});
return true;
}
function onRestartHook(cfg){
if(!cfg|| !cfg.careerMode)return false;
abandon();
try{TC.UI.showScreen('none');}catch(e){}
retry();
return true;
}
function onQuitHook(cfg){
var toHub= !!(cfg&&(cfg.careerMode||(cfg.meta&&cfg.meta.fromHub)));
if(!toHub){F.quickFromHub=false;return false;}
abandon();
try{TC.UI.showScreen('none');}catch(e){}
showHub();
return true;
}

function onAction(a){
if(F.intro){
if(a==='back'||a==='pause')toTitle();
return true;
}
var ui=CUI();
if(!ui|| !ui.isOpen())return false;
if(a==='back'||a==='pause'){ui.back();return true;}
if(a==='confirm'||a==='skip'){ui.skip();return true;}
return false;
}




var FRAMING={
create:{span:1.3,head:0.3},hub:{span:1.75,head:0.5},locker:{span:1.8,head:0.36},
other:{span:2.2,head:0.4}
};
function lockerSlot(){
try{
var on=document.querySelector('.cui-screen--locker .cui-slot.is-on');
var mode=document.querySelector('.cui-screen--locker.cui-locker--attrs, .cui-screen--locker .cui-locker--attrs');
if(mode)return'attrs';
return on?String(on.getAttribute('data-fid')||'').replace(/^slot-/,''):null;
}catch(e){return null;}
}

function previewSpec(name){
var p=profile();
var starterBat=CD.itemById?CD.itemById(CD.STARTER.bat):null;
var bat=null;
if(p){try{bat=C.matchMods(p).bat;}catch(e){bat=null;}}
if(!bat&&starterBat)bat=starterBat.bat;
var look,headwear='none';
if(name==='create'){
var base=F.draft&&F.draft.appearance?F.draft.appearance:p?p.appearance:null;
if(!base)return null;
look=U.shallowMerge({},base);
if(p){
var eff=C.effectiveAppearance(p);
look.helmetColor=eff.helmetColor;look.helmetPattern=eff.helmetPattern;look.helmetAccent=eff.helmetAccent;
}
}else{
if(!p)return null;
look=C.effectiveAppearance(p);
var slot=name==='locker'?lockerSlot():null;
if(slot==='helmet')headwear='helmet';
else if(look.fieldHeadwear&&name!=='locker'||slot==='headwear')headwear=look.fieldHeadwear||'none';
}
var kit=U.shallowMerge({},clubKit()||{});
if(bat)kit.bat={blade:bat.blade,grip:bat.grip,sticker:bat.sticker,sheen:bat.sheen||0};
return{look:look,opts:{role:'batter',kit:kit,headwear:headwear}};
}
function refreshPreview(){
if(Game.inMatch()|| !F.uiReady)return;
var name=F.screen;
var spec=previewSpec(name);
if(!spec)return;
var key=JSON.stringify(spec);
if(!Game.getPreviewCharacter()){Game.setPreviewCharacter(spec.look,spec.opts);F.lookKey=key;return;}
if(key!==F.lookKey){F.lookKey=key;Game.updatePreviewCharacter(spec.look,spec.opts);}
}

function frame(rect,blend){
var ch=Game.getPreviewCharacter();
if(!ch||Game.inMatch())return;
Game.setPreviewRect(rect||null);
var W=window.innerWidth||1,H=window.innerHeight||1;
var r=rect||{left:W*0.08,top:H*0.06,width:W*0.84,height:H*0.6};
var fr=FRAMING[F.screen]||FRAMING.other,span=fr.span;
var fov=W>H?26:30;
var dist=clamp(span*H/(r.height*2*Math.tan(fov*Math.PI/360)),1.5,14);
try{ch.update(1/120);}catch(e){}
var v=ch.getHeadWorldPosition(new THREE.Vector3());
v.y-=span*0.5-fr.head;
Game.framePreview(v,r,{dir:{x:0,z:1},dist:dist,fov:fov,side:0,push:0,blend:blend===undefined?0.6:blend});
}

function syncScene(name){
if(!name||name==='none'||name==='login')return;
F.screen=name;
if(Game.inMatch()){
if(name==='rewards')return;
Game.showMenuScene({lineup:false});
F.cut=true;
}else if(Game.getState()!=='title'|| !Game.getPreviewCharacter()){
Game.showMenuScene({lineup:false});
}
refreshPreview();
var rect=CUI().previewSlot();
frame(rect,F.cut?0:undefined);
F.cut=false;
}
function onPreviewSlot(rect){
if(Game.inMatch()|| !CUI()|| !CUI().isOpen()){Game.setPreviewRect(null);return;}
frame(rect,0.45);
}


function mutate(fn){
var p=profile();
if(!p)return{error:'profile'};
var r;
try{r=fn(p);}catch(e){report(e,'mutate');return{error:'failed'};}
if(!r|| !r.error)save();
return r;
}
function handlers(){
return{
onContinue:function(){next();},
onPlayFixture:function(id){playFixture(id);},
onTrial:function(){playTrial();},
onRetry:function(){retry();},
onNext:function(){next();},
onNextMatch:function(){nextMatch();},
onHub:function(){showHub();},
onQuickPlay:function(){openQuickPlay();},
onOpenBag:function(bagId){return mutate(function(p){return C.openBag(p,bagId);});},
onBuy:function(id){

var p=profile(),t=null;
try{t=p?C.tick(p):null;}catch(e){report(e,'tick');}
if(t&&t.newDay){save();return{error:'restocked'};}
return mutate(function(pp){return C.buy(pp,id);});
},
onEquip:function(slot,id){
var r=mutate(function(p){return C.equip(p,slot,id);});
refreshPreview();
return r;
},

onShowcase:function(){
var p=profile();
if(!p||typeof C.showcase!=='function')return null;
var r=mutate(function(pp){return C.showcase(pp);});
return r&& !r.error?r:null;
},
onBuyShowcase:function(){
var p=profile(),t=null;
try{t=p?C.tick(p):null;}catch(e){report(e,'tick');}
if(t&&t.newDay)save();
return mutate(function(pp){return C.buyShowcase(pp);});
},
onPolish:function(batId){
var r=mutate(function(p){return C.polishBat(p,batId);});
if(r&&r.ok){F.lookKey='';refreshPreview();}
return r;
},
onSpendPoint:function(attr){return mutate(function(p){return C.spendSkillPoint(p,attr);});},
onRespec:function(){return mutate(function(p){return C.respec(p);});},
onClaimChallenge:function(id){return mutate(function(p){return C.claimChallenge(p,id);});},
onReroll:function(id){return mutate(function(p){return C.rerollChallenge(p,id);});},
onClaimAchievement:function(id){return mutate(function(p){return C.claimAchievement(p,id);});},
onClaimLogin:function(){return mutate(function(p){return C.claimLogin(p)||{error:'claimed'};});},
onCreate:function(draft){return create(draft);},
onCreateChange:function(draft){F.draft=draft;refreshPreview();},
onBack:function(from){
if(from==='hub'||from==='create'){toTitle();return;}
showHub();
},
onScreen:function(name){try{syncScene(name);}catch(e){report(e,'syncScene');}},
onPreviewSlot:function(rect){try{onPreviewSlot(rect);}catch(e){report(e,'previewSlot');}}
};
}
function create(draft){
if(!draft)return undefined;
var p=profile();
if(draft.editing&&p){
p.name=C.cleanName(draft.name)||p.name;

p.appearance=C.newProfile({name:p.name,appearance:draft.appearance},p.createdAt).appearance;
F.draft=null;
save();
F.lookKey='';
return undefined;
}
try{
p=F.profile=C.newProfile({name:draft.name,appearance:draft.appearance,g:draft.g});
}catch(e){report(e,'newProfile');return{error:'failed'};}
F.draft=null;
F.lookKey='';
showHub();
return undefined;
}
function initUI(){
if(F.uiReady|| !CUI())return;
F.uiReady=true;
CUI().init(document.getElementById('ui-root'),handlers());

document.addEventListener('click',function(){
if(F.screen==='locker'&&CUI().current()==='locker')later(refreshPreview,30);
},true);
}


function onBoot(info){
initUI();
var p=profile();
if(p){try{C.tick(p);}catch(e){report(e,'tick');}save();}
if(info&&info.autoplay&&P.career!==undefined&&P.career!=='0'){startAutoplay();return true;}
return false;
}
document.addEventListener('visibilitychange',function(){if(document.hidden&&F.profile)save();});


function q(sel){try{return document.querySelector(sel);}catch(e){return null;}}
function click(sel){
var b=q(sel);
if(!b||b.getAttribute('aria-disabled')==='true')return false;
b.click();
return true;
}
function autoLog(msg){
var A=F.auto;
A.log.push(Math.round((Date.now()-A.t0)/100)/10+'s '+msg);
if(A.log.length>60)A.log.shift();
}
function startAutoplay(){
F.auto={step:'start',matches:0,bags:0,claims:0,t0:Date.now(),wait:0,max:Number(P.matches)||0,
trial:P.trial!==undefined&&P.trial!=='0',done:false,log:[],rewardsAt:0,last:'',
hold:P.hold!==undefined?Math.max(0,Number(P.hold)||0):1800};
Game.quitToMenu();
later(function(){open();autoLog('open career');},600);
setInterval(function(){try{autoTick();}catch(e){report(e,'autoplay');}},250);
}
function autoClaims(p){
var n=0;
(p.daily.challenges||[]).concat(p.daily.weekly?[p.daily.weekly]:[]).forEach(function(c){
if(c&&c.done&& !c.claimed){var r=mutate(function(pp){return C.claimChallenge(pp,c.id);});if(r&&r.ok)n++;}
});
Object.keys(p.achievements||{}).forEach(function(id){
var a=p.achievements[id];
if(a&&a.unlocked&& !a.claimed){var r=mutate(function(pp){return C.claimAchievement(pp,id);});if(r&&r.ok)n++;}
});
var order=C.ATTR_IDS&&C.ATTR_IDS.length?C.ATTR_IDS:['timing','power','placement','nerve','running'],guard=0;
while(p.skillPoints>0&&guard++ <20){
var best=null;
order.forEach(function(a){var r=p.attrs[a]||0;if(r<10&&(best===null||r<(p.attrs[best]||0)))best=a;});
if(!best)break;
var res=mutate(function(pp){return C.spendSkillPoint(pp,best);});
if(res&&res.error)break;
n++;
}
return n;
}
function wantBag(p){
var A=F.auto;
var owned=(p.bags.basic||0)+(p.bags.pro||0)+(p.bags.legend||0);
if(owned>0)return true;
return A.bags<1&&p.coins>=CD.BAGS.basic.price;
}
function autoTick(){
var A=F.auto,ui=CUI();
if(!A|| !ui)return;
var now=Date.now();
if(now<A.wait)return;
var scr=F.intro?'intro':ui.current();
if(scr!==A.last){autoLog('screen '+scr);A.last=scr;}
if(Game.inMatch()&&scr!=='rewards'){A.step='match';return;}
var p=profile();
switch(scr){
case'intro':click('[data-fid="intro-go"]');A.wait=now+500;return;
case'create':
if(click('.cui-screen--create [data-fid="done"]'))autoLog('created '+(profile()?profile().name:'?'));
A.wait=now+700;return;
case'login':
if(!click('[data-fid="login-claim"]'))click('[data-fid="login-ok"]');
A.wait=now+600;return;
case'rewards':
if(!A.rewardsAt){A.rewardsAt=now;A.matches++;autoLog('rewards #'+A.matches+(F.lastRewards?(F.lastRewards.won?' WON':' lost')+' +'+F.lastRewards.coins.total+'c':''));}
if(now-A.rewardsAt>A.hold&&ui.skip()){A.wait=now+900;return;}
if(now-A.rewardsAt>A.hold+800){A.rewardsAt=0;click('[data-fid="hub"]');A.wait=now+700;}
return;
case'bags':{
if(!p)return;
var ids=['legend','pro','basic'],opened=false;
for(var i=0;i<ids.length&& !opened;i++)if((p.bags[ids[i]]||0)>0)opened=click('[data-fid="open-'+ids[i]+'"]');
if(!opened&&A.bags<1&&p.coins>=CD.BAGS.basic.price)opened=click('[data-fid="open-basic"]');
if(opened){A.bags++;autoLog('bag opened ('+A.bags+')');}else ui.back();
A.wait=now+600;return;
}
case'bagopen':
if(!ui.skip()){ui.back();A.wait=now+500;}else A.wait=now+300;
return;
case'brief':click('[data-fid="play"]');A.wait=now+1200;return;
case'trial':click('[data-fid="play"]');A.trial=false;A.wait=now+1200;return;
case'hub':{
if(!p)return;
var n=autoClaims(p);
if(n){A.claims+=n;autoLog('claimed '+n);ui.update(p);A.wait=now+400;return;}
if(A.max&&A.matches>=A.max){if(!A.done){A.done=true;autoLog('done');}return;}
if(wantBag(p)){ui.show('bags',{profile:p});A.wait=now+500;return;}
if(A.trial){ui.show('trial',{profile:p});A.wait=now+500;return;}
click('[data-fid="continue"]');
A.wait=now+800;
return;
}
case'none':
if(!Game.inMatch()&&p)showHub();
A.wait=now+800;
return;
default:
ui.show('hub',{profile:p});
A.wait=now+500;
}
}


if(!CUI())return;




if(!tourOn()){
Flow.disabled=true;
Flow.open=function(){return false;};
Flow.getProfile=function(){return null;};
Flow.debugState=function(){return{disabled:true};};
return;
}
Game.setHook('careerEntry',open);
Game.setHook('careerLine',careerLine);
Game.setHook('resultScreen',onResult);
Game.setHook('boot',onBoot);
Game.setHook('action',onAction);
Game.setHook('restart',onRestartHook);
Game.setHook('quit',onQuitHook);
Game.setHook('prepareMatch',prepareMatch);

['resumeCtx','tourResume','resumeDiscard'].forEach(function(name){
var fn=name==='resumeCtx'?resumeCtx:name==='tourResume'?resumeTour:resumeDiscard;
try{Game.setHook(name,fn);}catch(e){}
});
Game.on('match_start',onMatchStart);
Game.on('ball',onBall);
Game.on('match_end',onMatchEnd);
Game.on('career_imported',function(){
F.profile=null;
profile();
if(CUI()&&F.profile)CUI().update(F.profile);
});

Flow.open=open;
Flow.showHub=showHub;
Flow.playFixture=playFixture;
Flow.playTrial=playTrial;
Flow.getProfile=profile;
Flow.nextMatch=nextMatch;
Flow.nextMatchInfo=nextMatchInfo;

Flow.debugPlay=function(car,meta){
meta=meta||{mode:'career',fixtureId:null};
F.last={mode:meta.mode,fixtureId:meta.fixtureId};
startCareerMatch(car,meta);
};
Flow.debugState=function(){
var p=F.profile,ui=CUI();
var won=0;
if(p)Object.keys(p.career.fixtureProgress).forEach(function(k){if(p.career.fixtureProgress[k].won)won++;});
var R=F.lastRewards;
return{
screen:F.intro?'intro':ui?ui.current():null,
profile:p?{name:p.name,level:p.level,xp:p.xp,coins:p.coins,skillPoints:p.skillPoints,bags:p.bags,
careerMatches:p.stats.careerMatches,careerWins:p.stats.careerWins,quickMatches:p.stats.quickMatches,
trialMatches:p.stats.trialMatches,fixturesWon:won,stars:p.stats.starsEarned,bagsOpened:p.stats.bagsOpened,
items:Object.keys(p.inventory).length,leagueIdx:p.career.leagueIdx,loginDay:p.daily.loginDay,
loginPending: !!p.daily.loginPending,date:p.daily.date}:null,
match:F.match?{mode:F.match.mode,fixtureId:F.match.fixtureId,done:F.match.done}:null,
lastRewards:R?{mode:R.mode,fixtureId:R.fixtureId,won:R.won,stars:R.stars,coins:R.coins.total,xp:R.xp.gained,
levelUps:R.xp.levelUps.length,unlocks:R.unlocks}:null,
auto:F.auto?{step:F.auto.step,matches:F.auto.matches,bags:F.auto.bags,claims:F.auto.claims,done:F.auto.done,
log:F.auto.log.slice(-12)}:null
};
};
})(window.TC=window.TC||{});
