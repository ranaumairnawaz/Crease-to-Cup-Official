







































(function(TC){
'use strict';
var PUI=TC.ProUI,K=PUI&&PUI.kit,SU=TC.StoreUI,SK=SU&&SU.kit;
if(!K|| !SK)return;
var h=K.h,btn=K.btn,kicon=K.icon,append=K.append,setText=K.setText,later=K.later,upper=K.upper;
var DU={};
var simSeen=false;




var playedSess=false;
function Dy(){return TC.Daily||null;}
function Nf(){return TC.Notify||null;}
function St(){return TC.Store||null;}

function Cu(){var C=TC.CoinsUI;return C&&TC.Coins&&TC.Coins.on()?C:null;}

function dbl(){var D2=TC.CoinDouble;try{return Cu()&&D2&&typeof D2.button==='function'?D2.button():null;}catch(e){return null;}}
var NB=' ';
function icon(name,cls){return SK.icon(name,cls);}
function days(n){return n+NB+(n===1?'DAY':'DAYS');}
function player(){try{return TC.ProFlow&&typeof TC.ProFlow.player==='function'?TC.ProFlow.player():null;}catch(e){return null;}}


function calmOn(p){var Cm=TC.Calm;try{return!Cm||typeof Cm.isOpen!=='function'|| !p||Cm.isOpen(p,'daily');}catch(e){return true;}}
var NUMW=['no','one','two','three'];
function numWord(n){return NUMW[n]||String(n);}





function rowEl(m,go){
var multi=m.target>1&& !m.done&&m.prog>0;
var kids=[
h('span','dly-tick',{'aria-hidden':'true'},m.done?kicon('check'):null),
h('span','dly-text',{text:m.text}),
multi?h('b','dly-prog num',{text:m.prog+'/'+m.target}):null,
Cu()&&m.coin>0?Cu().tag(m.coin,m.done):null
];
if(go&&goable(m)){
var b=h('button','dly-row-b',{type:'button','data-fid':'dly-go-'+m.slot,'aria-label':m.text+'. Play it now.'},
kids.concat([h('span','dly-go',{'aria-hidden':'true'},[h('b',null,{text:'PLAY'+NB+'IT'}),kicon('next')])]));
b.addEventListener('click',function(ev){if(ev&&ev.stopPropagation)ev.stopPropagation();try{K.sfx('ui_tap');}catch(e){}go(m);});
return h('li','dly-row is-go',{'data-slot':m.slot},[b]);
}
return h('li','dly-row'+(m.done?' is-done':''),{'data-slot':m.slot,'aria-label':m.text+(m.done?'. Done.':multi?'. '+m.prog+' of '+m.target+'.':'')},kids);
}
function listEl(v,go){return h('ul','dly-list',{'aria-label':'Today\'s missions'},v.missions.map(function(m){return rowEl(m,go);}));}


function goable(m){
if(!m||m.done||m.type!=='c_daily')return false;
var MU=TC.ModesUI,S0=TC.Scenarios;
return!!(MU&&typeof MU.openDaily==='function'&&S0&&S0.daily);
}


function playDaily(){
var MU=TC.ModesUI,PF=TC.ProFlow;
if(!MU||typeof MU.openDaily!=='function')return false;
try{SK.close(true);}catch(e){}
return MU.openDaily({from:'pro',leave:function(go){if(PF&&typeof PF.leaveFor==='function')PF.leaveFor(go);else go();}});
}






function allMark(v,x){
var coin=x&&x.n>0&&Cu()?[h('span','dly-all-sep',{text:'·','aria-hidden':'true'}),Cu().coinIcon('dly-all-coin'),h('b','num',{text:'+'+x.n+(x.done?NB+'TODAY':'')})]:[];
if(v.allDone)return h('span','dly-all is-done',{'aria-label':'All three missions done'+(coin.length?'. '+x.n+' coins today':'')},[icon('flame'),h('b',null,{text:'ALL'+NB+'3'+NB+'DONE'})].concat(coin));
return h('span','dly-all dly-all--streak',{'aria-label':'Finish all three missions to keep your streak'+(coin.length?', and a day '+x.day+' bonus of '+x.n+' coins':'')},[
icon('flame'),h('b',null,{text:'ALL'+NB+'3:'+NB+'KEEP'+NB+'THE'+NB+'STREAK'})].concat(coin));
}
function dayX(v){var C=Cu();try{return C&&typeof C.dayExtra==='function'?C.dayExtra(v):null;}catch(e){return null;}}

function footLine(v){return streakLine(v);}
function streakWord(s){return s.n>0?'STREAK'+NB+s.n:'NO'+NB+'STREAK';}

function fresh0(v){return!!(v&&v.streak&& !(v.streak.n>0)&& !v.done&& !v.allDone);}

function streakLine(v){
var s=v.streak;
if(v.allDone)return'Done for today. Your streak is '+days(s.n).toLowerCase()+'. See you tomorrow.';
if(s.n>0)return'Finish all three today to make it '+days(s.n+1).toLowerCase()+'.';
return'';
}



function restoreEl(v,then){
var s=v.streak,Dx=Dy(),c=Dx.canRestore();
if(!s.lost)return null;
var say=h('p','st-note st-note--quiet dly-say',{role:'status'});
var need=s.restoreNeed||2,have=s.restoreHave|0,left=s.restoreAds||need;
var kids=[h('b','dly-rs-t',{text:'YOUR '+s.lost+NB+'DAY STREAK ENDED'}),
h('p','dly-rs-l',{text:s.restoreFree?'The Full Game restores it free.':have>0?'One advert counted: '+have+' of '+need+'. Watch '+(left===1?'one more':left+' more')+' to get it back. It waits a few days.':'Watch '+(need===1?'one advert':need===2?'two adverts':'three adverts')+' to get it back. Nothing in a match changes either way.'})];
var b=null;
if(c.ok){
b=SK.primary(btn('btn-primary btn-block dly-rs-b',c.free?[icon('restore'),h('span',null,{text:'RESTORE'+NB+'MY'+NB+days(s.lost)})]
:[icon('advert'),h('span',null,{text:have>0?left+NB+'MORE'+NB+(left===1?'ADVERT':'ADVERTS'):'RESTORE'+NB+'STREAK\u00a0· '+need+NB+(need===1?'ADVERT':'ADVERTS')})],function(){
SK.busy(b,true,c.free?'RESTORING\u2026':'THE ADVERT\u2026');
Dx.restoreStreak().then(function(r){
SK.busy(b,false);
if(r&&r.ok&&r.partial){
try{K.toast({title:'ADVERT COUNTED',text:r.have+' of '+r.need+' watched. '+(r.need-r.have===1?'One more':(r.need-r.have)+' more')+' brings your '+days(r.n).toLowerCase()+' streak back.',icon:'flame'});}catch(e0){}
if(then)then();
}else if(r&&r.ok){
try{K.toast({title:'STREAK RESTORED',text:'Your '+days(r.n).toLowerCase()+' streak is back.',icon:'flame'});}catch(e){}
if(then)then();
}else{
setText(say,SK.adAfter(r&&r.why||'skipped'));
}
},function(){SK.busy(b,false);});
},{fid:'dly-restore'}));
kids.push(b);


var A=TC.AdSkip,sb= !c.free&&A&&typeof A.button==='function'&&typeof Dx.restoreSkipReady==='function'?A.button({cls:'btn-block dly-rs-skip',fid:'dly-restore-skip',
ready:function(){return Dx.restoreSkipReady();},
go:function(el){
el.setAttribute('aria-disabled','true');
Dx.restoreStreak(undefined,{coins:true}).then(function(r){
el.removeAttribute('aria-disabled');
if(r&&r.ok&&r.partial){
try{K.toast({title:'ADVERT SKIPPED',text:r.have+' of '+r.need+' done. '+(r.need-r.have===1?'One more':(r.need-r.have)+' more')+' brings your '+days(r.n).toLowerCase()+' streak back.',icon:'flame'});}catch(e0){}
if(then)then();
}else if(r&&r.ok){
try{K.toast({title:'STREAK RESTORED',text:'Your '+days(r.n).toLowerCase()+' streak is back.',icon:'flame'});}catch(e){}
if(then)then();
}else if(el.parentNode)el.parentNode.removeChild(el);
},function(){el.removeAttribute('aria-disabled');});
}}):null;
if(sb)kids.push(sb);
}else if(c.why)kids.push(h('p','st-note st-note--quiet',{text:SK.adWhy(c.why,false)}));
kids.push(say);
var box=h('div','dly-rs',null,kids);


if(!c.ok&&c.why==='gap'&&then){
var S3=St(),r3=null;
try{r3=S3&&S3.adReady?S3.adReady('streak'):null;}catch(e){r3=null;}
var ms=r3&&r3.why==='gap'&&r3.ms>0?r3.ms:0;
if(ms)setTimeout(function(){if(box.isConnected!==false&&box.parentNode)then();},Math.min(ms,120000)+250);
}
return box;
}







var HUB={open:false,el:null};

function hubOpen(v){
if(v===undefined)return HUB.open;
HUB.open= !!v;
if(HUB.el&&HUB.el.__fold)HUB.el.__fold();
return HUB.open;
}
function headLabel(v,open){
if(fresh0(v))return'Today\'s missions. Play a match to start a streak.'+(open?' Tap to fold the list.':' Tap to open the list.');
return'Today\'s missions. '+streakWord(v.streak).replace(NB,' ')+'. '+(v.allDone?'All three done.':v.done+' of 3 done.')+
(open?' Tap to fold the list.':' Tap to open the list.');
}
function hubCard(p){
var Dx=Dy();
if(!Dx|| !p||p.retired)return null;

if(p.cheat&&typeof p.cheat==='object')return TC.CheatUI&&typeof TC.CheatUI.hubCard==='function'?TC.CheatUI.hubCard(p):null;
var el=h('section','dly dly--hub',{'aria-label':'Daily missions'}),offs=[];
HUB.el=el;
var paint=function(){
if(!el.isConnected&&el.__painted){offs.forEach(function(f){f();});offs=[];return;}
el.__painted=true;
var v;
try{v=Dx.view(p);}catch(e){v=null;}
if(!v||v.none){el.hidden=true;return;}
el.hidden=false;
el.className='dly dly--hub'+(v.allDone?' is-done':'')+(HUB.open?' is-open':' is-folded')+(el.classList.contains('is-compact')?' is-compact':'')+
(el.classList.contains('is-compact2')?' is-compact2':'');
el.innerHTML='';

var head=h('button','dly-head',{type:'button','data-fid':'dly-head','aria-controls':'dly-hubbody','aria-expanded':HUB.open?'true':'false','aria-label':headLabel(v,HUB.open)},[
h('span','dly-k',{text:'TODAY\'S MISSIONS'}),


fresh0(v)?h('span','dly-streak dly-streak--start',null,[icon('flame'),h('b',null,{text:'START A STREAK'})])
:h('span','dly-streak'+(v.streak.n>0?' is-on':''),null,[icon('flame'),h('b','num',{text:streakWord(v.streak)})]),
fresh0(v)?null:h('b','dly-n num',null,[v.allDone?kicon('check','dly-n-tick'):null,h('span',null,{text:v.done+'/3'})]),
icon('next','dly-help dly-chev')]);




var sim=v.allDone|| !simSeen?null:h('p','dly-sim dly-sim--top',{text:'Play it yourself: SIM doesn\u2019t count.'});
var how=h('button','dly-how',{type:'button','data-fid':'dly-how','aria-label':'How missions work'},[h('span',null,{text:'HOW MISSIONS WORK'}),icon('next','dly-how-ic')]);
how.addEventListener('click',function(){try{K.sfx('ui_tap');}catch(e3){}info(p);});
var body=h('div','dly-hubbody',{id:'dly-hubbody'},[
listEl(v,function(){playDaily();}),
h('div','dly-foot-row',null,[allMark(v,dayX(v)),footLine(v)?h('p','dly-foot',{text:footLine(v)}):null]),

Cu()?Cu().hubStrip():null,

v.allDone?dbl():null,
how
]);
body.hidden= !HUB.open;
el.__fold=function(){
var o=HUB.open;
body.hidden= !o;
head.setAttribute('aria-expanded',o?'true':'false');
head.setAttribute('aria-label',headLabel(v,o));
el.classList.toggle('is-open',o);
el.classList.toggle('is-folded',!o);
};
head.addEventListener('click',function(){try{K.sfx('ui_tap');}catch(e2){}hubOpen(!HUB.open);});
append(el,[
head,
sim,
todayEl(p,paint),

restoreEl(v,paint),
body
]);
};
el.__paint=paint;
paint();
offs.push(Dx.on(paint));
var S=St();
if(S&&typeof S.on==='function')offs.push(S.on(function(e){if(e&&(e.what==='ads'||e.what==='ent'||e.what==='streak'))paint();}));

if(K.onGone)K.onGone(el,function(){offs.forEach(function(f){f();});offs=[];});
return el;
}


function careerEl(c){
var tile=function(n,k){return h('div','dly-st',null,[h('b','num',{text:String(n)}),h('small',null,{text:k})]);};
var fmt=function(n){return n>=1000?String(n).replace(/\B(?=(\d{3})+(?!\d))/g,','):String(n);};
return h('section','dly-career',{'aria-label':'Your career so far'},[
h('b','dly-career-k',{text:'YOUR CAREER SO FAR'}),
h('p','dly-career-n',{text:c.name+(c.age?' · AGE '+c.age:'')+(c.season?' · SEASON '+c.season:'')+(c.ovr?' · OVR '+c.ovr:'')}),
h('div','dly-sts',null,[tile(fmt(c.matches),'MATCHES'),tile(fmt(c.runs),'RUNS'),tile(fmt(c.wickets),'WICKETS'),tile(fmt(c.potm),'PLAYER OF THE MATCH')])
]);
}



function returnView(p,r){
var R=TC.ProReturn;
if(!R|| !p|| !r||p.retired||playedSess)return null;
if(!isWelcome(r)&& !((r.away|0)>=R.RETURN_DAYS))return null;
try{return R.view(p);}catch(e){return null;}
}

function isWelcome(r){return!!r&&r.kind==='welcome'&& !playedSess;}
function whereEl(rv){
return h('section','dly-where',{'aria-label':'Where you are','data-st':'return'},[
h('b','dly-career-k',{text:'WHERE YOU ARE'}),
h('ul','dly-where-l',null,rv.lines.map(function(x){
return h('li','dly-where-r',{'data-line':x.id},[h('small',null,{text:x.k}),h('span',null,{text:x.t})]);
}))
]);
}

function playNext(){
SK.close();
later(function(){
try{if(PUI.current()==='hub'&&K.hasHandler('onPlay'))K.act('onPlay',[],function(){});}catch(e){}
},380);
}
function rewardBody(p,r,v,redraw){



var rl=rewardLine(r),welcome=isWelcome(r),rv=returnView(p,r);

var line=rv?((r.away|0)>1?'You have been away '+days(r.away).toLowerCase()+'. ':'A new day. ')+'Here is where you are.'
:welcome?'You have been away '+days(r.away).toLowerCase()+'. Here is where your career stands.':'Finish all three to keep your streak going.';


var kids=[rv?SK.head(null,'WELCOME BACK',line):SK.head(welcome?'WELCOME BACK':'DAILY REWARD',welcome?'GOOD TO SEE YOU':'NEW DAY',line)];

var mo=rl&&Cu()?Cu().moment(r.coins,{label:welcome?'WELCOME'+NB+'BACK':'FOR'+NB+'TURNING'+NB+'UP'}):null;
if(mo)kids.push(mo);
else if(rl)kids.push(h('p','st-note dly-reward',{text:rl}));
if(rv)kids.push(whereEl(rv));
else if(welcome&&r.career)kids.push(careerEl(r.career));
if(welcome||rv)kids.push(h('b','dly-sec',{text:'TODAY\'S MISSIONS'}));


if(!v.allDone)kids.push(h('p','dly-sim dly-sim--card',{text:'Play it yourself: SIM doesn\u2019t count.'}));
kids.push(listEl(v));
var am=allMark(v);
if(am)kids.push(h('div','dly-foot-row',null,[am]));
if(streakLine(v))kids.push(h('p','st-note',{text:streakLine(v)}));
var rs=restoreEl(v,redraw);
if(rs)kids.push(rs);
if(rv&&rv.play)kids.push(SK.primary(btn('btn-primary btn-block dly-play',[h('span',null,{text:'PLAY THE NEXT MATCH'}),kicon('play')],playNext,{fid:'dly-play'})));
else kids.push(SK.primary(btn('btn-primary btn-block',[h('span',null,{text:'CONTINUE'}),kicon('next')],function(){SK.close();},{fid:'dly-go'})));
return h('div','st-body dly-body',{'data-st':'daily'},kids);
}








function skipsCard(r,p){return!!r&& !isWelcome(r)&& !rewardLine(r)&& !returnView(p,r);}


function rewardLine(r){
var n=r&&r.coins?r.coins.n|0:0;
if(!(n>0)|| !Cu())return'';
return isWelcome(r)?n+' coins to welcome you back.':n+(n===1?' coin':' coins')+' for turning up today.';
}

function claim(p,done,r0){
var Dx=Dy(),fin=done||function(){};
if(!Dx|| !p||p.retired){fin();return false;}
var r=r0||null;
if(!r){try{r=Dx.claimOpen(p);}catch(e){r=null;}}
if(!r){fin();return false;}



if(skipsCard(r,p)){fin();refreshNotify(p);return false;}
var el=null,redraw=function(){SK.swap(rewardBody(p,r,Dx.view(p),redraw),el);};
el=SK.sheet(rewardBody(p,r,Dx.view(p),redraw),{cls:'st-card--daily',label:isWelcome(r)?'Welcome back':'Daily reward',onClose:function(){fin();}});
if(!el){fin();return false;}
refreshNotify(p);
return true;
}


function info(p){
var d=null;
try{d=p&&Dy()?Dy().view(p):null;}catch(e){d=null;}


var rn=d&&d.streak&&d.streak.restoreNeed||2,free=d&&d.streak&&d.streak.restoreFree;
var all='Your streak goes on. Miss a day and it ends. '+(free?'The Full Game restores it free.':(rn===1?'One advert':rn===2?'Two adverts':'Three adverts')+' restore it.');
var rows=[
['THREE A DAY','From your matches and the other modes. A simmed match doesn\'t count.'],
['ALL THREE',all],
['DAILY CHALLENGE','Play it and its mission is done. Its stars count as a scenario\'s.']
].concat(coinRule());
var go=null;
(d&&d.missions||[]).forEach(function(m){if(!go&&goable(m))go=m;});
var foot=go?[SK.primary(btn('btn-primary btn-block dly-info-go',[h('span',null,{text:'PLAY IT'}),kicon('next')],function(){playDaily();},{fid:'dly-info-go',label:'Play today\'s Daily Challenge'})),
btn('btn-ghost btn-block','OK',function(){SK.close();},{fid:'dly-ok',back:true})]
:[SK.primary(btn('btn-primary btn-block','OK',function(){SK.close();},{fid:'dly-ok',back:true}))];
return SK.sheet(h('div','st-body dly-body',{'data-st':'daily-info'},[
SK.head(null,'DAILY MISSIONS',d&&d.streak.top>0?'Your best streak: '+days(d.streak.top).toLowerCase()+'.':null),
h('ul','st-rows',null,rows.map(function(r){return h('li',null,[h('b',null,{text:r[0]}),h('span',null,{text:r[1]})]);}))
].concat(foot)),{cls:'st-card--info',label:'Daily missions'});
}







var today=null;
function todayFor(p){
var v=null;
try{v=Dy()&&p?Dy().view(p):null;}catch(e){v=null;}
return today&&p&&today.pid===p.id&&v&&today.day===v.day?today:null;
}

function todayEl(p,repaint){
var t=todayFor(p);
if(!t||t.seen)return null;
var r=t.r,wel=isWelcome(r),line=rewardLine(r)||(wel?'Here is where your career stands.':'Today\'s missions are in.');
var b=h('button','dly-today',{type:'button','data-fid':'dly-today','aria-label':(wel?'Welcome back. ':'Today. ')+line+' Tap to see it'},[
h('span','dly-today-t',null,[h('b',null,{text:wel?'WELCOME BACK':'TODAY'}),h('small',null,{text:line})]),
kicon('next','dly-today-go')]);
b.addEventListener('click',function(ev){
if(ev&&ev.stopPropagation)ev.stopPropagation();
try{K.sfx('ui_tap');}catch(e){}
t.seen=true;
claim(p,function(){if(repaint)repaint();},r);
});
return b;
}
function queue(p,o){
o=o||{};
var Dx=Dy(),stage=PUI.stage;
if(!Dx|| !p||p.retired|| !stage||typeof stage.push!=='function')return false;
refreshLater(p);

var Pm=TC.Params||{};
if(Pm.autoplay||window.__oa)return false;

if(p.stats&& !(p.stats.matches>0))return false;
if(!calmOn(p))return false;
var v=null;
try{v=Dx.view(p);}catch(e){v=null;}
if(!v||v.none||v.claimed)return false;
var r=null;
try{r=Dx.claimOpen(p);}catch(e2){r=null;}
if(!r)return false;
refreshNotify(p);
if(!skipsCard(r,p))today={pid:p.id,day:r.day,r:r,seen:false};
try{if(HUB.el&&typeof HUB.el.__paint==='function')HUB.el.__paint();}catch(e3){}
return false;
}


function coinRow(res,slot){var r=res&&res.coins&&res.coins.rows||[];for(var i=0;i<r.length;i++)if(r[i].slot===slot)return r[i].n|0;return 0;}

function coinRule(){
var C=TC.Coins;
if(!Cu()|| !C)return[];
var m=C.worth('mission',{}),l=C.worth('mission',{last:true}),o=C.worth('open',{});

var dx='';
try{var dw=TC.CoinDouble?TC.CoinDouble.offer().why:'off';dx=dw==='off'||dw==='owned'?'':' One advert a day can double what you earned that day.';}catch(e){dx='';}

var qc=C.QUICK?Math.max(0,Math.floor(Number(C.QUICK.cap)||0)):0;
var qp=qc>0?' Quick Play games you finish pay up to '+qc+' a day.':'';
return[['COINS',m+' a mission, '+l+' for the one that finishes the day, '+o+' for your first visit, and streak bonuses.'+qp+dx+' Spend them in the stump shop. They are never for sale.']];
}
function reportEl(res){
if(!res|| !res.completed|| !res.completed.length)return null;
if(!calmOn(player()))return null;
var Dx=Dy(),v=null;
try{v=Dx?Dx.view(player()):null;}catch(e){v=null;}





var n=res.completed.length,after=typeof res.left==='number'?3-res.left:null;
var rows=res.completed.map(function(m,i){
var k=after===null?null:after-n+i+1;
var t='MISSION'+NB+'DONE'+(k?NB+'· '+k+NB+'OF'+NB+'3':'');
var paidC=coinRow(res,m.slot);
return h('li','dly-done-row',null,[h('span','dly-tick',{'aria-hidden':'true'},kicon('check')),
h('span','dly-done-t',null,[h('b',null,{text:t}),h('span',null,{text:m.text})]),paidC&&Cu()?Cu().tag(paidC,false):null]);
});
if(res.streakDay){
var sb=res.coins&&res.coins.streak>0?res.coins.streak:0,sn=res.streakDay.n;
rows.push(h('li','dly-done-row dly-done-row--streak',null,[h('span','dly-tick',{'aria-hidden':'true'},icon('flame')),
h('span','dly-done-t',null,[h('b',null,{text:'ALL'+NB+'THREE'+NB+'DONE'}),
h('span',null,{text:(sn>1?'Your streak is '+days(sn).toLowerCase()+'.':'Day one of a new streak.')+(sb?' Streak bonus.':'')})]),
sb&&Cu()?Cu().tag(sb,false):null]));
}

var mo=res.coins&&res.coins.n>0&&Cu()?Cu().moment(res.coins,{label:res.coins.rows.length===1&& !res.coins.streak?'MISSION':'MISSIONS'}):null;
if(mo)rows.push(h('li','dly-done-row dly-done-row--coins',null,[mo]));

var db=mo?dbl():null;
if(db)rows.push(h('li','dly-done-row dly-done-row--double',null,[db]));
return h('ul','dly-done',{'aria-label':'Missions done'},rows);
}









var ASK_OK='Done. At most one a day, never at night. Switch them off in Settings.',ASK_NO='Not now. You can turn reminders on in Settings.';
var askSess={};
var qaAsk=false;
function inMatchNow(){try{return!!(TC.Game&&typeof TC.Game.inMatch==='function'&&TC.Game.inMatch());}catch(e){return false;}}
function careerMatches(p){if(qaAsk)return 99;p=p||player();return p&&p.stats?p.stats.matches|0:0;}

function askable(N,moment,p){
if(!N||typeof N.softAsk!=='function')return false;
if(askSess[moment]==='up')return true;
return N.softAsk(moment,{matches:careerMatches(p),inMatch:inMatchNow()});
}
function askShown(N,moment){if(askSess[moment]!=='up'){askSess[moment]='up';try{N.softShown(moment);}catch(e){}}}

function askYes(N,moment,then){
askSess[moment]='done';
N.ask(moment).then(function(r){
var ok=r==='granted'||r==='asked';
if(ok)refreshNotify();
if(then)then(ok);
},function(){if(then)then(false);});
}

function askNo(N,moment,why){askSess[moment]='done';try{N.noteAsk(moment,why||'not_now');}catch(e){}}

function nudgeRow(){
var N=Nf();
if(!askable(N,'tickets'))return null;
askShown(N,'tickets');
var el=h('div','dly-nudge',{'data-fid':'dly-nudge'});
var done=function(text){el.innerHTML='';append(el,[h('p','dly-nudge-t',{text:text,role:'status'})]);};
var yes=btn('btn-secondary btn-block',[h('span',null,{text:'YES, NUDGE ME'})],function(){
askYes(N,'tickets',function(ok){done(ok?ASK_OK:ASK_NO);});
},{fid:'dly-nudge-yes'});
var no=btn('btn-ghost btn-block','NOT NOW',function(){askNo(N,'tickets');done(ASK_NO);},{fid:'dly-nudge-no'});
append(el,[h('p','dly-nudge-q',{text:'Want a nudge when they\'re back?'}),h('div','dly-nudge-b',null,[yes,no])]);
return el;
}


function hubMoment(p,N){
var Dx=Dy(),v=null;
try{v=Dx&&p?Dx.view(p):null;}catch(e){v=null;}
if(!v||v.none)return null;
if(v.allDone&&v.streak&&v.streak.n>0&&askable(N,'streak',p))return'streak';
var S=St(),t=null;
try{t=S&&typeof S.tickets==='function'?S.tickets(undefined,{p:p}):null;}catch(e2){t=null;}
if(t&& !t.unlimited&& !v.school&&(t.n|0)<(t.max|0)&&t.refillAt>Date.now()&&askable(N,'refill',p))return'refill';
return null;
}


function askCard(moment,p,done){
var N=Nf(),fin=done||function(){};
var v=null;
try{v=Dy()&&p?Dy().view(p):null;}catch(e){v=null;}
var answered=false;

var line=moment==='refill'
?'A reminder when your tickets are back, and one in the evening if today\'s missions aren\'t done. At most one a day, never at night.'
:'A reminder in the evening if today\'s missions aren\'t done. At most one a day, never at night.';
var title=moment==='refill'?'A REMINDER FOR YOUR TICKETS?':'A REMINDER FOR YOUR STREAK?';
var yes=SK.primary(btn('btn-primary btn-block dly-ask-yes',[icon('clock'),h('span',null,{text:'YES, REMIND ME'})],function(){
answered=true;
SK.close('keep');

askYes(N,moment,function(ok){if(ok){try{K.toast({title:'REMINDERS ON',text:'At most one a day, never at night.',icon:'clock'});}catch(eT){}}});
fin();
},{fid:'dly-ask-yes'}));
var no=btn('btn-ghost btn-block','NOT NOW',function(){answered=true;askNo(N,moment);SK.close();},{fid:'dly-ask-no',back:true});
var el=SK.sheet(h('div','st-body dly-body dly-ask',{'data-st':'notify-ask'},[
SK.head('REMINDERS',title,line),yes,no
]),{cls:'st-card--ask',label:'Reminders',onClose:function(){if(!answered)askNo(N,moment,'dismissed');fin();}});
if(el)askShown(N,moment);
return el;
}


var askQueued=false;
function askQueue(p,o){
o=o||{};
var N=Nf(),stage=PUI.stage;
if(!N|| !p||p.retired|| !stage||typeof stage.push!=='function'||askQueued)return false;
var Pm=TC.Params||{};
if(Pm.autoplay||window.__oa)return false;
if(!calmOn(p))return false;


if(!o.brk)return false;
try{if(typeof N.softSeen==='function'&&(N.softSeen('streak')||N.softSeen('refill')))return false;}catch(eS){return false;}
if(!hubMoment(p,N))return false;
askQueued=true;

return stage.push({id:'notifask',kind:'card',screen:o.screen||'hub',wait:650,prio:5,
run:function(done){
askQueued=false;
var m=hubMoment(p,N);
if(!m|| !askCard(m,p,done))done();
},
skip:function(){SK.close();return true;},
cancel:function(){askQueued=false;SK.close(true);},
drop:function(){askQueued=false;}});
}
var rt=0;
function refreshLater(p){clearTimeout(rt);rt=later(function(){refreshNotify(p);},1500);}

function refreshNotify(p){
var N=Nf();
if(!N|| !N.supported())return[];
try{return N.refresh(p===undefined?player():p);}catch(e){return[];}
}


function openedNotify(){var N=Nf();if(N&&typeof N.opened==='function'){try{N.opened();}catch(e){}}}









function titleUp(){
try{return TC.Game&&typeof TC.Game.getState==='function'&&TC.Game.getState()==='title'&&TC.UI&&TC.UI.currentScreen()==='title';}catch(e){return false;}
}
function noteRoute(route,landed){var N=Nf();try{if(N&&typeof N.noteRoute==='function')N.noteRoute(route,landed);}catch(e){}return landed;}

function routeLand(route){
var parts=String(route||'').split(':'),kind=parts[0],arg=parts[1]||'';
var prompt=typeof document!=='undefined'?document.querySelector('.tc-resume.is-in'):null;
if(kind==='match'){

var go=prompt&&prompt.querySelector('[data-primary]');
if(go){go.click();return noteRoute(route,'match');}
var MD=TC.Modes;
try{if(arg==='pnp'&&MD&&typeof MD.pnpSaved==='function'&&MD.pnpSaved()&&typeof MD.pnpResume==='function'&&MD.pnpResume()!==false)return noteRoute(route,'match');}catch(e){}
return noteRoute(route,'title');
}
if(kind==='pro'||kind==='missions'){
if(prompt)return noteRoute(route,'title');
var PF=TC.ProFlow,Pr=TC.Pro,p=null;
if(!PF||typeof PF.open!=='function')return noteRoute(route,'title');
try{if(arg&&Pr&&typeof Pr.slot==='function'&&String(Pr.slot())!==arg)return noteRoute(route,'title');}catch(e2){return noteRoute(route,'title');}
try{p=PF.player();}catch(e3){p=null;}
if(!p||p.retired)return noteRoute(route,'title');
if(kind==='missions')HUB.open=true;
try{PF.open();}catch(e4){return noteRoute(route,'title');}
return noteRoute(route,kind);
}
return noteRoute(route,'title');
}

function routeCheck(cold){
var n=TC.Native&&TC.Native.notify,r=null;
try{r=n&&typeof n.takeRoute==='function'?n.takeRoute():null;}catch(e){r=null;}
if(!r|| !r.route)return false;
var tries=0;
(function wait(){
if(titleUp()){later(function(){if(titleUp())routeLand(r.route);else noteRoute(r.route,'skipped');},600);return;}
if(!cold|| ++tries>120){noteRoute(r.route,'skipped');return;}
later(wait,500);
})();
return true;
}
try{
if(typeof document!=='undefined'&&document.addEventListener){
document.addEventListener('visibilitychange',function(){
if(document.hidden)refreshNotify();
else{openedNotify();later(function(){routeCheck(false);},250);}
},false);
if(!document.hidden)later(openedNotify,0);
later(function(){routeCheck(true);},0);
}
}catch(eV){}


var QA_P={id:'qa-daily',name:'Sam Okafor',role:'batter',age:24,season:4,stats:{lines:{'T20|club':{m:86,won:51,potm:4,bat:{runs:3420,c100:3},bowl:{wkts:12}}}}};
function qaCtx(o){return function(){return Object.assign({seed:'qa',role:'batter',bowls:false,bats:'top',ovr:62,format:'T20',opp:'Eastfield',oppRef:'club:ef',rival:null},o||{});};}
function qa(state){
var Pr=window.Promise,S=St();
if(!Dy()||window.TC_RELEASE||(!window.__oa&& !TC.DEBUG))return Pr.resolve('SKIP: QA states need ?debug (or the overlap audit), never a release build');
var t={now:Date.UTC(2026,9,22,12,0)};


var realC=TC.Coins,C2=null,cmem={};
try{
if(realC&&typeof realC.create==='function'){
C2=realC.create({now:function(){return t.now;},tzMin:0,qa:true,events:null,saves:{getItem:function(k){return cmem[k]||null;},setItem:function(k,v){cmem[k]=v;return true;}}});
C2._set({bal:640,goal:'neon',first:Math.floor(t.now/86400000)-9});
TC.Coins=C2;
}
}catch(eC){C2=null;}
var D2=Dy().create({now:function(){return t.now;},tzMin:0,saves:{getItem:function(){return null;},setItem:function(){}},ls:null,store:S,context:qaCtx(),coins:C2||undefined});
var real=TC.Daily;
TC.Daily=D2;
var restore=function(){TC.Daily=real;if(C2)TC.Coins=realC;};
SK.close(true);
try{S._reset();S._setTickets(2);}catch(e){}
var owner= /owner/.test(state);
if(owner)S._grant(['full']);
var mock=S.mockBridge;
if(mock&& !owner)S._setBridge(mock({fill:true}));
var mission=function(slot,type,target,text,prog,done,x){return Object.assign({slot:slot,type:type,target:target,text:text,prog:prog||0,done: !!done},x||{});};
var three=function(n,prog){
return[mission('bat','bat_runs',25,'Score 25 runs in a match',prog||0,n>0),mission('field','field_catch',1,'Take a catch in a match',0,n>1),
mission('career','c_beat',1,'Beat Eastfield',0,n>2,{opp:'Eastfield',oppRef:'club:ef'})];
};
var p=QA_P;
var after=function(){return new Pr(function(r){later(function(){r('daily '+state);},320);}).then(function(x){restore();return x;});};
if(state==='reward'||state==='reward-owner'||state==='reward-spare'||state==='welcome'||state==='welcome-broken'||state==='welcome-late'||
state==='welcome-school'||state==='reward-gentle'){
var d0=D2.today();

if(state==='reward-spare')S._setTickets(3);


if(/school/.test(state)){S._setTickets(3);p=Object.assign({},QA_P,{stage:'school',age:15,season:1,stats:{matches:3,lines:{}}});}
if(state==='reward-gentle'){S._setHand(2);S._setTickets(2);p=Object.assign({},QA_P,{difficulty:'rookie'});}


D2._set({missions:three(0,0),streak:state==='welcome-broken'?{n:0,last:d0-5,lost:{n:9,last:d0-5}}:{n:3,last:d0-1},claimed: -1,open: /welcome/.test(state)?d0-8:d0-1});

var wasPlayed=playedSess;
if(state==='welcome-late')playedSess=true;
claim(p,function(){});
return after().then(function(x){playedSess=wasPlayed;return x;});
}


if(state==='info'){D2._set({missions:three(0),streak:{n:7,last:D2.today()-1}});D2._set({streak:{n:3,last:D2.today()-1}});info(p);return after();}
if(state==='nudge'||state==='ask-streak'||state==='ask-refill'){

var N=Nf(),fakeNative={scheduleNotification:function(){},cancelNotification:function(){},notificationsState:function(){return'ask';},
requestNotificationPermission:function(){return Pr.resolve(true);}};
var N2=N.create({native:fakeNative,saves:{getItem:function(){return null;},setItem:function(){}}}),realN=TC.Notify;
TC.Notify=N2;qaAsk=true;askSess={};
var back=function(name){return new Pr(function(r){later(function(){TC.Notify=realN;qaAsk=false;askSess={};restore();r('daily '+name);},320);});};
if(state==='nudge'){
S._setTickets(0,24*60*1000+13*1000);
SU.outOfMatches({onGranted:function(){}});
return back('nudge');
}
if(state==='ask-refill')S._setTickets(2,24*60*1000);
D2._set({missions:three(3),streak:{n:1,last:D2.today()}});
askCard(state==='ask-refill'?'refill':'streak',p,function(){});
return back(state);
}
if(state==='report'||state==='report-one'){

var res=state==='report-one'?{completed:[mission('bat','bat_runs',25,'Score 25 runs in a match',25,true)],streakDay:null,ticket:0,left:2,
coins:{n:10,from:630,bal:640,rows:[{slot:'bat',n:10}],streak:0}}
:{completed:[mission('bat','bat_runs',25,'Score 25 runs in a match',25,true),mission('career','c_beat',1,'Beat Eastfield',1,true)],streakDay:{n:5,top:5},ticket:0,left:0,
coins:{n:60,from:580,bal:640,rows:[{slot:'bat',n:10},{slot:'career',n:20}],streak:30}};
var el=reportEl(res),box=h('div','st-body dly-body dly-qa-report',null,[SK.head(null,'THE MATCH REPORT',null),el]);
SK.sheet(box,{cls:'st-card--qa',label:'The match report'});
return after();
}
restore();
return Pr.resolve('SKIP: unknown state '+state);
}

DU.hubCard=hubCard;
DU.queue=queue;
DU.claim=claim;

DU.simmed=function(){simSeen=true;};

DU.played=function(){playedSess=true;};
DU.hubOpen=hubOpen;
DU._fold=function(f){return hubOpen(!f);};
DU.info=info;
DU.playDaily=playDaily;
DU.goable=goable;
DU.reportEl=reportEl;
DU.nudgeRow=nudgeRow;

DU.askQueue=askQueue;
DU.askCard=askCard;

DU.routeLand=routeLand;
DU.routeCheck=routeCheck;
DU.refreshNotify=refreshNotify;
DU._qa=qa;
DU._restoreEl=restoreEl;
TC.DailyUI=DU;
})(window.TC=window.TC||{});
