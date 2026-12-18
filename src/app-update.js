




























(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var KEY='tonk.update.v1',FTUE_KEY='tonk.ftue.v1',DAY=86400000;
var RULE={waitDays:3,settleMs:2500,armMs:600,tickMs:1000,answerMs:120000};
var WORDS={offer:'A NEW VERSION IS OUT',update:'UPDATE',notNow:'Not now',restart:'RESTART TO UPDATE'};

var CLOCK=null;
function now(){return CLOCK?CLOCK():Date.now();}
function fn(o,k){return!!o&&typeof o[k]==='function';}
function safe(f,d){try{var v=f();return v===undefined?d:v;}catch(e){return d;}}
function num(v){v=Number(v);return isFinite(v)?v:0;}
function lsGet(k){try{var L=root.localStorage;return L?L.getItem(k):null;}catch(e){return null;}}
function lsSet(k,v){try{var L=root.localStorage;if(L)L.setItem(k,v);}catch(e){}}
function parse(s){try{var o=typeof s==='string'?JSON.parse(s):s;return o&&typeof o==='object'?o:null;}catch(e){return null;}}


var REC=null;
function rec(){
if(REC)return REC;
var o=parse(lsGet(KEY));
REC={v:1,next:o?num(o.next):0,to:o?num(o.to):0,from:o?num(o.from):0,dl:o?num(o.dl):0};
return REC;
}
function save(){lsSet(KEY,JSON.stringify(rec()));}



var LS=[],EARLY=[];
function on(f){
if(typeof f!=='function')return function(){};
LS.push(f);
var q=EARLY.splice(0,EARLY.length);
q.forEach(function(o){try{f(o);}catch(e){}});
return function(){var i=LS.indexOf(f);if(i>=0)LS.splice(i,1);};
}
function emit(o){
if(!LS.length){if(EARLY.length<10)EARLY.push(o);return;}
LS.slice().forEach(function(f){try{f(o);}catch(e){}});
}


function shell(){var N=safe(function(){return root.TonkNative;},null);return N&&fn(N,'updateState')&&fn(N,'updateCheck')?N:null;}
var ST={state:'web',version:0,avail:0,code:0};
var SES={offered:false,failed:false,downloaded:false,busy:false};
function read(){
var N=shell();
if(!N){ST={state:'web',version:0,avail:0,code:0};return ST;}
return took(safe(function(){return N.updateState();},null));
}

function took(json){
var o=parse(json);
if(!o||typeof o.state!=='string')return ST;
var was=ST.state;
ST={state:o.state,version:num(o.version),avail:num(o.avail),code:num(o.code)};

if(ST.state==='downloaded'&& !SES.downloaded){
SES.downloaded=true;
var r=rec(),v=ST.avail|| -1;
if(r.dl!==v){r.dl=v;save();emit({e:'downloaded'});}
}
if(ST.state==='failed'&& !SES.failed&&was!=='failed'){
SES.failed=true;
emit({e:'failed',why:was==='downloading'?'download':'check',code:ST.code});
}
if(ST.state==='available'||ST.state==='downloaded')watch();else if(ST.state!=='asking'){hide();unwatch();}
return ST;
}

function installedCheck(){
var r=rec();
if(!(r.to>0)|| !(ST.version>0))return false;
if(ST.version>=r.to){r.to=0;r.from=0;save();emit({e:'installed'});return true;}
return false;
}


var CB_PREFIX='tcup',CB={seq:0,pend:{}};
function route(){
var N=TC.Native=TC.Native||{};
if(N.__upRoute)return;
N.__upRoute=true;
var prevCb=N._cb,prevPush=N._push;
N._cb=function(cid,json){
if(typeof cid==='string'&&cid.lastIndexOf(CB_PREFIX,0)===0){
var f=CB.pend[cid];
if(f)f(parse(json)||{result:'failed'});
return!!f;
}
return typeof prevCb==='function'?prevCb.apply(this,arguments):false;
};
N._push=function(kind,json){
if(kind==='update'){took(json);return true;}
return typeof prevPush==='function'?prevPush.apply(this,arguments):false;
};
}


function doc(){return root.document||null;}
function ftueDone(){return!!lsGet(FTUE_KEY);}
function layerOpen(L){return safe(function(){return fn(L,'isOpen')&& !!L.isOpen();},false);}

function titleUp(){
if(safe(function(){return TC.Game.getState();},null)!=='title')return false;
if(safe(function(){return TC.UI.currentScreen();},null)!=='title')return false;
if(safe(function(){return TC.Game.inMatch();},false))return false;
var L=['ModesUI','ProUI','ManagerUI','CareerUI','LeaderboardsUI','RecordBookUI','BoardUI'];
for(var i=0;i<L.length;i++)if(layerOpen(TC[L[i]]))return false;
if(safe(function(){return TC.Main.savesScreen.isOpen();},false))return false;
return true;
}

var CARDS=['.bc-ftue','.tc-resume.is-in','.st-modal','.pui-modal.is-in','.pf-moment','.pst-moment',
'[role="dialog"]:not(.is-leaving):not(.tc-screen)','[role="alertdialog"]','[aria-modal="true"]'].join(', ');
function shown(el){
if(!el||el.hidden||(el.classList&&el.classList.contains('is-leaving')))return false;
if(!safe(function(){return el.getClientRects().length>0;},true))return false;
var cs=safe(function(){return root.getComputedStyle?root.getComputedStyle(el):null;},null);
return!(cs&&cs.visibility==='hidden');
}
function cardUp(){
if(safe(function(){return TC.BugReport.isOpen();},false))return true;
if(safe(function(){return TC.BatAdvUI.cardUp();},false))return true;
var d=doc();
if(!d|| !fn(d,'querySelectorAll'))return false;
var list=safe(function(){return d.querySelectorAll(CARDS);},null)||[];
for(var i=0;i<list.length;i++)if(shown(list[i]))return true;
return false;
}
function friendWaits(){var r=safe(function(){return TC.Referrer.state();},null);return!!(r&&r.state==='queued');}

function reviewWaits(){var g=safe(function(){return TC.Review.debug();},null);return!!(g&&g.held);}
function titleEl(){var d=doc();return d&&fn(d,'querySelector')?safe(function(){return d.querySelector('.tc-screen--title .tt-bottom');},null):null;}

var ARR=0;
var CHIP=null;

function tick(){
var k=ST.state==='downloaded'?'restart':ST.state==='available'?'offer':'';
if(!k){hide();return'none';}
if(k==='offer'&&now()<rec().next){hide();return'wait';}
var d=doc();
if(d&&d.hidden){hide();ARR=0;return'hidden';}
if(!titleUp()){hide();ARR=0;return'screen';}
if(!ARR)ARR=now();
if(CHIP&&CHIP.kind===k&&CHIP.el.parentNode&&CHIP.el.isConnected!==false)return'';
if(!ftueDone())return'ftue';
if(cardUp())return'card';
if(friendWaits())return'friend';
if(reviewWaits())return'review';
if(now()-ARR<RULE.settleMs)return'settle';
var at=titleEl();
if(!at)return'screen';
show(k,at);
return'';
}


function el(tag,cls,text){var e=doc().createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;}
function show(k,at){
hide();
var t0=now();
var armed=function(){return now()-t0>=RULE.armMs;};
var box=el('div','upd-chip upd-chip--'+k);
box.setAttribute('role','status');
box.setAttribute('data-fid','upd-'+k);
if(k==='offer'){
var go=el('button','upd-go');
go.type='button';
go.setAttribute('aria-label','A new version is out. Update');
go.appendChild(el('span','upd-t',WORDS.offer));
go.appendChild(el('span','upd-btn',WORDS.update));
go.addEventListener('click',function(){if(armed())accept();},false);
var x=el('button','upd-x');
x.type='button';
x.setAttribute('aria-label',WORDS.notNow);
x.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
x.addEventListener('click',function(){if(armed())dismiss('dismissed');},false);
box.appendChild(go);
box.appendChild(x);
}else{
var r=el('button','upd-go upd-go--restart');
r.type='button';
r.setAttribute('aria-label','Restart to update');
r.appendChild(el('span','upd-btn',WORDS.restart));
r.addEventListener('click',function(){if(armed())restart();},false);
box.appendChild(r);
}
at.insertBefore(box,at.firstChild);
CHIP={el:box,kind:k};
if(k==='offer'&& !SES.offered){SES.offered=true;emit({e:'offered',avail:ST.avail});}
}
function hide(){if(CHIP&&CHIP.el&&CHIP.el.parentNode)CHIP.el.parentNode.removeChild(CHIP.el);CHIP=null;}
function wait(){var r=rec();r.next=now()+RULE.waitDays*DAY;save();}
function dismiss(why){wait();hide();emit({e:why});}
function accept(){
var N=shell();
if(!N|| !fn(N,'updateStart')||SES.busy)return;
route();
SES.busy=true;
hide();
var cid=CB_PREFIX+(++CB.seq)+'_'+now().toString(36),done=false;
var finish=function(v){
if(done)return;
done=true;SES.busy=false;delete CB.pend[cid];clearTimeout(timer);
var res=v&&v.result;
if(res==='accepted'){
var r=rec();r.to=ST.avail||(ST.version+1);r.from=ST.version;save();
emit({e:'accepted',avail:ST.avail});
}else if(res==='declined')dismiss('declined');
else if(res==='failed'){wait();emit({e:'failed',why:'flow',code:num(v.code)});}
read();
};
var timer=setTimeout(function(){finish({result:'timeout'});},RULE.answerMs);
CB.pend[cid]=finish;
try{N.updateStart(cid);}catch(e){finish({result:'failed',code: -103});}
}
function restart(){
var N=shell();
if(!N|| !fn(N,'updateComplete'))return;
emit({e:'restart'});
hide();
try{if(TC.Saves&&fn(TC.Saves,'flush'))TC.Saves.flush();}catch(e){}

setTimeout(function(){try{N.updateComplete();}catch(e2){}},300);
}

var WATCH={t:0};
function watch(){if(!WATCH.t&&typeof setInterval==='function')WATCH.t=setInterval(tick,RULE.tickMs);}
function unwatch(){if(WATCH.t){clearInterval(WATCH.t);WATCH.t=0;}ARR=0;}

function boot(){
var N=shell();
if(!N)return'web';
route();
read();
installedCheck();
if(ST.state==='off')return'off';
try{N.updateCheck();}catch(e){return'failed';}
return ST.state;
}
(function(){
var d=doc();
if(!d|| !fn(d,'addEventListener'))return;
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',function(){setTimeout(boot,0);},false);
else setTimeout(boot,0);
})();

TC.AppUpdate={
RULE:RULE,
KEY:KEY,
WORDS:WORDS,
boot:boot,
tick:tick,
on:on,
state:function(){return{state:ST.state,version:ST.version,avail:ST.avail,code:ST.code};},
record:function(){return JSON.parse(JSON.stringify(rec()));},
chip:function(){return CHIP?CHIP.kind:'';},
_clock:function(f){CLOCK=typeof f==='function'?f:null;return true;},

_reset:function(){hide();unwatch();REC=null;ARR=0;SES={offered:false,failed:false,downloaded:false,busy:false};ST={state:'web',version:0,avail:0,code:0};CB.pend={};return true;}
};
})(typeof window!=='undefined'?window:globalThis);
