






































(function(TC){
'use strict';
var PUI=TC.ProUI,K=PUI&&PUI.kit,SU=TC.StoreUI,SK=SU&&SU.kit;
if(!K|| !SK)return;
var h=K.h,btn=K.btn,kicon=K.icon,setText=K.setText,later=K.later;
var CU={};
var NB=' ';
function Co(){return TC.Coins||null;}
function Lk(){return TC.StumpLook||null;}
function on(){var C=Co();try{return!!C&&C.on();}catch(e){return false;}}
function fmt(n){n=Math.max(0,Math.round(Number(n)||0));return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,',');}
function coins(n){return fmt(n)+NB+(n===1?'COIN':'COINS');}
function daysWord(d){return d<=0?'TODAY':d+NB+(d===1?'DAY':'DAYS');}
function sfx(n){try{K.sfx(n);}catch(e){}}
function player(){try{return TC.ProFlow&&typeof TC.ProFlow.player==='function'?TC.ProFlow.player():null;}catch(e){return null;}}
function rm(){try{return!!K.reducedMotion();}catch(e){return false;}}


var COIN='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10.2" fill="#F2C230" stroke="#7A5510" stroke-width="1.8"/>'+
'<circle cx="12" cy="12" r="7" fill="none" stroke="#C9971E" stroke-width="1.3"/><path d="M9.3 8.6v6.9M12 8.6v6.9M14.7 8.6v6.9" stroke="#7A5510" stroke-width="1.7" stroke-linecap="round"/>'+
'<path d="M8.9 7.7h6.2" stroke="#7A5510" stroke-width="1.3" stroke-linecap="round"/></svg>';
function coinIcon(cls){return h('span','cn-coin '+(cls||''),{html:COIN,'aria-hidden':'true'});}


function tickTo(el,from,to,ms){
from=Math.max(0,from|0);to=Math.max(0,to|0);
if(rm()||from===to||typeof window.requestAnimationFrame!=='function'){setText(el,fmt(to));return;}
var t0=null,d=ms||750;
setText(el,fmt(from));
if(el.parentNode&&el.parentNode.classList)el.parentNode.classList.add('is-ticking');
var step=function(ts){
if(!el.isConnected&&t0!==null)return;
if(t0===null)t0=ts;
var k=Math.min(1,(ts-t0)/d),e=1-Math.pow(1-k,3);
setText(el,fmt(from+(to-from)*e));
if(k<1)window.requestAnimationFrame(step);
else if(el.parentNode&&el.parentNode.classList)el.parentNode.classList.remove('is-ticking');
};
later(function(){window.requestAnimationFrame(step);},260);
}



var SHOP={el:null,o:null,armed:null,tab:'stumps'};
function isOpen(){return!!SHOP.el&&SK.isOpen()&&SK.cardEl()===SHOP.el;}


function redraw(top0){
if(!isOpen())return;
stopLive();
var card=SHOP.el.querySelector('.st-card'),top=card?card.scrollTop:0;
SK.swap(shopBody(SHOP.o||{}),SHOP.el);
if(card)card.scrollTop=top0?0:top;
}


function HL(){return TC.HelmetLook||null;}

var LIVE={stop:null,el:null};
function stopLive(){if(LIVE.stop){try{LIVE.stop();}catch(e){}}if(LIVE.el&&LIVE.el.classList)LIVE.el.classList.remove('is-trying');LIVE.stop=null;LIVE.el=null;}
function goLive(cv,id,el){
stopLive();
var L=HL();
if(!L)return;
try{LIVE.stop=L.turn(cv,id);}catch(e){LIVE.stop=null;}
LIVE.el=el||null;
if(el&&el.classList)el.classList.add('is-trying');
}

var STILLS=[],stillT=0;
function stillNext(){
stillT=0;
var j=STILLS.shift(),L=HL();
if(!j)return;
if(j.cv.isConnected&& !j.cv.__live&&L){try{L.still(j.cv,j.id);}catch(e){}}
if(STILLS.length)stillT=window.requestAnimationFrame?window.requestAnimationFrame(stillNext):setTimeout(stillNext,16);
}
function stillLater(cv,id){
STILLS.push({cv:cv,id:id});
if(!stillT)stillT=window.requestAnimationFrame?window.requestAnimationFrame(stillNext):setTimeout(stillNext,16);
}
function helmCanvas(id,css){
var px=Math.round(css*Math.min(2,window.devicePixelRatio||1));
var cv=h('canvas','cn-cv cn-cv--helm',{width:String(px),height:String(px),'aria-hidden':'true'});
var L=HL();
if(L){try{L.draw(cv,id);}catch(e){}}
return cv;
}

function helmPreview(it,cls){
var cv=helmCanvas(it.id,120);
var b=h('button','cn-prev cn-prev--helm '+(cls||'')+' cn-prev--'+it.tier,{type:'button','data-fid':'cn-try-'+it.id,'aria-label':'Try on '+it.name+': see it on your player'},[cv]);
stillLater(cv,it.id);
b.addEventListener('click',function(ev){
if(ev&&ev.stopPropagation)ev.stopPropagation();
sfx('ui_tap');
if(LIVE.el===b){stopLive();return;}
cv.__live=true;
goLive(cv,it.id,b);
});
return b;
}

function helmStage(C){
var id=C.equipped('helmet'),it=C.item(id),cv=helmCanvas(id,112);
var el=h('div','cn-stage',{'data-fid':'cn-stage'},[
h('span','cn-stage-pic',null,[cv]),
h('span','cn-stage-t',null,[h('small',null,{text:'YOUR'+NB+'HELMET'}),h('b',null,{text:it?it.name:'CLASSIC'}),
h('span','cn-stage-l',{text:it&&it.kind==='helmet'&&it.tier!=='free'?'On your batter in every match you bat in.':'Your team\'s own. Pick a new one below.'})])
]);
later(function(){if(cv.isConnected&& !LIVE.stop)goLive(cv,id,null);},120);
return el;
}
function equipNow(){var L=Lk();try{if(L)L.refresh();}catch(e){}}


function goalBar(g,o){
o=o||{};
if(!g)return null;
var fill=h('i','cn-bar-f',{style:{width:Math.round((o.fromPct!==undefined?o.fromPct:g.pct)*1000)/10+'%'}});
var bar=h('span','cn-bar',{role:'progressbar','aria-valuemin':'0','aria-valuemax':String(g.price),'aria-valuenow':String(Math.min(g.bal,g.price)),'aria-label':'Saving for '+g.name},[fill]);
if(o.fromPct!==undefined&&o.fromPct!==g.pct)later(function(){fill.style.width=Math.round(g.pct*1000)/10+'%';},rm()?0:320);
return bar;
}
function goalWords(g){return g.need<=0?'READY TO BUY':daysWord(g.days)+NB+'TO'+NB+'GO';}


function live(el,paint){
var C=Co(),off=null;
paint();
if(C&&typeof C.listen==='function')off=C.listen(function(){if(!el.isConnected&&el.__p){if(off)off();off=null;return;}paint();});
el.__p=true;
if(K.onGone)K.onGone(el,function(){if(off)off();off=null;});
return el;
}
function chip(o){
o=o||{};
if(!on())return null;

var n=h('b','cn-chip-n num'),k=h('small','cn-chip-k');
var el=h('button','cn-chip '+(o.cls||''),{type:'button','data-fid':o.fid||'cn-chip'},[coinIcon(),n,k]);
el.addEventListener('click',function(ev){if(ev&&ev.stopPropagation)ev.stopPropagation();sfx('ui_tap');shop({});});
return live(el,function(){
var b=Co().balance();
setText(n,fmt(b));
setText(k,b===1?'COIN':'COINS');
el.setAttribute('aria-label',coins(b).replace(NB,' ')+'. The stump shop.');
});
}

function hubStrip(){
if(!on())return null;
var el=h('div','cn-hub');
return live(el,function(){
var C=Co(),g=C.goal();
[].slice.call(el.children).forEach(function(k){if(K.dispose)K.dispose(k);});
el.innerHTML='';
var c=chip({fid:'cn-hub-chip'});
var go=h('button','cn-hub-go',{type:'button','data-fid':'cn-hub-go','aria-label':g?'Saving for '+g.name+': '+fmt(g.bal)+' of '+fmt(g.price)+' coins, '+goalWords(g).replace(/ /g,' ').toLowerCase()+'. The stump shop.':'The stump shop'},
g?[h('span','cn-hub-t',null,[h('small',null,{text:'SAVING'+NB+'FOR'}),h('b',null,{text:g.name})]),goalBar(g),h('small','cn-hub-d num',{text:g.need<=0?'READY':daysWord(g.days)})]
:[h('span','cn-hub-t',null,[h('b',null,{text:'STUMP'+NB+'SHOP'})]),kicon('next')]);
go.addEventListener('click',function(ev){if(ev&&ev.stopPropagation)ev.stopPropagation();sfx('ui_tap');shop(g?{tab:Co().kindOf(g.id)||undefined}:{});});
if(c)el.appendChild(c);
el.appendChild(go);
});
}

function tag(n,done){
if(!on()|| !(n>0))return null;
return h('span','cn-tag'+(done?' is-done':''),{'aria-label':(done?'Paid ':'Worth ')+n+' coins'},[coinIcon(),h('b','num',{text:'+'+n})]);
}



function dayExtra(v){
if(!on()|| !v||v.none)return null;
var C=Co(),n=0,b=null;
if(v.allDone){
try{n=C.earnedOn(v.day);}catch(e){n=0;}
return n>0?{n:n,done:true}:null;
}
try{b=v.streak?C.nextBonus({n:v.streak.n,doneToday:v.streak.doneToday,alive:v.streak.alive}):null;}catch(e2){b=null;}
return b&&b.inDays===0&&b.n>0?{n:b.n,day:b.day}:null;
}


function dayMark(v){
if(!on()|| !v||v.none)return null;
var C=Co(),n=0,b=null;
if(v.allDone){
try{n=C.earnedOn(v.day);}catch(e){n=0;}
return n>0?h('span','cn-day is-done',{'aria-label':n+' coins earned today'},[coinIcon(),h('b','num',{text:'TODAY'+NB+'+'+fmt(n)})]):null;
}
try{b=v.streak?C.nextBonus({n:v.streak.n,doneToday:v.streak.doneToday,alive:v.streak.alive}):null;}catch(e2){b=null;}
if(!b||b.inDays!==0)return null;
return h('span','cn-day',{'aria-label':'Finish all three today for a day '+b.day+' streak bonus: '+b.n+' coins'},[coinIcon(),h('b','num',{text:'+'+fmt(b.n)+NB+'BONUS'})]);
}



function moment(c,o){
o=o||{};
if(!on()|| !c|| !(c.n>0))return null;
var C=Co(),g=C.goal(),num=h('b','cn-mo-bal num');
var items=(o.items||[]).filter(function(x){return x&&x.text;});
var list=items.length?h('ul','cn-mo-list',{'aria-label':'What paid it'},items.map(function(x){
return h('li','cn-mo-li',null,[h('span','cn-mo-li-t',{text:String(x.text).toUpperCase()}),
x.n>0?h('span','cn-mo-li-n num',null,[coinIcon('cn-coin--sm'),h('b',null,{text:'+'+fmt(x.n)+NB+(x.n===1?'COIN':'COINS')})]):null]);
})):null;
var el=h('div','cn-mo',{role:'status','aria-label':items.map(function(x){return x.text+(x.n>0?', '+x.n+' coins. ':'. ');}).join('')+'+'+c.n+' coins. '+fmt(c.bal)+' coins now.'},[
list,
h('div','cn-mo-top',null,[
h('span','cn-mo-plus',null,[coinIcon(),h('b','num',{text:'+'+fmt(c.n)+NB+(c.n===1?'COIN':'COINS')}),o.label?h('small',null,{text:o.label}):null]),
h('span','cn-mo-wallet',null,[coinIcon('cn-coin--sm'),num])
]),
g?h('div','cn-mo-goal',null,[h('small',null,{text:'SAVING'+NB+'FOR '+g.name}),goalBar(g,{fromPct:g.price>0?Math.min(1,Math.max(0,c.from)/g.price):g.pct}),h('small','num',{text:goalWords(g)})]):null
]);
tickTo(num,c.from,c.bal);
return el;
}




function quick(c){
if(!on()|| !c)return null;
var mo=c.n>0?moment({n:c.n,from:c.from,bal:c.bal},{label:c.label||'QUICK PLAY'}):null;
var cap=c.capped&&c.cap>0?h('p','cn-qp-cap',{role:'status',text:'Today\'s Quick Play coins: '+fmt(c.today)+' of '+fmt(c.cap)}):null;
return mo||cap?h('div','cn-qp',{'data-qp-coins':String(c.n|0)},[mo,cap]):null;
}



function bonusWords(){
var C=Co(),D=TC.Daily,p=player();
if(!C|| !D|| !p||p.retired)return null;
var v=null;
try{v=D.view(p);}catch(e){v=null;}
if(!v|| !v.streak)return null;
var b=C.nextBonus({n:v.streak.n,doneToday:v.streak.doneToday,alive:v.streak.alive});
if(!b)return null;
return'DAY'+NB+b.day+NB+'BONUS +'+fmt(b.n)+' '+(b.inDays<=0?'TODAY':'IN'+NB+daysWord(b.inDays));
}
function preview(it,cls){
var dpr=Math.min(2,window.devicePixelRatio||1),W=120,H=84;
var cv=h('canvas','cn-cv',{width:String(Math.round(W*dpr)),height:String(Math.round(H*dpr)),'aria-hidden':'true'});
var b=h('button','cn-prev '+(cls||'')+' cn-prev--'+it.tier,{type:'button','data-fid':'cn-try-'+it.id,'aria-label':'Try '+it.name+': see it bowled'},[cv]);
var L=Lk();
if(L){try{L.draw(cv,it.id,{});}catch(e){}}
b.addEventListener('click',function(ev){if(ev&&ev.stopPropagation)ev.stopPropagation();sfx('ui_tap');try{if(L)L.play(cv,it.id);}catch(e){}});
return b;
}
function itemCard(it,C){
var price=h('span','cn-price num',null,[coinIcon('cn-coin--sm'),h('b',null,{text:fmt(it.price)})]);
var act=null,bar=null,mark=null,helm=it.kind==='helmet';

var upWords=helm?(it.tier==='free'?'The classic helmet is back on.':'The '+it.name+' helmet is on. You wear it whenever you bat.')
:'The '+it.name+' stumps are up: in your next match, and in the nets.';
if(it.equipped)mark=h('span','cn-state is-on',{text:helm?'WEARING':'EQUIPPED'});

else if(it.locked)mark=h('span','cn-state cn-state--locked',{'aria-label':it.name+': pre-registration only. Not for sale.'},[kicon('lock'),h('span',null,{text:'PRE-REGISTRATION ONLY'})]);
else if(it.owned)act=btn('btn-secondary btn-block cn-act',helm?'WEAR':'EQUIP',function(){
var r=C.equip(it.id);
if(r.ok){sfx('ui_confirm');equipNow();redraw();say(upWords);}
},{fid:'cn-equip-'+it.id,label:(helm?'Wear ':'Equip ')+it.name});
else if(it.afford){
act=K.confirmBtn('btn-primary btn-block cn-act cn-buy','BUY','TAP TO CONFIRM',function(){
var r=C.buy(it.id);
if(r.ok){sfx('ui_confirm');equipNow();redraw();say(helm?'The '+it.name+' helmet is yours for good, and it is on now. You wear it whenever you bat.':'The '+it.name+' stumps are yours for good, and they are up now: in your next match, and in the nets.');}
else say(r.why==='short'?'Not enough coins yet.':'That did not go through. Nothing was spent.');
},{fid:'cn-buy-'+it.id,label:'Buy '+it.name+' for '+it.price+' coins'});
}else{
var bal=Math.min(C.balance(),it.price);
bar=h('div','cn-save',null,[goalBar({name:it.name,price:it.price,bal:bal,pct:it.price>0?bal/it.price:1}),h('small','num',{text:fmt(bal)+' / '+fmt(it.price)})]);
act=it.goal?btn('btn-ghost btn-block cn-act cn-goal-on','YOUR GOAL',function(){C.setGoal(null);redraw();say('Goal cleared.');},{fid:'cn-goal-'+it.id,label:'Your goal: '+it.name+'. Tap to clear it.'})
:btn('btn-secondary btn-block cn-act','SAVE FOR IT',function(){C.setGoal(it.id);redraw();},{fid:'cn-goal-'+it.id,label:'Save for '+it.name});
}
return h('section','cn-item cn-item--'+it.tier+(helm?' cn-item--helm':'')+(it.equipped?' is-equipped':'')+(it.goal?' is-goal':''),{'data-item':it.id},[
helm?helmPreview(it):preview(it),
h('div','cn-item-top',null,[h('small','cn-tier cn-tier--'+it.tier,{text:it.tier==='free'?'FREE':it.tierName}),it.isNew?h('small','cn-new',{text:'NEW'}):null]),
h('b','cn-item-n',{text:it.name}),
it.owned?h('span','cn-owned',{text:it.tier==='free'?'ALWAYS YOURS':it.exclusive?'YOURS: PRE-REGISTERED':'OWNED'}):it.exclusive?h('span','cn-owned cn-owned--excl',{text:'NOT FOR SALE'}):price,
bar,act,mark
]);
}
function say(text){
var el=SHOP.el&&SHOP.el.querySelector('.cn-say');
if(!el)return;
setText(el,text);el.hidden=false;
if(TC.A11y&&typeof TC.A11y.say==='function')TC.A11y.say(text);
later(function(){if(el.textContent===text)el.hidden=true;},5000);
}
function shopBody(o){
var C=Co(),v=C.view(),g=v.goal,bonus=bonusWords(),helm=SHOP.tab==='helmet';
var list=C.items(helm?'helmet':'stumps');
var bal=h('b','cn-bal-n num',{text:fmt(v.bal)});
var kids=[
SK.head('COINS ONLY',helm?'THE HELMET SHOP':'THE STUMP SHOP',null),
h('div','cn-bal',null,[
h('span','cn-bal-w',null,[coinIcon('cn-coin--lg'),bal,h('small',null,{text:v.bal===1?'COIN':'COINS'})]),
h('span','cn-bal-r',null,[v.today>0?h('small','cn-today num',{text:'TODAY +'+fmt(v.today)}):null,bonus?h('small','cn-bonus num',{text:bonus}):null])
]),

K.segmented([{id:'stumps',label:'STUMPS'},{id:'helmet',label:'HELMETS'}],helm?'helmet':'stumps',function(id){SHOP.tab=id;redraw(true);},'Shop shelf','pui-tabs cn-tabs'),

TC.LockerUI&&typeof TC.LockerUI.row==='function'?TC.LockerUI.row():null
];
if(g){
var gi=C.item(g.id);
kids.push(h('div','cn-goal',null,[
gi?(gi.kind==='helmet'?helmPreview(gi,'cn-prev--goal'):preview(gi,'cn-prev--goal')):null,
h('div','cn-goal-t',null,[h('small',null,{text:'SAVING'+NB+'FOR'}),h('b',null,{text:g.name}),goalBar(g),
h('small','num',{text:fmt(g.bal)+' / '+fmt(g.price)+' · '+goalWords(g)})])
]));
}
if(helm)kids.push(helmStage(C));
kids.push(h('p','st-note st-note--quiet cn-how',{text:howWords()+' '+
(helm?'Tap a helmet to try it on. Only your own batter wears it.':'Tap a set to see it bowled.')}));

var none= !list.some(function(it){return it.afford&& !it.owned&& !it.locked;});
var eb=none?earnBtn():null;
if(eb)kids.push(eb);
kids.push(h('div','cn-grid',{'data-scroll':'cn-grid'},list.map(function(it){return itemCard(it,C);})));
kids.push(h('p','st-note cn-say',{role:'status',hidden:true}));
kids.push(h('div','st-foot',null,[btn('btn-ghost st-later','CLOSE',function(){SK.close();},{fid:'cn-close',back:true})]));
later(function(){try{C.markSeen();}catch(e){}},600);
return h('div','st-body cn-body',{'data-st':'coins'},kids);
}

function quickCap(){
var q=Co()&&Co().QUICK;
return q?Math.max(0,Math.floor(Number(q.cap)||0)):0;
}


function howWords(){
var cap=quickCap();
return cap>0?'Coins come from Pro Career missions, your first visit each day, and Quick Play games you finish (up to '+fmt(cap)+' a day). They are never for sale.'
:'Coins come from Pro Career missions and your first visit each day. They are never for sale.';
}

function rowWords(){
return quickCap()>0?'Earn coins in Pro Career missions and Quick Play games. Spend them on stumps and helmets.'
:'Earn coins in Pro Career missions. Spend them on stumps and helmets.';
}



function earnWhere(){
var PF=TC.ProFlow,G=TC.Game,PU=TC.ProUI,U=TC.UI;
if(!PF||typeof PF.open!=='function')return null;
try{if(G&&typeof G.inMatch==='function'&&G.inMatch())return null;}catch(e){return null;}
var pro=null,scr=null;
try{pro=PU&&typeof PU.current==='function'?PU.current():null;}catch(e1){pro=null;}
try{scr=U&&typeof U.currentScreen==='function'?U.currentScreen():null;}catch(e2){scr=null;}
var inPro= !!pro&&pro!=='none';
if(!inPro&&scr!=='title'&&scr!=='settings')return null;
var p=player();
if(p&&p.retired)return null;
return{has: !!p,hub:inPro&&pro==='hub'};
}
function earnBtn(){
var w=earnWhere();
if(!w)return null;
return btn('btn-secondary btn-block cn-earn',[kicon(w.has?'check':'play'),h('span',null,{text:w.has?'TODAY\'S MISSIONS':'START PRO CAREER'})],function(){
var PF=TC.ProFlow;
SK.close(true);
if(!w.hub){try{PF.open();}catch(e){return;}}
if(!w.has)return;
try{if(TC.DailyUI&&typeof TC.DailyUI.hubOpen==='function')TC.DailyUI.hubOpen(true);}catch(e2){}

later(function(){
var c=document.querySelector('.dly--hub');
if(c&&c.scrollIntoView){try{c.scrollIntoView({block:'center',behavior:rm()?'auto':'smooth'});}catch(e3){c.scrollIntoView();}}
},w.hub?60:520);
},{fid:'cn-earn',label:w.has?'Today\'s missions: earn coins':'Start a Pro Career: earn coins'});
}
function shop(o){
o=o||{};
if(!on()|| !Co().ready())return null;
SHOP.o=o;
if(o.tab==='helmet'||o.tab==='stumps')SHOP.tab=o.tab;
stopLive();
var el=SK.sheet(shopBody(o),{cls:'st-card--shop st-card--coins',label:'The coin shop',backLeft:true,onClose:function(){stopLive();SHOP.el=null;if(o.onClose)o.onClose();}});
SHOP.el=el;
return el;
}



function shopRow(){
if(!on()|| !Co().ready())return null;
var C=Co(),bal=C.balance();
var b=btn('btn-secondary btn-block cn-shoprow',[coinIcon(),h('span','cn-shoprow-t',null,[
h('span','cn-shoprow-top',null,[h('b',null,{text:'STUMP'+NB+'SHOP'}),h('span','cn-shoprow-n num',{text:coins(bal)})]),
h('small',null,{text:rowWords()})]),kicon('next')],
function(){SK.close(true);shop({});},{fid:'cn-shoprow',label:'Stump shop. '+rowWords()+' '+bal+(bal===1?' coin.':' coins.')});
return b;
}

function titleCount(){
if(!on())return null;
var n=h('b','num');
var el=h('span','cn-tcount',{'aria-hidden':'true'},[coinIcon(),n]);
var C=Co(),off=null;
var paint=function(){
var b=0;
try{b=C.ready()?C.balance():0;}catch(e){b=0;}
el.hidden= !(b>0);
setText(n,b>=10000?Math.floor(b/1000)+'K':fmt(b));
var btnEl=el.parentNode;
if(btnEl&&btnEl.setAttribute)btnEl.setAttribute('aria-label',b>0?'The shop. '+coins(b).replace(NB,' ')+'.':'The shop');
};
if(typeof C.listen==='function')off=C.listen(function(){if(!el.isConnected&&el.__p){if(off)off();off=null;return;}paint();});

if(K&&K.onGone)K.onGone(el,function(){if(off)off();off=null;});
paint();
later(function(){el.__p=true;paint();},0);
return el;
}


var HELMETS=['helmet_melon','helmet_cone','helmet_shark','helmet_bee','helmet_prop','helmet_teapot','helmet_astro','helmet_dino','helmet_viking',
'helmet_duck','helmet_crown','helmet_unicorn'];
function qa(state){
var Pr=window.Promise;
try{SK.close(true);}catch(e0){}
var C0=Co();
if(!C0||window.TC_RELEASE||(!window.__oa&& !TC.DEBUG))return Pr.resolve('SKIP: QA states need ?debug (or the overlap audit), never a release build');
var mem={},t={now:Date.UTC(2026,10,9,12,0)};
var day=Math.floor(t.now/86400000);
var C2=C0.create({now:function(){return t.now;},tzMin:0,qa:true,events:null,
saves:{getItem:function(k){return mem[k]||null;},setItem:function(k,v){mem[k]=v;return true;}}});
var real=TC.Coins;
TC.Coins=C2;
var done=function(x){return new Pr(function(r){later(function(){r(x);},420);});};
var o={first:day-5};
if(state==='shop')o={bal:230,first:day-5};
else if(state==='shop-rich')o={bal:5200,own:['lime'],eq:'lime',first:day-40};
else if(state==='shop-goal'||state==='moment-goal')o={bal:1180,goal:'laser',first:day-20};
else if(state==='shop-owned')o={bal:640,own:['navy','lime','scarlet','sky','hoops','walnut','candy','neon','laser','violet','flame','gold','aurora'],eq:'flame',first:day-120};
else if(state==='shop-try')o={bal:1600,goal:'gold',first:day-30};
else if(state==='moment')o={bal:470,first:day-9};
else if(state==='shop-dayone')o={bal:230,first:day-5};
else if(state==='shop-zero')o={bal:0,first: -1};

else if(state==='shop-helmet')o={bal:230,first:day-5};
else if(state==='shop-helmet-rich')o={bal:6200,own:['helmet_cone'],heq:'helmet_cone',first:day-60};
else if(state==='shop-helmet-goal')o={bal:1840,goal:'helmet_duck',first:day-30};
else if(state==='shop-helmet-owned')o={bal:420,own:HELMETS.slice(),heq:'helmet_duck',first:day-200};
else if(state==='shop-helmet-try')o={bal:1600,goal:'helmet_crown',first:day-30};
C2._set(o);

if(state!=='shop-zero'){
C2.earn('open',{day:day});
C2.earn('mission',{day:day,slot:'bat'});
}
if(state==='shop-dayone')C2.grantItem('dayone','prereg');
if(/^shop/.test(state)){
shop({tab: /^shop-helmet/.test(state)?'helmet':'stumps',onClose:function(){TC.Coins=real;}});
if(state==='shop-helmet-try'){
var hb=SHOP.el&&SHOP.el.querySelector('.cn-grid [data-fid="cn-try-helmet_duck"]');
if(hb){hb.scrollIntoView({block:'center'});hb.click();}
return new Pr(function(r){later(function(){r('coins '+state);},900);});
}
if(state==='shop-dayone'||state==='shop-locked'){
var dc=SHOP.el&&SHOP.el.querySelector('[data-item="dayone"]');
if(dc)dc.scrollIntoView({block:'center'});
}
if(state==='shop-try'){
var cv=document.querySelector('[data-fid="cn-try-laser"]');
if(cv)cv.click();
return new Pr(function(r){later(function(){r('coins '+state);},700);});
}
return done('coins '+state);
}
if(/^moment/.test(state)){

var its=state==='moment'?[{text:'Take a catch in a match',n:10}]:[{text:'Take a catch in a match',n:10},{text:'Hit a six off a spinner',n:10},{text:'Beat Eastfield',n:20}];
var tot=its.reduce(function(a,x){return a+x.n;},0);
var bal=C2.balance(),m=moment({n:tot,from:bal-tot,bal:bal},{label:its.length===1?'MISSION':'MISSIONS',items:its});
SK.sheet(h('div','st-body',{'data-st':'coins-qa'},[SK.head(null,'MISSION DONE',null),m||h('p','st-note',{text:'off'}),
SK.primary(btn('btn-primary btn-block','CONTINUE',function(){SK.close();},{fid:'cn-qa-go'}))]),{label:'Coins',onClose:function(){TC.Coins=real;}});
return done('coins '+state);
}
TC.Coins=real;
return Pr.resolve('SKIP: unknown state '+state);
}


var PRE_TEXT="DAY ONE STUMPS: thanks for pre-registering. They're in your stump shop.";
var preTries=0,preBusy=false;



function preReward(){
var C=Co();
if(!C||typeof C.grantItem!=='function')return false;
if(!C.ready()){
if(!preBusy&&preTries++ <40){preBusy=true;setTimeout(function(){preBusy=false;preReward();},500);}
return false;
}
var r;
try{r=C.grantItem('dayone','prereg');}catch(e){return false;}
if(!r||r.ok!==true)return false;
try{if(TC.UI&&typeof TC.UI.toast==='function')TC.UI.toast(PRE_TEXT,5200);}catch(e2){}
return true;
}
(function hookPreReg(){
var S=TC.Store;
if(!S||typeof S.on!=='function')return;
S.on(function(ev){if(ev&&ev.what==='prereg')preReward();});
try{if(typeof S.preReg==='function'&&S.preReg())preReward();}catch(e){}
var Pm=TC.Params||{};
if(Pm.preReg!==undefined&&TC.DEBUG===true)setTimeout(function(){if(typeof S._preReg==='function')S._preReg();},1500);
})();

CU.shop=shop;
CU.preReward=preReward;
CU.PRE_TEXT=PRE_TEXT;
CU.hubStrip=hubStrip;
CU.chip=chip;
CU.tag=tag;
CU.dayMark=dayMark;
CU.dayExtra=dayExtra;
CU.titleCount=titleCount;
CU.moment=moment;
CU.quick=quick;
CU.shopRow=shopRow;
CU.howWords=howWords;
CU.rowWords=rowWords;
CU.coinIcon=coinIcon;
CU.fmt=fmt;
CU.isOpen=isOpen;

CU.helmPreview=helmPreview;
CU.stumpPreview=preview;
CU.stopLive=stopLive;
CU._qa=qa;
TC.CoinsUI=CU;
})(window.TC=window.TC||{});
