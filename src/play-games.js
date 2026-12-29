


































































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var KEY='tonk.pgs.v1';
var ARCHIVE_PREV='tonk.cloud.prev.v1';
var CB_PREFIX='tcpg';
var WAIT={call:20000,cloud:60000,ui:15000};
var UPLOAD_DELAY=20000,UPLOAD_GAP=120000,BUSY_RETRY=5000;
var OFFER_CAP=3;
var EPOCH_WHY=TC.FreshStart&&TC.FreshStart.WHY?TC.FreshStart.WHY.cloud:'That save is from a test version of the game. It can\'t be loaded.';
var SLOTS=['','.s2','.s3'];
var CLOUD_KEYS=(function(){
var k=[];
SLOTS.forEach(function(sx){k.push('tonk.pro.v1'+sx,'tonk.world.v1'+sx,'tonk.mgr.v1'+sx);});
[1,2,3].forEach(function(n){k.push('tonk.world.v1.m'+n);});
return k.concat(['tonk.pro.slot','tonk.mgr.slot','tonk.store.v1','tonk.daily.v1','tonk.ent.v1','tonk.records.v1','tonk.pro.hof.v1',
'tonk.modes.v1','tonk.modes.cup.v1','tonk.modes.pnp.v1','tonk.modes.make.v1','tonk.scenarios.v1','tonk.career.v1','tonk.roster.v1','tonk.story.v1',
'tonk.settings.v1','tonk.ui.v1','tonk.audio.style.v1','tonk.tutorial.v1','tonk.ftue.v1','tonk.coach.v1','tonk.bowl.coach.v1',
'tonk.bowl.scout.v1','tonk.runout.v1','tonk.ach.v1','tonk.ledger.v1','tonk.qstats.v1','tonk.review.v1',
'tonk.seasons.v1',
'tonk.catch.coach.v1',
'tonk.catch.lesson.v1',
'tonk.forever.v1',
'tonk.buttons.v1',
'tonk.coins.v1']);
})();

var LIVE_KEYS=['tonk.resume.v1'].concat(SLOTS.map(function(sx){return'tonk.pro.live.v1'+sx;}),SLOTS.map(function(sx){return'tonk.mgr.live.v1'+sx;}));
var CAREER_KEYS=[];
SLOTS.forEach(function(sx,i){CAREER_KEYS.push({key:'tonk.pro.v1'+sx,kind:'pro',slot:i+1},{key:'tonk.mgr.v1'+sx,kind:'mgr',slot:i+1});});

function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function P(){return root.Promise;}
var MOCK=null;
function nat(){if(MOCK)return MOCK;try{var n=root.TonkNative;return n&&typeof n==='object'?n:null;}catch(e){return null;}}
function nHas(m){var n=nat();return!!n&&typeof n[m]==='function';}
function ids(){return TC.PGS_IDS||{achievements:{},leaderboards:{}};}
function idOf(kind,id){


if(MOCK&&kind==='leaderboards'&&MOCK.__noIds)return'';
if(MOCK&&kind==='leaderboards'&&MOCK.__mockIds&&has(BOARDS,id))return'mock_'+id;
var m=ids()[kind]||{},v=m[id];
return typeof v==='string'&& /^[A-Za-z0-9_-]{4,80}$/.test(v)?v:'';
}
function has(o,k){return!!o&&Object.prototype.hasOwnProperty.call(o,k);}

function dev(){try{return TC.Native&&typeof TC.Native.deviceWord==='function'?TC.Native.deviceWord():'phone';}catch(e){return'phone';}}
function DEV(){return dev().toUpperCase();}



var memo={};
function cardOf(kind,slot,text){
if(typeof text!=='string'|| !text)return null;
var mk=kind+slot,m=memo[mk];
if(m&&m.len===text.length&&m.tail===text.slice(-48))return m.card;
var card=parseCard(kind,slot,text);
memo[mk]={len:text.length,tail:text.slice(-48),card:card};
return card;
}
function parseCard(kind,slot,text){
if(typeof text!=='string'|| !text)return null;
var v=null;
try{v=JSON.parse(text);}catch(e){v=null;}
var card=null;
if(isObj(v)&&typeof v.name==='string'){
var matches=kind==='pro'?num(v.stats&&v.stats.matches,0):num(v.record&&v.record.m,0);
card={kind:kind,slot:slot,id:String(v.id||''),name:v.name,season:num(v.season,1),matches:Math.max(0,Math.floor(matches))};

card.step=kind==='pro'?(isObj(v.cur)&&Array.isArray(v.cur.played)?v.cur.played.length:0):Math.max(0,num(isObj(v.cur)?v.cur.week:0,0));
if(isObj(v.cheat))card.cheat=true;
}
return card;
}


function summarize(getItem){
var out={matches:0,empty:true,careers:[],top:null};
CAREER_KEYS.forEach(function(c){
var t=null;
try{t=getItem(c.key);}catch(e){t=null;}
var card=cardOf(c.kind,c.slot,t);
if(!card)return;


if(card.cheat){out.empty=false;return;}
out.careers.push(card);
out.matches+=card.matches;
out.empty=false;
if(!out.top||card.matches>out.top.matches)out.top=card;
});
return out;
}

function describe(sum){
var t=sum&&sum.top;
if(!t)return'Matchday Cricket';
var more=sum.careers.length>1?' (+'+(sum.careers.length-1)+' more)':'';
return(t.name+(t.kind==='mgr'?' (Manager)':'')+' · Season '+t.season+' · '+t.matches+(t.matches===1?' match':' matches')+more).slice(0,100);
}



function decide(local,cloud,prefs){
prefs=prefs||{};
if(!local)return'wait';
if(!cloud||cloud.error)return'wait';
if(!cloud.exists)return local.empty?'none':'upload';
var cp=Math.max(0,num(cloud.progress,0)),lp=Math.max(0,num(local.matches,0));
if(local.empty)return cp>0?(prefs.later?'hold':'offer'):'none';


if(otherCareers(local,cloud).length){
if(prefs.keep&&prefs.keep===cloud.modified)return'upload';
return prefs.later?'hold':'ask';
}



var ahead=Array.isArray(cloud.careers)&&Array.isArray(local.careers)?careersAhead(local,cloud).length>0:cp>lp;
if(ahead){
if(prefs.keep&&prefs.keep===cloud.modified)return'upload';
return prefs.later?'hold':'ask';
}
return'upload';
}





function cmpProgress(a,b){
var x=[num(a.season,1),num(a.matches,0),num(a.step,-1)],y=[num(b.season,1),num(b.matches,0),num(b.step,-1)];
if(x[2]<0||y[2]<0){x.pop();y.pop();}
for(var i=0;i<x.length;i++)if(x[i]!==y[i])return x[i]<y[i]? -1:1;
return 0;
}



function careersAhead(local,cloud){
if(!local|| !cloud|| !Array.isArray(cloud.careers)|| !Array.isArray(local.careers))return[];
var mine={};
local.careers.forEach(function(c){if(c&&c.id)mine[c.kind+':'+c.id]=num(c.matches,0);});
return cloud.careers.filter(function(c){return isObj(c)&&c.id&&has(mine,c.kind+':'+c.id)&&num(c.matches,0)>mine[c.kind+':'+c.id];});
}


function otherCareers(local,cloud){
if(!local|| !cloud|| !Array.isArray(cloud.careers)|| !Array.isArray(local.careers))return[];
var mine={};
local.careers.forEach(function(c){if(c&&c.id)mine[c.kind+':'+c.id]=true;});
return cloud.careers.filter(function(c){return isObj(c)&&c.id&&num(c.matches,0)>0&& !mine[c.kind+':'+c.id];});
}



function payload(getItem,now,slim){
var keys={},n=0,act={pro:'',mgr:''};
try{var ps=Number(getItem('tonk.pro.slot')),ms=Number(getItem('tonk.mgr.slot'));act.pro=ps===2||ps===3?'.s'+ps:'';act.mgr='.m'+(ms===2||ms===3?ms:1);}catch(e0){}
CLOUD_KEYS.forEach(function(k){
if(slim&& /^tonk\.world\.v1/.test(k)&&(slim>=2||(k!=='tonk.world.v1'+act.pro&&k!=='tonk.world.v1'+act.mgr)))return;
var v=null;
try{v=getItem(k);}catch(e){v=null;}
if(typeof v==='string'&&v){keys[k]=v;n++;}
});
var sum=summarize(getItem);
var out={v:1,app:TC.VERSION||null,at:num(now,Date.now()),sum:{matches:sum.matches,careers:sum.careers},n:n,keys:keys};
if(slim)out.slim=slim;
var stamp=freshStamp();
if(stamp)out.fresh=stamp;
return out;
}

function FSt(){var F=TC.FreshStart;return F&&typeof F.guard==='function'?F:null;}
function freshStamp(){var F=FSt();try{return F?F.stamp():null;}catch(e){return null;}}

function freshOk(o){var F=FSt();try{return!F||F.stampOk(isObj(o)?o.fresh:null);}catch(e){return true;}}


function parseObj(t){try{var o=typeof t==='string'?JSON.parse(t):null;return isObj(o)?o:null;}catch(e){return null;}}
function mergeCoins(here,there){
var a=parseObj(here),b=parseObj(there);
if(!a)return there;
if(!b)return here;
var base=num(b.q,0)>=num(a.q,0)?b:a,other=base===b?a:b,out=JSON.parse(JSON.stringify(base));
out.bal=Math.max(num(a.bal,0),num(b.bal,0));
out.got=Math.max(num(a.got,0),num(b.got,0));
out.own=isObj(out.own)?out.own:{};
if(isObj(other.own))for(var k in other.own)if(Object.prototype.hasOwnProperty.call(other.own,k)&& !Object.prototype.hasOwnProperty.call(out.own,k))out.own[k]=other.own[k];
out.q=Math.max(num(a.q,0),num(b.q,0))+1;
return JSON.stringify(out);
}
function mergeStore(here,there){
var a=parseObj(here),b=parseObj(there);
if(!a)return there;
if(!b)return here;
return num(a.seq,0)>num(b.seq,0)?here:there;
}
var WALLET={'tonk.coins.v1':mergeCoins,'tonk.store.v1':mergeStore};






function healSlotKeys(setItem,getItem){
if(typeof getItem!=='function')return;
[['tonk.pro.slot','tonk.pro.v1',function(n){return n===1?'':'.s'+n;}],['tonk.mgr.slot','tonk.mgr.v1',function(n){return n===1?'':'.s'+n;}]].forEach(function(d){
try{
var cur=Number(getItem(d[0]));
if(!(cur>=1&&cur<=3))cur=1;
if(getItem(d[1]+d[2](cur)))return;
var best=0,at= -1;
for(var n=1;n<=3;n++){
var raw=getItem(d[1]+d[2](n));
if(!raw)continue;
var v=null;
try{v=JSON.parse(raw);}catch(e){v=null;}
var t=v&&typeof v.savedAt==='number'?v.savedAt:0;
if(t>at){at=t;best=n;}
}
if(best)setItem(d[0],String(best));
}catch(e2){}
});
}




var SLOT_KEYS={pro:function(sx){return['tonk.world.v1'+sx];},mgr:function(sx,n){return['tonk.world.v1.m'+n];}};
function keepNewer(keys,getItem){
var out={keys:keys,kept:[],live:{}};
CAREER_KEYS.forEach(function(c){
var here=null;
try{here=getItem(c.key);}catch(e){here=null;}
var a=parseCard(c.kind,c.slot,here),b=parseCard(c.kind,c.slot,has(keys,c.key)?keys[c.key]:null);

if(!a|| !b||a.cheat||b.cheat|| !a.id||a.id!==b.id||cmpProgress(a,b)<=0)return;
if(out.keys===keys){out.keys={};for(var k in keys)if(has(keys,k))out.keys[k]=keys[k];}
var sx=SLOTS[c.slot-1],list=[c.key].concat(SLOT_KEYS[c.kind](sx,c.slot));
list.forEach(function(k){
var v=null;
try{v=getItem(k);}catch(e2){v=null;}
if(typeof v==='string'&&v)out.keys[k]=v;else delete out.keys[k];
});
out.live[(c.kind==='pro'?'tonk.pro.live.v1':'tonk.mgr.live.v1')+sx]=true;
out.kept.push({kind:c.kind,slot:c.slot,here:a.matches,there:b.matches,hereSeason:a.season,thereSeason:b.season});
});
return out;
}
function applyPayload(o,setItem,removeItem,getItem,opt){
if(!isObj(o)|| !isObj(o.keys))return{error:'format'};
if(o.v!==1)return{error:'version'};
if(!freshOk(o))return{error:'epoch'};
var any=false;
for(var k0 in o.keys)if(CLOUD_KEYS.indexOf(k0)>=0)any=true;
if(!any)return{error:'empty'};
var kn=opt&&opt.keepNewer&&typeof getItem==='function'?keepNewer(o.keys,getItem):null;
if(kn&&kn.kept.length){
o={v:o.v,keys:kn.keys,fresh:o.fresh};
kn.kept.forEach(function(x){
try{if(TC.ErrorLog&&typeof TC.ErrorLog.add==='function')TC.ErrorLog.add('Cloud restore: '+(x.kind==='pro'?'Pro':'Manager')+' career in slot '+x.slot+' kept ('+x.here+' matches here, '+x.there+' in the cloud copy): season '+x.hereSeason+' here, season '+x.thereSeason+' in the copy','saves');}catch(eL){}
try{if(TC.Events&&typeof TC.Events.emit==='function')TC.Events.emit('cloud:kept',{kind:x.kind,slot:x.slot,here:x.here,there:x.there});}catch(eE){}
});
}
try{if(TC.RecordBook&&typeof TC.RecordBook.beforeRestore==='function'&&typeof getItem==='function')TC.RecordBook.beforeRestore(o.keys,getItem);}catch(eK){}
var n=0;
CLOUD_KEYS.forEach(function(k){
var v=o.keys[k];
try{
if(WALLET[k]&&typeof getItem==='function'){
var here=getItem(k);
if(typeof v==='string'&&v){setItem(k,typeof here==='string'&&here?WALLET[k](here,v):v);n++;}
return;
}
if(typeof v==='string'&&v){setItem(k,v);n++;}
else removeItem(k);
}catch(e){}
});
LIVE_KEYS.forEach(function(k){if(kn&&kn.live[k])return;try{removeItem(k);}catch(e){}});


try{removeItem('tonk.pro.hw.v1');}catch(eH){}
healSlotKeys(setItem,getItem);
return kn&&kn.kept.length?{ok:true,n:n,kept:kn.kept}:{ok:true,n:n};
}


function store(){try{var S=TC.Saves;if(S&&typeof S.getItem==='function')return S;}catch(e){}try{return root.localStorage||null;}catch(e2){return null;}}
function getItem(k){var s=store();try{return s?s.getItem(k):null;}catch(e){return null;}}
function setItem(k,v){var s=store();if(s)s.setItem(k,v);}
function removeItem(k){var s=store();if(s)s.removeItem(k);}
var ST=null;
function st(){
if(ST)return ST;

ST={v:1,lb:{},keep:null,last:null,nope:0,nopeAsk:0};
try{
var o=JSON.parse(getItem(KEY)||'null');
if(isObj(o)&&o.v===1){
if(isObj(o.lb))ST.lb=o.lb;ST.keep=typeof o.keep==='number'?o.keep:null;ST.last=isObj(o.last)?o.last:null;
ST.nope=Math.max(0,Math.min(OFFER_CAP,Math.floor(num(o.nope,0))));
ST.nopeAsk=Math.max(0,Math.min(OFFER_CAP,Math.floor(num(o.nopeAsk,0))));

ST.said=typeof o.said==='string'?o.said:null;


ST.seen=typeof o.seen==='string'?o.seen:null;
ST.err=isObj(o.err)&&typeof o.err.code==='string'?{code:o.err.code,at:num(o.err.at,0)}:null;

ST.pre=typeof o.pre==='string'?o.pre:null;
ST.post=typeof o.post==='string'?o.post:null;
}
}catch(e){}
return ST;
}
function persist(){try{setItem(KEY,JSON.stringify(st()));}catch(e){}}


var CB={seq:0,pend:{}};
function call(method,args,ms){
var Pr=P();
if(!Pr)return null;
if(!nHas(method))return Pr.resolve({error:'unavailable'});
return new Pr(function(resolve){
var id=CB_PREFIX+(++CB.seq)+'_'+Date.now().toString(36),t=setTimeout(function(){delete CB.pend[id];resolve({error:'timeout'});},ms||WAIT.call);
CB.pend[id]=function(v){clearTimeout(t);delete CB.pend[id];resolve(v);};
try{var n=nat();n[method].apply(n,args.concat([id]));}catch(e){CB.pend[id]({error:'failed'});}
});
}
function route(){
var N=TC.Native=TC.Native||{};
if(N.__pgRoute)return;
var prevCb=N._cb,prevPush=N._push;
N._cb=function(id,json){
if(typeof id==='string'&&id.lastIndexOf(CB_PREFIX,0)===0){
var f=CB.pend[id];
if(!f)return false;
var v=null;
try{v=typeof json==='string'?JSON.parse(json):json;}catch(e){v=null;}
f(isObj(v)?v:{error:'failed'});
return true;
}
return typeof prevCb==='function'?prevCb.apply(this,arguments):false;
};
N._push=function(kind,json){
if(kind==='pgs'||kind==='notify'){
var v=null;
try{v=typeof json==='string'&&json?JSON.parse(json):json;}catch(e){v=null;}
if(kind==='pgs')onSignIn(!!(v&&v.signedIn));
else if(N.notify&&typeof N.notify._answer==='function')N.notify._answer(v);
return true;
}
return typeof prevPush==='function'?prevPush.apply(this,arguments):false;
};
N.__pgRoute=true;
}


var SIGN={state:null};
function state(){
if(!nHas('pgsState'))return'off';
if(SIGN.state)return SIGN.state;
try{var s=String(nat().pgsState());return s==='in'||s==='out'||s==='checking'?s:'off';}catch(e){return'off';}
}
function signedIn(){return state()==='in';}
var signListeners=[];
function onSignIn(inNow){
var was=SIGN.state;
SIGN.state=inNow?'in':'out';
if(inNow&&was!=='in'){
try{if(TC.Achievements)TC.Achievements.sync();}catch(e){}
flushScores();
setTimeout(function(){check(false);},1500);
}
signListeners.slice().forEach(function(fn){try{fn(SIGN.state);}catch(e){}});
}




SIGN.refused=null;SIGN.busy=false;
function signIn(){
SIGN.busy=true;
return call('pgsSignIn',[],120000).then(function(v){
var ok= !!(v&&v.signedIn);
SIGN.busy=false;
SIGN.refused=ok?null:{why:v&&v.error?(v.error==='timeout'||v.error==='off'?v.error:'failed'):'refused',at:Date.now()};
if(v&& !v.error)onSignIn(ok);
return ok;
});
}

function refusedText(r){
r=r===undefined?SIGN.refused:r;
if(!r||signedIn())return null;
var d=dev();
if(r.why==='timeout')return'Google Play Games didn\u2019t answer, so you\u2019re not signed in. Your bests stay on this '+d+'. Try again in a moment.';
if(r.why==='failed')return'Google Play Games couldn\u2019t open its sign-in. Your bests stay on this '+d+'. Try again in a moment.';
if(r.why==='off')return'Google Play Games isn\u2019t in this version of the game. Your bests stay on this '+d+'.';
return'Google Play Games didn\u2019t sign you in. Your bests stay on this '+d+'. Try again later, or check the Play Games app.';
}


function A(){return TC.Achievements||null;}
function achievementReady(id){return signedIn()&& !!idOf('achievements',id);}
function sendUnlock(id){
var pid=idOf('achievements',id);
if(!pid|| !signedIn())return false;
try{return nat().pgsUnlock(pid)===true;}catch(e){return false;}
}
function sendSteps(id,n){
var pid=idOf('achievements',id);
if(!pid|| !signedIn()|| !(n>0))return false;
try{return nat().pgsSetSteps(pid,Math.floor(n))===true;}catch(e){return false;}
}




















var DIFF_KEY={easy:'easy',normal:'medium',medium:'medium',hard:'hard'};

var KINDS=[
{id:'career_runs',name:'CAREER RUNS',short:'RUNS',unit:'RUNS',diff:true,all:true},
{id:'career_wickets',name:'CAREER WICKETS',short:'WICKETS',unit:'WICKETS',diff:true,all:true},
{id:'high_score',name:'HIGHEST SCORE',short:'HIGH SCORE',unit:'RUNS',diff:true},
{id:'best_bowling',name:'BEST BOWLING',short:'BOWLING',unit:'FIGURES',diff:true},
{id:'six_smash',name:'SIX SMASH',short:'SIX SMASH',unit:'POINTS',diff:true},
{id:'daily',name:'DAILY CHALLENGE',short:'DAILY',unit:'SCORE',diff:false}
];

var LAST_KEY='tonk.lb.last.v1';
function lastPosted(){try{var o=JSON.parse(root.localStorage.getItem(LAST_KEY)||'null');return o&&typeof o.kind==='string'?o:null;}catch(e){return null;}}
var BOARDS={};
KINDS.forEach(function(k){
if(!k.diff||k.all)BOARDS[k.id]=k.id;
if(k.diff)['easy','medium','hard'].forEach(function(d){BOARDS[k.id+'_'+d]=k.id;});
});


BOARDS.daily_smash='daily_smash';
var DAY_BOARDS={daily:1,daily_smash:1};
function dayTagOld(board,tag){return!!(DAY_BOARDS[board]&&tag&&TC.Scenarios&&TC.Scenarios.daily&&tag!=='d'+TC.Scenarios.daily.key(TC.Scenarios.daily.day()));}
function kindOf(board){return has(BOARDS,board)?BOARDS[board]:'';}
function kindInfo(kind){for(var i=0;i<KINDS.length;i++)if(KINDS[i].id===kind)return KINDS[i];return null;}
function difOf(d){d=d==='medium'?'normal':d;return d==='rookie'||d==='easy'||d==='normal'||d==='hard'?d:'';}


function boardKey(kind,dif){
var k=kindInfo(kind);
if(!k)return'';
if(!k.diff)return k.id;
if(dif==='rookie')return'';
var d=DIFF_KEY[dif];
if(d)return k.id+'_'+d;
return k.all?k.id:'';
}
var encode={
bowling:function(w,r){w=Math.max(0,Math.floor(num(w,0)));r=Math.max(0,Math.min(999,Math.floor(num(r,0))));return w*1000+(999-r);},
hsTag:function(notOut){return notOut?'no':'';}
};
function decodeBowling(score){score=Math.max(0,Math.floor(num(score,0)));return{w:Math.floor(score/1000),r:999-(score%1000)};}
function commas(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,',');}

function formatScore(board,score,tag){
var k=kindOf(board)||board;
score=Math.max(0,Math.floor(num(score,0)));
if(k==='high_score')return score+(tag==='no'?'*':'');
if(k==='best_bowling'){var f=decodeBowling(score);return f.w+'/'+f.r;}
if(k==='daily')return Math.floor(score/1000)+'\u2605 · '+(score%1000);
return commas(score);
}

function better(board,score,tag,cur){
if(!cur)return true;
var cs=num(cur.score,-1);
if(score!==cs)return score>cs;
return kindOf(board)==='high_score'&&tag==='no'&&cur.tag!=='no';
}
function submitScore(board,score,tag){
if(!has(BOARDS,board))return false;
score=Math.floor(num(score,-1));
if(score<0)return false;
var t=typeof tag==='string'&& /^[A-Za-z0-9._~-]{1,64}$/.test(tag)?tag:'';
var L=st().lb,cur=L[board];

if(!cur||(DAY_BOARDS[board]&&cur.tag!==t)||better(board,score,t,cur)){L[board]={score:score,tag:t,sent:false,at:Date.now()};persist();LOADED={};}
return flushScores()>0;
}

function submitBoard(kind,dif,score,tag){
var b=boardKey(kind,dif);
if(b&&dif!=='all'){try{root.localStorage.setItem(LAST_KEY,JSON.stringify({kind:kind,dif:dif}));}catch(e){}}
return b?submitScore(b,score,tag):false;
}
function flushScores(){
var L=st().lb,n=0;
for(var b in L){
var x=L[b],pid=idOf('leaderboards',b);
if(!x||x.sent|| !pid|| !signedIn())continue;

if(dayTagOld(b,x.tag)){x.sent=true;continue;}
try{if(nat().pgsSubmitScore(pid,x.score,x.tag||'')===true){x.sent=true;n++;}}catch(e){}
}
if(n)persist();
return n;
}

function best(board){
var x=st().lb[board];
if(!x|| !(num(x.score,-1)>=0))return null;
if(dayTagOld(board,x.tag))return null;
return{score:x.score,tag:x.tag||'',text:formatScore(board,x.score,x.tag),sent: !!x.sent,at:num(x.at,0)||null};
}
function showLeaderboards(board){
var pid=board?idOf('leaderboards',board):'';
if(!signedIn()||(board&& !pid))return P().resolve({error:signedIn()?'no_ids':'signed_out'});
return call('pgsShowLeaderboard',[pid],WAIT.ui);
}




function countsPro(rep,opts){
if(!rep||rep.absent)return false;
opts=opts||{};
return!opts.simulated&& !(num(opts.simulatedOwnBalls,0)>0);
}


function customCareer(p){return!!(p&&typeof p==='object'&&((p.custom&&typeof p.custom==='object')||(p.cheat&&typeof p.cheat==='object')));}
function afterProMatch(p,fm,rep,opts){
var out=[];
if(customCareer(p)|| !countsPro(rep,opts))return out;
var dif=difOf(fm&&fm.difficulty)||difOf(p&&p.difficulty);
if(!dif||dif==='rookie')return out;
var yb=rep.yourBatting,yw=rep.yourBowling,hs=null;
(yb?(Array.isArray(yb.innings)?yb.innings:[yb]):[]).forEach(function(b){
if(!b|| !(num(b.balls,0)>0||num(b.runs,0)>0))return;
var r=Math.floor(num(b.runs,0)),no= !!b.notOut;
if(!hs||r>hs.r||(r===hs.r&&no&& !hs.no))hs={r:r,no:no};
});
if(hs){submitBoard('high_score',dif,hs.r,encode.hsTag(hs.no));out.push(boardKey('high_score',dif));}
if(yw&&num(yw.balls,0)>0&&num(yw.wkts,0)>0){
var w=Math.floor(num(yw.wkts,0)),r2=Math.floor(num(yw.runs,0));
submitBoard('best_bowling',dif,encode.bowling(w,r2),w+'-'+Math.min(999,r2));
out.push(boardKey('best_bowling',dif));
}
return out;
}

function afterProSave(p){
if(!p||typeof p!=='object'||customCareer(p))return;
var dv=p.pstat&&isObj(p.pstat.dv)?p.pstat.dv:null;

var bk=dv&&Array.isArray(dv.rookie)?dv.rookie:null,bkR=bk?Math.max(0,num(bk[1],0)):0,bkW=bk?Math.max(0,num(bk[2],0)):0;
try{var r=A()?A().fromPro(p,null):null;if(r){if(r.totals.runs-bkR>0)submitScore('career_runs',r.totals.runs-bkR);if(r.totals.wkts-bkW>0)submitScore('career_wickets',r.totals.wkts-bkW);}}catch(e){}
if(!dv)return;
['easy','normal','hard'].forEach(function(d){
var a=dv[d];
if(!Array.isArray(a))return;
if(num(a[1],0)>0)submitBoard('career_runs',d,a[1]);
if(num(a[2],0)>0)submitBoard('career_wickets',d,a[2]);
});
}

function afterQuickMatch(info){
var Q=TC.QuickStats;
if(!Q|| !Q.counts(info))return null;
var x=Q.innings(info.match);
if(!x|| !x.dif|| !x.hs||x.dif==='rookie')return null;
submitBoard('high_score',x.dif,x.hs.r,encode.hsTag(!!x.hs.no));
return boardKey('high_score',x.dif);
}


function backfill(){
var n=0;
try{
var M=TC.Modes,S=M&&typeof M.store==='function'?M.store():null,B=S&&S.smash&&isObj(S.smash.best)?S.smash.best:{};
for(var k in B){
if(!has(B,k)|| !isObj(B[k]))continue;
var d=difOf(String(k).split(':')[1]);
if(d&&num(B[k].score,0)>0){submitBoard('six_smash',d,B[k].score);n++;}
}
}catch(e){}
return n;
}






var SPAN_N={today:0,week:1,all:2};
var LOADED={};
function loadBoard(board,span,coll,force){
var Pr=P();
if(!has(BOARDS,board))return Pr.resolve({error:'unknown'});
if(platform()!=='android')return Pr.resolve({error:'web'});
var s0=state();
if(s0==='off')return Pr.resolve({error:'off'});
if(s0!=='in')return Pr.resolve({error:'signed_out'});
var pid=idOf('leaderboards',board);
if(!pid)return Pr.resolve({error:'no_ids'});
if(!nHas('pgsLoadScores'))return Pr.resolve({error:'old_app'});
span=has(SPAN_N,span)?span:'all';
coll=coll==='friends'?'friends':'everyone';
var ck=board+'|'+span+'|'+coll,hit=LOADED[ck];
if(!force&&hit&&Date.now()-hit.at<60000)return Pr.resolve(hit.v);
flushScores();
return call('pgsLoadScores',[pid,SPAN_N[span],coll==='friends'?'friends':'public',10],WAIT.cloud).then(function(v){
if(!isObj(v)||v.error)return{error:(v&&v.error)||'failed'};
var rows=Array.isArray(v.entries)?v.entries:[];
var out={ok:true,board:board,span:span,coll:coll,total:num(v.total,-1),entries:[],me:null};
rows.slice(0,10).forEach(function(e,i){
if(!isObj(e))return;
var sc=Math.max(0,Math.floor(num(e.score,0))),tg=typeof e.tag==='string'?e.tag:'';
out.entries.push({rank:Math.max(1,Math.floor(num(e.rank,i+1))),name:String(e.name||'Player').slice(0,40),score:sc,tag:tg,text:formatScore(board,sc,tg),me: !!e.me});
});
if(isObj(v.me)&&num(v.me.score,-1)>=0){
var ms=Math.floor(num(v.me.score,0)),mt=typeof v.me.tag==='string'?v.me.tag:'';
out.me={rank:num(v.me.rank,-1)>0?Math.floor(v.me.rank):null,score:ms,tag:mt,text:formatScore(board,ms,mt)};
}
LOADED[ck]={at:Date.now(),v:out};
return out;
});
}

function allowFriends(){
if(!nHas('pgsAllowFriends'))return P().resolve({error:'unavailable'});
LOADED={};
return call('pgsAllowFriends',[],120000);
}



var MOCK_NAMES=['NightWatchman88','SillyPointSipho','TeaBreakTony','CoverDriveQueen','GullyGirl','NoBallNigel','SquareLegSam',
'ThirdManThabo','ReverseSweeper','LongOnLerato','MaidenOverMo','YorkerKing'];
function mockBridge(o){
o=o||{};
var mode=String(o.mode||'1'),friendsOk=mode!=='friends',calls=[];
var ans=function(cb,v){if(mode==='slow'&&v&&v.__load)return;setTimeout(function(){try{TC.Native._cb(cb,JSON.stringify(v));}catch(e){}},o.delay===undefined?250:o.delay);};
var top=function(kind,i,span){
var k=span===0?0.6:span===1?0.8:1;
if(kind==='high_score')return{score:Math.round((212-i*13)*k),tag:i%3===0?'no':''};
if(kind==='best_bowling'){var w=Math.max(1,Math.round((9-Math.floor(i/2))*k)),r=12+i*4;return{score:w*1000+(999-r),tag:w+'-'+r};}
if(kind==='career_runs')return{score:Math.round((48210-i*3117)*k)};
if(kind==='career_wickets')return{score:Math.round((1412-i*97)*k)};
if(kind==='daily')return{score:3000+60-i*4};
return{score:Math.round((3480-i*161)*k)};
};
var N={
calls:calls,__mockIds:mode!=='noids',__noIds:mode==='noids',state:mode==='out'||mode==='refuse'?'out':'in',
pgsState:function(){return N.state;},

pgsSignIn:function(cb){if(mode==='refuse'){ans(cb,{signedIn:false});return;}N.state='in';ans(cb,{signedIn:true});},
pgsUnlock:function(){return true;},pgsIncrement:function(){return true;},pgsSetSteps:function(){return true;},
pgsShowAchievements:function(cb){ans(cb,{ok:true});},
pgsSubmitScore:function(id,score,tag){calls.push(['score',id,score,tag]);return true;},
pgsShowLeaderboard:function(id,cb){calls.push(['show',id]);ans(cb,{ok:true});},

pgsCloudInfo:function(cb){ans(cb,mode==='cloud'?{ok:true,exists:true,progress:143,description:'Jono Mokoena · Season 7 · 143 matches',modified:Date.now()-2*86400000,device:'Pixel 8'}:{ok:true,exists:false});},
pgsCloudSave:function(json,d,pr,pl,cb){ans(cb,{ok:true,bytes:1});},
pgsCloudLoad:function(cb){ans(cb,{error:'none'});},
pgsAllowFriends:function(cb){friendsOk=true;ans(cb,{ok:true});},
pgsLoadScores:function(id,span,coll,max,cb){
calls.push(['load',id,span,coll,max]);
if(mode==='slow')return;
if(mode==='offline'){ans(cb,{error:'offline'});return;}
if(coll==='friends'&& !friendsOk){ans(cb,{error:'friends_consent'});return;}
var board=String(id).replace(/^mock_/,''),kind=kindOf(board)||'six_smash';
var n=mode==='empty'?0:coll==='friends'?4:Math.min(max||10,10),rows=[];
for(var i=0;i<n;i++){
var t=top(kind,i,span);
rows.push({rank:i+1,name:coll==='friends'?MOCK_NAMES[(i*5)%MOCK_NAMES.length]:MOCK_NAMES[i%MOCK_NAMES.length],score:t.score,tag:t.tag||'',me:false});
}
var mine=best(board),me=null;
if(mine&&mode!=='empty')me={rank:coll==='friends'?3:1287,score:mine.score,tag:mine.tag};
if(me&&coll==='friends'&&rows[2]){rows[2]={rank:3,name:'You',score:me.score,tag:me.tag,me:true};}
ans(cb,{ok:true,total:mode==='empty'?0:coll==='friends'?4:48211,entries:rows,me:me,__load:true});
}
};
if(mode==='old')delete N.pgsLoadScores;
return N;
}
function anyIds(kind){var m=ids()[kind]||{};for(var k in m)if(idOf(kind,k))return true;return false;}


function showAchievements(){
var Pr=P();
if(signedIn()&&anyIds('achievements')){
return call('pgsShowAchievements',[],WAIT.ui).then(function(v){if(v&&v.ok)return v;ownList();return{ok:true,own:true};});
}
ownList();
return Pr?Pr.resolve({ok:true,own:true}):null;
}

function holdBack(fn){try{if(TC.UI&&typeof TC.UI.holdBack==='function')return TC.UI.holdBack(fn);}catch(e){}return function(){};}
function ownList(){
var M=TC.Main&&TC.Main.savesScreen,Ac=A();
if(!M|| !Ac)return false;
var sum=Ac.summary(),cards=[];


var isMgr=function(a){return typeof Ac.isMgr==='function'&&Ac.isMgr(a.id);};
var oneCard=function(a){
var hid=a.hidden&& !a.unlocked,tail=a.pending?' · IN THE GAME ONLY':'';

var line=a.unlocked?'UNLOCKED · '+a.points+' POINTS'+tail:a.steps?Math.min(a.progress,a.steps).toLocaleString('en-GB')+' / '+a.steps.toLocaleString('en-GB')+' · '+a.points+' POINTS'+tail:a.points+' POINTS'+tail;
return M.card(a.unlocked?'UNLOCKED':'LOCKED',a.unlocked,hid?'A secret':a.name,[line,hid?'Keep playing.':a.desc]);
};
Ac.list().forEach(function(a){if(!isMgr(a))cards.push(oneCard(a));});


var local=typeof Ac.pending==='function'?Ac.pending():[],localDone=0;
local.forEach(function(a){
if(a.unlocked)localDone++;
if(!isMgr(a))cards.push(oneCard(a));
});
var mgrList=typeof Ac.manager==='function'?Ac.manager():[];
if(mgrList.length){
var mgrDone=mgrList.filter(function(a){return a.unlocked;}).length;
if(typeof M.heading==='function')cards.push(M.heading('MANAGER CAREER',mgrDone+' OF '+mgrList.length));
mgrList.forEach(function(a){cards.push(oneCard(a));});
}
var release=holdBack(function(){M.close();});
var close=function(){release();M.close();};


var all=sum.all||sum;
M.show({kicker:'ACHIEVEMENTS',title:all.unlocked+' OF '+all.total,
body:[all.points+' of '+all.maxPoints+' points.'+(platform()==='android'&& !signedIn()?' Sign in to Google Play Games to keep them there too.':'')]
.concat(local.length?[{small:sum.total+' of them are on Google Play. The other '+local.length+' are kept in the game for now.'}]:[]),
lead:{label:'CLOSE',kind:'secondary',id:'close-top',onTap:close},
cards:cards,buttons:[{label:'CLOSE',kind:'secondary',id:'close',onTap:close}]});
return true;
}


var SAVES_OK=false;
var CL={info:null,decision:null,later:false,timer:0,lastUp:0,busy:false,pending:false,error:null,asked:false,shown:false};
function cloudInfo(){
return call('pgsCloudInfo',[],WAIT.cloud).then(function(v){
if(!isObj(v)||v.error)return{error:(v&&v.error)||'failed'};
return{exists: !!v.exists,progress:num(v.progress,0),description:String(v.description||''),modified:num(v.modified,0),device:String(v.device||'')};
});
}
function cloudLoad(){
return call('pgsCloudLoad',[],WAIT.cloud*2).then(function(v){
if(!isObj(v)||v.error||typeof v.data!=='string'|| !v.data)return{error:(v&&v.error)||'none'};
var o=null;
try{o=JSON.parse(v.data);}catch(e){return{error:'format'};}
return{ok:true,data:o,modified:num(v.modified,0)};
});
}
function localSum(){return summarize(getItem);}


function savesReady(){
var Pr=P(),S=TC.Saves;
if(!S||typeof S.ready!=='function')return Pr.resolve(true);
var ok=function(){try{var x=S.status?S.status():null;return!x||(x.phase==='ready'&&x.careers!==false);}catch(e){return false;}};
try{var r=S.ready();if(r&&typeof r.then==='function')return r.then(ok,function(){return false;});}catch(e2){}
return Pr.resolve(ok());
}
function decision(){return decide(localSum(),CL.info,{keep:st().keep,later:CL.later});}
function midBall(){try{var G=TC.Game;return!!(G&&typeof G.canDegrade==='function'&& !G.canDegrade());}catch(e){return false;}}

function inPlay(){try{var G=TC.Game;return!!(G&&typeof G.inMatch==='function'&&G.inMatch());}catch(e){return false;}}

function cloudSave(force){
var Pr=P();
if(!signedIn()|| !nHas('pgsCloudSave'))return Pr.resolve({skipped:'signed_out'});
if(CL.busy){CL.pending=true;return Pr.resolve({skipped:'busy'});}
if(!SAVES_OK)return Pr.resolve({skipped:'saves'});
var d=decision();
CL.decision=d;
if(d!=='upload'&& !force)return Pr.resolve({skipped:d});
var sum=null;
try{sum=summarize(getItem);}catch(e){return Pr.resolve({error:'payload'});}
CL.busy=true;
CL.pending=false;


var send=function(slim){
var text=null;
try{text=JSON.stringify(payload(getItem,Date.now(),slim));}catch(e){return Pr.resolve({error:'payload'});}
return call('pgsCloudSave',[text,describe(sum),sum.matches,0],WAIT.cloud*2).then(function(v){
if(v&& !v.ok&&v.error==='too_big'&&slim<2)return send(slim+1);
if(v&&v.ok)v.slim=slim;
return v;
});
};
return send(0).then(function(v){
CL.busy=false;
CL.lastUp=Date.now();
if(v&&v.ok){
var desc=describe(sum);
CL.info={exists:true,progress:sum.matches,description:desc,modified:Date.now(),device:'',careers:sum.careers};
st().last={at:Date.now(),bytes:num(v.bytes,0),matches:sum.matches};
if(v.slim)st().last.slim=v.slim;
st().seen=desc+'|'+sum.matches;
st().err=null;
CL.error=null;
persist();
if(CL.pending)soon();
return{ok:true,bytes:v.bytes,slim:v.slim||0};
}
CL.error=(v&&v.error)||'failed';
st().err={code:CL.error,at:Date.now()};
persist();
return{error:CL.error};
});
}

function cloudKnown(info){return!!info&&st().seen===String(info.description||'')+'|'+num(info.progress,0);}


function cloudVer(info){return info?String(num(info.modified,0))+'|'+num(info.progress,0)+'|'+String(info.description||''):'';}
function declinedNow(){return!!CL.info&& !!st().said&&st().said===cloudVer(CL.info);}
function markSaid(){if(CL.info){st().said=cloudVer(CL.info);persist();}}

function compareLine(){
var i=CL.info||{},s=localSum(),t=s.top,d=dev();
var cl=String(i.description||'').split(' · ').slice(1).join(', ').toLowerCase()||(num(i.progress,0)+' matches');
var ph=t?'season '+t.season+', '+s.matches+(s.matches===1?' match':' matches'):'no career yet';
return'Cloud: '+cl+' · This '+d+': '+ph;
}

function peek(){
return cloudLoad().then(function(r){
if(!r|| !r.ok|| !isObj(r.data))return false;
var d=r.data,cs=d.sum&&Array.isArray(d.sum.careers)?d.sum.careers:null;
if(!cs&&isObj(d.keys)){try{cs=summarize(function(k){return Object.prototype.hasOwnProperty.call(d.keys,k)?d.keys[k]:null;}).careers;}catch(e){cs=null;}}
if(!cs|| !CL.info)return false;
CL.info.careers=cs;
return true;
},function(){return false;});
}

function soon(){
if(!signedIn())return;
CL.pending=true;
if(CL.timer)return;
var wait=Math.max(UPLOAD_DELAY,CL.lastUp+UPLOAD_GAP-Date.now());
CL.timer=setTimeout(function tick(){
CL.timer=0;
if(!CL.pending)return;
if(midBall()||inPlay()){CL.timer=setTimeout(tick,BUSY_RETRY);return;}
cloudSave(false);
},wait);
if(CL.timer&&CL.timer.unref)CL.timer.unref();
}


function freshInfo(info){
var Pr=P(),F=FSt();
if(!F|| !isObj(info)||info.error|| !info.exists)return Pr.resolve(info);
try{if(!F.guard())return Pr.resolve(info);}catch(e){return Pr.resolve(info);}
var ver=cloudVer(info),s=st();
var none=function(){return{exists:false,progress:0,description:'',modified:num(info.modified,0),device:String(info.device||''),stale:true};};
if(s.post===ver)return Pr.resolve(info);
if(s.pre===ver)return Pr.resolve(none());
return cloudLoad().then(function(r){
if(!r|| !r.ok|| !isObj(r.data))return{error:'epoch'};
if(freshOk(r.data)){s.post=ver;persist();return info;}
s.pre=ver;persist();
return none();
},function(){return{error:'epoch'};});
}


function check(manual){
var Pr=P();
if(!signedIn())return Pr.resolve({skipped:'signed_out'});
return savesReady().then(function(ready){
SAVES_OK=ready;
return ready?cloudInfo():{error:'saves'};
}).then(freshInfo).then(function(info){
CL.info=info.error?null:info;
if(info.error){CL.error=info.error;if(manual)toast('Google Play Games didn\'t answer. Try again in a moment.');return{error:info.error};}
if(manual)CL.later=false;


if(decision()==='upload'&&info.exists&& !cloudKnown(info)){
return peek().then(function(ok){
if(!ok){CL.decision='hold';return{decision:'hold',peek:'failed'};}
return decideNow(manual,info);
});
}


if(decision()==='ask'&&info.exists&& !Array.isArray(info.careers))return peek().then(function(){return decideNow(manual,info);});
return decideNow(manual,info);
});
}
function decideNow(manual,info){
{
var d=decision();
CL.why=d==='ask'&&otherCareers(localSum(),info).length?'other':'more';
if(d==='upload'&&info.exists&& !cloudKnown(info)){st().seen=String(info.description||'')+'|'+num(info.progress,0);persist();}
CL.decision=d;


var quiet= !manual&&((d==='offer'&&(offerStopped()||declinedNow()))||(d==='ask'&&(askStopped()||declinedNow())));
if(d==='upload')soon();
else if((d==='offer'||d==='ask')&& !quiet)whenCalm(function(){prompt(d,manual);});
else if(manual)toast(info.exists?'This '+dev()+' has your latest save. It\'s in Google Play Games too.':'Nothing saved in Google Play Games yet.');
return quiet?{decision:d,quiet:true}:{decision:d};
}
}

function offerStopped(){return num(st().nope,0)>=OFFER_CAP;}


function offerDeclined(manual,kind){
if(manual)return;
var s=st(),k=kind==='ask'?'nopeAsk':'nope';
s[k]=Math.min(OFFER_CAP,Math.max(0,Math.floor(num(s[k],0)))+1);
persist();
}

function askStopped(){return num(st().nopeAsk,0)>=OFFER_CAP;}
function toast(t){try{if(TC.UI&&typeof TC.UI.toast==='function')TC.UI.toast(t,3200);}catch(e){}}

function whenCalm(fn){
if(!TC.UI|| !TC.Main|| !TC.Main.savesScreen)return;
var tries=0,iv=setInterval(function(){
var calm=false;
try{calm=TC.UI.currentScreen()==='title'&& !(TC.Game&&TC.Game.inMatch&&TC.Game.inMatch())&& !(TC.Main.savesScreen&&TC.Main.savesScreen.isOpen());}catch(e){calm=false;}
if(!calm&& ++tries<600)return;
clearInterval(iv);
if(calm)fn();
},1000);
}
function cloudCard(M,lime){
var i=CL.info||{};
var parts=String(i.description||'').split(' · ');
return M.card('IN GOOGLE PLAY GAMES',lime,parts[0]||'Your career',[parts.slice(1).join(' · ')||(i.progress+' matches'),
(i.modified?'Saved '+M.when(i.modified):'')+(i.device?' on '+i.device:'')]);
}
function phoneCard(M){
var s=localSum(),t=s.top;
return M.card('ON THIS '+DEV(),false,t?t.name:'No career yet',[t?'Season '+t.season+' · '+t.matches+(t.matches===1?' match':' matches'):'',s.careers.length>1?s.matches+' matches across '+s.careers.length+' careers':'']);
}
function prompt(kind,manual){
var M=TC.Main&&TC.Main.savesScreen;
if(!M||CL.shown)return;
CL.shown=true;

var release=holdBack(function(){CL.later=true;CL.shown=false;markSaid();offerDeclined(manual,kind);M.close();});
var done=function(){release();CL.shown=false;M.close();};
if(kind==='offer'){

var last= !manual&&num(st().nope,0)>=OFFER_CAP-1;
M.show({kicker:'GOOGLE PLAY GAMES',title:'RESTORE YOUR CAREER?',body:['Your career is saved in Google Play Games. Bring it to this '+dev()+'?',compareLine()],
cards:[cloudCard(M,true)],
buttons:[
{label:'RESTORE',kind:'primary',id:'restore',onTap:function(){restore(done);}},
{label:'NOT NOW',kind:'secondary',id:'later',
sub:manual?'Nothing is changed. It stays in Settings.':last?'We won\'t ask again. It stays in Settings.':'We\'ll ask again next time. Nothing is changed.',
onTap:function(){CL.later=true;markSaid();offerDeclined(manual);done();}}
]});
return;
}
var show=function(){
var D=DEV(),d=dev();
var lastAsk= !manual&&num(st().nopeAsk,0)>=OFFER_CAP-1;

var other=CL.why==='other';
M.show({kicker:'GOOGLE PLAY GAMES',title:other?'ANOTHER CAREER IN THE CLOUD':'A SAVE WITH MORE MATCHES',
body:[other?'Google Play Games has a different career from the one on this '+d+'. Only one can be kept there. Which one do you want?'
:'Google Play Games has a save that has played more than this '+d+'. Which one do you want?'],
cards:[cloudCard(M,true),phoneCard(M)],
buttons:[
{label:'RESTORE FROM GOOGLE PLAY',kind:'primary',id:'restore',sub:'It replaces what is on this '+d+'.',
onTap:function(){M.confirm('THIS '+D+'\'S SAVES GO','The Google Play Games save takes their place.',function(){restore(done);},'RESTORE',show);}},
{label:'KEEP THIS '+D+'\'S',kind:'secondary',id:'keep',sub:'It replaces the save in Google Play Games.',
onTap:function(){
M.confirm('THE GOOGLE PLAY SAVE GOES','This '+d+'\'s saves take its place in Google Play Games.',function(){
st().keep=CL.info?CL.info.modified:null;st().nopeAsk=0;st().said=null;persist();done();cloudSave(false);
},'KEEP THIS '+D+'\'S',show);
}},
{label:'DECIDE LATER',kind:'text',id:'later',sub:manual?'Both stay as they are. It stays in Settings.':lastAsk?'Both stay as they are. We won\'t ask again. It stays in Settings.':'Both stay as they are. We\'ll ask again next time.',
onTap:function(){CL.later=true;markSaid();offerDeclined(manual,'ask');done();}}
]});
};
show();
}

function restore(done){
var M=TC.Main&&TC.Main.savesScreen;
if(M)M.show({kicker:'GOOGLE PLAY GAMES',title:'RESTORING\u2026',body:['Bringing your career over. A few seconds.']});
cloudLoad().then(function(r){
var fail=function(why){
if(!M)return;
M.show({kicker:'GOOGLE PLAY GAMES',title:'COULDN\'T RESTORE',body:[why,'Nothing on this '+dev()+' was changed.'],
buttons:[{label:'OK',kind:'secondary',id:'ok',onTap:done}]});
};
if(!r|| !r.ok){fail(r&&r.error==='offline'?'You\'re offline. Try again with a connection.':'Google Play Games didn\'t send the save.');return;}

try{var Ar=TC.Saves&&TC.Saves.archive;if(Ar&&typeof Ar.put==='function')Ar.put(ARCHIVE_PREV,JSON.stringify(payload(getItem,Date.now())));}catch(e){}
var a=applyPayload(r.data,setItem,removeItem,getItem,{keepNewer:true});
if(!a.ok){fail(a.error==='version'?'That save is from a newer version of the game. Update the game first.':a.error==='epoch'?EPOCH_WHY:'The save could not be read.');return;}

try{if(TC.Events&&typeof TC.Events.emit==='function')TC.Events.emit('saves:replaced',{from:'cloud'});}catch(eR){}
if(CL.info)st().seen=String(CL.info.description||'')+'|'+num(CL.info.progress,0);
st().keep=null;
st().said=null;
st().nopeAsk=0;
st().nope=OFFER_CAP;
persist();
try{if(TC.Achievements)TC.Achievements.reload();}catch(e2){}
var go=function(){try{root.location.reload();}catch(e3){}};
try{var S=TC.Saves;var f=S&&typeof S.flush==='function'?S.flush():null;if(f&&typeof f.then==='function'){f.then(go,go);setTimeout(go,2500);return;}}catch(e4){}
go();
});
}



function status(){
var L=st().last,r0=null;
if(CL.info&&signedIn()){try{r0=decide(localSum(),CL.info,{keep:st().keep});}catch(e){r0=null;}}
return{platform:platform(),state:state(),decision:CL.decision,error:CL.error,err:st().err?{code:st().err.code,at:st().err.at}:null,why:CL.why||null,
last:L?{at:L.at,bytes:L.bytes,matches:L.matches,slim:L.slim||0}:null,
cloud:CL.info?{exists:CL.info.exists,progress:CL.info.progress,description:CL.info.description,modified:CL.info.modified}:null,
restore:r0==='offer'||r0==='ask'?r0:null,offer:{declined:num(st().nope,0),cap:OFFER_CAP,stopped:offerStopped()},
ask:{declined:num(st().nopeAsk,0),cap:OFFER_CAP,stopped:askStopped()},declined:declinedNow(),compare:CL.info?compareLine():null};
}

function platform(){return nHas('pgsState')?'android':TC.Native&&TC.Native.platform==='ios'?'ios':'web';}


function cloudLine(nowMs){
if(platform()!=='android')return null;
var s=status();
if(s.state==='off')return null;
if(s.state!=='in')return{kind:'signin',text:'NOT IN THE CLOUD YET · SIGN IN TO GOOGLE PLAY GAMES IN SETTINGS'};
var ss=saveStatus(nowMs);
if(ss&&(ss.kind==='error'||ss.kind==='ask'))return{kind:ss.kind==='error'?'signin':'waiting',text:ss.text.toUpperCase().replace(/\.$/,'')};
var at=s.last&&s.last.at;
if(!at)return{kind:'waiting',text:'KEPT IN GOOGLE PLAY GAMES AFTER EACH SAVE'};
return{kind:'saved',text:'SAVED TO GOOGLE PLAY GAMES '+agoText(at,nowMs).toUpperCase()};
}
function agoText(at,nowMs){
var ago=Math.max(0,Math.round(((typeof nowMs==='number'?nowMs:Date.now())-at)/60000)),d=Math.round(ago/1440);
return ago<1?'just now':ago<60?ago+' min ago':ago<1440?Math.round(ago/60)+' h ago':d+(d===1?' day ago':' days ago');
}








function saveStatus(nowMs){
var pf=platform(),d=dev();
if(pf==='ios')return{kind:'phone',text:'Only on this '+d+'. Save a backup file in Settings.',tag:'ONLY ON THIS '+d.toUpperCase()+' · BACK IT UP IN SETTINGS'};
if(pf!=='android')return null;
var s=status();


if(s.state==='off')return{kind:'phone',text:'Only on this '+d+'. Save a backup file in Settings.',tag:'ONLY ON THIS '+d.toUpperCase()+' · BACK IT UP IN SETTINGS'};
if(s.state!=='in')return{kind:'phone',text:'Only on this '+d+'. Sign in to back it up.',tag:'ONLY ON THIS '+d.toUpperCase()+' · SIGN IN TO BACK IT UP'};
var er=s.err&&s.err.code,last=s.last&&s.last.at?s.last.at:0;
if(er&&(!last||s.err.at>=last)){
if(er==='too_big')return{kind:'error',text:'Too big for Google Play Games. Save a backup file in Settings.',tag:'NOT BACKED UP · SEE SETTINGS'};
if(er!=='offline'&&er!=='timeout')return{kind:'error',text:'Google Play Games stopped saving. Check Settings.',tag:'NOT BACKED UP · SEE SETTINGS'};
}
if(s.restore==='ask'&&CL.why==='other')return{kind:'ask',text:'Google Play Games has another career. Choose in Settings.',tag:'ANOTHER CAREER IN THE CLOUD · SEE SETTINGS'};
if(!last)return{kind:'waiting',text:'Kept in Google Play Games after each save.',tag:'BACKED UP AFTER EACH SAVE'};
return{kind:'saved',text:'Saved to Google Play Games '+agoText(last,nowMs)+'.',tag:'BACKED UP '+agoText(last,nowMs).toUpperCase()};
}


var PG=TC.PlayGames={
platform:platform,state:state,signedIn:signedIn,signIn:signIn,

lastRefusal:function(){return signedIn()?null:SIGN.refused;},signingIn:function(){return!!SIGN.busy;},refusedText:refusedText,
onState:function(fn){if(typeof fn!=='function')return function(){};signListeners.push(fn);return function(){var i=signListeners.indexOf(fn);if(i>=0)signListeners.splice(i,1);};},
unlock:function(id){var Ac=A();return Ac?Ac.unlock(id):false;},
increment:function(id,n){var Ac=A();if(!Ac)return false;return Ac.progress(id,Ac.steps(id)+Math.max(0,Math.floor(num(n,0))));},
setSteps:function(id,n){var Ac=A();return Ac?Ac.progress(id,n):false;},
achievementReady:achievementReady,_sendUnlock:sendUnlock,_sendSteps:sendSteps,
submitScore:submitScore,showAchievements:showAchievements,showLeaderboards:showLeaderboards,ownList:ownList,cloudLine:cloudLine,saveStatus:saveStatus,
hasLeaderboards:function(){return signedIn()&&anyIds('leaderboards');},

KINDS:KINDS,lastPosted:lastPosted,BOARDS:BOARDS,boardKey:boardKey,kindOf:kindOf,submitBoard:submitBoard,best:best,loadBoard:loadBoard,allowFriends:allowFriends,
encode:encode,decodeBowling:decodeBowling,formatScore:formatScore,boardReady:function(b){return!!idOf('leaderboards',b);},
countsPro:countsPro,afterProMatch:afterProMatch,afterProSave:afterProSave,afterQuickMatch:afterQuickMatch,backfill:backfill,
_setBridge:function(b){MOCK=b||null;SIGN.state=null;LOADED={};},mockBridge:mockBridge,
_resetLocal:function(){ST=null;LOADED={};},
_newLaunch:function(){ST=null;LOADED={};CL.later=false;CL.shown=false;CL.info=null;CL.decision=null;},
cloudInfo:cloudInfo,cloudSave:function(){return cloudSave(false);},cloudLoad:cloudLoad,check:check,status:status,

payload:payload,summarize:summarize,decide:decide,describe:describe,applyPayload:applyPayload,CLOUD_KEYS:CLOUD_KEYS,LIVE_KEYS:LIVE_KEYS,mergeCoins:mergeCoins,mergeStore:mergeStore,otherCareers:otherCareers
};


route();
var E=TC.Events;
if(E&&typeof E.on==='function'){
var careerSaved=function(){soon();};
E.on('pro:save',function(p){
careerSaved();

try{afterProSave(p);}catch(e){}
});

E.on('pro:match',function(p,fm,rep,opts){try{afterProMatch(p,fm,rep,opts);}catch(e){}});
E.on('mgr:save',careerSaved);
}

if(TC.Game&&typeof TC.Game.on==='function')TC.Game.on('match_end',function(info){try{afterQuickMatch(info);}catch(e){}});

(function(){
var Pm=TC.Params||{};
if(root.TC_RELEASE||Pm.pgsMock===undefined||TC.DEBUG!==true)return;
PG._setBridge(mockBridge({mode:Pm.pgsMock===true||Pm.pgsMock===''?'1':String(Pm.pgsMock)}));
})();

(function(){
var Sv=TC.Saves;
try{var pr=Sv&&typeof Sv.ready==='function'?Sv.ready():null;if(pr&&typeof pr.then==='function'){pr.then(function(){backfill();},function(){});return;}}catch(e){}
backfill();
})();

(function(){
var D=TC.Scenarios&&TC.Scenarios.daily;
if(!D)return;
D.submit=function(entry){
if(!entry|| !(entry.score>=0))return false;
submitScore('daily',entry.score,'d'+D.key(entry.day));
return true;
};
})();

if(root.document&&typeof root.document.addEventListener==='function'){
root.document.addEventListener('visibilitychange',function(){
if(root.document.hidden&&CL.pending&& !CL.busy&&signedIn()){if(CL.timer){clearTimeout(CL.timer);CL.timer=0;}cloudSave(false);}
},false);
}

(function(){
if(platform()!=='android')return;
var go=function(){var s=state();if(s==='in')onSignIn(true);};
var Sv=TC.Saves;
try{var pr=Sv&&typeof Sv.ready==='function'?Sv.ready():null;if(pr&&typeof pr.then==='function'){pr.then(function(){setTimeout(go,2500);},function(){});return;}}catch(e){}
setTimeout(go,2500);
})();
})(typeof window!=='undefined'?window:globalThis);
