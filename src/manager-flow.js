

























(function(TC){
'use strict';
var MF={};
var F={mgr:null,active:false,listening:false,mm:null,toss:null,saveT:0,liveT:0,liveAt:0,lastNext:null,sim:null,noticed:false};

function M(){return TC.Manager||null;}
function UI(){return TC.ManagerUI||null;}
function G(){return TC.Game||null;}
function ready(){return!!(TC.Manager&&TC.ManagerUI&&TC.World&&TC.Sim&&TC.FullMatch);}
function report(e,where){try{TC.Game.reportError(e,'mgr.'+where);}catch(x){if(window.console)console.error('[TC.ManagerFlow] '+where,e);}}
function later(fn,ms){return setTimeout(function(){try{fn();}catch(e){report(e,'timer');}},ms||0);}
function toast(t){try{if(UI())UI().toast(t);}catch(e){}}
function upper(s){return s===null||s===undefined?'':String(s).toUpperCase();}

function bossVoice(){try{return TC.Pron&&F.mgr&&TC.Pron.gSelf(F.mgr)==='f'?'f':'m';}catch(e){return'm';}}
function savesLocked(){try{return!!(M()&&M().savesLocked());}catch(e){return false;}}
function lockedNotice(){
try{if(TC.Main&&typeof TC.Main.savesNotice==='function'){TC.Main.savesNotice();return;}}catch(e){}
try{TC.UI.toast('Your careers are safe. Close the game and open it again to load your saves.',3600);}catch(e){}
}


function loadNotice(){
var info=M()&&M().lastLoadInfo,st=info&&info.status;
if(F.noticed|| !st||st==='ok'||st==='none'||st==='locked')return;
F.noticed=true;
var text={restored:info.from==='season'?'Your manager save was damaged. The backup from the start of the season is back.':'Your manager save was damaged. The backup from before your last save is back.',
lost:'Your manager save could not be read. It is kept aside; this slot starts afresh.',
world:'This career\'s world could not be read. It is kept aside; this slot starts afresh.',
newer:'This save comes from a newer version of the game. It has been left exactly as it is.'}[st];
if(text)later(function(){toast({title:st==='restored'?'SAVE RESTORED':'THE SAVE',text:text,kind:'info'});},700);
}
function load(){
if(F.mgr)return F.mgr;
var m=null;
try{m=M().load();}catch(e){report(e,'load');m=null;}
loadNotice();
F.mgr=m;
F.mm=null;F.toss=null;
if(m){
try{F.mm=M().loadLive(m);}catch(e){report(e,'loadLive');F.mm=null;}
if(F.mm)tossFromMatch(F.mm);


if(F.mm&&isOver(F.mm))book(F.mm);
}
return m;
}




function isOver(mm){var r=mm&&mm.fm&&mm.fm.result;return!!(r&& !r.soDue);}
function booked(mm){return!!(mm&&F.done&&F.mgr&&F.done.id===F.mgr.id&&F.done.key===mm.key);}
function usedKey(m,mm,rep,n){return m.id+':'+(mm&&mm.key?mm.key:rep&&rep.fixture?rep.fixture.key:n);}

function book(mm){
var m=F.mgr;
if(!m|| !isOver(mm))return null;
if(booked(mm))return F.done.rep;
if(savesLocked())return null;
saveLive(true);
var rep=null;
try{rep=M().completeMatch(m,mm);}catch(e){report(e,'completeMatch');rep=null;}
if(!rep||rep.error)return null;
used(usedKey(m,mm,rep,m.season));
F.done={id:m.id,key:mm.key,rep:rep,shown:false};
if(!F.mm||F.mm.key===mm.key){F.mm=null;F.toss=null;}
saveNow();
return rep;
}

function save(){
clearTimeout(F.saveT);F.saveT=0;
if(!F.mgr||savesLocked())return false;
var r=null;
try{r=M().save(F.mgr);}catch(e){report(e,'save');return false;}
if(r&&r.locked)lockedNotice();
return!!(r&&r.ok);
}


MF.dirty=function(){clearTimeout(F.saveT);F.saveT=later(save,1500);};
MF.save=save;




function saveNow(){
var ok=save();
try{if(ok&&TC.Saves&&typeof TC.Saves.flush==='function')TC.Saves.flush();}catch(e){}
return ok;
}
MF.saveNow=saveNow;


(function(){






try{if(TC.Events&&typeof TC.Events.on==='function')TC.Events.on('saves:replaced',function(){clearTimeout(F.saveT);F.saveT=0;F.mgr=null;F.mm=null;F.done=null;F.gone=true;});}catch(eEv){}
var flushPending=function(){
if(F.gone)return;
if(F.saveT)save();
if(F.mm&&F.mgr){saveLive(true);try{if(TC.Saves&&typeof TC.Saves.flush==='function')TC.Saves.flush();}catch(e){}}
};
try{
if(typeof document!=='undefined'&&document.addEventListener){
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')flushPending();});
}
if(typeof window!=='undefined'&&window.addEventListener)window.addEventListener('pagehide',flushPending);
}catch(e){}
})();


function liveMark(mm){
var fm=mm&&mm.fm,inn=fm&&fm.innings?fm.innings[fm.current]:null;
return fm?(fm.current|0)+':'+(inn?inn.wickets|0:0)+':'+(fm.result?1:0):'';
}
function saveLive(now){
if(!F.mgr|| !F.mm||savesLocked()||booked(F.mm))return;
var go=function(){F.liveT=0;F.liveAt=Date.now();F.liveMark=liveMark(F.mm);try{M().saveLive(F.mgr,F.mm);}catch(e){report(e,'saveLive');}};
if(now||liveMark(F.mm)!==F.liveMark){clearTimeout(F.liveT);go();return;}
if(F.liveT)return;
F.liveT=later(go,Math.max(0,1000-(Date.now()-F.liveAt)));
}

function ensureDomestic(next){
var RD=TC.RealData,done=false;
if(!RD||typeof RD.loadDomestic!=='function'||(typeof RD.domesticReady==='function'&&RD.domesticReady())){next();return;}
var go=function(){if(done)return;done=true;next();};
try{RD.loadDomestic(function(){go();});}catch(e){report(e,'domestic');go();}
later(go,8000);
}


function backTrap(){try{if(TC.Input&&TC.Input.enableBackTrap)TC.Input.enableBackTrap(true);}catch(e){}}
function menuScene(){
var g=G();
if(!g)return;
try{if(g.setPreviewCharacter)g.setPreviewCharacter(null);if(g.inMatch()||g.getState()!=='title')g.showMenuScene({lineup:true,blend:0});}catch(e){report(e,'menuScene');}
}


function listen(){
if(F.listening|| !TC.Input||typeof TC.Input.onAction!=='function')return;
F.listening=true;
TC.Input.onAction(function(a){
if(!F.active|| !UI())return;
try{

var SU=TC.StoreUI;
if((a==='back'||a==='pause')&&SU&&typeof SU.backFirst==='function'&&SU.backFirst())return;
var g=G(),watched=false;



try{watched= !!(g&&typeof g.watchState==='function'&&g.watchState().on);}catch(eW){watched=false;}
if(g&&typeof g.inMatch==='function'&&g.inMatch()&& !watched)return;
if(TC.UI&&typeof TC.UI.currentScreen==='function'&&TC.UI.currentScreen()!=='none')return;
if(TC.ProUI&&typeof TC.ProUI.isOpen==='function'&&TC.ProUI.isOpen())return;
var C=TC.ManagerCentre,centre= !!(C&&typeof C.isOpen==='function'&&C.isOpen());

var FE=TC.ManagerFieldUI;
if(FE&&typeof FE.isOpen==='function'&&FE.isOpen()){if(a==='back'||a==='pause')FE.back();return;}
if(TC.ManagerTour&&typeof TC.ManagerTour.action==='function'&&TC.ManagerTour.action(a))return;
if(a==='back'||a==='pause'){
if(UI().sheetOpen()||UI().stage.busy()||UI().isBusy()){UI().back();return;}
if(centre){C.back();return;}
UI().back();
return;
}
if((a==='confirm'||a==='skip')&&centre&&typeof C.action==='function')C.action(a);
}catch(e){report(e,'action');}
});
}
function enter(){
var U=UI();
U.init();
F.active=true;
listen();
try{if(TC.ProUI&&TC.ProUI.isOpen&&TC.ProUI.isOpen())TC.ProUI.hide();}catch(e){}
try{TC.UI.showScreen('none');}catch(e){}
backTrap();
menuScene();
}

function leave(){
if(F.saveT)save();
if(F.mm&&F.mgr)saveLive(true);
try{if(TC.ManagerAuctionUI)TC.ManagerAuctionUI.stop();}catch(e){}
try{var C=TC.ManagerCentre;if(C&&C.isOpen&&C.isOpen())C.close();}catch(e){report(e,'centre.close');}
var U=UI();
if(U){U.stage.clear();U.dropToasts();U.busy(null);U.hide();}
F.active=false;
try{M().releaseWorld();}catch(e){}


try{if(TC.ProData&&typeof TC.ProData.useWorld==='function')TC.ProData.useWorld('m');if(TC.ProData&&typeof TC.ProData.useClubs==='function')TC.ProData.useClubs(null);if(TC.ProData&&typeof TC.ProData.useLeague==='function')TC.ProData.useLeague(null);}catch(e){report(e,'useWorld');}
}
MF.leave=leave;
MF.toTitle=function(){leave();try{G().quitToMenu();}catch(e){report(e,'quitToMenu');}};
MF.isActive=function(){return F.active;};
MF.mgr=function(){return F.mgr;};
MF.liveMatch=function(){return F.mm;};





function access(){
var S=TC.Store;
if(S&&typeof S.managerGate==='function'){try{return elsewhere(S.managerGate(storeCtx(F.mgr)),F.mgr?F.mgr.id:null);}catch(e){report(e,'store.gate');}}
var own=false;
try{own=M().isUnlocked();}catch(e){own=false;}
return{ok:own,owned:own,starter:false,left:0,max:0};
}



function elsewhere(g,id){
if(!g||g.owned|| !g.starter||g.ok|| !g.career|| !id||g.career===id)return g;
g.elsewhere=true;
g.freeOpen= !g.done;
try{M().slots().forEach(function(s){if(s.card&&s.card.id===g.career&& !s.card.over)g.freeName=s.card.name||null;});}catch(e){}
if(!g.freeName)g.freeOpen=false;
return g;
}

function gate(){
var SU=TC.StoreUI;
if(SU&&typeof SU.managerGate==='function'){
var ac=access();

SU.managerGate({onPreview:F.mgr&&previewable()?function(){MF.auctionPreview();}:null,onDone:function(){MF.home();},
elsewhere: !!ac.elsewhere,freeName:ac.freeName||null,freeOpen: !!ac.freeOpen,ctx:storeCtx(F.mgr)});
}else{enter();UI().show('gate',{});}
return false;
}
function canPlay(){return access().ok||gate();}

MF.gate=function(){if(!access().ok)gate();};


function used(key){
var S=TC.Store,m=F.mgr;
if(!S||typeof S.managerUse!=='function'|| !key)return;
try{S.managerUse(key,m?{career:m.id,season:rel(m,m.season)}:null);}catch(e){report(e,'store.use');}
}




function rel(m,s){var s0=m&&m.s0>1?Math.floor(m.s0):1;return Math.max(1,s-s0+1);}
function storeCtx(m){
if(!m|| !m.id)return null;
var all=null;
try{all=M().fixtures(m,{mine:true});}catch(e){all=null;}
return{career:m.id,season:rel(m,m.season),left:all?all.filter(function(f){return!f.result;}).length:null,max:all?all.length:null};
}
function previewable(){var A=M()&&M().auction;return!!(A&&typeof A.preview==='function');}
MF.access=function(){return access();};

MF.open=function(){
if(!ready()){try{TC.UI.toast('Manager Career couldn\'t load. Close the game and open it again.',2400);}catch(e){}return;}
if(savesLocked()){lockedNotice();return;}
enter();


if(!TC.Store&& !M().isUnlocked()){UI().show('gate',{});return;}
ensureDomestic(function(){
var m=load();
if(m){landing();return;}
var list=[];
try{list=M().slots();}catch(e){list=[];}
if(list.some(function(s){return s.card||s.damaged;})){UI().show('slots',{});return;}
MF.newCareer(M().slot());
});
};


MF.liveMatch=function(){
var Mo=M();
if(!Mo||typeof Mo.liveInfo!=='function'||savesLocked())return null;
try{return Mo.liveInfo();}catch(e){report(e,'liveInfo');return null;}
};


MF.resumeLive=function(){
if(!ready()){MF.open();return;}
if(savesLocked()){lockedNotice();return;}
enter();
if(!TC.Store&& !M().isUnlocked()){UI().show('gate',{});return;}
ensureDomestic(function(){
var m=load();
if(!m){MF.open();return;}
landing();
if(!F.mm|| !liveInfo())return;
if(centreOk()&&canPlay())MF.toCentre();
});
};

MF.teaser=function(){
var Mo=M();
if(!Mo)return{has:false,locked:true,savesLocked:false,owned:false,line:'IN THE SHOP'};
var list=[],sl=savesLocked();
try{list=sl?[]:Mo.slots();}catch(e){list=[];}
var act=null,any=null;
list.forEach(function(s){if(s.card){if(s.active)act=s;if(!any)any=s;}});
var c=(act||any)?(act||any).card:null;

var ac=F.mgr|| !c|| !TC.Store?access():elsewhere(TC.Store.managerGate({career:c.id,season:rel(c,c.season)}),c.id),owned= !!ac.owned;



var starter= !owned&&ac.starter&& !ac.adOpen?(!ac.ok?'STARTER SEASON DONE':ac.left>0?'STARTER SEASON · '+ac.left+' '+(ac.left===1?'MATCH':'MATCHES')+' LEFT':'FREE FIRST SEASON'):null;
var line= !c?(owned?'RUN A SIDE':starter||'IN THE SHOP'):(c.over?upper(c.name)+' · THE END':upper(c.team||'BETWEEN JOBS')+' · S'+c.season);
if(c&&owned&&act&&F.lastNext&&F.lastNext.id===c.id)line+=' · '+F.lastNext.text;
if(c&& !owned&& !ac.adOpen)line+=starter?' · '+(!ac.ok?(ac.elsewhere?'FREE SEASON USED':'STARTER DONE'):ac.left>0?ac.left+' FREE '+(ac.left===1?'MATCH':'MATCHES'):'FREE FIRST SEASON'):' · LOCKED';
return{has: !!c,locked: !ac.ok,savesLocked:sl,owned:owned,starter: !owned&& !!ac.starter,left:ac.left||0,name:c?c.name:null,team:c?c.team:null,
season:c?c.season:null,next:F.lastNext&&c&&F.lastNext.id===c.id?F.lastNext.text:null,record:c?c.record:null,line:line,
at:c?c.savedAt||0:0};
};

MF.buy=function(){
var SU=TC.StoreUI;
if(!SU){toast({text:'The shop couldn\'t open. Close the game and open it again.'});return;}
SU.shop({context:'manager',onDone:function(){if(F.mgr)MF.home();else MF.open();}});
};
MF.restore=function(){
var SU=TC.StoreUI;
if(!SU){toast({text:'The shop couldn\'t open. Close the game and open it again.'});return;}
SU.restore(function(){if(access().owned){if(F.mgr)MF.home();else MF.open();}});
};


MF.slots=function(){if(F.saveT)save();UI().show('slots',{});};
MF.openSlot=function(n){
if(savesLocked()){lockedNotice();return;}
if(F.saveT)save();
M().useSlot(n);
F.mgr=null;F.noticed=false;
var m=load();
if(m)landing();else MF.newCareer(n);
};

MF.openCareer=function(n){
if(!ready()){MF.open();return;}
if(savesLocked()){lockedNotice();return;}
enter();
ensureDomestic(function(){MF.openSlot(n>=1&&n<=3?n:M().slot());});
};
MF.deleteSlot=function(n){
if(savesLocked()){lockedNotice();return;}
var cur=F.mgr&&(F.mgr.slot===n);
try{M().remove(n);}catch(e){report(e,'remove');}
if(cur){F.mgr=null;F.mm=null;F.toss=null;}
var info=M().lastDeleteInfo;
toast({text:info&&info.slot===n&&info.kept?'Career deleted. Its numbers stay in your Record Book.':'Career deleted.'});
UI().show('slots',{});
};
MF.newCareer=function(n){
if(savesLocked()){lockedNotice();return;}
var slot=n>=1&&n<=3?n:M().slot();
UI().show('setup',{slot:slot});
};
MF.create=function(o){
if(savesLocked()){lockedNotice();return;}
UI().busy('THE BOARD IS READING YOUR CV\u2026',null);
ensureDomestic(function(){
later(function(){
var m=null;
try{
if(o.slot)M().useSlot(o.slot);
m=M().create({name:o.name,g:o.g,nation:o.nation,team:o.team,start:o.start||undefined,slot:o.slot,
chal:o.chal&&TC.ManagerChallenge&&TC.ManagerChallenge.canStart()?o.chal:undefined});
}catch(e){report(e,'create');m=null;}
UI().busy(null);
if(!m){toast({text:'Couldn\'t start the career. Try again.'});UI().refresh();return;}
F.mgr=m;F.mm=null;F.toss=null;
save();
UI().show('letter',{});
},60);
});
};




MF.fromPro=function(p,world){
var R=TC.ManagerRetire;
if(!R|| !ready()){try{TC.UI.toast('Manager Career couldn\'t load. Close the game and open it again.',2400);}catch(e){}return false;}
if(savesLocked()){lockedNotice();return false;}
enter();
if(!TC.Store&& !M().isUnlocked()){UI().show('gate',{});return false;}
if(F.saveT)save();
UI().busy('THE BOARD IS READING YOUR CV\u2026',null);
ensureDomestic(function(){
later(function(){
var r=null;
try{r=R.start(p,{world:world||undefined});}catch(e){report(e,'fromPro');r=null;}
UI().busy(null);
if(!r|| !r.ok){
toast({text:r&&r.error==='slots'?'Your three Manager slots are full. Delete one to make room.':'Couldn\'t start the career. Try again.'});
F.mgr=null;MF.open();
return;
}
F.mgr=r.mgr;F.mm=null;F.toss=null;F.noticed=false;
save();
UI().show('letter',{});
},60);
});
return true;
};


function scoreLine(mm){
try{
var i=M().match.info(mm);
if(!i||(!i.balls&&i.inningsNo===1))return mm.fm&&mm.fm.toss?mm.fm.toss.text:'THE TOSS IS DONE';
return i.batting.short+' '+i.runs+'/'+i.wickets+' ('+i.overs+')'+(i.chase?' · '+i.chase:'');
}catch(e){return'';}
}
function started(mm){try{var i=M().match.info(mm);return!!(i&&(i.balls||i.inningsNo>1));}catch(e){return false;}}
function liveInfo(){return F.mm&&F.mm.fm&& !F.mm.fm.result&&started(F.mm)?{key:F.mm.key,line:scoreLine(F.mm)}:null;}

function tossFromMatch(mm){
var t=mm&&mm.fm&&mm.fm.toss,won= !!(t&&t.winner===mm.side),call=t&&(t.call==='heads'||t.call==='tails')?t.call:null;
F.toss=t?{won:won,text:t.text,choose:false,call:call,coin:call?(won?call:call==='heads'?'tails':'heads'):null,
decision:t.decision==='bowl'||t.decision==='bat'?t.decision:null}:null;
}
MF.home=function(msg){
var m=F.mgr;
if(!m){MF.open();return;}
var sm=null;
try{sm=M().summary(m);}catch(e){report(e,'summary');sm=null;}
if(F.mm&&sm&&sm.next&&sm.next.key!==F.mm.key){F.mm=null;F.toss=null;}
F.lastNext=sm?{id:m.id,text:sm.over?'THE END':sm.seasonOver?'SEASON REVIEW':sm.next&&sm.next.kind==='auction'?'AUCTION DAY':null}:null;
if(F.lastNext&& !F.lastNext.text)F.lastNext=null;
UI().show('hub',{summary:sm,live:liveInfo()});
if(msg)toast(msg);
};


function centreOk(){var C=TC.ManagerCentre;return!!(C&&typeof C.open==='function');}
function mdData(md){return{md:md,live:liveInfo(),toss:F.toss,centre:centreOk()};}
MF.matchDay=function(){
if(!canPlay())return;
var m=F.mgr,md=null;
try{md=M().matchDay(m);}catch(e){report(e,'matchDay');}
if(!md){MF.home();return;}
if(md.auction&& !md.fixture){MF.auctionEnter();return;}
if(F.mm&&F.mm.key!==md.fixture.key){F.mm=null;F.toss=null;}
UI().show('matchday',mdData(md));
};
function refreshMatchDay(){
var md=null;
try{md=M().matchDay(F.mgr);}catch(e){report(e,'matchDay');}
if(md&&UI().current()==='matchday')UI().update(mdData(md));
}


function tossMatch(){
if(F.mm)return F.mm;
try{F.mm=M().startMatch(F.mgr);}catch(e){if(e&&e.code==='auction')return'auction';report(e,'startMatch');F.mm=null;}
if(F.mm)save();
return F.mm;
}


MF.tossCoin=function(){
var mm=tossMatch();
if(!mm||mm==='auction')return null;
try{return M().match.tossCoin(mm);}catch(e){report(e,'tossCoin');return null;}
};

MF.toss=function(call){
var mm=tossMatch();
if(mm==='auction'){MF.auctionEnter();return;}
if(!mm){MF.home();return;}
var r=null;
try{r=M().match.toss(F.mm,call,'auto');}catch(e){report(e,'toss');}
if(!r){refreshMatchDay();return;}
F.toss={call:call,coin:r.coin,won:r.won,text:r.won?'It is '+r.coin+'. You won the toss.':r.text,choose: !!r.won,decision:r.won?null:r.decision||null};
try{if(TC.Audio)TC.Audio.play(r.won?'call_yes':'call_no',{volume:0.7,voice:bossVoice()});}catch(e){}
if(!r.won)saveLive(true);
refreshMatchDay();
};

MF.pitchPrep=function(kind){
var m=F.mgr,r=null;
if(!m||F.mm){refreshMatchDay();return;}
try{r=M().setPrep(m,kind||null);}catch(e){report(e,'pitchPrep');}
if(r&&r.ok)save();
refreshMatchDay();
};
MF.tossChoose=function(choice){
if(!F.mm|| !F.toss){refreshMatchDay();return;}
var r=null;
try{r=M().match.toss(F.mm,F.toss.call,choice==='bowl'?'bowl':'bat');}catch(e){report(e,'tossChoose');}
F.toss={call:F.toss.call,coin:F.toss.coin,won:true,text:r?r.text:'You won the toss.',choose:false,decision:r&&r.decision?r.decision:choice==='bowl'?'bowl':'bat'};
saveLive(true);
refreshMatchDay();
};



MF.toCentre=function(o){
var C=TC.ManagerCentre,m=F.mgr,play= !!(o&&o.play);
if(!F.mm){MF.matchDay();return;}
if(!centreOk()){toast({text:'The match centre isn\'t available. Sim this one.'});return;}
var U=UI();
U.closeSheet(true);
U.setHidden(true);
var ok=false;
try{
ok=C.open({mgr:m,mm:F.mm,play:play,

onSave:function(mm){if(booked(mm))return;F.mm=mm||F.mm;var cw=F.mm&&F.mm.centre;saveLive(!!(cw&&(cw.hpend||cw.pend)));},
onResult:function(mm){book(mm||F.mm);},
onEnd:function(mm){U.setHidden(false);finishMatch(mm||F.mm,true);},

onLeave:function(mm){mm=mm||F.mm;U.setHidden(false);if(booked(mm)||isOver(mm)){finishMatch(mm,true);return;}F.mm=mm;saveLive(true);MF.home();},
onPlayerCard:function(id){U.playerCard(id);}})!==false;
}catch(e){report(e,'centre.open');ok=false;}
if(ok&&TC.ManagerTour&&typeof TC.ManagerTour.centre==='function'){try{TC.ManagerTour.centre(true);}catch(eT){report(eT,'tour.centre');}}
if(!ok){U.setHidden(false);toast({text:'The match centre would not open. Sim this one; every ball is still played.'});}
};

MF.simMatch=function(){
if(!canPlay())return;
var m=F.mgr,U=UI();
U.busy('THE MATCH IS ON\u2026',null);
later(function(){
var mm=F.mm;
try{
if(!mm)mm=M().startMatch(m);
if(!mm){U.busy(null);MF.home();return;}
M().match.toEnd(mm,{commentary:false});
}catch(e){
U.busy(null);
if(e&&e.code==='auction'){MF.auctionEnter();return;}
report(e,'simMatch');MF.home('Something went wrong in the middle. The match is kept.');
return;
}
finishMatch(mm);
},80);
};


function finishMatch(mm,cut){
var m=F.mgr,U=UI(),rep=null;
if(booked(mm))rep=F.done.rep;
else{
try{rep=M().completeMatch(m,mm);}catch(e){report(e,'completeMatch');rep=null;}
if(rep&& !rep.error){used(usedKey(m,mm,rep,m.season));F.done={id:m.id,key:mm&&mm.key,rep:rep,shown:false};}
}
F.mm=null;F.toss=null;
U.busy(null);
save();
if(!rep||rep.error){MF.home(rep&&rep.error==='stale'?'That match was already in the books.':null);return;}
showReport(rep,cut);
}

function landing(){
if(F.done&& !F.done.shown&&F.mgr&&F.done.id===F.mgr.id){var U=UI();U.busy(null);showReport(F.done.rep,false);return;}
MF.home();
}
function showReport(rep,cut){
var U=UI();
if(F.done&&F.done.rep===rep)F.done.shown=true;


U.show('report',{report:rep},cut?{instant:true}:undefined);
if(rep.fixture&&rep.fixture.knockout==='final'&&rep.won&&U.trophyMoment)U.trophyMoment(rep);
if(rep.sacked)U.sackMoment(rep.sacked);
if(rep.bailout&&U.bailMoment&&callOpen(rep.bailout.id))U.bailMoment(rep.bailout);
}
MF.afterReport=function(){MF.home();};


MF.simTo=function(target){
var m=F.mgr,U=UI();
if(!m||F.sim)return;
if(!canPlay())return;
var start=null,left=0;
try{start=M().nextFixture(m);}catch(e){start=null;}
if(!start){MF.home();return;}
if(start.kind==='auction'){toast({text:'Auction day first. Gordon is waiting with the gavel.'});MF.home();return;}
try{left=M().fixtures(m,{mine:true}).filter(function(f){return!f.result&&(target!=='comp'||f.comp===start.comp);}).length;}catch(e){left=10;}
var maxN=target==='next'?1:400,n=0,w=0,l=0,finals=[],stop=false,why=null;
F.sim={stop:false};
U.busy('SIMULATING\u2026',0,function(){stop=true;U.busySub('STOPPING AFTER THIS MATCH');});
var done=function(reason){
F.sim=null;
U.busy(null);
save();
MF.home();
var msg=n?n+' '+(n===1?'MATCH':'MATCHES')+': W'+w+' L'+l+(n-w-l?' D/T'+(n-w-l):''):null;
var tail={auction:'Auction day. Gordon is waiting with the gavel.',final:'A final next. You will want to see this one.',sacked:'The board has made a decision.',
season:'The season is over. The board wants to see you.',stopped:'Stopped. The players went to the nets.',comp:'That is the end of the rounds.',
starter:'That is the starter season. The board wants to see you.'}[reason]||'';
if(msg||tail)toast({title:msg||'SIM TO',text:tail||' ',kind:'news',icon:'sim'});
finals.forEach(function(rep){U.trophyMoment(rep);});
if(why&&why.sacked)U.sackMoment(why.sacked);
if(why&&why.bailout&&U.bailMoment&&callOpen(why.bailout.id))U.bailMoment(why.bailout);
if(reason==='starter')later(gate,600);
};
var step=function(){
if(stop){done('stopped');return;}
if(n>=maxN){done(target==='next'?null:'stopped');return;}
var nx=null;
try{nx=M().nextFixture(m);}catch(e){report(e,'simTo.next');done('stopped');return;}
if(!nx){done('season');return;}
if(nx.kind==='auction'){done('auction');return;}
if(n>0&&nx.knockout==='final'){done('final');return;}
if(target==='comp'&&n>0&&nx.comp!==start.comp){done('comp');return;}
var mm=F.mm&&F.mm.key===nx.key?F.mm:null,rep=null;
try{
if(!mm)mm=M().startMatch(m);
M().match.toEnd(mm,{commentary:false});
rep=M().completeMatch(m,mm);
}catch(e){report(e,'simTo.match');done('stopped');return;}
if(rep&& !rep.error)used(m.id+':'+(mm&&mm.key?mm.key:rep.fixture?rep.fixture.key:n));
F.mm=null;F.toss=null;
n++;
if(rep&&rep.won)w++;else if(rep&&rep.lost)l++;
if(rep&&rep.fixture&&rep.fixture.knockout==='final'&&rep.won)finals.push(rep);
U.busy('SIMULATING · '+n+' OF '+Math.max(n,left),Math.min(1,n/Math.max(1,left)),function(){stop=true;U.busySub('STOPPING AFTER THIS MATCH');});
U.busySub(rep?upper(rep.fixture&&rep.fixture.team?rep.fixture.team.short||'':'')+' '+upper(rep.margin||rep.result||'')+' V '+upper(rep.fixture&&rep.fixture.opponent?rep.fixture.opponent.short||'':''):'');
if(rep&&rep.sacked){why=rep;done('sacked');return;}
if(!access().ok){done('starter');return;}
if(n%4===0)save();
later(step,30);
};
later(step,80);
};


MF.seasonReview=function(){
var m=F.mgr,U=UI(),r=null;
U.busy('THE BOARD IS IN SESSION\u2026',null);
later(function(){
try{r=M().endSeason(m);}catch(e){report(e,'endSeason');r=null;}
U.busy(null);
if(!r||r.error){MF.home(r&&r.error==='in_progress'?'A few fixtures are still to play.':null);return;}


var first= !r.shown;
r.shown=true;
save();
U.show('review',{review:r});
if(!first)return;


if(U.divisionMoment)((r.divisions&&r.divisions.mine)||[]).forEach(function(x){U.divisionMoment(x);});
if(r.stand&&U.standMoment)U.standMoment(r.stand);
(r.posts||[]).forEach(function(p){if(p.verdict==='sacked'&&p.sack)U.sackMoment(p.sack);});
if(r.call&&U.callMoment&&callOpen(r.call.id))U.callMoment(r.call);
if(r.bailout&&U.bailMoment&&callOpen(r.bailout.id))U.bailMoment(r.bailout);

if(U.chalEnd){try{if(U.chalEnd(m))save();}catch(eC){report(eC,'chalEnd');}}
},60);
};

function callOpen(id){var m=F.mgr;return!!(m&&Array.isArray(m.offers)&&m.offers.some(function(o){return o.id===id;}));}


function signedLine(m,r){
var p=r&&r.post,name=p?p.name:'new side',W=((TC.ManagerData&&TC.ManagerData.PROG)||{}).along||{};
var kept=p?(m&&m.posts||[]).filter(function(x){return x.ref!==p.ref;}).map(function(x){return x.name;}):[];
if(!kept.length)return'The '+name+' job is yours. A tracksuit is in the post.';
return String(W.signed||'The {job} job is yours, alongside {team}. Another tracksuit is in the post.').replace('{job}',name).replace('{team}',kept.join(' and '));
}


function dropStaleLive(m){
var pd=m&&m.cur?m.cur.pending:null;
if(F.mm&&(!pd||pd.k!==F.mm.key)){F.mm=null;F.toss=null;}
}
MF.acceptOffer=function(id){
var m=F.mgr,r=null,o=null;
(m&&m.offers||[]).forEach(function(x){if(x.id===id)o=x;});
try{r=M().acceptOffer(m,id);}catch(e){report(e,'acceptOffer');}
if(!r||r.error){toast({text:r&&r.error==='held'?'You already hold a job at that level. One job per tier.':r&&r.error==='club'?APPLY_ERR.club:'That offer has lapsed.'});UI().refresh();return;}
dropStaleLive(m);
saveNow();

var n=r.followed?r.followed.length:0,PW=(TC.ManagerData&&TC.ManagerData.PROG)||{};
var text=o&&o.call?((PW.call||{}).acceptLine||'The richer job.')+(n?' '+n+(n===1?' player follows':' players follow')+' you.':'')
:signedLine(m,r);
toast({title:o&&o.call?'THE NEW CLUB':'SIGNED',icon:'contract',text:text});
if(UI().current()==='review')UI().update({review:m.review});else MF.home();
};

MF.declineBail=function(id){
var m=F.mgr;
try{M().declineOffer(m,id);}catch(e){report(e,'declineBail');}
save();
MF.home({title:'NOT NOW',text:'The season goes on without you. The boards ring at its end. Some of them.'});
};

MF.stayCall=function(id){
var m=F.mgr,r=null;
try{r=M().declineOffer(m,id);}catch(e){report(e,'stayCall');}
if(!r||r.error){toast({text:'That offer has already gone. You stay where you are.'});UI().refresh();return;}
save();
var PW=(TC.ManagerData&&TC.ManagerData.PROG)||{};
toast({title:'YOU STAYED',icon:'contract',text:(PW.call||{}).stayLine||'The board adds a quarter to the fund. The fans go up a step.'});
if(UI().current()==='review')UI().update({review:m.review});else UI().refresh();
};
MF.declineOffer=function(id){
var m=F.mgr;
try{M().declineOffer(m,id);}catch(e){report(e,'declineOffer');}
save();
UI().update({review:m.review});
};



function nextOk(){
var S=TC.Store,m=F.mgr;
if(!m|| !S||typeof S.managerGate!=='function')return true;
try{var g=S.managerGate({career:m.id,season:rel(m,m.season+1)});return!g|| !!g.ok;}catch(e){report(e,'store.next');return true;}
}
MF.nextOk=function(){return nextOk();};


function seasonComplete(){
var m=F.mgr,U=UI(),st=null;
try{st=M().seasonStory(m);}catch(e){report(e,'seasonStory');st=null;}
if(!U.seasonCompleteMoment){buyToContinue();return;}
U.seasonCompleteMoment(st,{onBuy:function(){buyToContinue();},
onLater:function(){toast({title:'NOT NOW',text:'The career is saved. It waits for you, and so does the board.'});}});
}
function buyToContinue(){
var SU=TC.StoreUI;
var go=function(){if(nextOk())MF.nextSeason();else MF.home();};

var m=F.mgr,ctx=m&&m.id?{career:m.id,season:rel(m,m.season+1)}:null;
if(SU&&typeof SU.managerGate==='function'){SU.managerGate({onPreview:F.mgr&&previewable()?function(){MF.auctionPreview();}:null,onDone:go,ctx:ctx});return;}
MF.buy();
}
MF.seasonComplete=function(){seasonComplete();};
MF.nextSeason=function(){
var m=F.mgr,U=UI();
if(m&&m.cur&&m.cur.ended&& !nextOk()){seasonComplete();return;}
U.busy('THE WORLD TURNS OVER\u2026',null);
later(function(){
var r=null;
try{r=M().advanceSeason(m);}catch(e){report(e,'advanceSeason');r=null;}
U.busy(null);

if(r&&r.error==='unemployed'){
if(UI().has('career')&&typeof M().jobs==='function'){save();UI().show('career',{tab:'market'},{root:true});toast({title:'OUT OF WORK',text:'The market has the vacancies. Apply, interview, sign; then the new season.'});return;}
toast({text:'Take one of the offers first.'});
return;
}
saveNow();
if(r&&r.error==='over'){MF.home();return;}
if(!r|| !r.ok){MF.home('The new season would not start. Try again.');return;}

if(Number(r.report)>0&&U.has('devreport')){U.show('devreport',{roll:r},{root:true});return;}
MF.home();
U.rolloverSheet(r);
},60);
};

MF.afterDevReport=function(roll){
MF.home();
if(roll)UI().rolloverSheet(roll);
};


function latestNews(){var m=F.mgr;return m&&m.news&&m.news[0]?m.news[0].t:'';}

MF.career=function(tab){UI().show('career',{tab:tab||'jobs'});};
MF.setAuto=function(ref,on){
var m=F.mgr,r=null;
try{r=M().setAuto(m,ref,!!on);}catch(e){report(e,'setAuto');}
if(!r||r.error){toast({text:'The assistant couldn\'t take over. Try again.'});return;}
save();
toast({title:on?'AUTO':'YOURS AGAIN',text:on?'The assistant runs it now: the XI, the plans, the academy. Its matches are simmed.':'You run the side again.'});
UI().refresh();
};
MF.resign=function(ref){
var m=F.mgr,r=null;
try{r=M().resign(m,ref);}catch(e){report(e,'resign');}
if(!r||r.error){toast({text:'Couldn\'t resign. Try again.'});return;}
F.mm=null;F.toss=null;
saveNow();
toast({title:'RESIGNED',text:latestNews()});
UI().show('career',{tab:m.posts.length?'jobs':'market'},{root:true});
};
var APPLY_ERR={vacancy:'That job has been filled.',applied:'You\'ve already applied for that job.',held:'You hold a job at that level. One job per tier.',
club:'You have a side of your own already. A club or a province: one of them, beside a franchise and your country.'};
MF.applyJob=function(ref){
var m=F.mgr,r=null;
try{r=M().apply(m,ref);}catch(e){report(e,'apply');}
if(!r||r.error){toast({text:APPLY_ERR[r&&r.error]||'Couldn\'t send the application. Try again.'});UI().refresh();return;}
save();
if(r.shortlisted){UI().show('interview',{ref:ref});return;}
toast({title:'NOT SHORTLISTED',text:latestNews()||'No interview this time.'});
UI().refresh();
};
MF.answerJob=function(ref,i,k){
var m=F.mgr,r=null;
try{r=M().answer(m,ref,i,k);}catch(e){report(e,'answer');}
if(!r||r.error){UI().refresh();return;}
save();
try{if(TC.Audio)TC.Audio.play(r.offered?'call_yes':r.offered===false?'call_no':'ui_tap',{volume:0.6,voice:bossVoice()});}catch(e){}
UI().update({ref:ref});
};
MF.openOffer=function(ref){
var m=F.mgr,o=null;
(m&&m.offers||[]).forEach(function(x){if(x.ref===ref)o=x;});
if(!o){toast({text:'The offer is off the table.'});UI().refresh();return;}
UI().show('offer',{id:o.id});
};
MF.negotiate=function(id,ask){
var m=F.mgr,r=null;
try{r=M().negotiate(m,id,ask);}catch(e){report(e,'negotiate');}
if(!r||r.error){toast({text:'Couldn\'t reach the board. Try again.'});return;}
save();
if(r.withdrawn){toast({title:'WITHDRAWN',text:r.line||'The offer has been withdrawn.'});UI().show('career',{tab:'market'},{root:true});return;}
UI().update({id:id,line:r.line||(r.granted?'Agreed.':'No.')});
};

MF.takeOffer=function(id){
var m=F.mgr,r=null;
try{r=M().acceptOffer(m,id);}catch(e){report(e,'acceptOffer');}
if(!r||r.error){toast({text:r&&r.error==='held'?'You already hold a job at that level. One job per tier.':r&&r.error==='club'?APPLY_ERR.club:'That offer has lapsed.'});UI().refresh();return;}
dropStaleLive(m);
saveNow();
toast({title:'SIGNED',icon:'contract',text:signedLine(m,r)});
MF.home();
};
MF.declineMarketOffer=function(id){
var m=F.mgr;
try{M().declineOffer(m,id);}catch(e){report(e,'declineOffer');}
save();
UI().show('career',{tab:'market'},{root:true});
};


var SIGN_ERR={
window:'The window is shut: three signings a season. It opens again next season.',full:'The squad is full at eighteen. Release someone first.',
fund:'The fund doesn\'t stretch to that.',cap:'{His} wages break the cap. The board will not sign that.',
seller:'{His} province will not sell: they would be down to twelve.',already:'{He}\'s already in your squad.',auction:'A franchise buys at the auction, not here.',
rival:'{He}\'s just signed for them.',
player:'{He} isn\'t available.',world:'Couldn\'t complete that.',post:'Only a province signs here.',min:'The squad cannot go below thirteen.'
};

function pronF(t,id){
var v=null;
try{v=id!==undefined&&id!==null&&TC.World&&typeof TC.World.player==='function'?TC.World.player(id):null;}catch(e){v=null;}
return TC.Pron?TC.Pron.fill(String(t),TC.Pron.world?TC.Pron.world(v):v):String(t);
}
function newsLine(){var m=F.mgr;return m&&m.news&&m.news[0]?m.news[0].t:'';}
MF.sign=function(id){
var m=F.mgr,r=null;
try{r=M().sign(m,id);}catch(e){report(e,'sign');}

if(r&&r.war&&UI().warSheet){save();UI().warSheet(r.war);return;}
if(!r||r.error){toast({text:pronF(SIGN_ERR[r&&r.error]||'The deal fell through.',id)});return;}
save();
toast({title:'SIGNED',icon:'contract',text:newsLine()});
UI().refresh();
};

MF.signWar=function(id,way){
var m=F.mgr,r=null;
try{r=M().sign(m,id,{war:way==='outbid'?'outbid':'walk'});}catch(e){report(e,'signWar');}
if(r&&r.walked){save();toast({title:r.lost?'GONE TO THEM':'A BLUFF',icon:'pen',text:r.text||newsLine()});UI().refresh();return;}
if(!r||r.error){toast({text:pronF(SIGN_ERR[r&&r.error]||'The deal fell through.',id)});UI().refresh();return;}
save();
toast({title:'SIGNED',icon:'contract',text:newsLine()});
UI().refresh();
};

MF.pressAnswer=function(key,a){
var m=F.mgr,r=null;
try{r=M().derby.answer(m,key,a);}catch(e){report(e,'pressAnswer');}
if(!r||r.error){toast({text:'The press conference is over.'});refreshMatchDay();return;}
save();
toast({title:r.said||'THE PRESS',icon:'mic',text:r.text||''});
refreshMatchDay();
};

MF.approach=function(id,what){
var m=F.mgr,r=null,W=((TC.ManagerData&&TC.ManagerData.DERBY)||{}).poach||{};
try{r=M().derby.approach(m,id,what);}catch(e){report(e,'approach');}
if(!r||r.error){toast({text:pronF({min:SIGN_ERR.min,full:'They have no room for {him} now. The approach has lapsed.'}[r&&r.error]||'Couldn\'t complete that. Try again.',id)});UI().refresh();return r;}
save();
toast({title:what==='sell'?(W.kicker||'THE RIVAL CALLED'):pronF(W.keepBtn||'KEEP {HIM}',id),icon:what==='sell'?'down':'mic',text:r.text||''});
UI().refresh();
return r;
};
MF.release=function(id){
var m=F.mgr,r=null;
try{r=M().release(m,id);}catch(e){report(e,'release');}
if(!r||r.error){toast({text:pronF(SIGN_ERR[r&&r.error]||'Couldn\'t release {him}. Try again.',id)});return;}
save();
toast({title:'RELEASED',text:newsLine()});
UI().refresh();
};

MF.moodAnswer=function(id,what){
var m=F.mgr,r=null,W=(((TC.ManagerData&&TC.ManagerData.PROG)||{}).mor)||{};
try{r=M().morale.answer(m,id,what);}catch(e){report(e,'moodAnswer');}
if(!r||r.error){toast({text:pronF(((W.err||{})[r&&r.error])||'{He} has gone quiet. Whatever it was, it has passed.',id)});UI().refresh();return r;}
save();
toast({title:what==='go'?pronF(W.letGo||'LET {HIM} GO',id):what==='promise'?(W.promise||'PROMISE GAMES'):pronF(W.talk||'TALK TO {HIM}',id),icon:what==='go'?'down':'mic',text:r.text||''});
UI().refresh();
return r;
};

MF.storyDecide=function(choice){
var m=F.mgr,r=null,D=(TC.ManagerStory&&TC.ManagerStory.WORDS&&TC.ManagerStory.WORDS.dec)||{};
try{r=M().story.decide(m,choice);}catch(e){report(e,'storyDecide');}
if(!r||r.error){toast({text:(r&&r.text)||'That did not go through. Change the XI in SELECTION.'});UI().refresh();return r;}
save();
toast({title:choice==='drop'?(D.drop||'DROP HIM'):(D.back||'BACK HIM'),icon:choice==='drop'?'swap':'check',text:r.text||''});
UI().refresh();
return r;
};
MF.signYouth=function(id){
var m=F.mgr,r=null;
try{r=M().signYouth(m,id);}catch(e){report(e,'signYouth');}
if(!r||r.error){toast({text:pronF(SIGN_ERR[r&&r.error]||'{He} has signed for someone else.',id)});return;}
save();
toast({title:'ACADEMY',icon:'academy',text:newsLine()});
UI().refresh();
};




MF.newsRead=function(upTo){
var m=F.mgr;
if(!m|| !Array.isArray(m.news))return 0;
var lim=typeof upTo==='number'&&isFinite(upTo)?upTo:Infinity,n=0;
m.news.forEach(function(x){
if(!x||x.read)return;
var seq=parseInt(String(x.id||'').slice(1),10);
if(!isFinite(seq)||seq<=lim){x.read=true;n++;}
});
if(n)MF.dirty();
return n;
};

MF.liveInfo=function(){return liveInfo();};


MF.auctionEnter=function(){
if(!canPlay())return;
var m=F.mgr,U=UI(),v=null;
try{v=M().auction.view(m);}catch(e){report(e,'auction.view');}
if(!v){MF.home();return;}
if(v.phase==='pre'){U.show('auction_pre',{});return;}
if(v.phase==='live'||v.phase==='accel'){U.show('auction_room',{});return;}
MF.auctionFinish();
};
MF.auctionConfirm=function(){
var m=F.mgr,r=null;
try{r=M().auction.confirm(m);}catch(e){report(e,'auction.confirm');}
save();
if(r&&r.error&&r.error!=='phase'){toast({text:'The league office would not take that. Try again.'});UI().refresh();return;}
toast({title:'THE CATALOGUE',icon:'gavel',text:(r&&r.lots?r.lots+' lots. ':'')+'Star your targets, then go into the room.'});
UI().show('auction_cat',{},{root:true});
};


MF.auctionPreview=function(){
var m=F.mgr,A=M()&&M().auction,v=null;
if(!m|| !previewable()){toast({text:'The auction preview isn\'t available right now.'});return;}
enter();
try{if(TC.ManagerAuctionUI)TC.ManagerAuctionUI.stop();}catch(e){}
try{v=A.preview(m);}catch(e){report(e,'auction.preview');v=null;}
if(!v){toast({text:'The auction preview isn\'t available right now.'});return;}
F.preview=true;
try{if(TC.Store)TC.Store.markPreview();}catch(e){}
UI().show('auction_room',{},{root:true});
};

function previewEnd(early){
var m=F.mgr;
try{if(TC.ManagerAuctionUI)TC.ManagerAuctionUI.stop();}catch(e){}
try{if(M().auction.endPreview)M().auction.endPreview(m);}catch(e){report(e,'auction.endPreview');}
F.preview=false;
MF.home(early?'That was the preview. The real room opens in a franchise season, week 29.':null);
if(!early)toast({title:'THAT CONCLUDES THE PREVIEW',icon:'gavel',text:'The real room opens in a franchise season, week 29. Gordon has kept your seat warm.'});
}
function inPreview(){if(!F.preview)return false;var v=null;try{v=M().auction.view(F.mgr);}catch(e){v=null;}return!!(v&&v.preview);}
MF.auctionFinish=function(){
var m=F.mgr,U=UI(),s=null;
if(inPreview()){previewEnd(false);return;}
try{if(TC.ManagerAuctionUI)TC.ManagerAuctionUI.stop();}catch(e){}
try{s=M().auction.finish(m);}catch(e){report(e,'auction.finish');}
if(s&&s.error==='live'){U.show('auction_room',{},{root:true});return;}
saveNow();
if(!s||s.error){MF.home();return;}
U.show('auction_end',{summary:s});
};
MF.auctionLeave=function(){
if(inPreview()){previewEnd(true);return;}
try{if(TC.ManagerAuctionUI)TC.ManagerAuctionUI.stop();}catch(e){}
save();
MF.home('The auction waits for you. No one bids while you\'re away.');
};
MF.auctionAuto=function(){
if(!inPreview()&& !canPlay())return;
var m=F.mgr,U=UI();
U.busy('THE ASSISTANT HAS THE PADDLE\u2026',null);
later(function(){
var pv=inPreview();
try{M().auction.simRest(m,{autopick:true});}catch(e){report(e,'auction.simRest');}
U.busy(null);
MF.auctionFinish();
if(!pv)MF.auctionNight({tapeOnly:true});
},60);
};



MF.auctionNight=function(o){
if(!F.mgr|| !TC.AuctionNightUI)return false;
try{return TC.AuctionNightUI.manager(F.mgr,o||{});}catch(e){report(e,'auctionNight');return false;}
};


MF.onBack=function(from){
if(from==='hub'||from==='gate'){MF.toTitle();return;}
if(from==='slots'){if(F.mgr)MF.home();else MF.toTitle();return;}
if(from==='setup'){
var any=false;
try{any=M().slots().some(function(s){return!!s.card;});}catch(e){any=false;}
if(F.mgr)MF.home();else if(any)UI().show('slots',{});else MF.toTitle();
return;
}
if(from==='report'){MF.afterReport();return;}
MF.home();
};
MF.provide=function(name,data){
if(name==='matchday'&&F.mgr&& !data.md){try{var md=M().matchDay(F.mgr);if(md&&md.fixture)return mdData(md);}catch(e){report(e,'provide');}}
return data;
};
MF.onScreen=function(name){
if(name==='hub'&&F.saveT)save();
};


function wait(ms){return new Promise(function(r){setTimeout(r,ms);});}
function arr0(v){return Array.isArray(v)?v:[];}
function until(fn,ms){
return new Promise(function(res,rej){
var t0=Date.now();
(function poll(){var v=false;try{v=fn();}catch(e){v=false;}if(v){res(v);return;}if(Date.now()-t0>(ms||20000)){rej(new Error('timeout'));return;}setTimeout(poll,50);})();
});
}
function qaCareer(o){
o=o||{};
if(F.mgr&& !o.fresh)return F.mgr;
try{M().useSlot(o.slot||1);M().remove(o.slot||1);}catch(e){}
var nat=o.nation||'RSA',teams=o.d2&&M().jobsFor?(M().jobsFor(nat)||{}).div2||[]:M().teamsFor(nat);
if(!teams.length)teams=M().teamsFor(nat);

var m=M().create({name:o.name||'Ed Kettleborough-Pettit',nation:nat,start:o.club?'climb':o.d2?'any':undefined,team:o.club?undefined:teams[Math.min(teams.length-1,o.team||0)].ref,seed:o.seed||4242,slot:o.slot||1,g:o.g==='f'?'f':undefined});
F.mgr=m;F.mm=null;F.toss=null;
save();
return m;
}


function qaTop(c,ref){
var T=c&&c.table,me=T&&T[ref];
if(!me)return;
var best=0;
Object.keys(T).forEach(function(r){if(r!==ref)best=Math.max(best,Number(T[r].pts)||0);});
var p=Number(me.p)||0,nr=Number(me.nr)||0,t=Number(me.t)||0,room=Math.max(0,p-nr-t);
var w=Math.min(room,Math.max(0,Math.ceil((best+1-nr-t)/2)));
me.w=w;me.l=Math.max(0,room-w);me.pts=2*w+nr+t;
if(me.pts<=best)me.pts=best+1;
}

function qaBottom(c,ref){
var T=c&&c.table,me=T&&T[ref];
if(!me)return;
me.l=Number(me.p)||0;me.w=0;me.d=0;me.t=0;me.nr=0;me.pts=0;
Object.keys(T).forEach(function(r){if(r!==ref&& !((Number(T[r].pts)||0)>0))T[r].pts=1;});
}


function qaIm(m,ref){
if(!ref)return null;
if(F.qaIm&&F.qaIm.id===m.id)return F.qaIm;
var by={},bowler=null,batter=null;
M().squad(m,ref).forEach(function(r){by[r.id]=r;});
M().xi(m,ref,'T20').forEach(function(id){
var r=by[id];
if(!r)return;
if(!bowler&&(r.role==='pace'||r.role==='spin'))bowler=id;
else if(!batter&&r.role==='batter'&& !r.keeper)batter=id;
});
if(!bowler|| !batter)return null;
M()._injure(m,bowler,{k:'side',n:3,bat:true});
M()._injure(m,batter,{k:'hamstring',n:2});
var asker=qaBench(m,ref),happy=M().xi(m,ref,'T20').filter(function(id){return id!==bowler&&id!==batter;})[1];
if(!m.mor||typeof m.mor!=='object'|| !m.mor.p)m.mor={v:1,p:{},cap:{}};
if(asker)m.mor.p[asker]={m:18,out:5,xi:{T20:true},ask:{s:m.season,w:m.cur?m.cur.week:0,n:5}};
if(happy)m.mor.p[happy]={m:92,out:0,xi:{T20:true}};
save();
F.qaIm={id:m.id,bowler:bowler,batter:batter,asker:asker,happy:happy};
return F.qaIm;
}

function qaBench(m,ref){
var p=null,inXI={},pick=null;
m.posts.forEach(function(x){if(x.ref===ref)p=x;});
if(!p)return null;
M().formats(p).forEach(function(fk){M().xi(m,ref,fk).forEach(function(id){inXI[id]=1;});});
M().squad(m,ref).forEach(function(r){if(!pick&& !inXI[r.id]&& !r.injury&& !(r.morale&&(r.morale.home||r.morale.ask)))pick=r.id;});
return pick;
}

function qaSimUntil(pred,max){
var m=F.mgr;
for(var i=0;i<(max||80);i++){
var s=M().summary(m);
if(pred(s))return s;
if(!s.next||s.seasonOver)return s;
if(s.next.kind==='auction'){M().auction.simRest(m,{autopick:true});M().auction.finish(m);continue;}
M().simMatch(m,{auction:'auto'});
}
return M().summary(m);
}
function qaFranchise(){
var m=F.mgr;
if(M().post(m,'franchise'))return;
m.offers.push({id:'qa:fr',kind:'franchise',ref:'tpl:mmn',team:'Mumbai Insomniacs',salary:200000,salaryText:'T$200k',length:2,text:'QA'});
M().acceptOffer(m,'qa:fr');
}

function qa(state,opts){
opts=opts||{};
if(!M()|| !UI())return Promise.resolve('SKIP: no manager modules');



var wq= /^w-/.test(String(state));
if(wq){
state=String(state).slice(2);
if(!(F.mgr&&F.mgr.g==='f'&&F.mgr.seed===7171))qaCareer({fresh:true,g:'f',nation:'ENG',name:'Brenda Kettleborough',seed:7171});
}else if(F.mgr&&F.mgr.g==='f'&&state!=='gate'&&state!=='setup'&& !/^setup/.test(state)){F.mgr=null;F.mm=null;}

if(window.TC_RELEASE||(!window.__oa&& !TC.DEBUG))return Promise.resolve('SKIP: QA states need ?debug (or the overlap audit), never a release build');

try{if(TC.Store&&TC.Store._grant&&state!=='hub-starter'&& !/^trial-/.test(state))TC.Store._grant(['manager'],'qa');}catch(e){}
enter();
var U=UI(),P=Promise.resolve(),skip=null;
U.dropToasts();U.closeSheet(true);U.stage.clear();U.busy(null);
try{if(TC.ManagerAuctionUI)TC.ManagerAuctionUI.stop();}catch(e){}
var then=function(fn){P=P.then(fn);};

if(/^yc-/.test(state)){
if(typeof MF._qaClub!=='function')return Promise.resolve('SKIP: no YOUR CLUB screens');
return Promise.resolve(MF._qaClub(state,{career:qaCareer,simUntil:qaSimUntil,save:save,until:until}));
}
if(state==='gate')U.show('gate',{});
else if(state==='slots'){qaCareer();U.show('slots',{});}
else if(state==='setup'||state==='setup2'||state==='setup3'||state==='setup2-any'||state==='setup2-div2'){

var d={slot:2,__draft:{step:state==='setup'?1:state==='setup3'?3:2,order:(TC.ProData.NATION_CODES||[]).slice(),nation:'NAM',team:null,name:'Doug Kettleborough',
start:state==='setup2-any'||state==='setup2-div2'?'any':null,tier:state==='setup2-div2'?'div2':'domestic'}};
if(state==='setup2-div2')d.__draft.nation='RSA';
U.show('setup',d);
}else if(state==='letter'){qaCareer({fresh: !F.mgr});U.show('letter',{});}
else{

var progQA= /^(d2-|div-|trial-|im-)/.test(state),threeQA= /^three-/.test(state),alongQA= /^along-/.test(state),dyQA= /^dy-/.test(state);


var pSeed= /^d2-call/.test(state)?5252: /^d2-ruin/.test(state)?5353:state==='d2-hub-bail'?5454: /^trial-/.test(state)?5555: /^im-/.test(state)?5656:5151;
if(progQA){var m0=F.mgr;qaCareer({fresh: !(m0&&m0.seed===pSeed&&m0.name==='Ed Kettleborough-Pettit'),d2:true,team:1,seed:pSeed});}
else if(threeQA){


var m3=F.mgr;
if(!(m3&&m3.seed===5757)){
m3=qaCareer({fresh:true,club:true,seed:5757});
m3.offers.push({id:'qa:fr3',kind:'franchise',ref:'tpl:mmn',team:'Mumbai Insomniacs',salary:200000,salaryText:'T$200k',length:2,text:'QA'});
m3.offers.push({id:'qa:nat3',kind:'national',ref:'nat:'+m3.nation,team:(M().teamInfo('nat:'+m3.nation)||{}).name||'The nation',salary:300000,salaryText:'T$300k',length:2,text:'QA'});
try{M().acceptOffer(m3,'qa:fr3');M().acceptOffer(m3,'qa:nat3');}catch(e){report(e,'qa.three');}
save();
}
}
else if(alongQA){


var m5=F.mgr;
if(!(m5&&m5.seed===5858)){
m5=qaCareer({fresh:true,club:true,seed:5858});
m5.offers.push({id:'qa:fr5',kind:'franchise',ref:'tpl:mmn',team:'Mumbai Insomniacs',salary:200000,salaryText:'T$200k',length:2,text:'QA'});
try{M().acceptOffer(m5,'qa:fr5');}catch(e){report(e,'qa.along');}
save();
}
}


else if(dyQA&&state!=='dy-classic-off'){var m6=F.mgr;if(!(m6&&m6.seed===6161&&m6.name==='Ed Kettleborough-Pettit'))qaCareer({fresh:true,seed:6161});}
else if(dyQA){
var m7=F.mgr;
if(!(m7&&m7.seed===6262&&m7.name==='Ed Kettleborough-Pettit')){
try{M().useSlot(1);M().remove(1);}catch(e){}
F.mgr=M().create({name:'Ed Kettleborough-Pettit',nation:'ENG',team:'nat:ENG',start:'any',seed:6262,slot:1});F.mm=null;F.toss=null;
save();
}
}
else qaCareer();
var m=F.mgr;
var screens={squad:1,selection:1,tactics:1,fixtures:1,tables:1,signings:1,academy:1,board:1,inbox:1,feed:1,world:1,club:1,career:1,training:1};

var tabbed= /^(academy|club|career|mybook|world)-([a-z]+)$/.exec(state);
if(state==='hub')MF.home();
else if(state==='hub-starter'){

try{if(TC.Store&&TC.Store._reset){TC.Store._reset();TC.Store.managerUse('qa:1');TC.Store.managerUse('qa:2');}}catch(e){}
if(!TC.Store)skip='SKIP: no store';
else MF.home();
}
else if(screens[state]){MF.home();then(function(){return wait(250);});then(function(){U.show(state,state==='academy'?{tab:'boys'}:state==='club'?{tab:'fac'}:{});});}
else if(tabbed&&U.has(tabbed[1])){MF.home();then(function(){return wait(250);});then(function(){U.show(tabbed[1],{tab:tabbed[2]});});}
else if(state==='bookmatch'){

var BK=M().book,BV=BK?BK(m):null,first=BV?(arr0(BV.kept)[0]||arr0(BV.matches&&BV.matches.highest)[0]||arr0(BV.matches&&BV.matches.winsByRuns)[0]):null;
if(!BK|| !first)skip='SKIP: nothing in the book';
else{MF.home();then(function(){return BK.match(m,first.id);});then(function(x){if(x)U.show('bookmatch',{x:x});});}
}
else if(state==='interview'||state==='offer'){



var J0=null,ref0=null,ok0=false;
try{J0=typeof M().jobs==='function'?M().jobs(m):null;}catch(e){J0=null;}
if(!J0|| !U.has('interview'))skip='SKIP: no job market';
else{
m.rep=Math.max(m.rep,90);
J0.vacancies.forEach(function(v){if(!ref0&&v.status==='interview'){ref0=v.ref;ok0=true;}});
if(!ref0)J0.vacancies.forEach(function(v){if(!ref0&& !v.held&& !v.status&&(v.kind!=='club'|| !m.posts.length))ref0=v.ref;});
if(!ref0&&m.posts.length&&J0.vacancies.length){
try{

var gone={};
m.posts.slice().forEach(function(p){gone[p.ref]=1;M().resign(m,p.ref);});
J0=M().jobs(m);
J0.vacancies.forEach(function(v){if(!ref0&& !gone[v.ref]&& !v.held&& !v.status)ref0=v.ref;});
}catch(e){ref0=null;}
}

if(ref0&& !ok0){
var tryRef=function(ref){var ap=null;try{ap=M().apply(m,ref);}catch(e){ap=null;}return!!(ap&&ap.shortlisted);};
ok0=tryRef(ref0);
if(!ok0){
try{J0=M().jobs(m);}catch(e){J0={vacancies:[]};}
J0.vacancies.forEach(function(v){if(!ok0&& !v.held&& !v.status&&(v.kind!=='club'|| !m.posts.length)&&tryRef(v.ref)){ok0=true;ref0=v.ref;}});
}
}
if(!ref0)skip='SKIP: no open vacancy';
else if(!ok0)skip='SKIP: not shortlisted';
else if(state==='interview')U.show('interview',{ref:ref0});
else{
for(var qi=0;qi<3;qi++){try{M().answer(m,ref0,qi,2);}catch(e){}}
var off=null;
(m.offers||[]).forEach(function(o){if(o.ref===ref0)off=o;});
if(!off){off={id:'qa:job',kind:'franchise',ref:ref0,team:(M().teamInfo(ref0)||{}).name||'A side',salary:180000,salaryText:'T$180k',length:2,fund:400000,fundText:'T$400k',promises:['title'],asks:0,text:'QA',market:true};m.offers.push(off);}
U.show('offer',{id:off.id});
}
}
}
else if(state==='devreport'){

if(!(m.review&&m.review.season===m.season)){
qaSimUntil(function(s){return s.seasonOver;},120);
MF.seasonReview();
then(function(){return until(function(){return U.current()==='review';},30000);});
}

then(function(){
if(!m.posts.length&&m.offers&&m.offers.length){try{M().acceptOffer(m,m.offers[m.offers.length-1].id);}catch(e){}}
MF.nextSeason();
return until(function(){return U.current()==='devreport'||U.current()==='hub';},30000);
});
}
else if(state==='card'){MF.home();then(function(){return wait(250);});then(function(){U.show('squad',{});return wait(300);});then(function(){U.playerCard(M().squad(m)[0].id,{});});}

else if(state==='training-season'||state==='training-sheet'){
var Tq=M().dynasty&&M().dynasty.training?M().dynasty.training(m):null;
if(!Tq)skip='SKIP: no training here';
else{
if(state==='training-season'&& !Tq.gained)qaSimUntil(function(s){return s.seasonOver||(M().dynasty.training(m)||{}).gained>=3;},12);

var Tq2=M().dynasty.training(m),pk=Tq2&&Tq2.players[1];
if(state==='training-season'&&pk&& !pk.set)M().dynasty.setTraining(m,pk.id,'fit');
MF.home();
then(function(){return wait(250);});
then(function(){U.show('training',{});return wait(350);});
if(state==='training-sheet')then(function(){var b=document.querySelector('[data-fid^="trow-"]');if(b)b.click();return until(function(){return document.querySelector('.mgd-trainsheet');},8000);});
}
}
else if(state==='simto'){MF.home();then(function(){return wait(300);});then(function(){var b=document.querySelector('[data-fid="hub-simto"]');if(b)b.click();});}
else if(state==='matchday')MF.matchDay();
else if(state==='toss'){MF.matchDay();then(function(){return wait(300);});then(function(){MF.toss('heads');});}

else if(state==='toss-won'){MF.matchDay();then(function(){return wait(300);});then(function(){MF.toss('heads');if(F.toss&& !F.toss.won)MF.toss('tails');});}

else if(state==='md-live'){
MF.matchDay();
then(function(){return wait(300);});
then(function(){if(!F.toss)MF.toss('heads');if(F.toss&&F.toss.choose)MF.tossChoose('bat');});
then(function(){try{M().match.over(F.mm);}catch(e){report(e,'qa.over');}saveLive(true);MF.matchDay();});
}

else if(state==='hub-seasonover'){qaSimUntil(function(s){return s.seasonOver;},120);MF.home();}
else if(state==='md-ready'||state==='md-ready-seen'){


if(U.mdHint)U.mdHint(state==='md-ready');
MF.matchDay();
then(function(){return wait(300);});
then(function(){if(!F.toss)MF.toss('heads');});
then(function(){return wait(250);});
then(function(){if(F.toss&&F.toss.choose)MF.tossChoose('bat');});
}
else if(state==='report'){MF.home();then(function(){return wait(200);});then(function(){MF.simMatch();return until(function(){return U.current()==='report';},30000);});}



else if(state==='d2-hub')MF.home();
else if(state==='d2-tables'||state==='d2-fixtures'||state==='d2-tables-fc'){

MF.home();
then(function(){return wait(250);});
then(function(){if(state!=='d2-fixtures'&&U.S&&U.S.ui)U.S.ui.tb=null;U.show(state==='d2-fixtures'?'fixtures':'tables',state==='d2-tables-fc'?{comp:'fcd2'}:{});});
}
else if(state==='d2-review'){
if(!(m.review&&m.review.season===m.season)){
qaSimUntil(function(s){return s.seasonOver;},120);
var mp=m.posts[0],c2=m.cur&&m.cur.comps.nt20d2;
if(mp&&c2&&c2.table[mp.ref]&& !m.cur.ended)qaTop(c2,mp.ref);
}
MF.seasonReview();
then(function(){return until(function(){return U.current()==='review';},30000);});
}



else if(state==='d2-board'){MF.home();then(function(){return wait(250);});then(function(){U.show('board',{});});}
else if(state==='d2-call'||state==='d2-call-review'||state==='d2-call-phone'){
if(!(m.offers||[]).some(function(o){return o.call;})){

var B0=M().TUNE.board,sk0=[B0.sack,B0.sackFirst,B0.sackNow,B0.vote];
B0.sack=B0.sackFirst=B0.sackNow=B0.vote= -1;
if(m.season<2){qaSimUntil(function(s){return s.seasonOver;},120);try{M().endSeason(m);M().advanceSeason(m);}catch(e){report(e,'qa.call');}}
qaSimUntil(function(s){return s.seasonOver;},120);
var cp=m.posts[0],cc=m.cur&&m.cur.comps.nt20d2;
if(cp&&cc&&cc.table[cp.ref]&& !m.cur.ended)qaTop(cc,cp.ref);

var cf2=m.cur&&m.cur.comps.fcd2;
if(cp&& !(cc&&cc.table[cp.ref])&&cf2&&cf2.table[cp.ref]&& !m.cur.ended)qaTop(cf2,cp.ref);
if(cp&&cp.board&& !m.cur.ended)cp.board.confidence=Math.max(cp.board.confidence,55);
B0.sack=sk0[0];B0.sackFirst=sk0[1];B0.sackNow=sk0[2];B0.vote=sk0[3];
}
if(m.review)m.review.shown=false;
MF.seasonReview();
then(function(){return wait(400);});
then(function(){return until(function(){return U.current()==='review';},30000);});

var through=function(want){
return until(function(){
var go=document.querySelector('.mg-moment.is-in:not('+want+') [data-fid="moment-go"]');if(go)go.click();
var pa=want.indexOf('phone')<0?document.querySelector('.mg-moment--phone.is-in [data-fid="phone-answer"]'):null;if(pa)pa.click();
return document.querySelector(want+'.is-in');
},25000);
};
if(state==='d2-call')then(function(){return through('.mg-moment--call');});
else if(state==='d2-call-phone')then(function(){return through('.mg-moment--callphone');});
else then(function(){U.stage.clear();});
}
else if(state==='d2-hub-bail'){

if(!(m.offers||[]).some(function(o){return o.bailout;})&&m.posts.length){
for(var hb=0;hb<8&&m.posts.length&&m.posts[0].record.m<6;hb++)M().simMatch(m,{auction:'auto'});
if(m.posts[0])m.posts[0].board.confidence=1;
for(var hb2=0;hb2<3&&m.posts.length;hb2++)M().simMatch(m,{auction:'auto'});
save();
}
MF.home();
}
else if(state==='d2-ruin'||state==='d2-ruin-phone'){
if(!(m.offers||[]).some(function(o){return o.bailout;})){

if(m.cur&&m.cur.ended&&m.posts.length){try{M().advanceSeason(m);}catch(e){report(e,'qa.ruin');}}
qaSimUntil(function(s){return s.seasonOver;},120);


var rp=m.posts[0];
if(rp&& !m.cur.ended){
Object.keys(m.cur.comps).forEach(function(k){var c=m.cur.comps[k];if(c&&c.type==='league'&&c.table&&c.table[rp.ref])qaBottom(c,rp.ref);});
rp.board.confidence=2;
}
}
if(m.review)m.review.shown=false;
MF.seasonReview();
then(function(){return wait(400);});
then(function(){return until(function(){return U.current()==='review';},30000);});

var wantR=state==='d2-ruin-phone'?'.mg-moment--bailphone':'.mg-moment--bail';
then(function(){
return until(function(){
var go=document.querySelector('.mg-moment.is-in [data-fid="moment-go"]');if(go)go.click();
var pa=state==='d2-ruin'?document.querySelector('.mg-moment--phone.is-in [data-fid="phone-answer"]'):null;if(pa)pa.click();
return document.querySelector(wantR+'.is-in');
},25000);
});
}


else if(state==='trial-review'||state==='trial-end'||state==='trial-card'){
if(!TC.Store)skip='SKIP: no store';
else{
try{if(TC.Store._reset)TC.Store._reset();for(var tu=0;tu<7&&TC.Store.managerUse;tu++)TC.Store.managerUse('qa:trial:'+tu,{career:m.id,season:1});}catch(e){report(e,'qa.trial');}
if(!(m.review&&m.review.season===m.season))qaSimUntil(function(s){return s.seasonOver;},120);
MF.seasonReview();
then(function(){return wait(400);});
then(function(){return until(function(){return U.current()==='review';},30000);});
then(function(){U.stage.clear();return wait(200);});
if(state!=='trial-review'){
then(function(){MF.nextSeason();return until(function(){return document.querySelector('.mg-moment--complete.is-in');},15000);});
if(state==='trial-card')then(function(){var b=document.querySelector('[data-fid="sc-buy"]');if(b)b.click();return until(function(){return document.querySelector('.st-card--gate');},8000);});
}
}
}



else if(/^im-/.test(state)){
var ip=m.posts[0],iref=ip?ip.ref:null,iq=qaIm(m,iref);
if(!iq)skip='SKIP: no side for the injuries';
else if(state==='im-squad'){MF.home();then(function(){return wait(250);});then(function(){U.show('squad',{});});}
else if(state==='im-card-inj'||state==='im-card-ask'){
MF.home();
then(function(){return wait(250);});
then(function(){U.show('squad',{});return wait(300);});
then(function(){U.playerCard(state==='im-card-inj'?iq.bowler:iq.asker,{});});
}
else if(state==='im-hub')MF.home();
else if(state==='im-inbox'){MF.home();then(function(){return wait(250);});then(function(){U.show('inbox',{});});}
else if(state==='im-selection'||state==='im-matchday'){

var nf=M().nextFixture(m),ifk=nf?nf.formatKey:'T20',ixi=M().xi(m,iref,ifk).slice();
if(ixi.indexOf(iq.bowler)<0){ixi[ixi.length-1]=iq.bowler;try{M().setXI(m,iref,ifk,ixi);}catch(e){report(e,'qa.im');}}
save();
if(state==='im-matchday')MF.matchDay();
else{MF.home();then(function(){return wait(250);});then(function(){U.show('selection',{});});}
}
else if(state==='im-report'){


var TI=M().TUNE.inj,f0=TI.field,bench0=qaBench(m,iref);
if(bench0){m.mor=m.mor||{v:1,p:{},cap:{}};m.mor.p[bench0]={m:24.5,out:2,xi:{}};}
TI.field=0.25;
MF.home();
then(function(){return wait(200);});
then(function(){MF.simMatch();return until(function(){return U.current()==='report';},30000);});
P=P.then(function(){TI.field=f0;},function(e){TI.field=f0;throw e;});
}
else skip='SKIP: unknown state '+state;
}




else if(dyQA){

if(state!=='dy-centre'&&TC.ManagerCentre&&TC.ManagerCentre.isOpen()){try{TC.ManagerCentre.close();}catch(e){report(e,'qa.dy.centre');}U.setHidden(false);}
var dyNext=function(){var s0=qaSimUntil(function(s){return!!(s.next&&s.next.derby);},60);return s0&&s0.next&&s0.next.derby?s0:null;};
var dyRival=function(){var p6=m.posts[0],d6=p6&&M().derby?M().derby.of(p6.ref):null;return d6?d6.ref:null;};

var dyAp=function(){
var p6=m.posts[0],rv6=dyRival();
if(!p6|| !rv6)return null;
var D6=m.derby||(m.derby={v:1,log:{},press:{},war:{},ap:{},nc:{},poach:{}}),have=Object.keys(D6.ap||{}).filter(function(id){return D6.ap[id].s===m.season;})[0];
if(have)return have;
var man=M().squad(m,p6.ref).filter(function(r){return!r.injury&& !(r.morale&&(r.morale.ask||r.morale.home));}).sort(function(a,b){return b.ovr-a.ovr;})[0];
if(!man)return null;
var co6=M().derby.coach(m,p6.ref);
D6.ap[man.id]={s:m.season,by:rv6,fee:45000,ref:p6.ref,coach:co6&&co6.name?co6.name:'D. Fennimore'};
if(m.mor&&m.mor.p)m.mor.p[man.id]={m:22,out:0,xi:{}};
save();
return man.id;
};
if(state==='dy-hub'){if(!dyNext())skip='SKIP: no derby this season';else MF.home();}
else if(state==='dy-matchday'||state==='dy-press'){
if(!dyNext())skip='SKIP: no derby this season';
else{
MF.matchDay();
if(state==='dy-press'){
then(function(){return wait(400);});
then(function(){var b=document.querySelector('[data-fid="md-press"]');if(b)b.click();return until(function(){return document.querySelector('.mg-presssheet');},8000);});
}
}
}
else if(state==='dy-said'){var s7=dyNext();if(!s7)skip='SKIP: no derby this season';else{try{M().derby.answer(m,s7.next.key,'fire');}catch(e){report(e,'qa.dy');}save();MF.matchDay();}}
else if(state==='dy-centre'){
if(!dyNext())skip='SKIP: no derby this season';
else{
MF.matchDay();
then(function(){return wait(300);});
then(function(){if(!F.toss)MF.toss('heads');if(F.toss&&F.toss.choose)MF.tossChoose('bat');});
then(function(){return wait(300);});
then(function(){MF.toCentre();return until(function(){return TC.ManagerCentre&&TC.ManagerCentre.isOpen()&&document.querySelector('.mmc-card--note:not([hidden])');},20000);});
}
}
else if(state==='dy-report'){
if(!dyNext())skip='SKIP: no derby this season';
else{MF.home();then(function(){return wait(200);});then(function(){MF.simMatch();return until(function(){return U.current()==='report';},30000);});}
}
else if(state==='dy-fixtures'){MF.home();then(function(){return wait(250);});then(function(){U.show('fixtures',{});});}
else if(state==='dy-history'){
var p8=m.posts[0];
if(p8&& !(M().derby.history(m,p8.ref)||{}).played){var s8=dyNext();if(s8)MF.simMatch();}
MF.home();then(function(){return wait(250);});then(function(){U.show('career',{tab:'history'});});
}

else if(state==='dy-book'){
var p11=m.posts[0],bk11=function(){return p11&&m.legacy&&m.legacy.sides?m.legacy.sides[p11.ref]:null;};
if(p11&& !bk11())qaSimUntil(function(){return!!bk11();},6);
if(!bk11())skip='SKIP: no book';
else{
bk11().dby={w:5,l:2,d:0,run:3,best:3,s:[m.season],fam:[
{s:m.season,m:'6 wickets',sc:'161/4 · 158/8',k:'final',v:1090,f:'T20'},
{s:m.season,m:'84 runs',sc:'212/5 · 128',k:'big',v:84,f:'T20'},
{s:m.season,m:'2 runs',sc:'171/7 · 169/9',k:'close',v:62,f:'T20'}]};
save();MF.home();then(function(){return wait(250);});then(function(){U.show('career',{tab:'history'});});
}
}
else if(state==='dy-war'){
var p9=m.posts[0],rv9=dyRival(),W9=M().TUNE.derby.war,ch9={},k9;
var pick9=p9&&rv9?M().market(m,{ref:p9.ref,n:40}).filter(function(r){return!r.free&&r.from!==rv9&& !(m.derby&&m.derby.war&&m.derby.war[r.id]);})[0]:null;
if(!pick9)skip='SKIP: no one to sign';
else{
p9.budget.fund=Math.max(p9.budget.fund,2000000);p9.budget.signings=0;
MF.home();
then(function(){return wait(250);});
then(function(){U.show('signings',{});return wait(300);});
then(function(){for(k9 in W9.chance)if(Object.prototype.hasOwnProperty.call(W9.chance,k9)){ch9[k9]=W9.chance[k9];W9.chance[k9]=1;}MF.sign(pick9.id);for(k9 in ch9)W9.chance[k9]=ch9[k9];return until(function(){return document.querySelector('.mg-warsheet');},8000);});
}
}
else if(state==='dy-inbox'||state==='dy-card'||state==='dy-hub-ap'){
var id10=dyAp();
if(!id10)skip='SKIP: no approach';
else if(state==='dy-inbox'){MF.home();then(function(){return wait(250);});then(function(){U.show('inbox',{});});}
else if(state==='dy-card'){MF.home();then(function(){return wait(250);});then(function(){U.show('squad',{});return wait(300);});then(function(){U.playerCard(id10,{});});}
else MF.home();
}

else if(state==='dy-hub-both'){if(!dyNext())skip='SKIP: no derby left this season';else if(!dyAp())skip='SKIP: no approach';else MF.home();}


else if(state==='dy-classic-off'){
var keep7=function(){if(m.posts[0])m.posts[0].board.confidence=Math.max(m.posts[0].board.confidence,70);};
if(m.season<2){keep7();qaSimUntil(function(s){return s.seasonOver;},120);keep7();try{M().endSeason(m);M().advanceSeason(m);}catch(e){report(e,'qa.classic');}}
if(!(m.review&&m.review.season===m.season)){keep7();qaSimUntil(function(s){return s.seasonOver;},120);keep7();}
if(m.review)m.review.shown=false;
save();
MF.seasonReview();
then(function(){return until(function(){return U.current()==='review';},30000);});
then(function(){U.stage.clear();});
}
else if(state==='dy-review'){
if(!(m.review&&m.review.season===m.season))qaSimUntil(function(s){return s.seasonOver;},120);
if(m.review)m.review.shown=false;
MF.seasonReview();
then(function(){return until(function(){return U.current()==='review';},30000);});
then(function(){U.stage.clear();});
}
else skip='SKIP: unknown state '+state;
}


else if(threeQA){
if(state==='three-hub')MF.home();
else if(state==='three-career'){MF.home();then(function(){return wait(250);});then(function(){U.show('career',{tab:'jobs'});});}
else if(state==='three-board'){MF.home();then(function(){return wait(250);});then(function(){U.show('board',{});});}
else skip='SKIP: unknown state '+state;
}
else if(alongQA){

var natOffer=function(){
var o5=(m.offers||[]).filter(function(x){return x.kind==='national';})[0],nm5=(M().teamInfo('nat:'+m.nation)||{}).name||'The nation';
if(!o5&& !M().post(m,'national')){
o5={id:'qa:nat5',kind:'national',ref:'nat:'+m.nation,team:nm5,salary:300000,salaryText:'T$300k',length:2,
text:String((((TC.ManagerData||{}).OFFER||{}).national||['{team} want to talk to you.'])[0]).replace('{team}',nm5)};
m.offers.push(o5);
}
return o5;
};
if(state==='along-offer'){var o6=natOffer();MF.home();then(function(){return wait(250);});then(function(){U.show('offer',{id:o6?o6.id:null});});}
else if(state==='along-review'){

if(!(m.review&&m.review.season===m.season))qaSimUntil(function(s){return s.seasonOver;},160);
MF.seasonReview();
then(function(){return until(function(){return U.current()==='review';},30000);});
then(function(){natOffer();U.update({review:m.review});return wait(300);});
}
else skip='SKIP: unknown state '+state;
}
else if(state==='div-stand'){
MF.home();
then(function(){return wait(250);});
then(function(){var p2=m.posts[0];U.stage.clear();U.standMoment({ref:p2?p2.ref:null,team:p2?p2.name:'The club',name:'The '+(m.short||'Coach')+' Stand'});});
then(function(){return until(function(){return document.querySelector('.mg-moment--stand.is-in');},8000);});
}
else if(state==='div-up'||state==='div-down'||state==='div-up-fc'){

MF.home();
then(function(){return wait(250);});
then(function(){var p1=m.posts[0];U.stage.clear();U.divisionMoment({ref:p1?p1.ref:null,team:p1?p1.name:'Boland Wind Chimes',moved:state==='div-down'?'down':'up',fmt:state==='div-up-fc'?'fc':'t20'});});
then(function(){return until(function(){return document.querySelector('.mg-moment--div.is-in');},8000);});
}
else if(state==='review'){
qaSimUntil(function(s){return s.seasonOver;},120);
MF.seasonReview();
then(function(){return until(function(){return U.current()==='review';},30000);});
}else if(/^auction/.test(state)){
qaFranchise();
var s=qaSimUntil(function(x){return x.next&&x.next.kind==='auction';},60);
if(!s.next||s.next.kind!=='auction')skip='SKIP: no auction day reached';
else if(state==='auction_pre')MF.auctionEnter();
else{
var v=M().auction.view(m);
if(v&&v.phase==='pre')M().auction.confirm(m);
if(state==='auction_cat')U.show('auction_cat',{},{root:true});
else if(state==='auction_room'){U.show('auction_room',{},{root:true});then(function(){return wait(2600);});}
else if(state==='auction_sold'){U.show('auction_room',{},{root:true});then(function(){return until(function(){return!!document.querySelector('.mga-stamp.is-on');},60000);});}
else if(state==='auction_round'){
var r=M().auction.simTo(m);
for(var g=0;g<60&&r.stopped==='target';g++)r=M().auction.simTo(m);
U.show('auction_round',{ev:r.round||null},{root:true});
}else if(state==='auction_end'){M().auction.simRest(m,{autopick:true});MF.auctionFinish();}
else skip='SKIP: unknown state '+state;
}
}else skip='SKIP: unknown state '+state;
}
if(skip)return Promise.resolve(skip);
return P.then(function(){return wait(opts.settle===undefined?450:opts.settle);}).then(function(){return'manager '+state+': '+U.current();});
}
MF._qa=qa;
MF._state=F;

(function(){
var P=TC.Params||{};
if(!P.mgrShow|| !TC.DEBUG||window.TC_RELEASE)return;
var go=function(){
var t=TC.UI&&TC.UI.currentScreen&&TC.UI.currentScreen()==='title';
if(!t){setTimeout(go,300);return;}
setTimeout(function(){qa(String(P.mgrShow)).catch(function(e){report(e,'mgrShow');});},600);
};
setTimeout(go,500);
})();

TC.ManagerFlow=MF;
})(window.TC=window.TC||{});
