




















































(function(TC){
'use strict';
var Game=TC.Game,U=TC.Util,P=TC.Params||{};
var LIVE_KEY0='tonk.pro.live.v1';

function liveKey(){try{return TC.Pro&&typeof TC.Pro.slotKey==='function'?TC.Pro.slotKey('live')||LIVE_KEY0:LIVE_KEY0;}catch(e){return LIVE_KEY0;}}
var PF={};
var F={
p:null,uiReady:false,match:null,busy:false,draft:null,look:null,lookKey:'',tourHandlers:null,
creating:false,barEl:null,portrait:{key:'',el:null},auto:null
};

function report(e,where){try{Game.reportError(e,'pro.'+where);}catch(x){if(window.console)console.error(e);}}
function PUI(){return TC.ProUI||null;}
function CUI(){return TC.CareerUI||null;}
function Pro(){return TC.Pro||null;}
function PD(){return TC.ProData||null;}
function ready(){return!!(TC.Pro&&TC.ProData&&TC.ProUI&&TC.FullMatch&&TC.Sim);}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function upper(s){return s===null||s===undefined?'':String(s).toUpperCase();}
function later(fn,ms){return setTimeout(function(){try{fn();}catch(e){report(e,'timer');}},ms);}
function toast(t){try{if(PUI())PUI().toast(t);}catch(e){report(e,'toast');}}
function backTrap(){try{if(TC.Input&&TC.Input.enableBackTrap)TC.Input.enableBackTrap(true);}catch(e){}}




function savesLocked(){
try{var S=TC.Saves;return!!(S&&typeof S.status==='function'&&S.status().careers===false);}catch(e){return false;}
}
function lockedNotice(){
try{if(TC.Main&&typeof TC.Main.savesNotice==='function'){TC.Main.savesNotice();return;}}catch(e){}
try{TC.UI.toast('Your career is safe. Close the game and open it again to load your saves.',3600);}catch(e){}
}


function player(){



if(!F.p&&savesPending())return null;
if(!F.p&&Pro()){
try{F.p=Pro().load();}catch(e){report(e,'load');F.p=null;}
if(F.p)worldUp(F.p);
try{if(F.p&&TC.ProTitles)TC.ProTitles.init(F.p);}catch(eT){report(eT,'titles.init');}
try{if(F.p&&TC.TitleKeeps)TC.TitleKeeps.init(F.p);}catch(eK){report(eK,'keeps.init');}
loadNotice();
}
return F.p;
}


function loadNotice(){

var info=Pro()&&((typeof Pro().takeLoadNote==='function'&&Pro().takeLoadNote())||Pro().lastLoadInfo),st=info&&info.status;
if(st!=='restored'&&st!=='lost'||F.noticed)return;
F.noticed=true;
later(function(){

var from=info.from,text='Your Pro Career save could not be read. It is kept as a backup; this is a fresh start.';
if(st==='restored'){
text=from==='season'||from==='prev'?'Your Pro Career save was damaged. The backup from the start of season '+(info.season||1)+' is back.'
:from==='kept'?'Your Pro Career save can be read again. Your career is back.'
:'Your Pro Career save was damaged. The backup from before your last match is back.';
}
toast({title:st==='restored'?(from==='kept'?'CAREER RESTORED':'SAVE RESTORED'):'NEW SAVE',kind:'info',text:text});
},900);
}


function worldUp(p){
if(!p|| !TC.World||typeof TC.World.ensure!=='function')return null;
try{var w=TC.World.ensure(p);if(w&&w.dirty)worldSave();behindNotice(p);return w;}catch(e){report(e,'world');return null;}
}





function worldBack(p){
var Wd=TC.World;
if(!p|| !Wd||typeof Wd.isActive!=='function'||Wd.isActive(p.id))return;
worldUp(p);
}

function behindText(b){
if(!b)return'';
var since=b.lost>=2?'was last saved '+b.lost+' matches ago':'was last saved in season '+b.from+', and your career is in season '+b.to;
return'The cricket world around your career '+since+'. Results, rankings and records from the games in between are missing. Your own career is safe, and the world carries on from here.';
}
function behindNotice(p){
var Wd=TC.World,b=null;
try{b=Wd&&typeof Wd.takeBehind==='function'?Wd.takeBehind(p.id):null;}catch(e){b=null;}
if(!b)return;
later(function(){toast({title:'THE WORLD WAS BEHIND',kind:'info',text:behindText(b)});},1400);
}
PF._behindText=behindText;
function save(){
if(!F.p|| !Pro())return false;


if(F.completing)return false;
try{if(TC.World&&TC.World.isActive&&TC.World.isActive(F.p.id))worldSave();}catch(e){report(e,'world.save');}
try{return Pro().save(F.p);}catch(e){report(e,'save');return false;}
}



function worldSave(){if(typeof TC.World.saveSoon==='function')TC.World.saveSoon();else TC.World.save();}
function durable(){try{if(TC.Saves&&typeof TC.Saves.flush==='function')TC.Saves.flush();}catch(e){}}




function saveNow(){var ok=save();durable();return ok;}


function saveThen(go){
var gone=false,fin=function(){if(gone)return;gone=true;F.busy=false;go();};
save();
try{
var S=TC.Saves;
if(S&&typeof S.flush==='function'){F.busy=true;S.flush().then(fin,fin);later(fin,2000);return;}
}catch(e){}
fin();
}

function savesPending(){try{var S=TC.Saves;return!!(S&&typeof S.mode==='function'&&S.mode()==='pending');}catch(e){return false;}}

function ticketCtx(p,ev){return{p:p,key:p&&ev?p.id+':'+p.season+':'+(ev.key||ev.eventKey||''):null};}
function nextEv(){
var p=player();
if(!p)return null;
try{return Pro().nextEvent(p);}catch(e){report(e,'nextEvent');return null;}
}
function clearResume(){try{if(Game.clearResume)Game.clearResume();}catch(e){}}



function saves(){try{var S=TC.Saves;return S&&typeof S.get==='function'&&typeof S.set==='function'&&typeof S.remove==='function'?S:null;}catch(e){return null;}}
function liveGet(){
var S=saves();
try{return S?S.get(liveKey()):U.store.get(liveKey(),null);}catch(e){return null;}
}
function saveLive(fm,pending){
var p=player();
if(!p|| !fm||fm.result)return;
var rec={v:1,key:fm.eventKey||null,season:p.season,id:p.id,fm:fm},S=saves();

if(pending)rec.pending=pending;




try{
if(S&& !pending&&typeof S.setLazy==='function')S.setLazy(liveKey(),function(){return fm.result?null:JSON.stringify(rec);});
else if(S)S.set(liveKey(),rec);else U.store.set(liveKey(),rec);
}catch(e){report(e,'saveLive');}
}
function clearLive(){
var S=saves();
try{if(S)S.remove(liveKey());else if(window.localStorage)window.localStorage.removeItem(liveKey());}catch(e){}
}






function clearLiveOnDisk(key){
var go=function(){var o=liveGet();if(!o||typeof o!=='object'|| !key||o.key===key)clearLive();};
var S=TC.Saves;
if(!S||typeof S.flush!=='function'){go();return;}
try{S.flush().then(function(r){if(!r||r.ok!==false)go();},function(){});}catch(e){go();}
}
function liveFor(ev){
var p=player();
if(!p|| !ev)return null;
var o=liveGet();
if(!o||typeof o!=='object'|| !o.fm)return null;
if(o.key!==ev.key||o.season!==p.season||o.id!==p.id){clearLive();return null;}
try{
var fm=TC.FullMatch.restore(o.fm);




if(fm&& !fm.result&&o.pending&&typeof Game.applyPending==='function'&&Game.applyPending(fm,o.pending)){
if(fm.result)return fm;
saveLive(fm);
}
return fm&& !fm.result?fm:null;
}catch(e){report(e,'restoreLive');clearLive();return null;}
}
function hasLive(ev){
var o=liveGet();
var p=player();
return!!(o&&ev&&p&&o.fm&&o.key===ev.key&&o.season===p.season&&o.id===p.id);
}


function nationOf(code){try{return PD().nation(code)||null;}catch(e){return null;}}
function kitOf(code){
var n=nationOf(code),k=n&&n.kit?n.kit:null;
return k?{shirt:k.shirt,trousers:k.trousers,accent:k.accent}:{shirt:'#1E3563',trousers:'#F4ECD8',accent:'#C8F03C'};
}
function portraitEl(p){
if(!p|| !p.appearance|| !Game.portraitFor)return null;
var look=typeof p.age==='number'?Object.assign({},p.appearance,{age:p.age}):p.appearance;
var key=JSON.stringify(look)+'|'+p.nation+(TC.Characters&&TC.Characters.getAgeing&& !TC.Characters.getAgeing()?'|asis':'');
if(F.portrait.key===key&&F.portrait.url){
var img0=document.createElement('img');
img0.alt='';img0.src=F.portrait.url;
return img0;
}
var url='';
try{url=Game.portraitFor(look,{kit:kitOf(p.nation),size:128});}catch(e){url='';}
if(!url)return null;
F.portrait={key:key,url:url};
var img=document.createElement('img');
img.alt='';img.src=url;
return img;
}
var ROLE_SHORT={batter:'Batter',keeper:'Keeper',pace:'Pace',spin:'Spin',allrounder_pace:'AR · Pace',allrounder_spin:'AR · Spin'};
PF.teaser=function(){
if(!ready())return{has:false};
if(savesLocked())return{has:false,locked:true};
var p=player();
if(!p)return{has:false};
var ev=nextEv(),s=null;
try{s=Pro().summary(p);}catch(e){s=null;}

var bank=null;
try{bank=s&&s.points>0&&typeof Pro().pointsBank==='function'?Pro().pointsBank(p):null;}catch(e){bank=null;}
var ovr=0;
try{ovr=Pro().ovr(p);}catch(e){ovr=0;}
var rid=Pro()&&typeof Pro().roleId==='function'?Pro().roleId(p):p.role;
var role=PD().role(rid),nat=nationOf(p.nation);
return{
has:true,name:p.name,ovr:ovr,frac:clamp(ovr/99,0,1),role:ROLE_SHORT[rid]||(role?role.name:rid),roleName:role?role.name:rid,
nation:nat?nat.name:p.nation,nationCode:p.nation,season:p.season,age:p.age,
next:ev?(ev.competition&&ev.competition.short?ev.competition.short+' · ':'')+'v '+(ev.opponent?ev.opponent.name:''):null,
format:ev?ev.formatLabel||ev.format:null,level:ev?ev.level:null,
seasonOver: !ev&& !p.retired,live:hasLive(ev),
points:s&& !(bank&&bank.idle)?s.points:0,unread:s?s.unreadNews:0,
portrait:portraitEl(p)
};
};
PF.player=function(){return player();};



PF.liveNow=function(){
try{return!!ready()&& !savesLocked()&&hasLive(nextEv());}catch(e){return false;}
};


PF.cheatSet=function(lim){
var p=player();
if(!p|| !TC.Cheat|| !TC.Cheat.isCheat(p))return null;
var r=TC.Cheat.set(p,lim);
save();
return r;
};
PF.isBusy=function(){return F.busy;};


function initUI(){
if(F.uiReady|| !PUI())return;
F.uiReady=true;
PUI().init(document.getElementById('ui-root'),handlers());


try{if(PUI().msgs)PUI().msgs.add(hubMessages);}catch(eM){report(eM,'msgs');}
}



function giSeason(p){
var S=p&&p.gi&&typeof p.gi==='object'?p.gi:null;
if(S&&S.pend&&S.pend.k==='lofty'&&typeof S.pend.s==='number'&&num(p.season,0)>S.pend.s)S.pend=null;
}
function hubMessages(p){
var out=[],u=undoMessage(p),GI=TC.GullyInvite;
if(u)out.push(u);
out=out.concat(coachMessages(p));
giSeason(p);
try{var gm=GI&&typeof GI.message==='function'&& !F.auto&& !matchLive()?GI.message(p,{save:save,refresh:hubRefresh,stage:PUI().stage,undo:undoFor}):null;if(gm)out.push(gm);}catch(eG){report(eG,'gully.message');}
return out.concat(storyMessages(p));
}

function undoFor(p,key){var snap=undoSnap(p);return function(r){undoKeep(p,snap,key,r&&r.label,r&&r.title);};}

function simOn(b){try{document.body.classList.toggle('pro-sim-on',!!b);}catch(e){}}
function overlayOff(){
simOn(false);
var ui=PUI();
if(ui){try{ui.simTicker(null);ui.matchBar(null);ui.setOverlayHidden(false);}catch(e){report(e,'overlayOff');}}
if(F.barEl){F.barEl=null;try{Game.setSafeAreaExtras({});}catch(e){}}
}

function menuScene(){
try{
Game.setPreviewCharacter(null);
if(Game.inMatch()||Game.getState()!=='title')Game.showMenuScene({lineup:true,blend:0});
}catch(e){report(e,'menuScene');}
}

function dropToasts(){
var ui=PUI();
try{if(ui&&ui.stage)ui.stage.clear();}catch(e){report(e,'stage.clear');}
F.queued={};
F.nextWait=false;
if(ui&&typeof ui.dropToasts==='function'){try{ui.dropToasts();return;}catch(e){report(e,'dropToasts');}}
try{
[].slice.call(document.querySelectorAll('.pui-toasts .pui-toast')).forEach(function(el){
el.classList.remove('is-in');el.classList.add('is-out');
setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el);},260);
});
}catch(e){}
}
function toTitle(){
dropToasts();
overlayOff();
closeCreator(false);
try{if(PUI())PUI().hide();}catch(e){}
F.match=null;


try{if(TC.ProData&&typeof TC.ProData.useWorld==='function')TC.ProData.useWorld('m');if(TC.ProData&&typeof TC.ProData.useClubs==='function')TC.ProData.useClubs(null);if(TC.ProData&&typeof TC.ProData.useLeague==='function')TC.ProData.useLeague(null);}catch(e){report(e,'useWorld');}
Game.quitToMenu();
}



PF.leaveFor=function(go){
dropToasts();
overlayOff();
closeCreator(false);
try{if(PUI())PUI().hide();}catch(e){}
F.match=null;
try{if(TC.ProData&&typeof TC.ProData.useWorld==='function')TC.ProData.useWorld('m');if(TC.ProData&&typeof TC.ProData.useClubs==='function')TC.ProData.useClubs(null);if(TC.ProData&&typeof TC.ProData.useLeague==='function')TC.ProData.useLeague(null);}catch(e){report(e,'useWorld');}
try{if(typeof go==='function')go();}catch(e){report(e,'leaveFor');PF.open();}
};
PF.open=function(){
if(!ready()){try{TC.UI.toast('Pro Career couldn\'t load. Close the game and open it again.',2400);}catch(e){}return;}
if(savesLocked()){lockedNotice();return;}
initUI();
try{TC.UI.showScreen('none');}catch(e){}
backTrap();

if(!player()&&PUI().has&&PUI().has('saves')&&anyOtherSlot()){menuScene();PUI().show('saves',{});return;}
if(!player()){showSetup();return;}
showHub();
};


function showSetup(){showFull();}

function showFull(){
if(savesLocked()){lockedNotice();return;}
initUI();
menuScene();
PUI().show('setup',{draft:F.draft||undefined});
}

function farewellDue(p){
var St=TC.ProStories,ui=PUI();
try{return!!(p&&St&&typeof St.farewellDue==='function'&&St.farewellDue(p)&&ui&&ui.has&&ui.has('farewell'));}catch(e){return false;}
}
function showHub(msg){
initUI();
var p=player();
if(!p){showSetup();return;}
worldBack(p);
overlayOff();
menuScene();
try{TC.UI.showScreen('none');}catch(e){}
backTrap();




if(farewellDue(p)){PUI().show('farewell',{player:p});return;}

var was='';
try{was=String(PUI().current?PUI().current()||'':'');}catch(eW){was='';}
if(was!=='hub'){if(!F.hubN)F.hubN={};F.hubN[p.id]=(F.hubN[p.id]|0)+1;}
PUI().show('hub',{player:p});

try{if(PUI().stage&&typeof PUI().stage.visit==='function')PUI().stage.visit();}catch(eV){}
if(msg)toast(msg);
renameNote(p);
queueMoments(p,'hub');
}

function renameNote(p){
var n=null;
try{n=typeof Pro().renameNote==='function'?Pro().renameNote(p):null;}catch(e){n=null;}
if(!n)return;

toast({title:'NEW NAMES',icon:'cog',text:n.same===false?'Your '+n.was+' is now called '+n.now+', and it\u2019s a touch harder. Want it easier? GENTLE is in SETTINGS.'
:'Your '+n.was+' is now called '+n.now+'. Same cricket as before. GENTLE, the easiest yet, is in SETTINGS.',ms:6000});
try{Pro().doneRenameNote(p);save();}catch(e2){report(e2,'renameNote');}
}












function queueMoments(p,screen,then,o){
var nx= !!(o&&o.next);
var ui=PUI(),stage=ui&&ui.stage,SUI=TC.ProStoriesUI,St=TC.ProStories,Cp=TC.ProCaptain,WUI=TC.ProWorldUI;
var calls=[],caps=[];
try{calls=Pro().pendingCallups?Pro().pendingCallups(p):[];}catch(e){report(e,'callups');calls=[];}

var CUI=TC.CaptainUI,capMo=CUI&&typeof CUI.moment==='function'?CUI.moment:WUI&&typeof WUI.captainMoment==='function'?WUI.captainMoment:null;
try{caps=Cp&&capMo?Cp.pending(p):[];}catch(e){caps=[];}
if(!F.queued)F.queued={};
calls=calls.filter(function(c){return!F.queued['cu:'+c.id];});


caps=caps.filter(function(m){return!F.queued['cp:'+m.id]&& !(m.kind==='offer'&&F.capHeld&&F.capHeld[p.id+':'+m.id]);});
if(!stage|| !SUI||typeof SUI.callup!=='function'){
calls.slice(0,3).forEach(function(c){
var title=c.level==='franchise'||c.move?'SIGNED':c.format==='TEST'?'TEST CALL-UP':c.level==='national'?'NATIONAL CALL-UP':'CALLED UP';
toast({title:title,icon:'star',text:c.squad+'.'});
});
calls.forEach(function(c){try{Pro().markCallupSeen(p,c.id);}catch(e){report(e,'callupSeen');}});
if(calls.length)save();
if(then)then();
return;
}
var short=false;
try{short= !!(St&&St.settings(p).callups==='short');}catch(e){short=false;}
var first=true;

if(!nx&&bodyQueue(p,screen))first=false;


if(!nx&&screen==='hub'&&titleQueue(p,screen,first))first=false;
else if(!nx&&screen==='hub'&&photoQueue(p,screen,first))first=false;
calls.forEach(function(c){
var key='cu:'+c.id;
F.queued[key]=true;
stage.push({id:key,kind:'moment',screen:screen,wait:first?450:0,prio:0,
run:function(done){
delete F.queued[key];
if(!F.p||F.p.id!==p.id){done();return;}
try{Pro().markCallupSeen(p,c.id);}catch(e){report(e,'callupSeen');}


saveNow();
try{SUI.callup(c,p,{short:short,onDone:done});}catch(e){report(e,'callupMoment');done();}
},
skip:function(){return typeof SUI.skip==='function'?SUI.skip():false;},
cancel:function(){if(typeof SUI.skip==='function')SUI.skip();},
drop:function(){delete F.queued[key];}});
first=false;
});
caps.forEach(function(m){
var key='cp:'+m.id;
F.queued[key]=true;
stage.push({id:key,kind:'card',screen:screen,wait:first?450:0,prio:1,critical:true,
run:function(done){
delete F.queued[key];
if(!F.p||F.p.id!==p.id){done();return;}


if(m.kind==='offer'){
var of0=null;
try{of0=Cp.offer(p);}catch(e){of0=null;}
if(!of0||of0.id!==m.id){done();return;}
try{capMo(m,p,function(){(F.capHeld||(F.capHeld={}))[p.id+':'+m.id]=true;done();});}catch(e){report(e,'captainMoment');done();}
return;
}
try{Cp.markSeen(p,m.id);}catch(e){}
saveNow();
try{capMo(m,p,done);}catch(e){report(e,'captainMoment');done();}
},
cancel:function(){try{PUI().kit.closeModal(true);}catch(e){}},
drop:function(){delete F.queued[key];}});
first=false;
});


if(!nx&&screen==='hub'&&lgQueue(p,screen,first,calls))first=false;


var FUI=TC.ProFormUI,Fm=TC.ProForm,forms=[];
try{forms=Fm&&FUI&&typeof FUI.moment==='function'?Fm.pendingMoments(p):[];}catch(e){forms=[];}
if(nx)forms=forms.filter(function(m){return m.kind==='injury'||m.kind==='comeback';});
forms.filter(function(m){return!F.queued['fm:'+m.id];}).forEach(function(m){
var key='fm:'+m.id;
F.queued[key]=true;
stage.push({id:key,kind:m.kind==='peak'||m.kind==='slump'?'card':'moment',screen:screen,wait:first?450:0,prio:m.kind==='peak'||m.kind==='slump'?4:1,critical:m.kind==='injury'||m.kind==='comeback',
run:function(done){
delete F.queued[key];
if(!F.p||F.p.id!==p.id){done();return;}
try{Fm.markMomentSeen(p,m.id);}catch(e){report(e,'formSeen');}
save();
try{FUI.moment(m,p,{onDone:done});}catch(e){report(e,'formMoment');done();}
},
skip:function(){return typeof FUI.skip==='function'?FUI.skip():false;},
cancel:function(){if(typeof FUI.skip==='function')FUI.skip();},
drop:function(){delete F.queued[key];}});
first=false;
});



var rms=[];
try{rms= !nx&&St&&SUI&&typeof SUI.rivalMoment==='function'&&typeof St.pendingMoments==='function'?St.pendingMoments(p):[];}catch(e){rms=[];}
rms.filter(function(m){return!F.queued['rv:'+m.id];}).forEach(function(m){
var key='rv:'+m.id;
F.queued[key]=true;
stage.push({id:key,kind:'moment',screen:screen,wait:first?450:0,prio:4,
run:function(done){
delete F.queued[key];
if(!F.p||F.p.id!==p.id){done();return;}
try{St.markMomentSeen(p,m.id);}catch(e){report(e,'rivalSeen');}
save();
try{SUI.rivalMoment(m,p,{onDone:done});}catch(e){report(e,'rivalMoment');done();}
},
skip:function(){return typeof SUI.skip==='function'?SUI.skip():false;},
cancel:function(){if(typeof SUI.skip==='function')SUI.skip();},
drop:function(){delete F.queued[key];}});
first=false;
});


if(capMomentQueue(p,screen,first,nx))first=false;



var Tl=TC.ProTales,tale=null;
try{tale= !nx&&Tl&&SUI&&typeof SUI.tale==='function'?Tl.pending(p):null;}catch(eTl){tale=null;}
if(tale&&storyPush(p,screen,first,storySpec(p,'tl',tale),2))first=false;


if(!nx&&famQueue(p,screen,first))first=false;




giSeason(p);
try{if(!nx&&TC.GullyInvite&&typeof TC.GullyInvite.queue==='function'&&TC.GullyInvite.queue(p,screen,first,{stage:stage,save:save,live:matchLive,refresh:hubRefresh}))first=false;}catch(eGi){report(eGi,'gully.queue');}



if(!nx&&skQueue(p,screen,first))first=false;



if(!nx&&xrQueue(p,screen,first))first=false;

if(!nx&&legendQueue(p,screen))first=false;

try{if(!nx&&screen==='hub'&&TC.NicknamesUI&&TC.NicknamesUI.queue(p,{screen:screen,first:first}))first=false;}catch(eNk){report(eNk,'nick.queue');}



try{if(screen==='hub'&&TC.DailyUI&&typeof TC.DailyUI.queue==='function'&&TC.DailyUI.queue(p,{screen:screen}))first=false;}catch(eDq){report(eDq,'daily.queue');}




try{if(!nx&&screen==='hub'&&TC.FullMoment&&TC.FullMoment.queue(p,{screen:screen,first:first}))first=false;}catch(eFm){report(eFm,'fullmoment.queue');}



var brk= !!F.fromMatch;
F.fromMatch=false;
try{if(!nx&&screen==='hub'&&first&&brk&&TC.DailyUI&&typeof TC.DailyUI.askQueue==='function'&&TC.DailyUI.askQueue(p,{screen:screen,brk:true}))first=false;}catch(eNa){report(eNa,'notifask.queue');}
if(then){
if(first){then();return;}
stage.push({id:'then',kind:'call',screen:screen,run:function(done){done();then();}});
}
}


function lgQueue(p,screen,first,calls){
var PL=TC.ProLeagues,LUI=TC.ProLeaguesUI,ui=PUI(),stage=ui&&ui.stage;
if(!p|| !PL|| !LUI|| !stage)return false;
var card=null,nights=[];
try{card=typeof PL.card==='function'?PL.card(p):null;}catch(e){card=null;}
if(card){


if(!first)return false;
if(F.queued['lgc:'+p.id])return false;
F.queued['lgc:'+p.id]=true;
stage.push({id:'lgc:'+p.id,kind:'card',screen:screen,wait:first?450:0,prio:2,
run:function(done){
delete F.queued['lgc:'+p.id];
if(!F.p||F.p.id!==p.id){done();return;}
try{if(!LUI.card(p,done))done();}catch(e){report(e,'leagues.card');done();}
},
cancel:function(){try{PUI().kit.closeModal(true);}catch(e){}},
drop:function(){delete F.queued['lgc:'+p.id];}});
return true;
}
try{nights=typeof PL.nights==='function'?PL.nights(p):[];}catch(e){nights=[];}
var tplCall=(calls||[]).some(function(c){return c&&c.fast==='auction';});
nights=(nights||[]).filter(function(n){return n&& !n.seen&& !(tplCall&&n.lg==='tpl'&&n.sold);});
if(!nights.length)return false;
var n0=nights[0],key='lgn:'+n0.id;
for(var k in F.queued)if(/^lgn:/.test(k))return false;
F.queued[key]=true;
stage.push({id:key,kind:'moment',screen:screen,wait:first?450:0,prio:1,
run:function(done){
delete F.queued[key];
if(!F.p||F.p.id!==p.id){done();return;}
try{LUI.playNight(p,n0,{onDone:function(){save();done();}});}catch(e){report(e,'leagues.night');done();}
save();
},
skip:function(){return LUI.skip(false);},
cancel:function(){LUI.skip(true);},
drop:function(){delete F.queued[key];}});
return true;
}


function bodyQueue(p,screen){
var St=TC.ProStories,SUI=TC.ProStoriesUI,ui=PUI(),stage=ui&&ui.stage,card=null;
if(!p|| !St||typeof St.bodyCard!=='function'|| !SUI||typeof SUI.bodyCall!=='function'|| !stage||F.queued['body:'+p.season])return false;
try{card=St.bodyCard(p);}catch(e){card=null;}
if(!card)return false;
var key='body:'+p.season;
F.queued[key]=true;
stage.push({id:key,kind:'card',screen:screen,wait:450,prio:0,
run:function(done){
delete F.queued[key];
var c2=null;
try{c2=F.p&&F.p.id===p.id?St.bodyCard(p):null;}catch(e){c2=null;}
if(!c2){done();return;}
try{St.bodySeen(p);}catch(e){report(e,'bodySeen');}
save();
try{SUI.bodyCall(c2,p,{onDone:done});}catch(e){report(e,'bodyCall');done();}
},
cancel:function(){try{PUI().kit.closeModal(true);}catch(e){}},
drop:function(){delete F.queued[key];}});
return true;
}



function capMomentQueue(p,screen,first,nx){
var CM=TC.CapMoments,CU=TC.CapMomentsUI,Hr=TC.ProHeir,ui=PUI(),stage=ui&&ui.stage,any=false;
if(!p|| !CU|| !stage||F.auto)return false;
var v=null,a=null;
try{v=CM&&typeof CU.hundredth==='function'&& !matchLive()?CM.hubCard(p):null;}catch(e){report(e,'cap100.card');v=null;}
if(v&& !F.queued['c100:'+v.key]){
var key='c100:'+v.key;
F.queued[key]=true;
stage.push({id:key,kind:'card',screen:screen,wait:first?450:0,prio:1,
run:function(done){
delete F.queued[key];
var v2=null;
try{v2=F.p&&F.p.id===p.id?CM.hubCard(p):null;}catch(e){v2=null;}
if(!v2||v2.key!==v.key){done();return;}
try{CM.seen(p,v2.key);}catch(e){report(e,'cap100.seen');}
save();
try{if(!CU.hundredth(v2,p,{onDone:done}))done();}catch(e){report(e,'cap100.show');done();}
},
cancel:function(){try{PUI().kit.closeModal(true);}catch(e){}},
drop:function(){delete F.queued[key];}});
first=false;any=true;
}
try{a= !nx&&screen==='hub'&&Hr&&typeof Hr.capCard==='function'&&typeof CU.alfie==='function'?Hr.capCard(p):null;}catch(e){report(e,'alfiecap.card');a=null;}
if(a&& !F.queued['ac:'+a.key]){
var akey='ac:'+a.key;
F.queued[akey]=true;
stage.push({id:akey,kind:'card',screen:screen,wait:first?450:0,prio:3,
run:function(done){
delete F.queued[akey];
var a2=null;
try{a2=F.p&&F.p.id===p.id?Hr.capCard(p):null;}catch(e){a2=null;}
if(!a2){done();return;}
try{Hr.capSeen(p);}catch(e){report(e,'alfiecap.seen');}
save();
try{if(!CU.alfie(a2,p,{onDone:done}))done();}catch(e){report(e,'alfiecap.show');done();}
},
cancel:function(){try{PUI().kit.closeModal(true);}catch(e){}},
drop:function(){delete F.queued[akey];}});
any=true;
}
return any;
}


function famQueue(p,screen,first){
var Fm=TC.ProFamily,SUI=TC.ProStoriesUI,ui=PUI(),stage=ui&&ui.stage,card=null;
if(!p|| !Fm|| !SUI||typeof SUI.tale!=='function'|| !stage)return false;
try{card=Fm.pending(p);}catch(e){card=null;}
if(!card)return false;
return storyPush(p,screen,first,storySpec(p,'fam',card),2);
}

function matchLive(){
if(F.match&&F.match.fm&& !F.match.fm.result&&(F.match.fm.balls|0)>0)return true;
var ev=null;
try{ev=nextEv();}catch(e){ev=null;}
try{return!!(ev&&liveFor(ev));}catch(e2){return false;}
}








function titlesPending(p){
var PT=TC.ProTitles;
try{return PT&&p?PT.pending(p):[];}catch(e){report(e,'titles');return[];}
}

function titlesLifted(p){
var PT=TC.ProTitles,L=null;
try{L=typeof Game.liftPlanned==='function'?Game.liftPlanned():null;}catch(e){L=null;}
if(!PT|| !p|| !L|| !L.compId)return 0;
try{return PT.markSeen(p,'champ:'+L.compId+':'+L.season);}catch(e2){report(e2,'titles.lifted');return 0;}
}
function ceremonyOn(){
try{var s=Game.getSettings?Game.getSettings():null;return!(s&&s.ceremony===false);}catch(e){return true;}
}

function titlePlay(p,list,done0,fm){
var PT=TC.ProTitles,TS=TC.TrophyStage,pk=PT&&list.length?PT.pick(list):null,once=false;
var done=function(){if(once)return;once=true;done0();};
if(!pk){done();return;}
try{PT.markSeen(p,list.map(function(x){return x.id;}));}catch(e){report(e,'titles.seen');}
photoTake(p,fm);
save();
if(F.auto|| !ceremonyOn()|| !TS||typeof TS.play!=='function'){photoShown(p);done();return;}
var m=pk.main,started=false;
photoReady(p,m.id);
try{
started=TS.play({title:m.title,winner:m.winner,code:m.code,trophy:m.trophy,tier:m.tier,say:m.story||m.say,others:pk.others,yours:true,
onDone:function(){photoPlay(p,done,m.id);}});
}catch(e){report(e,'titles.play');started=false;}
if(!started)done();
}





function photoLook(row,team){
var CH=TC.Characters;
if(!CH|| !row)return null;
if(row.isPlayer&&row.look){
var lk=typeof Game.characterLook==='function'?Game.characterLook(row.look):row.look;
var a=CH.normalizeAppearance(lk);
if(typeof row.age==='number')a.age=row.age;
return a;
}
return CH.appearanceFor(row,team||null);
}

function photoSide(p,fm){
var T=fm&&fm.teams?fm.teams:null;
if(!T)return null;
var mine=function(t){return t&&Array.isArray(t.players)&&t.players.some(function(r){return r&&(r.isPlayer||r.id===p.id);});};
return mine(T.A)?T.A:mine(T.B)?T.B:T.A||null;
}
function photoTake(p,fm){
var K=TC.TitleKeeps;
if(!K|| !p)return 0;
var n=0;
try{
K.pending(p);
var had=p.titleMo&&Array.isArray(p.titleMo.ph)?p.titleMo.ph:[];
(p.awards||[]).forEach(function(a){
if(!TC.ProTitles|| !TC.ProTitles.isTitle(a)||a.ph||had.indexOf(a.id)>=0)return;
var side=null,ground='';

if(fm&&fm.competition&&a.comp===fm.competition&&fm.result){side=photoSide(p,fm);ground=fm.venueName||'';}
if(!side&&a.ref&&Pro()&&typeof Pro().squad==='function'){try{side=Pro().squad(p,a.ref,{season:a.season});}catch(eS){side=null;}}
if(K.take(p,a,side||{players:[]},{ground:ground,look:photoLook}))n++;
});
}catch(e){report(e,'photo.take');}
return n;
}
function photoInfo(p,id){try{return TC.TitleKeeps?TC.TitleKeeps.photo(p,id):null;}catch(e){report(e,'photo.info');return null;}}

function photoReady(p,id){
var TP=TC.TeamPhoto,K=TC.TitleKeeps;
if(!TP|| !K||F.auto)return;
if(!id){var l=[];try{l=K.pending(p);}catch(e0){l=[];}id=l.length?l[l.length-1].id:null;}
var info=id?photoInfo(p,id):null;
if(!info)return;
try{TP.render(info,function(){});}catch(e){report(e,'photo.render');}
}
function photoShown(p){
var K=TC.TitleKeeps;
try{if(K)K.markShown(p,K.pending(p).map(function(a){return a.id;}));}catch(e){report(e,'photo.shown');}
}

function photoPlay(p,done,id){
var K=TC.TitleKeeps,TP=TC.TeamPhoto,list=[];
try{list=K?K.pending(p):[];}catch(e){list=[];}
if(!list.length){done();return;}
var pickId=id&&list.some(function(a){return a.id===id;})?id:list[list.length-1].id;
photoShown(p);
save();
if(F.auto|| !ceremonyOn()|| !TP||typeof TP.moment!=='function'){done();return;}
var info=photoInfo(p,pickId),short=false;
try{var s=Game.getSettings?Game.getSettings():null;short= !!(s&&s.shortCelebrations);}catch(e2){short=false;}
var ok=false;
try{ok= !!info&&TP.moment({info:info,short:short,onDone:function(){done();}});}catch(e3){report(e3,'photo.moment');ok=false;}
if(!ok)done();
}

function photoQueue(p,screen,first){
var ui=PUI(),stage=ui&&ui.stage,K=TC.TitleKeeps;
if(!p|| !stage|| !K||matchLive()||F.auto)return false;
var list=[];
try{list=K.pending(p);}catch(e){list=[];}
if(!list.length)return false;
var key='ph:'+list.map(function(a){return a.id;}).join('|');
if(F.queued[key])return false;
F.queued[key]=true;
stage.push({id:key,kind:'moment',screen:screen,wait:first?450:0,prio:0,
run:function(done){
delete F.queued[key];
if(!F.p||F.p.id!==p.id||ui.current()!=='hub'){done();return;}
photoPlay(p,done);
},
skip:function(){return TC.TeamPhoto?TC.TeamPhoto.skip():false;},
cancel:function(){if(TC.TeamPhoto)TC.TeamPhoto.stop();},
drop:function(){delete F.queued[key];}});
return true;
}

function debugTrophy(p){
var TS=TC.TrophyStage,PT=TC.ProTitles,D=TC.ProData;
if(!TS|| !PT)return;
var tier= /^(club|domestic|stage|big)$/.test(String(P.proTier))?String(P.proTier):null,x=null;
(p.awards||[]).forEach(function(a){var y=PT.isTitle(a)?PT.info(p,a):null;if(y&&(!tier||y.tier===tier))x=y;});
if(!x){
var nat=D&&D.nation?D.nation(p.nation):null,nn=upper(nat?nat.name:p.nation),ct=p.contracts||{};
var side=function(c,d){return upper(c&&c.teamName?c.teamName:d);};
x=({club:{title:'SUBURBAN PREMIER LEAGUE',winner:side(ct.club,'Westville Wanderers'),trophy:'plate',say:null},
domestic:{title:nn+' FIRST-CLASS CHAMPIONSHIP',winner:side(ct.domestic,'Westville Wanderers'),trophy:null,say:side(ct.domestic,'Westville Wanderers').replace(/\b(\w)(\w*)/g,function(m,a,b){return a+b.toLowerCase();})+' won the four-day shield (it is a tray).'},
stage:{title:'PREMIER T20 LEAGUE',winner:side(ct.franchise,'Durban Dust Devils'),trophy:null,say:null},
big:{title:'T20 WORLD CUP',winner:nn,code:p.nation,trophy:'bats',say:'Three gold bats holding up a silver ball.'}})[tier||'domestic'];
x.tier=tier||'domestic';
}
try{TS.qaHold(String(P.proHold)!=='0');}catch(e){}
later(function(){
try{TS.play({title:x.title,winner:x.winner,code:x.code||null,trophy:x.trophy,tier:x.tier,say:x.story||x.say,others:P.proOthers?['INDIA ONE-DAY CUP','BAD LIGHT LEAGUE']:[],yours:true,onDone:function(){try{TS.qaHold(false);}catch(e2){}}});}
catch(e){report(e,'debugTrophy');}
},700);
}

function debugPhotos(p,n){
var PT=TC.ProTitles,K=TC.TitleKeeps,Pr=Pro(),ct=p.contracts||{},sides=[];
if(!PT|| !K|| !Pr)return;
['franchise','domestic','club','school'].forEach(function(k){if(ct[k]&&ct[k].team)sides.push({ref:ct[k].team,level:k});});
if(!sides.length)sides.push({ref:'dom:'+p.home,level:'domestic'});
var D=TC.ProData,nat=D&&D.nation?D.nation(p.nation):null,nn=nat?nat.name:'';
var COMP={franchise:['tpl','Premier T20 League'],domestic:['nt20',nn+' T20 Championship'],club:['spl','Suburban Premier League'],school:['sch',nn+' Schools Shield']};
var made=[],k0=P.proBoard?1:0;
for(var i=0;i<Math.max(n,k0);i++){
var sd=sides[i%sides.length],c=COMP[sd.level]||COMP.domestic,season=Math.max(1,p.season-1-Math.floor(i/sides.length));
var info=null;
try{info=Pr.teamInfo(sd.ref,p);}catch(e){info=null;}
if(!info)continue;
var id='champ:'+c[0]+':'+season;
if((p.awards||[]).some(function(a){return a&&a.id===id;}))continue;
p.awards.push({id:id,season:season,kind:'team',name:c[1]+' champions',text:info.name+' won the '+c[1]+'.',comp:c[0],side:info.name,code:info.code||null,title:c[1],ref:sd.ref});
made.push(id);
}
try{PT.markSeen(p,PT.pending(p).map(function(x){return x.id;}));}catch(e2){}
photoTake(p,null);
if(P.proShow!=='photo')photoShown(p);
save();
return made;
}
function debugPhotoMoment(p){
var TP=TC.TeamPhoto;
if(!TP)return;
try{TP.qaHold(String(P.proHold)!=='0');}catch(e){}
later(function(){
var K=TC.TitleKeeps,l=K?K.pending(p):[];
var id=l.length?l[l.length-1].id:null;
if(!id){var all=(p.awards||[]).filter(function(a){return a&&a.ph;});id=all.length?all[all.length-1].id:null;}
var info=id?photoInfo(p,id):null;
if(info){photoShown(p);TP.moment({info:info,short:false,onDone:function(){try{TP.qaHold(false);}catch(e2){}}});}
},900);
}

function titleQueue(p,screen,first){
var ui=PUI(),stage=ui&&ui.stage;
if(!p|| !stage||matchLive())return false;
var list=titlesPending(p);
if(!list.length)return false;
var key='tt:'+list.map(function(x){return x.id;}).join('|');
if(F.queued[key])return false;
F.queued[key]=true;
stage.push({id:key,kind:'moment',screen:screen,wait:first?450:0,prio:0,
run:function(done){
delete F.queued[key];
if(!F.p||F.p.id!==p.id||ui.current()!=='hub'){done();return;}
var l2=titlesPending(p);
if(!l2.length){done();return;}
titlePlay(p,l2,done);
},
skip:function(){if(TC.TeamPhoto&&TC.TeamPhoto.busy())return TC.TeamPhoto.skip();return TC.TrophyStage?TC.TrophyStage.skip():false;},
cancel:function(){if(TC.TrophyStage)TC.TrophyStage.stop();if(TC.TeamPhoto)TC.TeamPhoto.stop();},
drop:function(){delete F.queued[key];}});
return true;
}







function coachNote(p,dir){
var TU=TC.ProTablesUI,ui=PUI();
if(!p||F.auto|| !TU||matchLive())return false;
var up=dir!=='down',s=null;
try{s=up?Pro().stepUp(p,{live:false}):Pro().stepDown(p,{live:false});}catch(e){report(e,up?'stepUp':'stepDown');s=null;}
if(!s){hubRefresh();return false;}
var snap=undoSnap(p),key=(up?'su:':'sd:')+p.id;
var answer=function(how){
try{if(up?Pro().stepUpAnswer(p,how):Pro().stepDownAnswer(p,how))save();}catch(e){report(e,up?'stepUpAnswer':'stepDownAnswer');}
};
var tried=function(){
answer('try');
undoKeep(p,snap,key,'TRY '+diffWord(p.difficulty),up?'Step up?':'Take it easier?');
toast({title:'DIFFICULTY',icon:up?'up':'check',text:diffWord(p.difficulty)+' from the next match.'});
try{ui.update(p);}catch(eU){}
};
var o={from:coachName(p),onTry:tried,onDone:hubRefresh};
if(up)o.onLater=function(){answer('later');undoKeep(p,snap,key,'NOT NOW','Step up?');};
else o.onKeep=function(){answer('keep');undoKeep(p,snap,key,'KEEP '+diffWord(p.difficulty),'Take it easier?');};
try{return!!(up?TU.stepUpCard(s,p,o):TU.stepDownCard(s,p,o));}catch(e){report(e,up?'stepUpCard':'stepDownCard');return false;}
}
function diffWord(d){var D=TC.Diff;return D&&typeof D.name==='function'?D.name(d):String(d).toUpperCase();}


function skQueue(p,screen,first){
var R=TC.ProSkills,SUI=TC.ProStoriesUI,ui=PUI(),stage=ui&&ui.stage;
if(!R|| !SUI||typeof SUI.tale!=='function'|| !stage|| !p)return false;
var card=null;
try{card=R.pending(p);}catch(e){report(e,'skills.pending');card=null;}
if(!card)return false;



if(card.id==='style'&&screen==='hub'&&num(p.stats&&p.stats.matches,0)<STYLE_AFTER)return false;
return storyPush(p,screen,first,storySpec(p,'sk',card),2);
}
var STYLE_AFTER=5;


function styleFromCoach(p,c){
if(!c||c.id!=='style')return c;
var nm=coachName(p);
if(!nm)return c;
var o={};
for(var k in c)if(Object.prototype.hasOwnProperty.call(c,k))o[k]=c[k];
o.kicker='FROM '+upper(nm)+', YOUR COACH';
o.text=String(c.text||'').replace(/^(Two seasons in, and the coaches have seen enough\. |The coaches have seen enough\. )/,'"I have seen enough of you now." ');
return o;
}
function coachName(p){
try{var K=TC.ProFamily&&typeof TC.ProFamily.cast==='function'?TC.ProFamily.cast(p):null;return K&&K.coach&&K.coach.n?String(K.coach.n):'';}catch(e){return'';}
}











function parkList(p){return p&&p.flags&&Array.isArray(p.flags.park)?p.flags.park:null;}


function parked(p,key){var a=parkList(p);return!!(a&&a.indexOf(key)>=0)|| !!(p&&p.flags&&p.flags.parkAt&&typeof p.flags.parkAt[key]==='number');}
function park(p,key){
if(!p|| !key)return;
if(!p.flags||typeof p.flags!=='object')p.flags={};
var a=parkList(p)||(p.flags.park=[]);
if(a.indexOf(key)<0)a.push(key);
if(a.length>8)a.splice(0,a.length-8);
parkSeason(p,key);
}


function parkSeason(p,key){
var at=p.flags.parkAt&&typeof p.flags.parkAt==='object'?p.flags.parkAt:(p.flags.parkAt={});
if(typeof at[key]!=='number')at[key]=num(p.season,0);
var ks=Object.keys(at);
if(ks.length>24)ks.sort(function(a,b){return at[a]-at[b];}).slice(0,ks.length-24).forEach(function(k){if(k!==key)delete at[k];});
return at[key];
}
function unpark(p,key){
var a=parkList(p),i=a?a.indexOf(key): -1;
if(i>=0)a.splice(i,1);
if(a&& !a.length)delete p.flags.park;
if(p.flags&&p.flags.parkAt){delete p.flags.parkAt[key];if(!Object.keys(p.flags.parkAt).length)delete p.flags.parkAt;}
}

function hubRefresh(){
try{var ui=PUI();if(ui&&ui.current()==='hub'&& !(ui.kit.state().modal))ui.kit.refresh();}catch(e){}
}

var STORY_KINDS={
tl:{mod:function(){return TC.ProTales;},seen:['tale'],undo:true},
fam:{mod:function(){return TC.ProFamily;},undo:true},
sk:{mod:function(){return TC.ProSkills;},view:styleFromCoach,after:function(p){try{PUI().update(p);}catch(e){}}},
xr:{mod:function(){return TC.ProXroads;},seen:['xroads'],show:function(c,p,o){return TC.ProXroadsUI.card(c,p,o);}}
};
function storySpec(p,kind,card){
var K=STORY_KINDS[kind];
return{kind:kind,key:kind+':'+card.key,ck:card.key,title:card.title,kicker:card.kicker,icon:card.icon,K:K};
}

function storyShow(p,S,done){
var K=S.K,M=K.mod(),SUI=TC.ProStoriesUI,c2=null;
done=done||function(){};
try{c2=M&&F.p&&F.p.id===p.id?M.pending(p):null;}catch(e){c2=null;}
if(!c2||c2.key!==S.ck){unpark(p,S.key);done();return false;}
if(K.view)c2=K.view(p,c2);
var s0=seqOf(p),snap=K.undo?undoSnap(p):null;
var o={
onPick:function(id){
var r=M.choose(p,id);
if(r&&r.ok){
unpark(p,S.key);
if(K.seen)seenSince(p,s0,K.seen);
if(snap)undoKeep(p,snap,S.key,r.label||'',c2.title||'');
try{save();}catch(e){report(e,'story.save');}
if(K.after)K.after(p,r);
}
return r;
},
onLater:function(){park(p,S.key);try{save();}catch(e){report(e,'story.park');}},
onDone:function(){done();hubRefresh();}
};
try{if(K.show)K.show(c2,p,o);else SUI.tale(c2,p,o);}catch(e){report(e,'story.'+S.kind);done();return false;}
return true;
}

function storyPush(p,screen,first,S,prio){
var ui=PUI(),stage=ui&&ui.stage;
if(!stage||F.queued[S.key]||parked(p,S.key))return false;
F.queued[S.key]=true;
stage.push({id:S.key,kind:'card',screen:screen,wait:first?450:0,prio:prio||2,
run:function(done){delete F.queued[S.key];storyShow(p,S,done);},
cancel:function(){try{PUI().kit.closeModal(true);}catch(e){}},
drop:function(){delete F.queued[S.key];}});
return true;
}

function storyMessages(p){
var a=parkList(p),out=[];
if(!a||F.auto)return out;
a.slice().forEach(function(key){
var kind=key.split(':')[0],K=STORY_KINDS[kind],M=K&&K.mod(),c=null;
try{c=M&&typeof M.pending==='function'?M.pending(p):null;}catch(e){c=null;}
if(!c||kind+':'+c.key!==key){unpark(p,key);return;}

if(num(p.season,0)>parkSeason(p,key))return;
var S=storySpec(p,kind,c);

out.push({id:key,kind:'story',icon:c.icon||'star',prio:3,title:c.title,line:kind==='xr'?'Decide before the season ends. Otherwise your agent decides for you.':storyLine(c),
open:function(){storyShow(p,S,null);}});
});
return out;
}
function storyLine(c){
var k=String(c.kicker||'').toLowerCase();
return k?'Still waiting for your answer ('+k+').':'Still waiting for your answer.';
}


function undoFp(p){
try{return JSON.stringify([p.season,p.stats&&p.stats.matches,p.ratings,p.skillPoints,p.pointsSpent,p.difficulty,p.retired,(p.offers||[]).length,p.age]);}catch(e){return'';}
}
function undoSnap(p){try{return JSON.stringify(p);}catch(e){return null;}}

function undoKeep(p,snap,key,label,title){
if(!snap||F.auto)return;
F.undo={pid:p.id,key:key,label:String(label||''),title:String(title||''),snap:snap,fp:undoFp(p)};
}
function undoMessage(p){
var u=F.undo;
if(!u||F.auto|| !p||u.pid!==p.id)return null;
if(undoFp(p)!==u.fp){F.undo=null;return null;}
return{id:'undo',kind:'undo',icon:'back',prio:1,title:u.label?'YOU CHOSE: '+u.label:'YOUR LAST CHOICE',
line:'Changed your mind? You can undo it before your next match.',open:function(){undoAsk(p);}};
}

function undoAsk(p){
var u=F.undo,ui=PUI(),K=ui&&ui.kit;
if(!u|| !K)return;
var h=K.h,act=false;
var go=K.btn('btn-primary btn-block',[h('span',null,{text:'UNDO IT'})],function(){act=true;K.closeModal(true);undoApply(p);},{fid:'undo-go'});
var keep=K.btn('btn-ghost btn-block',[h('span',null,{text:'KEEP IT'})],function(){K.closeModal(true);},{fid:'undo-keep',back:true});
go.setAttribute('data-primary','');
K.openModal(h('div','pst-tale nev-undo',null,[
h('div','pst-kicker pst-tale-kick',null,[K.icon('back'),h('span',null,{text:'UNDO'})]),
h('b','pst-tale-t',{text:upper(u.title||'YOUR LAST CHOICE')}),
h('p','pst-tale-x',{text:'You chose '+(u.label||'an answer')+'. Undo it and the question waits for you again.'}),
h('div','pst-tale-foot nev-undo-foot',null,[go,keep])
]),{cls:'pui-modal-card--tale',label:'Undo your last choice',arm:K.ARM_MS||600,onClose:function(){if(!act)hubRefresh();}});
}

function undoApply(p){
var u=F.undo;
if(!u||u.pid!==p.id||undoFp(p)!==u.fp){F.undo=null;hubRefresh();return false;}
var was=null;
try{was=JSON.parse(u.snap);}catch(e){was=null;}
F.undo=null;
if(!was||was.id!==p.id){hubRefresh();return false;}
Object.keys(p).forEach(function(k){delete p[k];});
Object.keys(was).forEach(function(k){p[k]=was[k];});
if(!/^(su|sd|gi|gh):/.test(u.key))park(p,u.key);
save();
toast({title:'UNDONE',icon:'back',text:'It is waiting for your answer again.'});
try{PUI().update(p);}catch(eU){hubRefresh();}
return true;
}
PF._undo={apply:function(){return F.p?undoApply(F.p):false;},state:function(){return F.undo?{key:F.undo.key,label:F.undo.label}:null},fp:undoFp};

function coachMessages(p){
var TU=TC.ProTablesUI,out=[];
if(!p||F.auto|| !TU||matchLive())return out;
var nm=coachName(p)||'your coach',su=null,sd=null;
try{su=typeof Pro().stepUp==='function'?Pro().stepUp(p,{live:false}):null;}catch(e){su=null;}
try{sd= !su&&typeof Pro().stepDown==='function'?Pro().stepDown(p,{live:false}):null;}catch(e2){sd=null;}
if(su)out.push({id:'su:'+p.id,kind:'note',icon:'whistle',prio:2,title:'NOTE FROM '+upper(nm),line:'You are scoring easily. Want the bowling harder?',open:function(){coachNote(p,'up');}});
if(sd)out.push({id:'sd:'+p.id,kind:'note',icon:'whistle',prio:2,title:'NOTE FROM '+upper(nm),line:'The bowling has been on top. Want it a bit easier?',open:function(){coachNote(p,'down');}});
return out;
}

function seqOf(p){try{return Pro().seq?Pro().seq(p):0;}catch(e){return 0;}}
function seenSince(p,s0,tags){try{if(Pro().seen)Pro().seen(p,s0,tags);}catch(e){report(e,'news.seen');}}


function xrQueue(p,screen,first){
var R=TC.ProXroads,XU=TC.ProXroadsUI,ui=PUI(),stage=ui&&ui.stage,any=false;
if(!R|| !XU|| !stage|| !p)return false;
var card=null,ms=[];
try{card=R.pending(p);ms=R.moments(p);}catch(e){report(e,'xroads.pending');card=null;ms=[];}
if(card&&storyPush(p,screen,first,storySpec(p,'xr',card),2)){first=false;any=true;}
ms.filter(function(m){return!F.queued['xm:'+m.id];}).forEach(function(m){
var key='xm:'+m.id;
F.queued[key]=true;


stage.push({id:key,kind:'card',screen:screen,wait:first?450:0,prio:m.k==='trail'?0:3,
run:function(done){
delete F.queued[key];
if(!F.p||F.p.id!==p.id){done();return;}
try{R.markMoment(p,m.id);}catch(e){report(e,'xroads.seen');}
save();
try{if(!XU.moment(m,p,{onDone:done}))done();}catch(e){report(e,'xroads.moment');done();}
},
cancel:function(){try{PUI().kit.closeModal(true);}catch(e){}},
drop:function(){delete F.queued[key];}});
first=false;any=true;
});
return any;
}


function offSeasonGate(p){
var R=TC.ProXroads;
if(!p|| !R||F.auto|| !PUI().has|| !PUI().has('offseason'))return false;
var v=null;
try{v=R.offView(p);}catch(e){report(e,'offView');v=null;}
if(!v||(!v.open&& !v.booked)||F.offSeen===p.id+':'+p.season)return false;
F.offSeen=p.id+':'+p.season;
try{PUI().kit.state().ui.xroads=null;}catch(e){}
PUI().show('offseason',{player:p});
return true;
}


function legendQueue(p,screen,earned0){
var LU=TC.LegendUI;
if(!p|| !LU||typeof LU.queue!=='function')return false;
try{return LU.queue(p,{screen:screen||null,earned0:earned0});}catch(e){report(e,'legend.queue');return false;}
}

function legendEarned(p){return p&&p.legend&&typeof p.legend.earned==='number'?p.legend.earned:undefined;}




(function wrapCareerInit(){
var C=CUI();
if(!C||typeof C.init!=='function'||C.init.__proWrapped)return;
var orig=C.init;
C.init=function(root,h){
if(h&& !h.__pro)F.tourHandlers=h;
return orig.call(C,root,h);
};
C.init.__proWrapped=true;
})();
var FRAME_CREATE={span:1.3,head:0.3};




function previewKit(){
var d=F.draft||{},code=d.nation?d.nation:(TC.Region&&TC.Region.nationOr?TC.Region.nationOr('NAM'):'NAM'),ref=null,k=null;
if(d.custom)ref=d.cstart&&typeof d.cstart.team==='string'?d.cstart.team:null;
else if(typeof d.school==='string'&&d.school)ref='sch:'+d.school.replace(/^sch:/,'');
if(ref)k=teamKitOf(ref,code);
return k||kitOf(code);
}

function teamKitOf(ref,nation){
var info=null,K=TC.Kits,h=null;
try{info=Pro()&&typeof Pro().teamInfo==='function'?Pro().teamInfo(ref):null;}catch(e){info=null;}
if(!info|| !info.kit||typeof info.kit.shirt!=='string')return null;
if(ref.indexOf('sch:')===0&&info.nation&&info.nation!==nation)return null;
try{h=K&&typeof K.home==='function'?K.home(info):null;}catch(e2){h=null;}
return h||{shirt:info.kit.shirt,trousers:info.kit.trousers,accent:info.kit.accent};
}

function refreshPreview(){
if(!F.creating||Game.inMatch()|| !F.look)return false;
var opts={role:'batter',kit:previewKit(),headwear:'none'};
var key=JSON.stringify([F.look,opts]);
if(!Game.getPreviewCharacter()){Game.setPreviewCharacter(F.look,opts);F.lookKey=key;return true;}
if(key!==F.lookKey){F.lookKey=key;Game.updatePreviewCharacter(F.look,opts);}
return false;
}
function frame(rect,blend){
var ch=Game.getPreviewCharacter();
if(!ch||Game.inMatch()|| !F.creating)return;
Game.setPreviewRect(rect||null);
var W=window.innerWidth||1,H=window.innerHeight||1;
var r=rect||{left:W*0.08,top:H*0.06,width:W*0.84,height:H*0.6};
var fov=W>H?26:30;
var dist=clamp(FRAME_CREATE.span*H/(r.height*2*Math.tan(fov*Math.PI/360)),1.5,14);
try{ch.update(1/120);}catch(e){}
var v=ch.getHeadWorldPosition(new THREE.Vector3());
v.y-=FRAME_CREATE.span*0.5-FRAME_CREATE.head;
Game.framePreview(v,r,{dir:{x:0,z:1},dist:dist,fov:fov,side:0,push:0,blend:blend===undefined?0.6:blend});
}
var creatorHandlers={
__pro:true,
onCreate:function(d){createPlayer(d);},
onCreateChange:function(d){
if(d&&d.appearance){F.look=d.appearance;if(F.draft){F.draft.name=d.name;F.draft.appearance=d.appearance;}}
if(d&&F.draft){if(d.bat)F.draft.bat=d.bat;if(d.arm)F.draft.arm=d.arm;}
if(refreshPreview())frame(CUI().previewSlot(),0);
},
onBack:function(){closeCreator(true);if(F.draft&&F.draft.challenge)showFull();else if(F.draft&&F.draft.custom)showCustom();else showSchool();},

onEditPlay:function(){closeCreator(true);showFull();},
onScreen:function(name){
if(name!=='create')return;
try{Game.showMenuScene({lineup:false,blend:0});}catch(e){report(e,'creator.scene');}
refreshPreview();
frame(CUI().previewSlot(),0);
},
onPreviewSlot:function(rect){if(F.creating)frame(rect,0.45);}
};



function keepDraft(d){
var prev=F.draft||{};
F.draft={name:d.name||'',nation:d.nation,role:d.role,style:d.style,appearance:d.appearance||prev.appearance||null,
bat:d.bat==='L'?'L':'R',arm:d.arm==='L'?'L':'R',order:d.order||null,difficulty:d.difficulty||(TC.Diff?TC.Diff.DEFAULT:'easy'),
batOrder:d.batOrder||null,g:d.g==='f'||d.g==='m'?d.g:null,nameAuto:d.nameAuto,
school:d.school||(prev.nation===d.nation?prev.school:null)||null,

custom: !!d.custom,cstart:d.cstart||prev.cstart||null,
cheat: !!d.cheat&& !d.custom,
challenge:typeof d.challenge==='string'&& !d.custom&& !d.cheat?d.challenge:null,
born:d.born&&d.born!==d.nation?d.born:null};
return F.draft;
}
function showSchool(){
if(savesLocked()){lockedNotice();return;}
initUI();
menuScene();
PUI().show('school',{draft:F.draft||{}});
}


function canCustom(){try{return!!(TC.ProCustom&&TC.ProCustom.canStart()&&PUI().has&&PUI().has('custom'));}catch(e){return false;}}
function showCustom(){
if(savesLocked()){lockedNotice();return;}
initUI();
if(!canCustom()){if(F.draft)F.draft.custom=false;showFull();return;}
menuScene();
PUI().show('custom',{draft:F.draft||{}});
}
function openCreator(draft){
var C=CUI();
F.draft={name:draft.name||'',nation:draft.nation,role:draft.role,style:draft.style,appearance:draft.appearance||null,
school:draft.school||null,
bat:draft.bat==='L'?'L':'R',arm:draft.arm==='L'?'L':'R',order:draft.order||null,
difficulty:draft.difficulty||(TC.Diff?TC.Diff.DEFAULT:'easy'),
batOrder:draft.batOrder||null,
g:draft.g==='f'||draft.g==='m'?draft.g:null,nameAuto:draft.nameAuto,
custom: !!draft.custom,cstart:draft.cstart||null,
cheat: !!draft.cheat&& !draft.custom,
challenge:typeof draft.challenge==='string'?draft.challenge:null};
if(!C){createPlayer({name:F.draft.name,appearance:F.draft.appearance});return;}
F.creating=true;
F.look=F.draft.appearance||null;
F.lookKey='';
try{PUI().hide();}catch(e){}



try{if(TC.UI&&typeof TC.UI.currentScreen==='function'&&TC.UI.currentScreen()==='title')TC.UI.showScreen('none');}catch(eT){}
C.init(null,creatorHandlers);


var d={name:F.draft.name||'',bat:F.draft.bat,arm:F.draft.arm,g:F.draft.g};
if(F.draft.appearance)d.appearance=F.draft.appearance;

var play=null;
try{play=PUI()&&typeof PUI().playWords==='function'?PUI().playWords(F.draft):null;}catch(e){play=null;}

C.show('create',{draft:d,title:'NEW PRO',step:F.draft.challenge?'STEP 2 OF 2':'STEP 3 OF 3',noName:true,noHands:true,nation:F.draft.nation||null,play:play});
}

function closeCreator(hide){
if(!F.creating)return;
F.creating=false;
var C=CUI();
if(C){
try{C.init(null,F.tourHandlers||{});}catch(e){report(e,'creator.restore');}
if(hide!==false){try{C.hide();}catch(e){}}
}
try{Game.setPreviewCharacter(null);Game.setPreviewRect(null);}catch(e){}
}
function createPlayer(d){
if(savesLocked()){closeCreator(true);lockedNotice();return;}
var dr=F.draft||{};
var p=null,cs=dr.custom?dr.cstart||{}:null;


var X=TC.Cheat,chLeg=F.legacy&&F.legacy.cheat?F.legacy.cheat:null,chOn= !!(X&&(dr.cheat||chLeg));
if(chOn&& !chLeg&& !X.use()){
closeCreator(true);if(F.draft)F.draft.cheat=false;showFull();
toast({text:'A cheat career unlocks with '+X.NEED+' adverts, or comes with the Full Game.',kind:'info'});
return;
}
try{
var o={name:(d&&d.name)||dr.name,nation:dr.nation,role:dr.role,style:dr.style,
appearance:(d&&d.appearance)||dr.appearance||null,
bat:(d&&d.bat)||dr.bat,arm:(d&&d.arm)||dr.arm,legacy:F.legacy||null,
difficulty:(d&&d.difficulty)||dr.difficulty,
batOrder:dr.batOrder||null,
g:dr.g,
born:dr.born||null,
school:dr.school||true};
if(dr.challenge&&TC.ProChallenge){


p=TC.ProChallenge.start(o,dr.challenge);
if(p&&p.error){
if(p.error==='locked'||p.error==='unknown'){closeCreator(true);if(F.draft)F.draft.challenge=null;showFull();toast({text:p.error==='locked'?'Career challenges come with the Full Game.':'That challenge has gone. Pick another.',kind:'info'});return;}
throw new Error('challenge '+p.error);
}
}else if(cs){

o.age=cs.age;o.level=cs.level;o.team=cs.team;o.ratings=cs.ratings;
p=TC.ProCustom?TC.ProCustom.start(o):{error:'failed'};
if(p&&p.error){
if(p.error==='locked'){closeCreator(true);if(F.draft)F.draft.custom=false;showFull();toast({text:'Custom careers come with the Full Game.',kind:'info'});return;}
throw new Error('custom '+p.error);
}
}else p=Pro().newPlayer(o);


if(p&& !p.error){if(!p.flags||typeof p.flags!=='object')p.flags={};p.flags.ftue=1;}
if(p&& !p.error&&chOn)X.stamp(p,chLeg&&typeof chLeg==='object'?chLeg:null);
F.legacy=null;
}catch(e){report(e,'newPlayer');toast({text:'That did not work. Try again.',kind:'info'});return;}
F.p=p;
clearLive();
clearResume();
worldUp(p);
save();
closeCreator(true);
F.draft=null;
startedHub(p);
}






function startedOn(msg){
F.startLine=msg||null;
showHub();
if(msg&&TC.ProEasier)msg.help=TC.ProEasier.line(player());
try{openPrematch();}catch(e){report(e,'started.matchday');showHub();}
if(F.startLine){var m0=F.startLine;F.startLine=null;toast(m0);}
}

function schoolTown(p){
var ref=p&&p.school&&typeof p.school.ref==='string'?p.school.ref.replace(/^sch:/,''):'';
var sc=ref&&PD()&&typeof PD().school==='function'?PD().school(ref):null;
return sc&&sc.city?sc.city:null;
}

function startedHub(p){
var club=p.contracts&&p.contracts.club?p.contracts.club.teamName:'Westville CC';
var cl=p.custom?p.custom.level:null,ti=p.custom?Pro().teamInfo(p.custom.team):null,rule=TC.ProCustom?' '+TC.ProCustom.NOTE_RULES:'';

if(p.cheat&&typeof p.cheat==='object'){startedOn({title:'CHEAT CAREER: '+upper(club),text:'Set the limits on the CHEATS card. Nothing in this career goes on a record.',icon:'contract'});return;}

if(cl==='international')startedOn({title:'IN THE '+upper(ti?ti.name:'')+' SQUAD',text:'Aged '+p.age+', picked for the T20I series.'+rule,icon:'cap'});
else if(cl==='franchise'||cl==='domestic')startedOn({title:'SIGNED: '+upper(ti?ti.name:''),text:(cl==='franchise'?'The Premier T20 League, from your first ball.':'Two seasons with the province, aged '+p.age+'.')+rule,icon:'contract'});

else if(p.stage==='school')startedOn({title:'FIRST XI: '+upper(club),text:'School cricket in '+(schoolTown(p)||p.homeCity||'town')+', aged '+p.age+'.'+originLine(p),icon:'contract'});
else startedOn({title:'SIGNED: '+upper(club),text:'Club cricket in '+(p.homeCity||'the suburbs')+', aged '+p.age+'.'+originLine(p),icon:'contract'});
}


function originLine(p){
var GI=TC.GullyInvite,t=null;
try{t=GI&&typeof GI.originLine==='function'?GI.originLine(p):null;}catch(e){t=null;}
return t?' '+t:'';
}


function focusFor(p){

if(Pro()&&typeof Pro().focusFor==='function'){try{return Pro().focusFor(p);}catch(e){report(e,'focusFor');}}
var r=p&&p.ratings?p.ratings:{};
return{charges:2+(num(r.temperament,0)>=80?1:0),scale:0.6};
}



function newMatch(ev){
var fm=TC.FullMatch.create(ev.matchConfig);

try{if(!ev.toss&&TC.ProCaptain&&typeof TC.ProCaptain.tossBook==='function')TC.ProCaptain.tossBook(fm);}catch(e){report(e,'tossBook');}
return fm;
}

function prepareNext(){
var p=player();


if(p&&Pro()&&typeof Pro().batSync==='function')Pro().batSync(p);
var ev=nextEv();
if(!p|| !ev)return null;
var fm=null,resumed=false;
if(F.match&&F.match.ev&&F.match.ev.key===ev.key&&F.match.fm&& !F.match.fm.result){fm=F.match.fm;resumed= !!F.match.resumed;}
if(!fm){fm=liveFor(ev);resumed= !!fm;}
if(fm&&staleXI(ev,fm))fm=remadeFrom(ev,fm);
if(!fm){
try{fm=newMatch(ev);}catch(e){report(e,'create');toast({text:'Couldn\'t start the match. Try again.',kind:'info'});return null;}
}
F.match={ev:ev,fm:fm,resumed:resumed};
return F.match;
}




function xiIds(team){return team&&Array.isArray(team.players)?team.players.map(function(x){return x?String(x.id):'';}).join('|'):'';}
function staleXI(ev,fm){
if(!ev|| !ev.matchConfig|| !fm||fm.result||(fm.balls|0)>0||(fm.current|0)>0||(fm.log&&fm.log.length))return false;
var a=fm.teams&&fm.teams.A,b=ev.matchConfig.teamA;
if(!a|| !b)return false;
return xiIds(a)!==xiIds(b);
}
function remadeFrom(ev,old){
var fm=null;
try{fm=newMatch(ev);}catch(e){report(e,'remake.xi');return old;}
var t=old.toss;
if(t&&fm.toss&&(t.winner!==fm.toss.winner||t.decision!==fm.toss.decision)){
try{TC.FullMatch.setToss(fm,{winner:t.winner,choice:t.decision,call:t.call});}catch(e){report(e,'remake.toss');}
}
if(old.human)fm.human=old.human;
return fm;
}




function nextMatch(){
if(F.busy||F.nextWait)return;
var p=player();
if(p&& !F.auto){
F.nextWait=true;
queueMoments(p,null,function(){F.nextWait=false;nextMatchGo();},{next:true});
return;
}
nextMatchGo();
}
function nextMatchGo(gated){
if(F.busy)return;
if(openSitOut())return;
if(gated!==true){selGate(function(){nextMatchGo(true);});return;}
var m=prepareNext();
if(!m){showHub();return;}
startPlayed();
}







function selGate(go0){
var Sx=TC.ProSelect,CU=TC.ProClassUI,p=player(),Pm=TC.Params||{},gone=false;
var go=function(){if(gone)return;gone=true;go0();};
if(!Sx|| !CU|| !p||F.auto||Pm.autoplay||(window.__oa&& !window.__oaSel)){go();return;}
var ev=nextEv(),M=null;
if(!ev){go();return;}
var m=F.match&&F.match.ev&&F.match.ev.key===ev.key?F.match:null,lv=null;
if(m&&m.fm&&(m.resumed||(m.fm.balls|0)>0||m.fm.result)){go();return;}
try{lv=liveGet();}catch(e){lv=null;}
if(lv&&lv.fm&&lv.key===ev.key&&lv.id===p.id&&lv.season===p.season){go();return;}
try{M=Sx.due(p)?Sx.meeting(p):null;}catch(e){report(e,'sel.meeting');M=null;}

if(!M){try{if(Sx.due(p)&&typeof Sx.remembered==='function'&&Sx.remembered(p)){if(F.match&&F.match.fm&& !(F.match.fm.balls|0))F.match=null;save();}}catch(eR){report(eR,'sel.remembered');}go();return;}
var el=null;
try{
el=CU.meeting(M,{onDone:function(picks){
try{Sx.decide(p,picks);}catch(e){report(e,'sel.decide');}
if(F.match&&F.match.fm&& !(F.match.fm.balls|0))F.match=null;
save();
go();
}});
}catch(e){report(e,'sel.sheet');el=null;}
if(!el)go();
}


function nextMatchInfo(){
var ev=nextEv();
if(!ev)return null;
var opp=ev.opponent?(ev.opponent.name||ev.opponent.short||''):'';
return{key:ev.key||null,title:ev.title||null,opponent:opp||null,format:ev.formatLabel||ev.format||null,
level:ev.level||null,label:'NEXT MATCH'+(opp?': V '+upper(opp):'')};
}
















function openingWords(ev,fm,o){
var T=fm&&fm.teams;
if(!ev|| !T|| !T.A|| !T.B)return null;
o=o||{};
var first=ev.home?'A':'B',second=first==='A'?'B':'A';
var full=function(t){return String(t.name||t.short||t.code||'');};



var nm=function(s){return full(T[s]);};


var cname=String(ev.competition&&typeof ev.competition==='object'?ev.competition.name||ev.competition.short||'':ev.competition||'');
var stage=String(ev.stage||'');
var nat=null;
try{var p0=player(),N=p0&&PD()&&typeof PD().nation==='function'?PD().nation(p0.nation):null;nat=N?N.name:null;}catch(e){nat=null;}
var lvl=ev.level||fm.level;
if(nat&&(lvl==='school'||lvl==='club'||lvl==='domestic')&&cname.indexOf(nat+' ')===0&&cname.length>nat.length+4)cname=cname.slice(nat.length+1);
var dot=cname.lastIndexOf(' · '),tail=dot>0?upper(cname.slice(dot+3)):'';
if(tail&&upper(stage).slice(-tail.length)===tail)cname=cname.slice(0,dot);
var kicker=[cname,stage].filter(Boolean).join(' · ');

var test=String(fm.format||ev.format).toUpperCase()==='TEST',fmtW='';
if(test){
var lb=String(ev.formatLabel||'Test'),days=num(ev.days,0);
fmtW=lb==='Test'?'Test match':lb==='Four-day'?'Four-day match':lb;
if(days>0&&lb!=='Four-day')fmtW+=' · '+days+' days';
}else if(num(fm.overs,0)>0)fmtW=fm.overs+(fm.overs===1?' over a side':' overs a side');
var venue=String((ev.venue&&typeof ev.venue==='object'?ev.venue.name:ev.venue)||fm.venueName||'');

var tz=fm.toss||{},w=tz.winner==='A'||tz.winner==='B'?tz.winner:null,bf=fm.battingFirst==='A'||fm.battingFirst==='B'?fm.battingFirst:null;
var stat=null,tossLine='';
if(w&&bf){
stat=w===bf?nm(w)+' won the toss and chose to bat':nm(w)+' won the toss · '+nm(bf)+' bat first';
tossLine=full(T[w])+' won the toss and chose to '+(w===bf?'bat':'bowl')+'.';
}
var vs=full(T[first])+' v '+full(T[second]);
return{
kicker:upper(kicker),teams:[nm(first),nm(second)],sub:upper([fmtW,venue].filter(Boolean).join(' · ')),stat:o.toss|| !stat?null:upper(stat),
format:upper(fmtW),venue:upper(venue),
title:vs+(stage?', '+stage:''),
line:(kicker?kicker.replace(' · ',', ')+': ':'')+vs+(fmtW?', '+fmtW.replace(' · ',', '):'')+'.'+(tossLine&& !o.toss?' '+tossLine:'')
};
}



function openSitOut(){
var p=player(),ev=nextEv(),ui=PUI();
if(!p|| !ev|| !ev.absent|| !ui|| !ui.has|| !ui.has('sitout'))return false;
F.match=null;
clearLive();
ui.show('sitout',{player:p,event:ev});
return true;
}


function playFromHub(gated){
if(openSitOut())return;
if(gated!==true){selGate(function(){playFromHub(true);});return;}
var m=prepareNext();
if(!m){showHub();return;}
if(m.resumed||m.fm.result||(m.fm.balls|0)>0){openPrematch();return;}
F.direct=true;
startPlayed();
F.direct=false;
}
function openPrematch(gated){
if(openSitOut())return;
if(gated!==true){selGate(function(){openPrematch(true);});return;}
var p=player();
var m=prepareNext();
if(!p|| !m){showHub();return;}
if(m.fm.result){startPlayed();return;}
var ev=m.ev,fm=m.fm,resumed=m.resumed;



var tixFirst=false;
try{tixFirst= !resumed&&tixDue(p,ev,true);}catch(eTs){tixFirst=false;}
var startLine=F.startLine||null;
F.startLine=null;
PUI().show('prematch',{player:p,event:ev,fm:fm,ticketKey:ticketCtx(p,ev).key,tixFirst:tixFirst,startLine:startLine});
if(tixFirst)tixSeen(p);
prepMatch(fm);
if(resumed){
var inn=TC.FullMatch.currentInnings(fm);

var tm=TC.ProTeam&&TC.ProTeam.started(fm)?TC.ProTeam.mode(fm):null,tw=tm?TC.ProTeam.words(tm):null;

var ow=null;
try{ow=openingWords(ev,fm,{toss:true});}catch(eO){ow=null;}
toast({title:'MATCH IN PROGRESS',text:(ow?ow.title+'. ':'')+'Picking up at '+(inn?inn.runs+'/'+inn.wickets+' ('+U.formatOvers(inn.balls)+')':'where you left it')+'.'+
(tw?' The whole team: '+tw.label.toLowerCase()+', still yours.':''),icon:'play'});
}
}











function tixDue(p,ev,line){
var S=TC.Store,SU=TC.StoreUI;
if(!p|| !ev|| !S|| !SU||typeof SU.ticketsStart!=='function'||typeof S.firstTicket!=='function')return false;
if(p.flags&&p.flags.tixStart)return false;
var Pm=TC.Params||{};


if(!line&&(Pm.autoplay||window.__oa))return false;
try{return!!S.firstTicket(ticketCtx(p,ev));}catch(e){return false;}
}
function tixSeen(p){
if(!p.flags||typeof p.flags!=='object')p.flags={};
p.flags.tixStart=1;
save();
}


function teamPick(){
var T=TC.ProTeam,p=player(),m=F.match;
if(!T|| !p||F.busy|| !PUI()||PUI().current()!=='prematch')return;
if(!T.unlocked()){
var SU=TC.StoreUI;
if(SU&&typeof SU.shop==='function')SU.shop({context:'tickets',focus:'full',onDone:function(){if(PUI().current()==='prematch')openPrematch();}});
else toast({text:'The whole team comes with the Full Game. The shop opens in the Android app.',kind:'info'});
return;
}
if(!m|| !m.fm||m.fm.result||T.started(m.fm))return;
T.picker({onPick:function(mode){teamPlay(mode);}});
}

function teamPlay(mode){
var T=TC.ProTeam,m=F.match;
if(!T|| !m|| !m.fm||F.busy|| !PUI()||PUI().current()!=='prematch'|| !T.unlocked()||T.started(m.fm))return;
if(!T.set(m.fm,mode))return;
startPlayed();
}

function callBackArm(p,fm){
var CB=TC.CallBack,Pm=TC.Params||{};
if(!CB||F.auto||Pm.autoplay||(window.__oa&& !window.__oaCallBack))return;
try{if(CB.first(p))CB.arm(fm);}catch(e){report(e,'callback.arm');}
}

function firstBallArm(p,fm){
var FB=TC.FirstBall,Pm=TC.Params||{};
if(!FB||F.auto||Pm.autoplay||(window.__oa&& !window.__oaFirstBall))return;
try{FB.arm(fm,p);}catch(e){report(e,'firstball.arm');}
}
function startPlayed(resume){
var p=player(),m=F.match;
if(!p|| !m|| !m.fm||F.busy)return;

if(m.fm.result){
try{PUI().hide();}catch(e0){}
if(soDue(m.fm)&&played(m.fm)){dropToasts();overlayOff();startSuperOver(m.fm);return;}
finishMatch(m.fm,!played(m.fm));
return;
}


var St=TC.Store;
if(St&&typeof St.careerStart==='function'&& !resume&& !m.resumed){




if(tixDue(p,m.ev,true))tixSeen(p);
var tk=St.careerStart(ticketCtx(p,m.ev));
if(!tk.ok){


var card=TC.StoreUI?TC.StoreUI.outOfMatches({p:p,onGranted:function(){startPlayed();}}):null;

if(!card)toast({text:'No match tickets left. Simming a match is always free, and your next ticket is back soon.',kind:'info'});
return;
}
}
F.busy=true;
later(function(){F.busy=false;},600);
dropToasts();
overlayOff();
try{PUI().hide();}catch(e){}
if(!resume&& !m.resumed)callBackArm(p,m.fm);
if(!resume&& !m.resumed)firstBallArm(p,m.fm);
saveLive(m.fm);


var ev0=m.ev,fm0=m.fm;
var opening=resume||(fm0.balls|0)>0||(fm0.current|0)>0?null:function(o){return openingWords(ev0,fm0,o);};
Game.startFullMatch({
fm:m.fm,pro:p,venue:m.fm.venue,focus:focusFor(p),resume:resume||null,opening:opening,openForce: !!(F.direct&&opening),
cb:{onUpdate:onMatchUpdate,onBreak:onBreak,onEnd:onEnd,onQuit:onQuit,resumeCtx:resumeCtx}
});
}

function resumeCtx(fm){
var p=player(),ev=F.match?F.match.ev:null;
if(!p|| !fm)return null;
var opp=ev&&ev.opponent?(ev.opponent.name||ev.opponent.short||''):'';
return{key:fm.eventKey||(ev?ev.key:null),season:p.season,id:p.id,label:'PRO CAREER'+(opp?' · V '+upper(opp):'')};
}

function resumeFromBoot(rec){
if(!ready())return false;
var ctx0=rec&&rec.ctx?rec.ctx:{},p0=player();

if(ctx0.id&&(!p0||p0.id!==ctx0.id)&&Pro().slots){
var sl=null;
try{sl=Pro().slots().filter(function(s){return s.card&&s.card.id===ctx0.id;})[0]||null;}catch(e){sl=null;}
if(sl)slotSwitch(sl.n);
}
var p=player(),ev=nextEv(),ctx=rec&&rec.ctx?rec.ctx:{};
if(!p|| !ev||ctx.id!==p.id||ctx.season!==p.season||(ctx.key&&ctx.key!==ev.key))return false;
var fm=liveFor(ev);
if(!fm)return false;
initUI();
backTrap();
F.match={ev:ev,fm:fm,resumed:true};
F.busy=false;
startPlayed(rec);
return true;
}

function wagonFor(fm){
try{return typeof Game.getWagon==='function'?Game.getWagon(fm):null;}catch(e){report(e,'wagon');return null;}
}
function onBreak(fm){
saveLive(fm);
overlayOff();
try{TC.UI.setHUDVisible(false);}catch(e){}



var ground=false;
try{ground=typeof Game.fullBreakGround==='function'&& !!Game.fullBreakGround();}catch(eG){report(eG,'break.ground');ground=false;}
PUI().show('innings_break',{player:player(),fm:fm,wagon:wagonFor(fm),ground:ground});
}
function onEnd(fm){
overlayOff();
try{TC.UI.setHUDVisible(false);TC.Audio.stopAmbience();}catch(e){}
if(soDue(fm)){startSuperOver(fm);return;}
finishMatch(fm,false);
}







function soDue(fm){return!!(fm&&fm.result&&fm.result.soDue&&TC.FullMatch&&typeof TC.FullMatch.soMatch==='function');}
function startSuperOver(main){
var p=player();
var S=F.so&&F.so.main===main?F.so:(F.so={main:main,list:[]});
var so=null;
try{so=p?TC.FullMatch.soMatch(main,0):null;}catch(e){report(e,'so.make');so=null;}
if(!so){F.so=null;finishMatch(main,false);return;}
S.cur=so;
saveLive(main);
var n=so.so,ev=F.match&&F.match.ev?F.match.ev:nextEv();
var opening=function(){return soWords(ev,so,n,main);};
if(F.auto)autoLog('SUPER OVER '+n+': '+so.teams[so.battingFirst].name+' bat first');
Game.startFullMatch({
fm:so,pro:p,venue:so.venue||main.venue,focus:{charges:0,scale:0.6},save:false,opening:opening,openForce:true,
cb:{onUpdate:onMatchUpdate,onBreak:soBreak,onEnd:soEnd,onQuit:soQuit}
});
}


function soWords(ev,so,n,main){
var W=TC.FullMatch.soCard(main||so,so),NM=upper(W.name);
var T=so.teams,bf=so.battingFirst==='B'?'B':'A',other=bf==='A'?'B':'A';
var nm=function(s){return String(T[s].short||T[s].name||'');};
var ord=n<=1?'':['','','SECOND ','THIRD ','FOURTH ','FIFTH ','SIXTH ','SEVENTH ','EIGHTH ','NINTH ','TENTH '][n]||n+'TH ';
var stage=ev&&ev.stage&&ev.knockout?upper(ev.stage):'';
return{kicker:(n>1?'TIED AGAIN · ':'MATCH TIED · ')+ord+NM+(stage?' · '+stage:''),teams:[nm(bf),nm(other)],
sub:(W.balls<6?'FIVE BALLS A SIDE':'ONE OVER A SIDE')+' · TWO WICKETS',stat:upper(nm(bf)+' bat first'),format:NM,venue:'',
note:W.bar||W.line,
title:(ord?ord.charAt(0)+ord.slice(1).toLowerCase():'')+W.name,
line:(n>1?'Tied again. Another '+W.name+': ':'The match is tied. A '+W.name+' decides it: ')+String(T[bf].name)+' bat first. '+
(W.balls<6?'Five balls':'One over')+' each, two wickets. '+W.line+(W.bar?' '+W.bar:'')};
}
function soBreak(){
try{saveLive(F.so?F.so.main:null);}catch(e){}
Game.fullNextInnings();
}
function soEnd(so){
var S=F.so;
overlayOff();
try{TC.UI.setHUDVisible(false);TC.Audio.stopAmbience();}catch(e){}
if(!S)return;
S.list.push(so);

var again=false;
try{again=TC.FullMatch.soNote(S.main,so);}catch(eN){report(eN,'so.note');}
if(again){startSuperOver(S.main);return;}
var main=S.main;
F.so=null;
try{TC.FullMatch.soApply(main,S.list);}catch(e){report(e,'so.apply');}
if(F.auto)autoLog('SUPER OVER: '+(main.result?main.result.text:'?'));
finishMatch(main,false);
}
function soQuit(){
var S=F.so;
F.so=null;
if(S)saveLive(S.main);
overlayOff();
showHub({title:'MATCH SAVED',text:'The Super Over waits for you. Play on from the hub.',icon:'play'});
return true;
}
function onQuit(fm){
if(F.completing)return true;
saveLive(fm);
overlayOff();
showHub({title:'MATCH SAVED',text:'Play on from the hub whenever you like. The umpire will wait.',icon:'play'});
return true;
}




function finishMatch(fm,simulated){
var hubSim= !!F.hubSim;
F.hubSim=false;
if(F.completing)return;
var p=player();


var tkUsed=false;
try{var tev=nextEv();tkUsed= !!(TC.Store&&typeof TC.Store.ticketUsed==='function'&&tev&&TC.Store.ticketUsed(ticketCtx(p,tev)));}catch(eT){tkUsed=false;}

F.rainTk=false;
if(tkUsed&&fm&&fm.result&&fm.result.noResult&&fm.result.rain){
try{var rb=TC.Store.refundTicket?TC.Store.refundTicket(ticketCtx(p,tev)):null;F.rainTk= !!(rb&&rb.given>0);tkUsed= !F.rainTk;}catch(eR){report(eR,'rain.ticket');}
}
F.tkUsed=tkUsed;




F.idleTk=null;
try{
if(tkUsed&& !hubSim&&fm&&fm.result&& !fm.result.noResult&&TC.FullMatch.playerIdle&&TC.FullMatch.playerIdle(fm,fm.playerId))F.idleTk=ticketCtx(p,tev);
}catch(eI){report(eI,'idle.ticket');F.idleTk=null;}

clearResume();
F.match=null;
var opts=null;
try{opts=completeOpts(fm,simulated);}catch(e0){completeFailed(e0);return;}


opts.seen=true;
if(typeof Pro().completeMatchAsync==='function'){
F.busy=true;F.completing=true;
Pro().completeMatchAsync(p,fm,opts).then(function(rep){
F.completing=false;F.busy=false;
afterComplete(p,fm,simulated,rep);
},function(e){
F.completing=false;F.busy=false;
completeFailed(e);
});
return;
}
var rep=null;
try{rep=Pro().completeMatch(p,fm,opts);}catch(e){completeFailed(e);return;}
afterComplete(p,fm,simulated,rep);
}


function proPaceTip(simulated,idle){
if(simulated||idle||F.auto|| !TC.Calm||typeof TC.Calm.paceTip!=='function')return false;
var s=null;
try{s=TC.Game&&typeof TC.Game.getSettings==='function'?TC.Game.getSettings():null;}catch(e){s=null;}
return TC.Calm.paceTip({pace:s?s.pace:null,played:true,tutorial:false,nets:false,busy:false});
}

function completeOpts(fm,simulated){
var fig=TC.FullMatch.playerFigures(fm,fm.playerId);
var simBalls=fig&&fig.simulated?num(fig.simulated.batBalls,0)+num(fig.simulated.bowlBalls,0):0;
return simulated?{simulated:true,simulatedOwnBalls:simBalls}:{simulatedOwnBalls:simBalls,wagon:wagonFor(fm)};
}
function completeFailed(e){
report(e,'completeMatch');
clearLive();
F.idleTk=null;
F.p=null;
showHub({text:'That match couldn\'t be saved, so it doesn\'t count.',kind:'info'});
}

function afterComplete(p,fm,simulated,rep){
save();
durable();
clearLiveOnDisk(fm&&fm.eventKey?fm.eventKey:null);

F.idleBack=false;
if(F.idleTk){
try{var ib=TC.Store&&TC.Store.refundTicket?TC.Store.refundTicket(F.idleTk):null;if(ib&&ib.given>0){F.idleBack=true;F.tkUsed=false;}}catch(eIb){report(eIb,'idle.refund');}
F.idleTk=null;
}
try{TC.UI.showScreen('none');}catch(e){}


if(rep&&rep.absent&&PUI().has&&PUI().has('sitout')){
PUI().show('sitout',{player:p,report:rep,fm:fm,nextMatch:nextMatchInfo()});
if(F.auto){F.auto.matches++;autoLog('match '+F.auto.matches+' (missed: '+rep.absent.reason+'): '+(fm.result?fm.result.text:'?'));}
return;
}


var dailyRes=null;
try{dailyRes=TC.Daily&&typeof TC.Daily.afterMatch==='function'?TC.Daily.afterMatch(p,fm,simulated,rep):null;}catch(eDy){report(eDy,'daily');}
try{if(TC.DailyUI&&typeof TC.DailyUI.refreshNotify==='function')TC.DailyUI.refreshNotify(p);}catch(eNf){report(eNf,'notify');}
try{if(simulated&&TC.DailyUI&&typeof TC.DailyUI.simmed==='function')TC.DailyUI.simmed();}catch(eSm){report(eSm,'simmed');}

try{if(TC.DailyUI&&typeof TC.DailyUI.played==='function')TC.DailyUI.played();}catch(ePl){report(ePl,'played');}

postAdEnd(fm,rep);

var tkUsed= !!F.tkUsed,rainTk= !!F.rainTk,idleTk= !!F.idleBack;
F.tkUsed=false;F.rainTk=false;F.idleBack=false;
var report2=function(){
PUI().show('postmatch',{player:p,report:rep,fm:fm,wagon:simulated?[]:wagonFor(fm),nextMatch:nextMatchInfo(),ticketUsed:tkUsed,rainTicket:rainTk,idleTicket:idleTk,missions:dailyRes,
paceTip:proPaceTip(simulated,idleTk)});
};


titlesLifted(p);
var tl=titlesPending(p),inMatch=false;
try{inMatch= !!(Game.inMatch&&Game.inMatch());}catch(eIm){inMatch=true;}
var stg=PUI()&&PUI().stage,gone=false;

var lifted= !tl.length&&photoTake(p,fm)>0;
if(lifted){save();photoReady(p,null);}
if(tl.length&& !inMatch&& !F.auto&&stg&&typeof stg.push==='function'){

stg.push({id:'tt:now',kind:'moment',prio:0,
run:function(done){if(gone|| !F.p||F.p.id!==p.id){done();return;}titlePlay(p,tl,function(){done();if(!gone)report2();},fm);},
skip:function(){if(TC.TeamPhoto&&TC.TeamPhoto.busy())return TC.TeamPhoto.skip();return TC.TrophyStage?TC.TrophyStage.skip():false;},
cancel:function(){gone=true;if(TC.TrophyStage)TC.TrophyStage.stop();if(TC.TeamPhoto)TC.TeamPhoto.stop();},
drop:function(){gone=true;}});
}else if(tl.length&& !inMatch&& !F.auto)titlePlay(p,tl,report2,fm);
else if(lifted&& !F.auto)photoPlay(p,report2);
else report2();
if(F.auto){
F.auto.matches++;
var yb=rep.yourBatting,yw=rep.yourBowling;
autoLog('match '+F.auto.matches+(simulated?' (SIM MATCH)':' (played)')+': '+(fm.result?fm.result.text:'?')+
' · you '+(yb?yb.runs+(yb.notOut?'*':'')+' ('+yb.balls+')':'dnb')+(yw?' & '+yw.wkts+'-'+yw.runs:'')+
' · +'+(rep.xp?rep.xp.gained:0)+' XP · season '+p.season+' · OVR '+rep.ovr);
}
}


function postAdEnd(fm,rep){
var A=TC.PostAd;
if(!A||typeof A.matchEnd!=='function'|| !fm|| !rep)return;
var yb=rep.yourBatting,yw=rep.yourBowling;
try{A.matchEnd(fm,{won: !!rep.won,runs:yb?yb.runs|0:0,wkts:yw?yw.wkts|0:0,mode:'pro'});}catch(e){report(e,'postad.end');}
}

function postAdGate(go,o){
var A=TC.PostAd,up=false;


var st=PUI()&&PUI().stage,busyNow=false;
try{busyNow= !!((st&&typeof st.playing==='function'&&st.playing())||(TC.TrophyStage&&TC.TrophyStage.busy())||(TC.TeamPhoto&&TC.TeamPhoto.busy()));}catch(eB){busyNow=false;}
if(busyNow&& !(o&&o.waited>40)){later(function(){postAdGate(go,{wallNext:o&&o.wallNext,waited:((o&&o.waited)|0)+1});},250);return;}


try{if(A&&o&&o.wallNext&&typeof A.hold==='function'&&wallAhead()){A.hold('wall');go();return;}}catch(e0){report(e0,'postad.wall');}


try{if(A&&typeof A.hold==='function'&&houseAhead()){A.hold('house');go();return;}}catch(e1){report(e1,'postad.house');}
try{up= !!(A&&typeof A.gate==='function'&&A.gate(function(){try{go();}catch(e){report(e,'postad.go');}},{mode:'pro'}));}catch(e){report(e,'postad.gate');up=false;}
if(!up)go();
}

function wallAhead(){
var p=player(),ev=p?nextEv():null,S=TC.Store;
if(!p|| !ev|| !S||typeof S.careerGate!=='function')return false;
var g=S.careerGate(ticketCtx(p,ev));

return!!(g&&((!g.ok&&g.reason==='tickets')||g.free==='house'));
}

function houseAhead(){
var p=player(),ev=p?nextEv():null,S=TC.Store;
if(!p|| !S||typeof S.onTheHouse!=='function')return false;
return!!S.onTheHouse(ev?ticketCtx(p,ev):{p:p});
}
function played(fm){
for(var i=0;i<fm.log.length;i++)if(!fm.log[i].sim)return true;
return false;
}

function simMatch(){
var p=player(),ev=nextEv();
if(!p|| !ev||F.busy)return;
var fm=F.match&&F.match.ev&&F.match.ev.key===ev.key&&F.match.fm&& !F.match.fm.result?F.match.fm:null;
if(!fm)fm=liveFor(ev);
if(!fm){
try{fm=newMatch(ev);}catch(e){report(e,'create');return;}
}
F.busy=true;
simToEnd(fm).then(function(){
F.busy=false;
F.hubSim=true;
finishMatch(fm,!played(fm));
},function(e){
F.busy=false;
report(e,'simMatch');
showHub({text:'Rain stopped play. Try that again.',kind:'info'});
});
}


function simToEnd(fm){

var test=fm.format==='TEST',shown=false;
var progress=test?function(chunk,f){
try{
var inn=TC.FullMatch.currentInnings(f),t=inn&&inn.test;
if(!inn)return;
TC.UI.showScreen('loading',{text:(t?'DAY '+t.day+' · ':'')+upper(f.teams[inn.battingSide].short)+' '+inn.runs+'/'+inn.wickets,progress:null});
shown=true;
}catch(e){}
}:null;

var roOn= !!(TC.RunOutMode&&Game.playRunOut&&typeof TC.Sim.applyRunOutResult==='function');
return TC.Sim.simUntilAsync(fm,null,{sliceMs:10,onProgress:progress,runOuts:roOn}).then(function(res){
if(shown&&(fm.result|| !(res&&res.paused))){try{TC.UI.showScreen('none');}catch(e){}}


var ro=res&&res.paused==='runout'?res:null;
if(ro&&ro.ball&&roOn&& !fm.result){
return new Promise(function(resolve){
var pr=player(),shownR=false,ch=ro.ball.runOutChance||{};
var doneR=function(result){
try{TC.Sim.applyRunOutResult(fm,ro.ball,result||null);}catch(e){report(e,'runout.apply');}
if(shownR){try{TC.UI.showScreen('loading',{text:'Simulating the rest',progress:null});}catch(e2){}}
resolve();
};
if(F.auto||TC.RunOutMode.wants(ch)){
shownR=true;
try{PUI().hide();Game.showMenuScene({lineup:false,blend:0});}catch(e){}
Game.playRunOut(ch,ro.ball,doneR,{look:pr?pr.appearance:null,fm:fm});
}else doneR(null);
}).then(function(){return fm.result?null:simToEnd(fm);});
}
var pause=res&&res.paused==='catch'?res:null;
if(!pause&&Array.isArray(res)&&res.length&&res[res.length-1]&&res[res.length-1].paused==='catch')pause=res[res.length-1];
if(!pause|| !pause.ball||typeof TC.Sim.applyCatchResult!=='function'||fm.result)return null;
return new Promise(function(resolve){
var p=player(),shown=false;
var done=function(caught){
try{TC.Sim.applyCatchResult(fm,pause.ball,caught);}catch(e){report(e,'catch.apply');}
if(shown){try{TC.UI.showScreen('loading',{text:'Simulating the rest',progress:null});}catch(e2){}}
resolve();
};
if(TC.CatchMode&&Game.playCatch){

shown=true;
try{PUI().hide();Game.showMenuScene({lineup:false,blend:0});}catch(e){}

Game.playCatch(pause.chance||pause.ball.catchChance||{},pause.ball,done,{look:p?p.appearance:null,skip:true,
legend:p&&TC.Legend&&typeof TC.Legend.matchCfg==='function'?TC.Legend.matchCfg(p):null});
}else done(undefined);
}).then(function(){return fm.result?null:simToEnd(fm);});
});
}


function side(fm){
var s='A';
['A','B'].forEach(function(k){fm.teams[k].players.forEach(function(pl){if(pl.id===fm.playerId)s=k;});});
return s;
}
function batEntry(inn,pid){
var out=null;
if(inn)inn.batters.forEach(function(b,i){if(!out&&b.player&&b.player.id===pid)out={b:b,i:i};});
return out;
}
function bowlEntry(inn,pid){
var out=null;
if(inn)inn.bowlers.forEach(function(b){if(!out&&b.player&&b.player.id===pid)out=b;});
return out;
}
function figures(b){return U.formatOvers(b.balls)+'-'+(b.maidens||0)+'-'+b.runs+'-'+b.wickets;}

function yourBatting(fm){
var s=side(fm),found=null;
fm.innings.forEach(function(inn){if(inn&&inn.battingSide===s){var e=batEntry(inn,fm.playerId);if(e&&(e.b.balls>0||e.b.out||e.i===inn.strikerIdx||e.i===inn.nonStrikerIdx))found={e:e,inn:inn};}});
return found;
}
function yourBowling(fm){
var s=side(fm),found=null;
fm.innings.forEach(function(inn){if(inn&&inn.bowlingSide===s){var b=bowlEntry(inn,fm.playerId);if(b&&(b.balls>0||(inn===fm.innings[fm.current]&&TC.FullMatch.isPlayerBowling(fm))))found=b;}});
return found;
}

function lastInnings(fm){return fm.format==='TEST'?fm.current>=3:fm.current!==0;}
function contextNote(fm,inn){
var s=side(fm),cw=null;
if(fm.format==='TEST'){

var t=inn.test||(TC.FullMatch.testState?TC.FullMatch.testState(fm,inn):null);
if(!t)return'TEST MATCH';


cw=TC.Match.chase({test:true,runs:inn.runs,target:t.need!==null&&t.need!==undefined?inn.target:null,lead:t.lead,inningsNo:t.inningsNo});
return'DAY '+t.day+' · S'+t.session+(cw?' · '+cw.short:'')+(t.need!==null&&t.need!==undefined?' · '+t.oversLeft+' OV LEFT':'');
}
if(fm.current===0){
var proj=inn.balls>=6?Math.round(inn.runs*inn.oversLimit*6/inn.balls):null;
return(inn.battingSide===s?'SETTING':'1ST INNS')+(proj!==null?' · PROJ '+proj:'');
}

return(inn.battingSide===s?'CHASE '+inn.target:'DEFEND '+(inn.target-1))+((cw=TC.Match.chase({runs:inn.runs,target:inn.target,ballsLeft:inn.oversLimit*6-inn.balls}))?' · '+cw.text:'');
}
function barModel(fm,inn){
var ev=F.match?F.match.ev:null;
var yb=yourBatting(fm),yw=yourBowling(fm);

var you=yb?{runs:yb.e.b.runs,balls:yb.e.b.balls,notOut: !yb.e.b.out,out: !!yb.e.b.out}:null;
var batting=inn.battingSide===side(fm),fieldAt=null;

if(!batting){try{var fp=TC.FullMatch.playerFieldPosition?TC.FullMatch.playerFieldPosition(fm):null;fieldAt=fp&&fp.line?fp.line:null;}catch(e){fieldAt=null;}}

var hurt=null;
try{var cj=TC.ProForm&&typeof TC.ProForm.carrying==='function'&&fm.playerId?TC.ProForm.carrying(player()):null;hurt=cj?cj.word:null;}catch(e){hurt=null;}
return{
level:fm.level||(ev?ev.level:'club'),competition:ev?ev.competition:fm.competition,stage:ev?ev.stage:null,
format:fm.format,
you:batting|| !yw?you:null,
bowling: !batting&&yw?{balls:yw.balls,runs:yw.runs,wickets:yw.wickets}:null,
fieldAt:fieldAt,
note:contextNote(fm,inn),
hurt:hurt,
duel:duelChip(fm,inn)
};
}



function duelChip(fm,inn){
var St=TC.ProStories,R=fm&&fm.rival,ds=null;
if(!R|| !R.duel||R.scenes===false|| !inn|| !St||typeof St.duelState!=='function')return null;
try{ds=St.duelState(fm);}catch(e){return null;}
if(!ds||ds.status==='void')return null;
var bw=TC.Match.currentBowler(inn),sb=TC.Match.striker(inn),ns=TC.Match.nonStriker(inn);
var pid=String(fm.playerId),rid=String(R.id),bid=bw&&bw.player?String(bw.player.id):null;
var at=function(id){return!!((sb&&sb.player&&String(sb.player.id)===id)||(ns&&ns.player&&String(ns.player.id)===id));};
var on=ds.mode==='bat'?bid===rid&&at(pid):ds.mode==='bowl'?bid===pid&&at(rid)
:at(pid)&& !!inn.bowlingTeam&&(inn.bowlingTeam.players||[]).some(function(pl){return pl&&String(pl.id)===rid;});
if(!on)return null;
var team=ds.mode==='team';
return{name:R.short||R.name||'',runs:team?ds.you.runs:ds.runs,balls:team?ds.you.balls:ds.balls,outs:team?0:ds.outs,mode:ds.mode,n:ds.n,id:ds.id};
}



function duelSeen(fm,call){
var St=TC.ProStories,R=fm&&fm.rival,ds=null;
if(!R|| !R.duel|| !St||typeof St.duelState!=='function')return;
try{ds=St.duelState(fm);}catch(e){return;}
if(!ds)return;
var key=String(fm.seed)+':'+ds.id,was=F.duelSt&&F.duelSt.k===key?F.duelSt.s:null;
F.duelSt={k:key,s:ds.status};
if(!call||was===null||was===ds.status||R.scenes===false||(ds.status!=='won'&&ds.status!=='lost'))return;
var won=ds.status==='won';
try{TC.UI.callout('duel',{text:won?'THE DUEL IS YOURS':TC.Pron?TC.Pron.fill('THE DUEL IS {HERS}',R):'THE DUEL IS HIS',sub:ds.progress,tone:won?'lime':'red',duration:2300});}catch(e){report(e,'duel.callout');}
}
function tickerModel(fm,inn,info){
var s=side(fm),batting=inn.battingSide===s,pid=fm.playerId;
var e=batEntry(inn,pid);
var test=fm.format==='TEST',last=lastInnings(fm);
var canSession=test&&(typeof Game.canSimSession!=='function'|| !!Game.canSimSession());
var m={
score:{team:fm.teams[inn.battingSide],runs:inn.runs,wickets:inn.wickets,balls:inn.balls,
target:inn.target!==null&&inn.target!==undefined?inn.target:undefined,maxBalls:test?undefined:inn.oversLimit*6},
innings:fm.current+1,watching: !info.simming,speed:info.speed,
status:null,statusKind:null,next:null,yourOver:null,


can:{watch:true,skip:true,simRest:true,session:canSession,stumps:canSession&& !!(inn.test&&inn.test.session<3)},
test:test?inn.test||null:null
};
var endLabel=last?'SKIP TO THE RESULT':'SKIP TO THE BREAK';


var msub=fm.impact&&fm.impact.meSub&& !(fm.impact.used&&fm.impact.used[fm.impact.meSub.side])?fm.impact.meSub:null;
if(msub&&TC.ImpactRule&& !test){
m.next={kind:'done',text:msub.role==='bat'?TC.ImpactRule.WORDS.benchBat:TC.ImpactRule.WORDS.benchBowl};
m.can.skip=false;
m.simRestLabel=last?'SIM TO THE RESULT':'SIM TO THE BREAK';
return m;
}
if(batting){
if(e&&e.b.out){
m.next={kind:'done',text:'YOU MADE '+e.b.runs+' ('+e.b.balls+')'};
m.can.skip=false;
m.simRestLabel=last?'SIM TO THE RESULT':'SIM TO THE BREAK';




m.after=outAfter(fm,last);
m.restGo=true;
}else if(e&&(e.i===inn.strikerIdx||e.i===inn.nonStrikerIdx)){
if(info.simOwn){m.status='SIMULATING YOUR INNINGS · '+e.b.runs+'* ('+e.b.balls+')';m.statusKind='bat';m.can.skip=false;}
else if(e.i===inn.nonStrikerIdx){
m.status='YOU\'RE AT THE OTHER END · '+e.b.runs+'* ('+e.b.balls+')';m.statusKind='bat';
if(TC.ProPartner)m.partner=TC.ProPartner.chip(fm,inn);
}
else m.next={kind:'strike'};
m.simRestLabel='SIM MY INNINGS';
}else if(e){
m.next={kind:'bat',position:e.i+1};
m.simRestLabel='SIM MY INNINGS';
m.restSkips='SKIPS YOUR BATTING';
}
}else{
var bw=bowlEntry(inn,pid);
var quota=bw?num(bw.target,num(bw.quota,0)):0,done=bw?Math.floor(bw.balls/6):0;
if(test){


if(TC.FullMatch.isPlayerBowling(fm)){m.status='NEXT: YOUR OVER · '+figures(bw);m.statusKind='bowl';m.can.skip=false;}
else if(bw&&bw.player&&pid!==null){m.next={kind:'done',text:bw.balls?'YOUR FIGURES: '+figures(bw):'FIELDING. THE CAPTAIN HAS YOU IN MIND.'};m.skipLabel='SKIP TO MY NEXT OVER';}
else{m.next={kind:'done',text:'FIELDING. HANDS READY.'};m.can.skip=false;}
}else if(TC.FullMatch.isPlayerBowling(fm)){
m.status='NEXT: YOUR OVER · '+figures(bw);
m.statusKind='bowl';
m.can.skip=false;
}else if(bw&&quota>done){
m.next={kind:'bowl',n:done+1,of:quota};
}else{
m.next={kind:'done',text:bw&&bw.balls?'YOUR SPELL: '+figures(bw):'FIELDING. HANDS READY.'};
m.can.skip=false;
}
m.simRestLabel=last?'SIM TO THE RESULT':'SIM TO THE BREAK';


var mine=TC.FullMatch.isPlayerBowling(fm),left=test?(mine?1:0):bw?Math.max(mine?1:0,quota-done):0;
m.restSkips=left>1?'SKIPS YOUR OVERS':left?'SKIPS YOUR OVER':null;
}
if(m.status)m.next=null;
return m;
}



function outAfter(fm,last){
if(last)return'Your innings is over. Hold SIM TO THE RESULT to see how it ends.';
var ev=F.match&&F.match.ev,p=player(),job='field';
var q=ev?ev.bowlingQuota:undefined;
if(p&&p.keeper===true&&p.role==='batter')job='keep wicket';
else if(typeof q==='number'?q>0: !!(p&&p.role&&p.role!=='batter'))job='bowl';
return'You '+job+' in their innings. Hold SIM TO THE BREAK to go there now.';
}















function firstSkipDue(p){return!!(p&&p.flags&&p.flags.ftue&& !p.flags.ftueSkip&& !(p.stats&&p.stats.matches>0));}
function firstSkipSpent(p){if(p&&p.flags&& !p.flags.ftueSkip){p.flags.ftueSkip=1;save();}}
function firstSkipWanted(fm){
var inn=TC.FullMatch.currentInnings(fm);
if(!inn||fm.format==='TEST')return false;
if(!lastInnings(fm))return true;



if(inn.battingSide===side(fm))return schoolStartChase();
var m=tickerModel(fm,inn,{});
return!!(m&&m.can&&m.can.skip);
}
function schoolStartChase(){
var ev=F.match&&F.match.ev,T=Pro()&&Pro().TUNE&&Pro().TUNE.schoolStart;
var cid=ev?(ev.competition&&ev.competition.id)||ev.compId:null;
return!!(ev&&T&&cid==='sch'&&typeof ev.round==='number'&&ev.round>=0&&ev.round<T.rounds);
}
function hisTurn(fm){try{return TC.FullMatch.isPlayerOnStrike(fm)||TC.FullMatch.isPlayerBowling(fm);}catch(e){return false;}}
function firstSkip(info){
var p=player(),fm=info.fm;
if(!firstSkipDue(p)||F.auto|| !fm||fm.result)return;
if(info.kind!=='ball_start'&&info.kind!=='opening_done'&&info.kind!=='sim_done')return;
if(info.human||hisTurn(fm)){if(!info.simming)firstSkipSpent(p);return;}

if(info.opening||info.simming||info.kind==='sim_done'||F.firstSkipT|| !firstSkipWanted(fm))return;
F.firstSkipT=true;
later(function(){
F.firstSkipT=false;
var fm2=Game.fullMatch(),st=Game.fullState?Game.fullState():null;
if(!fm2||fm2!==fm||fm2.result|| !firstSkipDue(player())||hisTurn(fm2)|| !firstSkipWanted(fm2)||(st&&(st.human||st.simming)))return;
try{Game.fullSkip('turn');}catch(e){report(e,'firstSkip');}
},120);
}
function onMatchUpdate(info){
var ui=PUI();
if(!ui|| !info|| !info.fm)return;
var fm=info.fm,inn=TC.FullMatch.currentInnings(fm);
if(info.kind==='innings_over'||info.kind==='match_over'|| !inn){if(info.kind==='innings_over')durable();overlayOff();return;}
if(info.kind==='ball')saveLive(fm);
if(info.kind==='sim_done')saveLive(fm);


if(info.kind==='saved'){saveLive(fm);return;}

if(info.kind==='pending'){saveLive(fm,info.pending||null);return;}
firstSkip(info);
try{
ui.matchBar(barModel(fm,inn));

duelSeen(fm,info.kind==='ball'&& !info.simming);
var bar=document.querySelector('.pui-mbar');
if(bar!==F.barEl){F.barEl=bar;Game.setSafeAreaExtras({top:bar?[bar]:[]});}
if(info.kind==='start'){


later(function(){
var fm2=Game.fullMatch(),inn2=fm2?TC.FullMatch.currentInnings(fm2):null;
if(!fm2||fm2!==fm|| !inn2|| !document.querySelector('.pui-mbar'))return;
ui.matchBar(barModel(fm2,inn2));
Game.refreshSafeArea();
},480);
}

if(info.opening){ui.simTicker(null);simOn(false);return;}
var humanNow=info.human&& !info.simming&&info.kind!=='sim_start'&&info.kind!=='sim';

if(humanNow&&(info.kind==='ball_start'||info.kind==='start'||info.kind==='watch'||info.kind==='sim_done'||info.kind==='captain'||info.kind==='opening_done')){
ui.simTicker(null);
simOn(false);
return;
}
if(humanNow&&info.kind==='ball')return;
var model=tickerModel(fm,inn,info);
if(info.kind==='ball'&&info.event)model.events=[info.event];
else if(info.kind==='sim'&&info.events)model.events=info.events;
if(info.storyLine){model.line=info.storyLine;model.lineKeep=true;}
if(info.kind==='ball_start'||info.kind==='sim_start'){try{TC.UI.commentary('');}catch(e){}}
ui.simTicker(model);
simOn(true);
}catch(e){report(e,'overlay');}
if(F.auto)autoMatchTick(info);
}



function afterReport(){
var p=player(),ui=PUI();



if(p&&p.retired&&p.stories&&p.stories.retire&& !p.stories.retire.done&&ui.has&&ui.has('farewell')){ui.show('farewell',{player:p});return;}
F.fromMatch=true;
showHub();
}

function nextGeneration(){
var p=player(),St=TC.ProStories,ng=null;
try{ng=St&&p?St.nextGeneration(p):null;}catch(e){report(e,'nextGeneration');ng=null;}
if(!ng){toTitle();return;}
F.legacy=ng.legacy;
F.draft={name:ng.name,nation:ng.nation,role:ng.role,style:ng.style,bat:ng.bat,arm:ng.arm,appearance:p.appearance||null};
try{if(TC.World&&TC.World.reset)TC.World.reset();}catch(e){report(e,'world.reset');}
clearLive();
clearResume();
F.p=null;
try{Pro().reset();}catch(e){report(e,'reset');}
showSetup();
toast({title:'THE NEXT GENERATION',text:ng.line,icon:'star'});
}


function seasonEnd(){
var p=player();
if(!p||F.completing)return;

if(typeof Pro().endSeasonAsync==='function'){
F.busy=true;F.completing=true;
Pro().endSeasonAsync(p).then(function(r){F.completing=false;F.busy=false;seasonEnded(p,r);},
function(e){F.completing=false;F.busy=false;report(e,'endSeason');showHub();});
return;
}
var r=null;
try{r=Pro().endSeason(p);}catch(e){report(e,'endSeason');}
seasonEnded(p,r);
}
function seasonEnded(p,r){
if(!r||r.error){showHub();return;}
saveNow();
F.review=r;

var St=TC.ProStories,nt=null;
try{nt=St&&typeof St.night==='function'?St.night(p):null;}catch(e){nt=null;}
if(nt&& !nt.seen&&nt.season===p.season&&PUI().has&&PUI().has('awards_night')){PUI().show('awards_night',{player:p});return;}
seasonEndNext();
}
function seasonEndNext(){
var p=player(),r=F.review||{};
if(!p)return;

var bEnd=null,SUIb=TC.ProStoriesUI;
try{bEnd=TC.ProStories&&typeof TC.ProStories.bodyEnd==='function'?TC.ProStories.bodyEnd(p):null;}catch(eB){bEnd=null;}
if(bEnd){
var bow=function(){
if(p.retired)return;
try{Pro().retire(p);}catch(e){report(e,'retire');}
if(!p.retired)p.retired=true;
save();
PUI().show('farewell',{player:p});
};
if(F.auto|| !SUIb||typeof SUIb.bodyCall!=='function'){bow();return;}
try{SUIb.bodyCall(bEnd,p,{onDone:bow});}catch(eBc){report(eBc,'bodyEnd');bow();}
return;
}
if(r.retirePrompt&&F.prompted!==p.season&&PUI().has&&PUI().has('retire_prompt')){F.prompted=p.season;PUI().show('retire_prompt',{player:p,prompt:r.retirePrompt});return;}




if(!F.auto&&TC.ProBigUI&&typeof TC.ProBigUI.reviewCard==='function'){
var rvUp=false;
try{rvUp=TC.ProBigUI.reviewCard(p,r,function(){save();seasonEndNext();});}catch(eRv){report(eRv,'season review');rvUp=false;}
if(rvUp){save();return;}
}
var reviewed= !!(p.flags&&p.flags.rv===p.season);

if(r.money&& !F.auto&& !reviewed&&TC.ProEconomyUI&&typeof TC.ProEconomyUI.seasonCard==='function'){
var moneyUp=false;
try{moneyUp=TC.ProEconomyUI.seasonCard(p,r.money,function(){save();seasonEndNext();});}catch(eM){moneyUp=false;}
if(moneyUp)return;
}


if(!F.auto&& !reviewed&&TC.ProBigUI&&typeof TC.ProBigUI.endCard==='function'){
var s1Up=false;
try{s1Up=TC.ProBigUI.endCard(p,function(){save();seasonEndNext();});}catch(eS1){report(eS1,'season1 card');s1Up=false;}
if(s1Up){save();return;}
}
if(r.awards&&r.awards.length&& !F.shownAwards&& !r.night&& !reviewed){
F.shownAwards=p.season;

r.awards.slice(0,3).forEach(function(a){toast({title:a.name?String(a.name).split(' · ')[0]:'AWARD',text:a.text||a.line||'',kind:'award',icon:'trophy'});});
}



var cOf=(Array.isArray(p.offers)?p.offers:[]).filter(function(o){return o&&o.slot==='central';})[0];
if(cOf&& !F.auto&& !(p.flags&&p.flags.cc)&& !(p.contracts&&p.contracts.central)&&TC.ProStoriesUI&&typeof TC.ProStoriesUI.central==='function'){
if(!p.flags||typeof p.flags!=='object')p.flags={};
p.flags.cc=1;
save();
var ccUp=false;
try{ccUp=TC.ProStoriesUI.central(p,{offer:cOf,onDone:function(){seasonEndNext();}});}catch(eCc){report(eCc,'central contracts');ccUp=false;}
if(ccUp)return;
}
if(p.offers&&p.offers.length)PUI().show('offers',{player:p,selection:r.selection,offers:p.offers});
else advance();
}
function advance(){
var p=player();
if(F.completing)return;
worldBack(p);
if(offSeasonGate(p))return;

if(p&&typeof Pro().advanceSeasonAsync==='function'){
F.busy=true;F.completing=true;
Pro().advanceSeasonAsync(p).then(function(r){F.completing=false;F.busy=false;advanced(p,r);},
function(e){F.completing=false;F.busy=false;report(e,'advanceSeason');showHub();});
return;
}
var r=null;
try{r=Pro().advanceSeason(p);}catch(e){report(e,'advanceSeason');}
advanced(p,r);
}
function advanced(p,r){
if(!r||r.error){showHub();return;}
F.shownAwards=null;

var off=r.turn&&r.turn.off,offT=off?' '+(off.pick==='pro'?'The overseas pro':off.title.charAt(0)+off.title.slice(1).toLowerCase())+(off.chips&&off.chips.length?': '+off.chips.map(function(c){return c.text;}).join(', ')+'.':'.'):'';

saveThen(function(){showHub({title:'SEASON '+p.season,text:'Age '+p.age+'.'+(offT||' New season, same kit bag.'),icon:'calendar'});});
}






var SIM_WORD={next:'THIS MATCH',intl:'YOUR NEXT INTERNATIONAL',ko:'YOUR NEXT KNOCKOUT',event:'YOUR NEXT TOURNAMENT MATCH',window:'THE END OF THIS COMPETITION',season:'THE END OF THE SEASON'};
function simCard(target,n,line){
var ui=PUI(),K=ui&&ui.kit;
if(!K)return null;
var h=K.h;
var stop=K.btn('btn-secondary btn-block',[h('span',null,{text:F.simStop?'STOPPING AFTER THIS ONE':'STOP'})],function(){F.simStop=true;simCard(target,n,line);},{fid:'simto-stop'});

var box=h('div','pw-simrun',null,[h('small',null,{text:'SIMMING TO '+(target==='window'&&F.simPart?'THE END OF THESE ROUNDS':SIM_WORD[target]||'')}),h('b','num',{text:n+' '+(n===1?'MATCH':'MATCHES')}),
h('p',null,{text:line||'The groundsman is mowing very quickly.'}),stop]);
try{K.openModal(box,{cls:'pui-modal-card--simrun',label:'Simming'});}catch(e){return null;}
return box;
}
function simTo(target){
var p=player(),R=Pro();
if(!p||F.busy|| !R||typeof R.simReached!=='function')return;
var fx0=p.cur&&p.cur.queue[0];
if(!fx0){showHub();return;}
var startKey=fx0.key,startWin=fx0.window,n=0,w=0,l=0,last='';




var ev0=nextEv(),live0=null;
if(ev0){
live0=F.match&&F.match.ev&&F.match.ev.key===ev0.key&&F.match.fm&& !F.match.fm.result?F.match.fm:null;
if(!live0)live0=liveFor(ev0);
}
var liveKey0=live0?ev0.key:null;
F.busy=true;F.simStop=false;F.match=null;
F.simPart=false;
try{F.simPart=target==='window'&&(R.simTargets(p)||[]).some(function(t){return t&&t.id==='window'&&t.part;});}catch(eP){F.simPart=false;}
if(!live0){clearLive();clearResume();}
var done=function(msg){
F.busy=false;
try{PUI().kit.closeModal(true);}catch(e){}
save();
durable();

var nx=msg?null:nextEv(),big=nx&&nx.knockout&&nx.event&&nx.event.name?nx.event.name+(/final$/i.test(nx.event.name)?'':nx.knockout==='final'?' final':' semi-final'):null;
showHub(msg||{title:'SIMMED '+n+' '+(n===1?'MATCH':'MATCHES'),icon:'sim',text:'Won '+w+', lost '+l+'. '+(big?'The '+big+' is next. That one is yours.':last||'')+pointsWord(p,target)});
};
var step=function(){
var ev=null;
try{ev=R.simReached(p,target,startKey,startWin)||F.simStop?null:nextEv();}catch(e){ev=null;}
if(!ev){done();return;}
simCard(target,n,'Next: '+ev.title+(ev.stage?' · '+ev.stage:''));
var fm=null,opts={simulated:true},own=false;
if(live0&&ev.key===liveKey0){fm=live0;own=true;}
else if(live0){clearLive();clearResume();}
live0=null;
if(!fm){
try{fm=newMatch(ev);}catch(e){report(e,'simTo.create');done();return;}
}
TC.Sim.simUntilAsync(fm,null,{sliceMs:12,catches:false,commentary:false}).then(function(){
if(own){

clearResume();
try{opts=completeOpts(fm,!played(fm));}catch(eO){report(eO,'simTo.opts');opts={simulated:true};}
}

var fail=function(e){F.completing=false;report(e,'simTo.complete');F.p=null;done({text:'Something went wrong, so the sim stopped here. Your career is saved.',kind:'info'});};
var then=function(rep){
F.completing=false;
try{
var St=TC.ProStories;
if(St&&typeof St.pendingPress==='function'&&St.pendingPress(p))St.autoPress(p);
}catch(e){fail(e);return;}
n++;
if(rep.won)w++;else if(!rep.tied&& !rep.drawn&& !rep.nr)l++;
last=rep.result||'';
save();
if(own){own=false;clearLiveOnDisk(liveKey0);}
later(step,40);
};
if(typeof R.completeMatchAsync==='function'){F.completing=true;R.completeMatchAsync(p,fm,opts,{sliceMs:12}).then(then,fail);return;}
var rep=null;
try{rep=R.completeMatch(p,fm,opts);}catch(e){fail(e);return;}
then(rep);
},function(e){report(e,'simTo.sim');done();});
};
try{PUI().hide();}catch(e){}
later(step,60);
}


function pointsWord(p,target){
if(!p||F.auto|| !(target==='season'||(p.cur&&p.cur.ended)))return'';
var pts=Math.floor(num(p.points,0)),pl=null;
if(pts<2||(p.flags&&p.flags.ptsSaid===p.season))return'';
try{pl=Pro().spendPlan?Pro().spendPlan(p):null;}catch(e){pl=null;}
var g=pl&&pl.status==='ok'&&pl.ovr?Math.round(num(pl.ovr.to,0)-num(pl.ovr.from,0)):0;
if(!pl||pl.status!=='ok')return'';
if(!p.flags||typeof p.flags!=='object')p.flags={};
p.flags.ptsSaid=p.season;
return' '+pts+' skill points are waiting in SKILLS. They are not spent for you'+(g>=1?': they are worth +'+g+' OVR.':'.');
}

function slotSwitch(n,then){
save();
durable();
try{Pro().useSlot(n);}catch(e){report(e,'useSlot');}
F.p=null;F.match=null;F.review=null;F.noticed=false;
var p=player();
if(p)worldUp(p);
if(then)then(p);
}
function anyOtherSlot(){
var list=[];
try{list=Pro().slots?Pro().slots():[];}catch(e){list=[];}
return list.some(function(s){return!s.active&&s.card;});
}

function remakeMatch(){
var p=player(),ev=nextEv();
if(!p|| !ev)return;
if(F.match&&F.match.fm&&F.match.fm.balls>0)return;
try{F.match={ev:ev,fm:newMatch(ev),resumed:false};}catch(e){report(e,'remake');return;}
PUI().show('prematch',{player:p,event:ev,fm:F.match.fm,ticketKey:ticketCtx(p,ev).key});
prepMatch(F.match.fm);
}


function prepMatch(fm){
try{if(fm&& !fm.result&&typeof Game.prepareFullMatch==='function')Game.prepareFullMatch({fm:fm,venue:fm.venue});}catch(e){report(e,'prep');}
}

var SEEN_KEY='tonk.seen.version';


function launchBuild(){
var cur=String(TC.VERSION||'').split('-')[0];
return!cur||cur==='1.0'||cur==='1.0.0'|| /^0\./.test(cur);
}
PF.launchBuild=launchBuild;
function whatsNewDue(){
var cur=String(TC.VERSION||'').split('-')[0],seen=null,had=false;
if(!cur)return false;




if(cur==='1.0'||cur==='1.0.0'|| /^0\./.test(cur))return false;
try{seen=window.localStorage.getItem(SEEN_KEY);}catch(e){return false;}
if(seen===cur)return false;
try{

var S=TC.Saves,getItem=S&&typeof S.getItem==='function'?function(k){return S.getItem(k);}:function(k){return window.localStorage.getItem(k);};
['tonk.pro.v1','tonk.pro.v1.s2','tonk.pro.v1.s3','tonk.career.v1','tonk.records.v1','tonk.tutorial.v1','tonk.resume.v1'].forEach(function(k){if(getItem(k))had=true;});
window.localStorage.setItem(SEEN_KEY,cur);
}catch(e){return false;}
return!!(seen||had);
}

var wnClose=null;
function showWhatsNew(force,then){
if(launchBuild())return false;
if(!PUI()|| !PUI().has|| !PUI().has('whatsnew'))return false;
if(!force&& !whatsNewDue())return false;
initUI();
wnClose=function(){
wnClose=null;
if(TC.FullMoment)TC.FullMoment.other();
try{PUI().hide();}catch(e){}
if(then)then();
};
PUI().show('whatsnew',{onDone:function(){if(wnClose)wnClose();}});
return true;
}
PF.whatsNew=function(){return showWhatsNew(true);};
PF.whatsNewDue=whatsNewDue;





PF.whatsNewFirst=function(then){
try{
if(P.whatsnew==='0')return false;
if(P.whatsnew!=='1'&&(P.ftue==='0'||P.tutorial==='0'||P.hooks!==undefined||P.autoplay!==undefined))return false;
if(savesLocked()||(PUI()&&PUI().isOpen&&PUI().isOpen()))return false;
return showWhatsNew(false,then);
}catch(e){report(e,'whatsnew');return false;}
};


function handlers(){
return{

onSetupDone:function(d){
keepDraft(d||{});

if(F.draft.challenge&&TC.ProChallenge&&TC.ProChallenge.get(F.draft.challenge)&&TC.ProChallenge.canStart()){F.draft.custom=false;openCreator(F.draft);return;}
F.draft.challenge=null;
if(F.draft.custom&&canCustom())showCustom();else{F.draft.custom=false;showSchool();}
},
onSchoolDone:function(id){if(F.draft)F.draft.school=id||F.draft.school||null;openCreator(F.draft||{});},
onCustomDone:function(cs){if(!F.draft)return;F.draft.cstart=cs||F.draft.cstart||null;openCreator(F.draft);},
onPlay:function(){
if(!PUI())return;
if(openSitOut())return;
if(PUI().current()==='prematch'){


var Tm=TC.ProTeam,fm0=F.match&&F.match.fm;
if(Tm&&fm0&& !fm0.result&& !Tm.started(fm0))Tm.set(fm0,'me');
startPlayed();
return;
}


var SU=TC.StoreUI,p=player(),ev=nextEv();


var lv=null;
try{lv=ev?liveGet():null;}catch(e){lv=null;}
var going= !!(ev&&((F.match&&F.match.ev&&F.match.ev.key===ev.key&&F.match.fm&& !F.match.fm.result&&(F.match.resumed||(F.match.fm.balls|0)>0))||
(lv&&lv.fm&&lv.key===ev.key&&p&&lv.id===p.id&&lv.season===p.season)));



if(!going&&SU&&typeof SU.gateCareer==='function'&&p&&ev&& !ev.absent){SU.gateCareer(ticketCtx(p,ev),playFromHub);return;}
playFromHub();
},

onMatchDay:function(){
if(!PUI()||F.busy)return;
if(openSitOut())return;
var SU=TC.StoreUI,p=player(),ev=nextEv();
var lv=null;
try{lv=ev?liveGet():null;}catch(e){lv=null;}
var going= !!(ev&&((F.match&&F.match.ev&&F.match.ev.key===ev.key&&F.match.fm&& !F.match.fm.result&&(F.match.resumed||(F.match.fm.balls|0)>0))||
(lv&&lv.fm&&lv.key===ev.key&&p&&lv.id===p.id&&lv.season===p.season)));
if(!going&&SU&&typeof SU.gateCareer==='function'&&p&&ev&& !ev.absent){SU.gateCareer(ticketCtx(p,ev),openPrematch);return;}
openPrematch();
},
onSim:function(){if(PUI()&&PUI().current()==='prematch')simMatch();else selGate(simMatch);},


onTeam:function(){teamPick();},
onTeamPlay:function(mode){teamPlay(mode);},


onSitOutSim:function(){simMatch();},
onRehab:function(plan){
var p=player(),Fm=TC.ProForm,r=null;
if(!p|| !Fm||typeof Fm.rehab!=='function')return{error:'none'};
try{r=Fm.rehab(p,plan);}catch(e){report(e,'rehab');r={error:'none'};}
if(r&&r.ok)save();
return r&&r.error?{error:r.error==='done'?'One session a match day. The physio has gone home.':'No rehab to do.'}:r;
},
onNextMatch:function(){postAdGate(nextMatch,{wallNext:true});},
onSkip:function(){Game.fullSkip('turn');},

onPartnerOrder:function(id){
var r=typeof Game.partnerOrder==='function'?Game.partnerOrder(id):null,fm=Game.fullMatch();
if(r&&TC.ProPartner)r.chip=fm?TC.ProPartner.chip(fm):null;
return r;
},
onWatch:function(){Game.fullWatch();},
onSimRest:function(){Game.fullSkip('rest');},

onSkipSession:function(){Game.fullSkip('session');},
onSkipStumps:function(){Game.fullSkip('stumps');},
onAcceptOffer:function(id){
var p=player();
if(F.completing)return undefined;
var r=Pro().acceptOffer(p,id);
if(!r||r.error)return{error:r&&r.error==='offer'?'expired':(r?r.error:'expired')};
saveNow();
if(p.offers.length){
PUI().show('offers',{player:p,offers:p.offers});
toast({title:'SIGNED',text:p.offers.length+' more '+(p.offers.length===1?'offer':'offers')+' on the table.',icon:'contract'});
return undefined;
}
advance();
return undefined;
},


onDeclineOffer:function(id){
var p=player();
if(F.completing|| !Pro().declineOffer)return undefined;
var r=null;
try{r=Pro().declineOffer(p,id);}catch(e){report(e,'declineOffer');}
if(!r||r.error)return{error:r&&r.line?r.line:'expired'};
saveNow();
var on=function(){
if(!p.offers.length){advance();return;}
PUI().show('offers',{player:p,offers:p.offers});
toast({title:r.stay?'YOU STAY':'TURNED DOWN',text:r.added.length?r.added.join(', ')+(r.added.length>1?' have':' has')+' made you an offer.':p.offers.length+' '+(p.offers.length===1?'offer':'offers')+' still on the table.',icon:'contract'});
};
var LUI=TC.ProLeaguesUI;
if(r.night&& !F.auto&&LUI&&typeof LUI.playNight==='function'){try{PUI().hide();LUI.playNight(p,r.night,{onDone:on});return r;}catch(eN){report(eN,'declineNight');}}
on();
return r;
},


onAskMove:function(ref){
var p=player(),r=null;
if(F.completing|| !Pro().askMove)return undefined;
try{r=ref?Pro().askMove(p,ref):Pro().cancelMove(p);}catch(e){report(e,'askMove');}
if(!r||r.error)return{error:r&&r.line?r.line:'Nothing to change.'};
save();
if(r.now){PUI().show('offers',{player:p,offers:p.offers});toast({title:'ON THE TABLE',text:r.name+' have made you an offer.',icon:'contract'});}
return r;
},

onPickRival:function(key){
var p=player(),r=null;
if(F.completing|| !TC.ProStories|| !TC.ProStories.pickRival)return undefined;
try{r=TC.ProStories.pickRival(p,key);}catch(e){report(e,'pickRival');}
if(!r||r.error)return{error:r&&r.error?r.error:'Nothing to change.'};
save();
toast({title:'YOUR RIVAL',text:r.text,icon:'rival'});
return r;
},
onSpend:function(path){
var p=player(),lg0=legendEarned(p);
var r=Pro().spendPoint(p,path);
if(r&& !r.error){save();legendQueue(p,null,lg0);}
return r;
},
onLegendSave:function(){save();},
onUiSave:function(){save();},

onDrill:function(id){return startDrill(id);},
onBack:function(from){
if(from==='whatsnew'&&wnClose){wnClose();return;}
if(from==='setup'){toTitle();return;}
if(from==='school'){showFull();return;}
if(from==='custom'){showFull();return;}
if(from==='prematch'){showHub();return;}
if(from==='offers'){showHub();return;}
if(from==='offseason'){F.offSeen=null;showHub();return;}


if(from==='postmatch'){if(!F.nextWait)postAdGate(afterReport);return;}
if(from==='sitout'){showHub();return;}
},
onHome:function(){toTitle();},
onContinue:function(from){
if(from==='innings_break'){
try{PUI().hide();}catch(e){}
Game.fullNextInnings();
return;
}
if(from==='postmatch'){if(!F.nextWait)postAdGate(afterReport);return;}
if(from==='sitout'){if(!F.nextWait)afterReport();return;}
if(from==='hub'){seasonEnd();return;}
if(from==='scorecard'){showHub();return;}
},

onPressSave:function(){save();},
onPressDone:function(){save();afterReport();},


onNightDone:function(){save();showHub();seasonEndNext();},
onRetirePlan:function(mode){
var p=player(),St=TC.ProStories;
if(!p|| !St){seasonEndNext();return;}
if(mode==='now'){
try{Pro().retire(p);}catch(e){report(e,'retire');}
if(!p.retired){p.retired=true;}
save();
PUI().show('farewell',{player:p});
return;
}
var r=null;
try{r=St.planRetirement(p,mode==='later'?'cancel':mode);}catch(e){report(e,'planRetirement');}
save();
if(r&&r.ok&&mode!=='later')toast({title:mode==='series'?'A FAREWELL SERIES':'ONE LAST SEASON',text:'The announcement is out. The press office has ordered more chairs.',icon:'flag'});
showHub();
seasonEndNext();
},


onOffSeason:function(pick,skill){
var p=player(),R=TC.ProXroads;
if(!p|| !R||F.completing)return undefined;
var s0=seqOf(p);
try{
var d=R.offDefault(p)||{},v=R.offView(p);
if(v&& !v.booked)R.offPick(p,pick||d.pick,pick?skill:d.skill,pick?'you':'coach');
}catch(e){report(e,'offPick');}
seenSince(p,s0,['offseason']);
saveNow();
try{PUI().hide();}catch(e){}
advance();
return undefined;
},
onDeclare:function(code){
var p=player(),R=TC.ProXroads,r=null;
if(!p|| !R)return{error:'none'};
try{r=R.declare(p,code);}catch(e){report(e,'declare');r=null;}
if(!r|| !r.ok)return r||{error:'none'};
save();
PUI().show('fmt_press',{player:p,card:r.card});
return r;
},


onStyle:function(how,id){
var p=player(),R=TC.ProSkills,r=null;
if(!p|| !R)return{error:'none'};
try{r=how==='retool'?R.retool(p,id):R.pickStyle(p,id);}catch(e){report(e,'style');r=null;}
if(!r|| !r.ok)return r||{error:'none'};
save();
return r;
},


onFormatRetire:function(id){
var p=player(),r=null;
if(!p|| !Pro()||typeof Pro().retireFormat!=='function')return{error:'none'};
try{r=Pro().retireFormat(p,id);}catch(e){report(e,'retireFormat');r=null;}
if(!r|| !r.ok)return r||{error:'none'};
save();
PUI().show('fmt_press',{player:p,card:r.card});
return r;
},
onFormatComeback:function(f){
var p=player(),r=null;
if(!p|| !Pro()||typeof Pro().formatComeback!=='function')return{error:'none'};
try{r=Pro().formatComeback(p,f);}catch(e){report(e,'formatComeback');r=null;}
if(!r|| !r.ok)return r||{error:'none'};
save();
PUI().show('fmt_press',{player:p,card:r.card});
return r;
},


onChoosePath:function(id){
var p=player(),r=null;
if(!p|| !Pro()||typeof Pro().choosePath!=='function')return{error:'none'};
try{r=Pro().choosePath(p,id);}catch(e){report(e,'choosePath');r=null;}
if(!r|| !r.ok){PUI().show('plans',{player:p});return r||{error:'none'};}
save();
if(r.cancelled)PUI().show('plans',{player:p});
else PUI().show('fmt_press',{player:p,card:r.card});
return r;
},
onAskBatting:function(want){
var p=player(),r=null;
if(!p|| !Pro()||typeof Pro().askBatting!=='function')return{error:'none'};
try{r=Pro().askBatting(p,want);}catch(e){report(e,'askBatting');r=null;}
if(!r|| !r.ok)return r||{error:'none'};
save();
PUI().show('bat_answer',{player:p,card:r.card});
return r;
},
onFarewellSpeech:function(){save();},
onDocumentaryDone:function(){
var p=player(),St=TC.ProStories;
try{if(St&&p)St.inductHall(p);}catch(e){report(e,'inductHall');}
save();
},
onHallDone:function(next){if(next)nextGeneration();else toTitle();},


onCoach:function(){
var p=player(),MF=TC.ManagerFlow,R=TC.ManagerRetire,world=null;
if(!p|| !MF||typeof MF.fromPro!=='function'|| !R)return;
save();
try{world=R.world(p);}catch(e){report(e,'coach.world');world=null;}
toTitle();
MF.fromPro(p,world);
},

onCoachOpen:function(n){
var MF=TC.ManagerFlow;
if(!MF||typeof MF.openCareer!=='function')return;
save();
toTitle();
MF.openCareer(n);
},
onStoriesSetting:function(){save();},

onKeepLook:function(v){
var p=player();
if(!p|| !p.appearance)return false;
if(v)p.appearance.keepLook=true;else delete p.appearance.keepLook;
F.portrait={key:null,url:null};
save();
return true;
},

onDifficulty:function(id){
var p=player();
if(!p||typeof Pro().setDifficulty!=='function')return false;
Pro().setDifficulty(p,id);
save();
return true;
},
onCelebration:function(id){
var p=player();
var r=null;
try{r=Pro().equipCelebration(p,id);}catch(e){report(e,'celebration');}
if(r&&r.ok)save();
return r;
},

onNewsRead:function(id){
var p=player();
if(!p)return;
p.news.forEach(function(n){if(id===undefined||(n&&n.id===id))n.read=true;});
save();
},

onSimTo:function(target){simTo(target);},

onSpendAll:function(){
var p=player(),r=null,lg0=legendEarned(p);
try{r=Pro().spendAll(p);}catch(e){report(e,'spendAll');}
if(r&&r.ok){save();legendQueue(p,null,lg0);}
return r;
},
onSpendUndo:function(undo){
var p=player(),r=null;
try{r=Pro().undoSpend(p,undo);}catch(e){report(e,'undoSpend');}
if(r&&r.ok)save();
return r;
},
onAutoSpend:function(){
var p=player(),lg0=legendEarned(p);
var r=null;
try{r=Pro().autoSpend(p);}catch(e){report(e,'autoSpend');}
save();
legendQueue(p,null,lg0);
if(r&&r.length)toast({title:'THE COACH PICKED',icon:'skills',text:r.slice(0,2).map(function(x){
var ch=typeof Pro().skillChange==='function'?Pro().skillChange(p,x.key,x.from,x.to):null;
return ch?ch.text:x.key.toUpperCase()+' '+x.to;
}).join(' · ')+(r.length>2?' · '+r.slice(2).map(function(x){return x.key.toUpperCase()+' '+x.to;}).join(' · '):'')});
return undefined;
},
onCaptainSet:function(path,value){
var p=player(),r=null;
try{r=TC.ProCaptain.setPlan(p,path,value);}catch(e){report(e,'captainSet');}
if(r&&r.ok)save();
return r&&r.error?{error:'value'}:undefined;
},
onAutoCaptain:function(on){var p=player();try{TC.ProCaptain.autoCaptain(p,!!on);}catch(e){report(e,'autoCaptain');}save();},
onResign:function(key){
var p=player();
try{TC.ProCaptain.resign(p,key);}catch(e){report(e,'resign');}
save();
toast({title:'STEPPED DOWN',icon:'armband',text:'The armband has been handed back. It was a bit itchy anyway.'});
},

onCaptainAnswer:function(key,yes){
var p=player(),r=null;
try{r=yes?TC.ProCaptain.accept(p,key):TC.ProCaptain.decline(p,key);}catch(e){report(e,'captainAnswer');}
if(!r||r.error)return undefined;
saveNow();
toast(yes?{title:'CAPTAIN',icon:'armband',text:r.text}:{title:'YOU SAID NO',icon:'armband',text:r.text});
return undefined;
},
onFeedSeen:function(){var p=player();try{if(p&&TC.ProFeed)TC.ProFeed.markSeen(p);}catch(e){}save();},
onToss:function(call,choose){
var p=player();
var r=null;
try{r=Pro().toss(p,call,choose);}catch(e){report(e,'toss');}
if(r&& !r.error){
save();
remakeMatch();
toast({title:r.won?'YOU WON THE TOSS':'YOU LOST THE TOSS',icon:'toss',text:r.won?'You chose to '+r.choose+'. Bold. Or obvious.':'They chose to '+r.choose+'. The coin has been confiscated.'});
}
return undefined;
},
onOrder:function(ids){
var p=player();
var r=null;
try{r=Pro().setOrder(p,ids);}catch(e){report(e,'order');}
if(r&&r.ok){save();remakeMatch();toast({title:'ORDER SET',icon:'bat',text:'The batting order is pinned to the dressing-room door. Everyone has read it twice.'});}
return undefined;
},
onSlotPlay:function(n){slotSwitch(n,function(p){if(p)showHub({title:'SLOT '+n,icon:'save',text:p.name+', season '+p.season+'. The kit bag was where you left it.'});else showSetup();});},
onSlotNew:function(n){slotSwitch(n,function(p){if(p)showHub();else{F.draft=null;showSetup();}});},
onSlotDelete:function(n){
var active=false;
try{active=Pro().slot()===n;Pro().deleteSlot(n);}catch(e){report(e,'deleteSlot');}
if(active){F.p=null;F.match=null;clearLive();clearResume();}

var kept= !!(Pro().lastDeleteInfo&&Pro().lastDeleteInfo.slot===n&&Pro().lastDeleteInfo.kept);
toast({title:'SLOT '+n+' CLEARED',icon:'trash',text:kept?'Its numbers stay in your Record Book.':'Gone. The kit bag has been given away.'});
PUI().show('saves',{player:player()});
},
onRestore:function(n,id){
var r=null;
try{r=Pro().restore(n,id);}catch(e){report(e,'restore');}
if(!r|| !r.ok){toast({text:'That backup would not open. The slot is as it was.',kind:'info'});return undefined;}
if(Pro().slot()===n){F.p=null;F.match=null;clearLive();clearResume();var p=player();if(p)worldUp(p);}
toast({title:'RESTORED',icon:'restore',text:'Season '+r.p.season+', '+r.p.stats.matches+' matches.'+(r.world==='fresh'?' The rest of the world starts again from here.':'')});
showHub();
return undefined;
},
onWhatsNewDone:function(){try{PUI().hide();}catch(e){}},
onScreen:function(){}
};
}


function defaultPlayer(){
var roles=['batter','keeper','pace','spin','allrounder_pace','allrounder_spin'];
var role=roles.indexOf(P.proRole)>=0?P.proRole:'allrounder_pace';
var st=PD().ROLES[role].styles[0];

if(P.proG==='f')return Pro().newPlayer({name:'Riana Botha',nation:'NAM',role:role,style:st,appearance:null,g:'f'});
return Pro().newPlayer({name:'Rikus Botha',nation:'NAM',role:role,style:st,appearance:null});
}

function simOne(p){
var ev=Pro().nextEvent(p);
if(!ev)return false;
var fm=newMatch(ev);
TC.Sim.simUntil(fm,null);
Pro().completeMatch(p,fm,{simulated:true});
return true;
}

function fastForward(p,seasons){
var left=seasons;
return new Promise(function(resolve){
function step(){
try{
var t0=U.now();
while(U.now()-t0<40){
if(left<=0){save();resolve();return;}
if(!simOne(p)){
Pro().endSeason(p);
if(typeof Pro().autoSpend==='function')Pro().autoSpend(p);
Pro().advanceSeason(p);

if(TC.ProSkills){for(var ski=0;ski<4&&TC.ProSkills.pending(p);ski++)TC.ProSkills.auto(p);}
left--;
try{TC.UI.showScreen('loading',{text:'Season '+p.season+' · OVR '+Pro().ovr(p),progress:1-left/Math.max(1,seasons)});}catch(e){}
}
}
}catch(e){report(e,'fastForward');save();resolve();return;}
setTimeout(step,0);
}
step();
});
}
function proLeft(p,n){
var guard=200;
while(guard-- >0&&p.cur&&p.cur.queue&&p.cur.queue.length>n&&simOne(p)){}
save();
}
function onBoot(info){
if(!ready())return false;
if(savesLocked())return false;
initUI();
if(P.resetPro!==undefined&&P.resetPro!=='0'){
try{Pro().reset();}catch(e){report(e,'reset');}
try{if(TC.World&&TC.World.reset)TC.World.reset();}catch(e){report(e,'world.reset');}
clearLive();
clearResume();
F.p=null;
}
var wantAuto= !!(info&&info.autoplay&&P.pro!==undefined&&P.pro!=='0');
var seasons=Math.max(0,Math.min(20,Math.round(Number(P.proSeason)||0)));
var left=P.proLeft!==undefined?Math.max(0,Math.round(Number(P.proLeft)||0)):null;

if(P.proSlot!==undefined&&Pro().useSlot){try{Pro().useSlot(Number(P.proSlot)||1);F.p=null;}catch(e){}}
if(!seasons&&left===null&& !wantAuto&& !P.proShow){

return false;
}
if(!player()&&(wantAuto||seasons||left!==null||P.proShow)){F.p=defaultPlayer();worldUp(F.p);save();}

if(P.proPress&&player()&&TC.ProStories){try{TC.ProStories.setSetting(player(),'press',String(P.proPress));save();}catch(e){}}
var p=player();
var go=function(){
if(left!==null)proLeft(p,left);
if(wantAuto){startAutoplay();return;}
Game.quitToMenu();
if(P.proDrill){try{debugDrill(P.proDrill);save();}catch(e){report(e,'proDrill');}}
if(P.proForm){try{formDebugState(String(P.proForm));save();}catch(e){report(e,'proForm');}}
if(P.proShow)later(function(){debugShow(String(P.proShow));},700);
};
if(seasons){
try{TC.UI.showScreen('loading',{text:'Fast-forwarding '+seasons+(seasons===1?' season':' seasons'),progress:0});}catch(e){}
fastForward(p,seasons).then(go);
}else go();
return true;
}

function canDrill(){return!!(TC.Game&&typeof TC.Game.startNetsDrill==='function'&&TC.Nets&&player()&& !player().retired);}

function startDrill(id){
if(!canDrill()||F.busy)return false;
try{
PUI().hide();

var ndiff=typeof Pro().difficulty==='function'?Pro().difficulty(player()):'normal';
TC.Game.startNetsDrill({drill:id,difficultyId:ndiff,pro:true,onDone:function(res){drillDone(res);}});
return true;
}catch(e){report(e,'startDrill');showSkills();return false;}
}

function drillDone(res){
var p=player();
if(!p)return null;
var r=null,lg0=legendEarned(p);
try{r=Pro().bankDrill(p,res);}catch(e){report(e,'bankDrill');}
if(r&& !r.error)save();
try{
if(r&&r.banked){

var pts=r.points&&r.points.length?r.points.map(function(q){
var ch=typeof Pro().skillChange==='function'?Pro().skillChange(p,q.key,q.from,q.to):null;
return ch?ch.text:q.key.toUpperCase()+' '+q.to;
}).join(' · '):'';
toast({title:'NETS BANKED',text:(r.xp?'+'+r.xp+' XP. ':'')+(pts?pts+'. ':'')+(r.capped?'That is all the nets points this season allows.':'Same time before the next match.'),icon:'nets'});
}else if(r&&r.reason==='today')toast({title:'BEST: '+'\u2605\u2605\u2605'.slice(0,r.best)+'\u2606\u2606\u2606'.slice(0,3-r.best),text:'One banked session a match. That one was for fun. The coach was not watching.',icon:'nets'});
else if(r&&r.reason==='incomplete')toast({title:'NOT FINISHED',text:'A drill banks when every ball is faced.',icon:'nets'});
}catch(e){}
showSkills();
if(r&&r.banked&&r.points&&r.points.length)legendQueue(p,null,lg0);
return r;
}
function showSkills(){try{PF.open();PUI().show('skills',{player:player()});}catch(e){report(e,'showSkills');}}

function debugDrill(spec){
var p=player(),Nt=TC.Nets;
if(!p|| !Nt||typeof Nt.drillResult!=='function')return null;
var parts=String(spec).split(':'),dr=Nt.drill(parts[0])||Nt.DRILLS[0],stars=Math.max(0,Math.min(3,Number(parts[1])||3));
var pct=[0.35,0.55,0.72,0.92][stars];
return Pro().bankDrill(p,Nt.drillResult({drill:dr.id,ball:dr.balls,points:Math.round(pct*dr.balls*10)}));
}
PF.canDrill=canDrill;
PF.startDrill=startDrill;
PF.drillDone=drillDone;






function formDebugState(spec){
var p=player(),Fm=TC.ProForm;
if(!p|| !Fm)return;
String(spec).split(',').forEach(function(s){
var parts=s.split(':'),k=parts[0],ty=parts[1]||null;
var v={peak:84,hot:67,steady:52,cold:33,slump:14}[k];
if(v!==undefined){Fm.debugForm(p,v);return;}
if(k==='injured')Fm.debugInjure(p,ty,{out:3});
else if(k==='back')Fm.debugInjure(p,ty,{phase:'back'});
else if(k==='risk'){
if(p.intl.status!=='squad')p.intl.status='squad';
Fm.debugInjure(p,ty,{out:2,intl:true,repl:{name:'Kuhle Mbeki',short:'K. Mbeki',perf:66,line:'64 & 41'}});
}
});
try{Fm.pendingMoments(p).forEach(function(m){Fm.markMomentSeen(p,m.id);});}catch(e){}
}
function formDebugShow(name){
var p=player(),Fm=TC.ProForm,FUI=TC.ProFormUI;
if(!p|| !Fm|| !FUI)return;
PF.open();
if(name==='hub'){showHub();return;}
if(name==='sitout'){if(!openSitOut())showHub();return;}
if(name==='sitresult'){
var ev=nextEv();
if(!ev|| !ev.absent){showHub();return;}
var rep=null,fm=null;
try{fm=Pro().quickSim(p,{event:ev});rep=Pro().completeMatch(p,fm,{});}catch(e){report(e,'sitresult');showHub();return;}
save();
PUI().show('sitout',{player:p,report:rep,fm:fm,nextMatch:nextMatchInfo()});
return;
}
if(name==='formsheet'||name==='rehab'){showHub();later(function(){try{FUI.sheet(p,name==='rehab'?'rehab':'form');}catch(e){report(e,'formsheet');}},500);return;}
var kind=name==='peakm'?'peak':name==='slumpm'?'slump':name,j=Fm.injuryView(p);
showHub();
later(function(){
try{FUI.moment({id:'dbg',kind:kind,label:j?j.label:'Side strain',type:j?j.kind:'side',inj:j?j.id:null,out:j?j.matchesOut:3,missed:j?j.missed:3,form:p.form},p,{});}catch(e){report(e,'formMoment');}
},600);
}

function debugCaptaincy(p){
var Cp=TC.ProCaptain;
if(!Cp|| !p)return;
Cp.ensure(p);
Cp.sidesNow(p).forEach(function(s,i){
if(i<(Number(P.proCaptain)||1)&& !p.captaincy.roles[s.key])p.captaincy.roles[s.key]={team:s.team,since:Math.max(1,p.season-1),m:23,w:14,l:8,d:1,t:0,last:['W','W','L','W']};
});
if(P.proCapStyle){try{Cp.setPlan(p,'style',String(P.proCapStyle));}catch(e){}}
if(F.match&&F.match.fm&& !(F.match.fm.balls>0))F.match=null;
save();
}
function debugShow(name){
var p=player(),St=TC.ProStories,SUI=TC.ProStoriesUI;
if(!p)return;
try{Pro().pendingCallups(p).forEach(function(c){Pro().markCallupSeen(p,c.id);});}catch(e){}
try{if(TC.Legend)TC.Legend.momentSeen(p);}catch(e){}
try{if(TC.ProTitles)TC.ProTitles.markSeen(p,TC.ProTitles.pending(p).map(function(x){return x.id;}));}catch(e){}
PF.open();


if(name==='trophy'){debugTrophy(p);return;}



if(P.proPhoto||P.proBoard||name==='photo')debugPhotos(p,name==='photo'?Math.max(1,Number(P.proPhoto)||1):Number(P.proPhoto)||0);
if(name==='photo'){showHub();debugPhotoMoment(p);return;}
var show=function(scr,data){try{PUI().show(scr,U.shallowMerge({player:p},data||{}));}catch(e){report(e,'debugShow');}};
if(name==='skills'){var st=PUI().kit.state();st.ui.skills={tab:P.proTab||null,sel:P.proSel||null};show('skills');return;}


var Kst=PUI().kit.state();


if(P.proCaptain&&TC.ProCaptain)debugCaptaincy(p);
try{if(TC.ProCaptain)TC.ProCaptain.pending(p).forEach(function(m){TC.ProCaptain.markSeen(p,m.id);});}catch(e){}

try{if(St&&typeof St.pendingMoments==='function')St.pendingMoments(p).forEach(function(m){St.markMomentSeen(p,m.id);});}catch(e){}
if(name==='event'){var ek=P.proEv||'wc';if(P.proTab)Kst.ui['event:'+ek]={tab:String(P.proTab)};show('event',{key:ek});return;}
if(name==='captain'){show('captain');return;}

if(name==='stepup'&&TC.ProTablesUI){
showHub();
var dif=Pro().difficulty(p),up={rookie:'easy',easy:'normal',normal:'hard'}[dif]||'hard';
later(function(){
try{TC.ProUI.stage.clear();TC.ProUI.dropToasts();TC.ProTablesUI.stepUpCard({from:dif==='hard'?'normal':dif,to:up,avg:84,n:5,inns:5},p,{from:coachName(p)});}catch(e){report(e,'stepup');}
later(function(){try{TC.ProUI.dropToasts();}catch(e){}},400);
},600);
return;
}


if(name==='stepdown'&&TC.ProTablesUI&&typeof TC.ProTablesUI.stepDownCard==='function'){
showHub();
var dif2=Pro().difficulty(p),down={easy:'rookie',normal:'easy',hard:'normal'}[dif2]||'easy';
later(function(){
try{TC.ProUI.stage.clear();TC.ProUI.dropToasts();TC.ProTablesUI.stepDownCard({from:dif2==='rookie'?'normal':dif2,to:down,avg:4,n:5,inns:5},p,{from:coachName(p)});}catch(e){report(e,'stepdown');}
later(function(){try{TC.ProUI.dropToasts();}catch(e){}},400);
},600);
return;
}
if(name==='table'){show('table');return;}
if(name==='compare'){
var cand=null;
try{cand=TC.World.list({nation:P.proNation||p.nation,limit:3}).rows.filter(function(r){return!r.you;})[0];}catch(e){cand=null;}
show('compare',{b:cand?cand.id:null});
return;
}
if(name==='whatsnew'){if(launchBuild())return;show('whatsnew',{onDone:function(){try{PUI().hide();}catch(e){}}});return;}
if(name==='simsheet'){showHub();later(function(){try{TC.ProWorldUI.simSheet(p);}catch(e){report(e,'simsheet');}},400);return;}

if(name==='tale'&&SUI&&typeof SUI._qaTale==='function'){
showHub();
later(function(){try{try{TC.ProUI.stage.clear();}catch(e0){}SUI._qaTale(p,String(P.proTale||'socks'),P.proPick?String(P.proPick):null);}catch(e){report(e,'tale');}},600);
return;
}
if(name==='capmoment'){
showHub();
var nat=PD().nation(p.nation),off=P.proCapKind==='stripped'||P.proCapKind==='moved';
var mo=off?{kind:P.proCapKind,team:'nat:'+p.nation,teamName:nat.name,text:'Five defeats in the last eight. The selectors have made someone else captain.'}
:{kind:'appointed',team:'nat:'+p.nation,teamName:nat.name,text:p.name+' is named '+nat.name+' (white-ball) captain. You walk out for the toss at the next match, in the blazer.'};

var cm=TC.CaptainUI&&typeof TC.CaptainUI.moment==='function'?TC.CaptainUI.moment:TC.ProWorldUI.captainMoment;
later(function(){try{cm(mo,p);}catch(e){report(e,'capmoment');}},400);
return;
}
if(name==='feed'||name==='players'||name==='records'||name==='events'||name==='saves'){
if(name==='records'&&P.proTab)Kst.ui.records={fmt:String(P.proTab),kind:'runs'};
show(name);
return;
}
if(name==='prematch'){openPrematch();return;}


if(/^(sitout|sitresult|formsheet|rehab|injury|comeback|peakm|slumpm|hub)$/.test(name)){formDebugShow(name);return;}
if(name==='callup'&&SUI){

var first=P.proCallup==='first'||P.proCallup==='firstwatch',lvl=first?'test':P.proCallup||'test',nat=PD().nation(p.nation),fr=PD().FRANCHISES[1];
var c={id:'dbg',kind:'callup',level:lvl==='test'?'national':lvl,format:lvl==='test'?'TEST':lvl==='national'?'T20I':null,
team:lvl==='franchise'?'tpl:'+fr.id:lvl==='domestic'?'dom:'+p.home:'nat:'+p.nation,
teamName:lvl==='franchise'?fr.name:lvl==='domestic'?Pro().teamInfo('dom:'+p.home).name:nat.name,nation:p.nation,
host:lvl==='franchise'?fr.nation:p.nation,firstEver:true,capNumber:lvl==='test'?412:null,
squad:lvl==='test'?nat.name+' Test squad v India':lvl==='national'?nat.name+' T20I squad v India':lvl==='franchise'?fr.name:''};
if(first){c.capNumber=P.proCallup==='firstwatch'?null:4;c.notPicked=P.proCallup==='firstwatch';c.firstTest={nation:p.nation,opp:'IND',n:13,home:true,cap:4};}

if(/^a(test|back)?$/.test(P.proCallup||'')){
var aOpp=p.nation==='IND'?'ENG':'IND';
c.level='A';c.format=null;c.team='natA:'+p.nation;c.teamName=nat.name+' A';c.opp=aOpp;c.host=aOpp;c.capNumber=null;
c.squad=nat.name+' A squad v '+PD().nation(aOpp).name+' A';
c.a={why:P.proCallup==='a'?'pick':P.proCallup.slice(1),formats:['TEST','ODI','ODI','ODI'],home:false};
}
if(P.proCallup==='prodigy'){c.level='domestic';c.format=null;c.team='dom:'+p.home;c.teamName=Pro().teamInfo('dom:'+p.home).name;c.fast='prodigy';c.capNumber=null;}

if(P.proCallup==='repeat'){c.level='national';c.format='T20I';c.team='nat:'+p.nation;c.teamName=nat.name;c.host=p.nation;c.firstEver=false;c.capNumber=null;c.rp=1;c.squad=nat.name+' T20I squad v India';}
if(P.proCallup==='draft'){c.level='franchise';c.format=null;c.team='tpl:'+fr.id;c.teamName=fr.name;c.host=fr.nation;c.squad=fr.name;c.fast='draft';c.capNumber=null;}
SUI.callup(c,p,{night:P.proNight?true:false});
var n=Number(P.proBeat)||0;
for(var i=0;i<n;i++)later(function(){var b=document.querySelector('.pst-next');if(b)b.click();},400+i*300);
return;
}
if(name==='press'&&St){
if(!St.pendingPress(p)){
St.setSetting(p,'press','every');
var e=p.stats.log[p.stats.log.length-1]||{};
St._holdPress(p,{fx:{level:e.level||'domestic',format:e.format||'T20',key:e.key||'dbg'},me:{name:e.team||'',short:e.team||''},opp:{name:e.opp||'Docks CC',short:e.oppShort||''},
report:{yourBatting:e.bat?{runs:e.bat.runs,balls:e.bat.balls,notOut:e.bat.notOut}:null,yourBowling:e.bowl?{wkts:e.bowl.wkts,runs:e.bowl.runs,balls:e.bowl.balls}:null,
won:e.won,milestones:[],perf:e.perf||50,potm:e.potm?{isYou:true}:null}},[]);
}
show('press');
return;
}
if(name==='awards'&&St){
if(!p.stories.night&&St._buildNight)p.stories.night=St._buildNight(p);
if(p.stories.night)p.stories.night.seen=false;
var su=PUI().kit.state();su.ui.night=null;
show('awards_night');
return;
}
show(name==='retire'?'retire_prompt':name);
}
function autoLog(msg){if(window.console)console.log('[pro-auto] '+msg);}
function startAutoplay(){
F.auto={matches:0,limit:Number(P.proMatches)>0?Number(P.proMatches):Infinity,watched:0,seen:0,lastScreen:'',t:0,
watch:P.proWatch!==undefined&&P.proWatch!=='0'};
PF.open();
setInterval(function(){try{autoTick();}catch(e){report(e,'autoplay');}},350);
}
function autoTick(){
var A=F.auto,ui=PUI();
if(!A|| !ui||F.busy)return;
var scr=ui.current();
if(scr!==A.lastScreen){A.lastScreen=scr;A.t=U.now();autoLog('screen '+scr);return;}
if(U.now()-A.t<700)return;
A.t=U.now();
var h=handlers();
var p=player(),SUI=TC.ProStoriesUI,St=TC.ProStories;

if(SUI&&SUI.isPlaying&&SUI.isPlaying()){autoLog('skip moment');SUI.skip();return;}
if(TC.LegendUI&&TC.LegendUI.isPlaying()){autoLog('skip the legend years');TC.LegendUI.skip();return;}
if(scr==='press'){autoLog('press conference (skipped)');try{if(St)St.autoPress(p);}catch(e){}h.onPressDone();return;}
if(scr==='awards_night'){autoLog('awards night');try{if(St)St.nightSeen(p);}catch(e){}h.onNightDone();return;}
if(scr==='retire_prompt'){autoLog('retire? not yet');h.onRetirePlan('later');return;}
if(scr==='hub'){
if(A.matches>=A.limit)return;
if(!nextEv()){autoLog('season '+p.season+' complete');h.onContinue('hub');return;}
if(A.matches%3===2){autoLog('SIM MATCH');h.onSim();return;}
h.onPlay();
}else if(scr==='prematch'){
A.watched=0;

var tq=String(P.proTeam||''),Tq=TC.ProTeam;
if(tq&&Tq&&Tq.MODES.indexOf(tq)>=0&&Tq.unlocked()&&F.match&&F.match.fm&& !Tq.started(F.match.fm)){autoLog('PLAY THE WHOLE TEAM: '+tq);h.onTeamPlay(tq);return;}
autoLog('PLAY '+(F.match&&F.match.ev?F.match.ev.title:''));
h.onPlay();
}else if(scr==='sitout'){

if(TC.ProFormUI&&typeof TC.ProFormUI.sitMode==='function'&&TC.ProFormUI.sitMode()==='result'){autoLog('missed match done');h.onContinue('sitout');}
else{autoLog('out injured: SIM THE MATCH');h.onSitOutSim();}
}else if(scr==='innings_break'){autoLog('innings break');h.onContinue('innings_break');}
else if(scr==='postmatch'){autoLog('match '+A.matches+' done');h.onContinue('postmatch');}
else if(scr==='offers'){
var o=p&&p.offers&&p.offers[0];
if(o){autoLog('sign '+o.teamName);ui.hide();h.onAcceptOffer(o.id);}else advance();
}else if(scr==='setup'){
h.onSetupDone({name:'Rikus Botha',nation:'NAM',role:'allrounder_pace',style:'fast'});
}else if(scr==='school'){
h.onSchoolDone(null);
}else if(scr==='custom'){
h.onCustomDone(null);
}else if(scr==='none'&&F.creating&&CUI()&&typeof CUI().current==='function'&&CUI().current()==='create'){
createPlayer({name:'Rikus Botha'});
}
}

function autoMatchTick(info){
var A=F.auto;
if(A.watch||info.kind!=='ball'||info.human)return;
A.watched++;
if(A.watched>=6){
A.watched=0;
later(function(){

var st=Game.fullState?Game.fullState():null;
if(Game.fullMatch()&& !(st&&st.human)){autoLog('SKIP TO MY TURN');Game.fullSkip('turn');}
},300);
}
}

if(Game&&typeof Game.setHook==='function'){
Game.setHook('proEntry',function(){PF.open();});
Game.setHook('proBoot',onBoot);
try{Game.setHook('proResume',resumeFromBoot);}catch(e){}
}
PF.nextMatch=function(){nextMatch();};

PF.debugSimTo=function(fm){return simToEnd(fm);};
PF.nextMatchInfo=function(){return nextMatchInfo();};
PF._debugBreak=function(fm){onBreak(fm);};


PF._debugShow=function(name){debugShow(String(name));};

PF.openingWords=function(ev,fm,o){return openingWords(ev,fm,o);};
PF._debugSetup=function(){showFull();};



PF._debugQuick=function(draft){F.p=null;F.match=null;F.draft=draft||null;showSetup();};

PF._debugCreate=function(draft){
F.p=null;F.match=null;F.legacy=null;
F.draft=draft||{name:'Q. A. Tester',nation:'NAM',role:'allrounder_pace',style:'medium',school:null};
createPlayer({name:F.draft.name,appearance:F.draft.appearance||null});
return player();
};

PF._debugSchoolCareer=function(nation,school,n){
F.p=Pro().newPlayer({name:'Sipho Botha',nation:nation||'RSA',role:'allrounder_pace',style:'fast',appearance:null,school:school||true});
worldUp(F.p);
for(var i=0;i<(n|0);i++){var ev=Pro().nextEvent(F.p);if(!ev)break;Pro().completeMatch(F.p,Pro().quickSim(F.p,{event:ev,boost:6}),{simulated:true});}
save();
showHub();
return F.p;
};

PF._debugSchool=function(nation,school){F.draft={name:'Q. A. Tester',nation:nation||'NAM',role:'batter',style:'medium',school:school||null};showSchool();};
PF._debugCreator=function(draft){openCreator(draft||{name:'Q. A. Tester',nation:'NAM',role:'batter',style:'anchor'});};
PF._previewKit=function(){return previewKit();};


PF._debugCustom=function(draft){F.draft=draft||{name:'Q. A. Tester',nation:'IND',role:'batter',style:'medium',custom:true};F.draft.custom=true;showCustom();};
PF._debugCustomCareer=function(o,n){
var p=TC.ProCustom?TC.ProCustom.start(o||{name:'Arjun Mehra',nation:'IND',role:'batter',age:15,level:'international'}):null;
if(!p||p.error)return p;
F.p=p;
clearLive();clearResume();
worldUp(p);
for(var i=0;i<(n|0);i++){var ev=Pro().nextEvent(p);if(!ev)break;Pro().completeMatch(p,Pro().quickSim(p,{event:ev,boost:6}),{simulated:true});}
save();
if(n)showHub();else startedHub(p);
return p;
};


PF._debugCheatCareer=function(o,lim){
if(TC.RELEASE)return null;
var p=Pro().newPlayer(o||{name:'Rikus Botha',nation:'NAM',role:'batter',style:'medium',school:true});
if(!p||p.error|| !TC.Cheat)return p;
TC.Cheat.stamp(p,lim||null);
F.p=p;
clearLive();clearResume();
worldUp(p);
save();
startedHub(p);
return p;
};

PF._debugChallengeCareer=function(o,id){
if(TC.RELEASE|| !TC.ProChallenge)return null;
var p=TC.ProChallenge.start(o||{name:'Rikus Botha',nation:'NAM',role:'batter',style:'medium'},id||'lasttour');
if(!p||p.error)return p;
F.p=p;
clearLive();clearResume();
worldUp(p);
save();
startedHub(p);
return p;
};
PF._debugHub=function(){showHub();};

PF._debugSuperOver=function(fm){var ev=nextEv();F.match={ev:ev,fm:fm};F.busy=false;try{PUI().hide();}catch(e){}startSuperOver(fm);return!!F.so;};



PF._photoTake=function(p,fm){var n=photoTake(p||player(),fm||null);photoShown(p||player());save();return n;};
PF._debugUse=function(p,prep,keepCalls){
try{TC.ProUI.hide();}catch(e0){}
F.p=p;
clearLive();clearResume();
worldUp(p);
if(typeof prep==='function'){try{prep(p);}catch(e){report(e,'debugUse');}}
if(!keepCalls){try{Pro().pendingCallups(p).forEach(function(c){Pro().markCallupSeen(p,c.id);});}catch(e1){}}
save();
showHub();
return p;
};



PF._debugPaths=function(o){
o=o||{};
var p=Pro().newPlayer({name:o.name||'Rikus Botha',nation:o.nation||'SRI',role:o.role||'batter',style:o.style||'medium',appearance:null},1761700000000);
p.age=o.age||21;
p.contracts.domestic={team:'dom:'+p.home,teamName:Pro().teamInfo('dom:'+p.home).name,level:'domestic',salary:30000,promise:'squad',from:1,until:p.season+3,length:4,perk:'a tracksuit'};
Object.keys(p.ratings).forEach(function(k){p.ratings[k]=Math.max(p.ratings[k],o.ovr||62);});
if(o.intl){p.intl.status='squad';['T20I','ODI','Test'].forEach(function(c,i){p.intl.caps[c]={number:40+i*30,season:1,vs:'India',matches:6};});}
F.p=p;
worldUp(p);
p.cur=null;
try{F.p=p=Pro().migrate(p);}catch(e){report(e,'debugPaths');}
if(o.path&&o.path!=='all'){try{Pro()._pathNow(p,o.path);}catch(e){report(e,'debugPaths');}}
try{Pro().pendingCallups(p).forEach(function(c){Pro().markCallupSeen(p,c.id);});}catch(e){}
save();
showHub();
return p;
};
PF._debugFormats=function(o){
o=o||{};
var p=Pro().newPlayer({name:o.name||'Rikus Botha',nation:o.nation||'SRI',role:o.role||'allrounder_pace',style:o.style||'fast',appearance:null},1761700000000);
p.age=o.age||28;
if(o.season>1){p.season=o.season;p.cur=null;}
p.intl.status='squad';
['T20I','ODI','Test'].forEach(function(c,i){p.intl.caps[c]={number:40+i*30,season:1,vs:'India',matches:12+i*4};});
p.contracts.domestic={team:'dom:'+p.home,teamName:Pro().teamInfo('dom:'+p.home).name,level:'domestic',salary:30000,promise:'squad',from:1,until:p.season+3,length:4,perk:'a tracksuit'};
var fr=PD().FRANCHISES[0];
p.contracts.franchise={team:'tpl:'+fr.id,teamName:fr.name,level:'franchise',salary:90000,promise:'opener',from:1,until:p.season+2,length:3,perk:'a lanyard'};
Object.keys(p.ratings).forEach(function(k){p.ratings[k]=Math.max(p.ratings[k],78);});
if(o.form)p.form=o.form;
F.p=p;
worldUp(p);
if(!p.cur||p.cur.season!==p.season){try{Pro().migrate&&(F.p=p=Pro().migrate(p));}catch(e){report(e,'debugFormats');}}
(o.retire||[]).forEach(function(f){try{Pro().retireFormat(p,f);}catch(e){report(e,'debugFormats');}});
try{Pro().pendingCallups(p).forEach(function(c){Pro().markCallupSeen(p,c.id);});}catch(e){}
save();
showHub();
return p;
};



try{if(TC.Events&&typeof TC.Events.on==='function')TC.Events.on('saves:replaced',function(){F.p=null;F.match=null;F.gone=true;});}catch(eEv){}
document.addEventListener('visibilitychange',function(){
if(!document.hidden||F.gone)return;
if(F.p)save();
var fm=Game.fullMatch?Game.fullMatch():null;
if(fm&& !fm.result)saveLive(fm);
});

TC.ProFlow=PF;
})(window.TC=window.TC||{});
