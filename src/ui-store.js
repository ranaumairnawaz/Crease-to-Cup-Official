






































































(function(TC){
'use strict';
var PUI=TC.ProUI,K=PUI&&PUI.kit;
if(!K)return;
var h=K.h,btn=K.btn,kicon=K.icon,setText=K.setText,later=K.later,upper=K.upper;
var SU={};
function St(){return TC.Store||null;}


var SK=' fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"';
function svg(inner){return'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+inner+'</svg>';}
var SI={
ticket:svg('<path d="M3 7.5A1.5 1.5 0 014.5 6h15A1.5 1.5 0 0121 7.5v2.2a2.3 2.3 0 000 4.6v2.2a1.5 1.5 0 01-1.5 1.5h-15A1.5 1.5 0 013 16.5v-2.2a2.3 2.3 0 000-4.6z"/><path d="M15 6.4v11.2" stroke="#0E1210" stroke-opacity=".45" stroke-width="1.6" stroke-dasharray="1.6 1.8"/>'),
clock:svg('<circle cx="12" cy="12" r="8.6"'+SK+' stroke-width="2.4"/><path d="M12 7.4V12l3 2"'+SK+' stroke-width="2.4"/>'),
advert:svg('<rect x="2.6" y="5" width="18.8" height="12.6" rx="2"/><path d="M10 8.6v5.6l4.8-2.8z" fill="#0E1210" fill-opacity=".6"/><path d="M8 20.4h8"'+SK+' stroke-width="2.2"/>'),
bag:svg('<path d="M5.2 8.4h13.6l-1 11.8a1.6 1.6 0 01-1.6 1.4H7.8a1.6 1.6 0 01-1.6-1.4z"/><path d="M8.8 10.4V7a3.2 3.2 0 016.4 0v3.4"'+SK+' stroke-width="2.2"/>'),
restore:svg('<path d="M4.6 12a7.4 7.4 0 112.2 5.3"'+SK+' stroke-width="2.4"/><path d="M3.6 7.4v4.8h4.8"'+SK+' stroke-width="2.4"/>'),


tbat:svg('<g transform="rotate(38 12 12)"><rect x="9.2" y="8.4" width="5.6" height="13.4" rx="1.8"/><rect x="11" y="1.6" width="2" height="7.6" rx="0.9"/></g>'),
clip:svg('<rect x="4.4" y="4" width="15.2" height="17.6" rx="2"/><rect x="8.4" y="2.2" width="7.2" height="4" rx="1.2" fill="#0E1210" fill-opacity=".55"/><path d="M8 11h8M8 14.6h8M8 18.2h5"'+SK+' stroke="#0E1210" stroke-opacity=".55" stroke-width="1.8"/>')
};
function icon(name,cls){return SI[name]?h('span','ic pui-ic '+(cls||''),{html:SI[name],'aria-hidden':'true'}):kicon(name,cls);}




function mmss(ms){
var s=Math.max(0,Math.ceil(ms/1000)),sp=' ';
if(s<60)return s+sp+'SEC';
var m=Math.ceil(s/60);
if(m<60)return m+sp+'MIN';
return Math.floor(m/60)+sp+'H'+(m%60?' '+('0'+(m%60)).slice(-2)+sp+'MIN':'');
}


function clockTime(ms,o){
var d=new Date(ms),hh=d.getHours(),mm=('0'+d.getMinutes()).slice(-2),out='';
o=o||{};
if(isNaN(hh))return'';
try{
var opt={hour:'numeric',minute:'2-digit'};
if(o.hour12===true||o.hour12===false)opt.hour12=o.hour12;
out=d.toLocaleTimeString(o.locale||[],opt);
out=String(out).replace(/[\u202f\u00a0]/g,' ').replace(/\s*([AaPp])\.?[Mm]\.?$/,function(m,c){return' '+c.toLowerCase()+'m';});
if(!/\d/.test(out)||out.length>14)out='';
}catch(e){out='';}
return out||('0'+hh).slice(-2)+':'+mm;
}


function lastAt(T){return T&&T.refillAt>0?T.refillAt:Date.now()+(St()?St().REFILL_MS:3600000);}
function lastWord(T){return'NEXT'+NBSP+'FREE'+NBSP+'AT'+NBSP+clockTime(lastAt(T)).toUpperCase().replace(' ',NBSP);}


var HOUSE_LINE='ON THE HOUSE: your next match is free. Once only.';

var RAIN_LINE='RAIN: your ticket is back.';
function rainLine(){
var cut=RAIN_LINE.indexOf(':')+1;
return h('p','st-house st-rain',{'data-fid':'st-rain'},[icon('ticket','st-house-ic'),h('span','st-house-t',null,[h('b',null,{text:RAIN_LINE.slice(0,cut)}),document.createTextNode(RAIN_LINE.slice(cut))])]);
}



var IDLE_LINE='TICKET BACK: you didn\'t bat, bowl or get a chance in the field, so this match was free.';
function idleLine(){
var cut=IDLE_LINE.indexOf(':')+1;
return h('p','st-house st-idle',{'data-fid':'st-idle'},[icon('ticket','st-house-ic'),h('span','st-house-t',null,[h('b',null,{text:IDLE_LINE.slice(0,cut)}),document.createTextNode(IDLE_LINE.slice(cut))])]);
}



var HOUSE_SAID='tonk.house.said.v1';

function houseSay(k){
try{
var L=window.localStorage,was=L?L.getItem(HOUSE_SAID):null;
if(was&&was!==k)return false;
if(L&& !was)L.setItem(HOUSE_SAID,k);
return true;
}catch(e){return true;}
}
function houseLine(o){
var S=St();
if(!S||typeof S.onTheHouse!=='function'|| !o|| !o.p|| !S.onTheHouse({p:o.p,key:o.key}))return null;
if(!houseSay(String(o.p.id)+':'+(o.p.stats?o.p.stats.matches|0:0)))return null;
var cut=HOUSE_LINE.indexOf(':')+1;
return h('p','st-house',{'data-fid':'st-house'},[icon('ticket','st-house-ic'),h('span','st-house-t',null,[h('b',null,{text:HOUSE_LINE.slice(0,cut)}),document.createTextNode(HOUSE_LINE.slice(cut))])]);
}


function everyWord(S){
var m=Math.round(S.REFILL_MS/60000);
if(m%60===0)return m===60?'hour':(m/60)+' hours';
return m+' minutes';
}
function inPlay(){
try{
var G=TC.Game,MU=TC.ModesUI;

if(MU&&typeof MU.isOpen==='function'&&MU.isOpen())return false;



var PU=TC.ProUI;
if(PU&&typeof PU.isOpen==='function'&&PU.isOpen())return false;

var DK=TC.Drinks;
if(DK&&typeof DK.isOpen==='function'&&DK.isOpen())return false;
if(G&&typeof G.inMatch==='function'&&G.inMatch()&&TC.UI&&TC.UI.currentScreen&&TC.UI.currentScreen()==='none')return true;
}catch(e){}
return false;
}
function priceOf(kind){var S=St(),out=null;if(S)S.products().forEach(function(p){if(p.kind===kind)out=p;});return out;}
function sfx(n){try{K.sfx(n);}catch(e){}}
function toast(text){try{(PUI.toast||K.toast)({text:text});}catch(e){try{TC.UI.toast(text,2600);}catch(e2){}}}

function say(text){
var body=L.card&&L.card.querySelector('.st-card .st-body');
if(!body){toast(text);return;}
var n=body.querySelector('.st-say');


var foot=body.querySelector('.st-foot');
if(!n){n=h('p','st-note st-say',{role:'status'});if(foot)foot.insertBefore(n,foot.firstChild);else body.appendChild(n);}
setText(n,text);
a11ySay(text);
}


function a11ySay(text){var X=TC.A11y;if(X&&typeof X.say==='function'){try{X.say(text);}catch(e){}}}



function adWhy(why,timer){
if(why==='gap')return'Another advert in a moment. Never two in a row.';
if(why==='loading')return'An advert is on its way. Give it a moment.';
if(why==='offline')return timer?'Adverts need the internet. The timer runs anyway, offline too.':'Adverts need the internet. Try again when you are online.';


if(why==='neterror')return NET_WORDS;

if(noAdsHere())return(apple()?'Adverts are not open on iPhone and iPad yet.':'Adverts come with the Android app.')+(timer?' The timer runs anyway, offline too.':'');
return timer?'No adverts are ready right now. The timer runs anyway, offline too.':'No adverts are ready right now. Try again later.';
}
var NET_WORDS='No advert could load on this connection. An advert blocker or Private DNS on the phone can stop adverts.';


function dealWait(why){
if(why==='full'||why==='owned'||why==='tier'||why==='done')return null;
if(noAdsHere())return{text:apple()?'NOT ON iPHONE YET':'IN THE ANDROID APP',spin:false};
if(why==='offline')return{text:'NEEDS THE INTERNET',spin:false};
if(why==='neterror')return{text:'NO ADVERT YET',spin:false};
if(why==='gap')return{text:'READY IN A MOMENT',spin:true};
return{text:'GETTING AN ADVERT\u2026',spin:true};
}

function outWhy(why){
if(why==='gap'||why==='offline'||why==='neterror'||noAdsHere())return adWhy(why,true);
return'Getting an advert. The button turns on by itself when it is ready.';
}

function noAdsHere(){var S=St();try{return!!(S&&S.bridgeKind&&S.bridgeKind()==='web');}catch(e){return false;}}

function adAfter(why){
if(why==='gap')return'Another advert in a moment. Never two in a row.';
if(why==='loading')return'An advert is on its way. Try again in a moment.';
if(why==='busy')return'An advert is already on its way.';
if(why==='none')return noAdsHere()?adWhy('none',false):'No adverts are ready right now. Try again later.';
if(why==='offline')return'Adverts need the internet. Try again when you are online.';
if(why==='neterror')return NET_WORDS;
if(why==='show_failed')return'The advert would not play. Nothing lost: try again in a minute.';
if(why==='timeout'||why==='failed'||why==='unavailable')return'The advert did not answer. Nothing lost.';
return'No reward that time: the advert stopped early. Nothing lost.';
}
function web(){var S=St();return!S||S.billingState()==='web';}


function apple(){return!!(TC.Native&&TC.Native.platform==='ios');}
function webBuyWord(){return apple()?'Purchases are not open on iPhone and iPad yet.':'Purchases are made in the Android app, through Google Play.';}
function webRestoreWord(){return apple()?'Restoring is not open on iPhone and iPad yet.':'Restoring is done in the Android app.';}

var TAMPERED='This copy of the game was changed after it left Google\u00a0Play, so it cannot take purchases. The real one is on Google\u00a0Play.';
function tampered(){var S=St();try{return!!(S&&S.integrity&&S.integrity()==='resigned');}catch(e){return false;}}

function buyWord(e){
if(e==='tampered')return TAMPERED;
if(e==='pending')return'Google Play is still processing this. It will arrive by itself. You don\'t need to do anything.';
if(e==='declined')return'Google Play declined the payment. Nothing was charged.';
if(e==='offline')return'You are offline. Google Play needs the internet. Connect, then try again.';
if(e==='unavailable')return web()?webBuyWord():'Google Play is not ready on this phone. Sign in to the Play Store, then try again.';
if(e==='unlisted')return'That one is not in the store yet. Try again later.';
if(e==='owned')return'Already yours.';

if(e==='timeout')return'Google Play has not answered yet. If you paid, it lands by itself: nothing more to do, and nothing is charged twice.';
return'The store could not take that just now. Try again in a moment.';
}
function restoreWord(e){
if(e==='tampered')return TAMPERED;
if(e==='offline')return'Google Play cannot be reached just now. Try again when you are online.';
if(e==='unavailable')return web()?webRestoreWord():'Google Play is not ready on this phone. Sign in to the Play Store, then try again.';
return'The store did not answer. Try again in a moment.';
}

function playWord(){
var b=St().billingState();
if(b==='unavailable')return'Google Play is not ready on this phone: sign in to the Play Store to buy. Prices in US dollars until then.';
if(b==='offline')return'Google Play cannot be reached just now. Prices in US dollars until it can.';
return null;
}
function kindsWord(kinds){return kinds.map(function(k){return k==='full'?'the Full Game':'the Manager Career';}).join(' and ');}


var TICK={t:0,items:[]};

function live(el,fn,onDone){
TICK.items.push({el:el,fn:fn,done:onDone||null});
setText(el,fn()||'');
if(!TICK.t)TICK.t=setInterval(tick,1000);
return el;
}
function tick(){
TICK.items=TICK.items.filter(function(it){

if(!it.el.isConnected||(it.el.closest&&it.el.closest('.is-leaving')))return false;
var v=null;
try{v=it.fn();}catch(e){v=null;}
if(v===null){if(it.done){try{it.done();}catch(e2){}}return false;}
setText(it.el,v);
return true;
});
if(!TICK.items.length){clearInterval(TICK.t);TICK.t=0;}
}


var L={el:null,card:null,onClose:null};
function layer(){

if(!L.el)L.el=h('div','tc-ui pui st-layer');
var root=document.getElementById('ui-root')||document.body;
if(L.el.parentNode!==root)root.appendChild(L.el);
return L.el;
}

function sheet(content,o){
o=o||{};
if(inPlay())return null;
close(true);


var x=o.backLeft?btn('btn-icon pui-modal-x st-x st-x--back',kicon('back'),function(){close();},{label:'Back',back:true,fid:'st-x'})
:btn('btn-icon pui-modal-x st-x',kicon('close'),function(){close();},{label:'Close',back:true,fid:'st-x'});
var card=h('div','pui-modal-card st-card '+(o.cls||''),{role:'dialog','aria-modal':'true','aria-label':o.label||null},[x,content]);
var el=h('div','pui-modal st-modal',null,card);
el.addEventListener('click',function(ev){if(ev.target===el)close();});
card.addEventListener('click',function(ev){ev.stopPropagation();});
layer().appendChild(el);
L.card=el;L.onClose=o.onClose||null;L.shown=null;
trapBack();
void el.offsetWidth;
el.classList.add('is-in');


try{var PK=TC.ProUI&&TC.ProUI.kit;if(PK&&typeof PK.arm==='function')PK.arm(el,card,o.arm!==undefined?o.arm:PK.unasked()?PK.ARM_MS:0);}catch(eArm){}

if(TC.A11y&&typeof TC.A11y.dialog==='function'){try{el.__ax=TC.A11y.dialog(card,{wrap:el});}catch(eA){}}
try{var pr=card.querySelector('[data-primary]');if(pr&& !('ontouchstart'in window))pr.focus({preventScroll:true});}catch(e){}
return el;
}
function close(silent){
var el=L.card,cb=L.onClose;
if(!el)return false;
L.card=null;L.onClose=null;
if(TC.FullMoment)TC.FullMoment.other();
if(!silent)sfx('ui_back');
if(el.__ax){el.setAttribute('aria-hidden','true');el.__ax.close();}
el.classList.remove('is-in');el.classList.add('is-leaving');
later(function(){if(K.dispose)K.dispose(el);if(el.parentNode)el.parentNode.removeChild(el);},K.reducedMotion()?0:200);
if(cb&&silent!=='keep'){try{cb();}catch(e){}}
untrapBack();
return true;
}



function trapBack(){
try{
var I=TC.Input;
if(!I||typeof I.enableBackTrap!=='function'||typeof I.isBackTrapEnabled!=='function')return;
if(!I.isBackTrapEnabled()){L.untrap=true;I.enableBackTrap(true);}
}catch(e){}
}
function untrapBack(){
if(!L.untrap)return;
later(function(){
if(L.card|| !L.untrap)return;
L.untrap=false;
try{
var cur=TC.UI&&typeof TC.UI.currentScreen==='function'?TC.UI.currentScreen():null;
if(cur==='title'&&TC.Input&&typeof TC.Input.enableBackTrap==='function')TC.Input.enableBackTrap(false);
}catch(e){}
},0);
}


function swap(content,from){
if(from&&L.card!==from)return false;
if(L.card)L.shown=content;
var card=L.card&&L.card.querySelector('.st-card');
if(!card)return false;

var old=card.querySelector('.st-body'),word=old&&old.querySelector('.st-say'),kind=old&&old.getAttribute('data-st');
while(card.childNodes.length>1){if(K.dispose)K.dispose(card.lastChild);card.removeChild(card.lastChild);}
card.appendChild(content);
if(word&&kind&&content.getAttribute&&content.getAttribute('data-st')===kind){
var nf=content.querySelector('.st-foot');
if(nf)nf.insertBefore(word,nf.firstChild);else content.appendChild(word);
}

if(TC.A11y&&typeof TC.A11y.keep==='function'){try{TC.A11y.keep(card);}catch(eA){}}
return true;
}


var LOOK_MS=1500,PREP_MS=30000;
function followAds(el,kind,render){
var S=St(),off=null;
if(!el|| !S)return;
off=S.on(function(e){
if(L.card!==el){if(off)off();return;}
if(e.what!=='ads'|| !el.querySelector('[data-st="'+kind+'"]'))return;

if(el.querySelector('.st-ad.is-busy'))return;
swap(render(),el);
});





var pl=kind==='out'?'tickets':kind==='reward-half'?'tickets2':kind;
var sig=function(){try{var r=S.adReady(pl);return r&&r.ok?'ok':String(r&&r.why||'');}catch(e){return'';}};
var last=sig(),tick=0,asked=Date.now();
var look=function(){
if(L.card!==el){stop();return;}
if(!el.querySelector('[data-st="'+kind+'"]')||el.querySelector('.st-ad.is-busy'))return;
var now=sig();


if(kind==='out'&&(now==='none'||now==='neterror')&&Date.now()-asked>=PREP_MS){asked=Date.now();try{S.adPrepare();}catch(e){}}
if(now===last)return;
last=now;
swap(render(),el);
};
var net= !!(window.navigator&&typeof window.navigator.onLine==='boolean'&&window.addEventListener);
var stop=function(){if(tick)clearInterval(tick);tick=0;if(net){window.removeEventListener('online',look);window.removeEventListener('offline',look);}};
if(typeof setInterval==='function'){
tick=setInterval(look,LOOK_MS);
if(tick&&typeof tick.unref==='function')tick.unref();
}
if(net){
window.addEventListener('online',look);
window.addEventListener('offline',look);
}
if(off&&K.onGone)K.onGone(el,function(){if(off)off();off=null;stop();});
}
function primary(b){b.setAttribute('data-primary','');return b;}
function head(stamp,title,line){
return h('div','st-head',null,[stamp?h('b','st-stamp',{text:stamp}):null,title?h('h3','st-title',{text:title}):null,line?h('p','st-line',{text:line}):null]);
}
function note(text,cls){return h('p','st-note '+(cls||''),{text:text});}
function busy(b,on,text){
if(!b)return;
if(on){b.__txt=b.innerHTML;b.classList.add('is-busy');b.setAttribute('aria-disabled','true');if(text)b.innerHTML='<span>'+K.esc(text)+'</span>';}
else{b.classList.remove('is-busy');b.removeAttribute('aria-disabled');if(b.__txt)b.innerHTML=b.__txt;}
}









var NBSP='\u00a0';



var NEXT_IN='NEXT'+NBSP+'TICKET'+NBSP+'IN';
var NUMW=['no','one','two','three'];
function numWord(n){return NUMW[n]||String(n);}
function capWord(n){var w=numWord(n);return w.charAt(0).toUpperCase()+w.slice(1);}


function adLine(max){
var S=St();
if(!S||noAdsHere()||(S.ticketDeals&& !S.ticketDeals().length))return null;
return max===2?'OR'+NBSP+'WATCH'+NBSP+'AN'+NBSP+'ADVERT · +1'+NBSP+'TICKET':'OR'+NBSP+'WATCH'+NBSP+'2'+NBSP+'ADVERTS · ALL'+NBSP+'3'+NBSP+'BACK';
}
function stubWord(n){return n+NBSP+(n===1?'TICKET':'TICKETS');}





function ticketStrip(o){
o=o||{};
var S=St(),at=o.at||'hub';
if(!S||S.tickets().unlimited)return null;
var tap=at!=='card';
var el=h(tap?'button':'div',null,tap?{type:'button','data-fid':'st-tix'}:null);
var stubs=h('span','st-stubs',{'aria-hidden':'true'}),txt=h('span','st-tix-txt'),ic=icon('ticket','st-tix-free'),nt=h('span','st-tix-note');
var row=[];
for(var i=0;i<S.MAX;i++){row.push(h('i','st-stub'));stubs.appendChild(row[i]);}
var spareEl=h('i','st-stub st-stub--spare num');
stubs.appendChild(spareEl);
el.appendChild(ic);el.appendChild(stubs);el.appendChild(txt);


if(tap)el.appendChild(icon('next','st-tix-chev'));
el.appendChild(nt);



var adl=h('span','st-tix-ad');
el.appendChild(adl);
var off=null,refill=everyWord(S).toUpperCase().replace(' ',NBSP);
var paint=function(){
if(!el.isConnected&&el.__painted){if(off)off();off=null;return;}



var ctxT=o.p&& !el.__painted?{p:o.p}:undefined;
el.__painted=true;

var T=S.tickets(undefined,ctxT),held=T.n,sp=Math.max(0,T.spare|0),n=held+sp,op=o.p&&at!=='after'?S.opening(o.p):{free:false};
el.hidden= !!T.unlimited;
if(T.unlimited)return;

var size=Math.max(T.max,held),over=held>T.max;

var g=at==='match'?S.careerGate({p:o.p,key:o.key}):null,under= !!(g&&g.free==='resume');


var house= !op.free&& !!(at==='match'?g&&g.free==='house':at==='hub'&&o.p&&typeof S.onTheHouse==='function'&&S.onTheHouse({p:o.p}));
var takes=at==='match'&& !op.free&& !under&& !house&&n>0;


var lastOne=at==='hub'&& !op.free&& !house&&n===1;


var soon= !op.free&&n>0&&held<T.max&&T.refillAt>0;
var lines=null,label='',clock=soon;






if(op.free){
lines=at==='match'?['THIS'+NBSP+'MATCH: FREE','YOUR FIRST SEASON']:['FIRST SEASON','FREE'];label='Free: your first season';

if(at==='hub'&& /st-tix--side/.test(o.cls||''))lines=[null,'FIRST'+NBSP+'SEASON'+NBSP+'· FREE'];
}
else if(at==='after'){
lines=[stubWord(1)+NBSP+'USED'+NBSP+'· '+(n>0?n+NBSP+'LEFT':'NONE'+NBSP+'LEFT'),n>0?(soon?NEXT_IN:null):NEXT_IN];
clock=soon||n<=0;label='One match ticket used, '+(n>0?n+' left':'none left');
}else if(house){
lines=at==='match'?['THIS'+NBSP+'MATCH: ON'+NBSP+'THE'+NBSP+'HOUSE','NO TICKET USED']:['ON'+NBSP+'THE'+NBSP+'HOUSE','NEXT'+NBSP+'MATCH'+NBSP+'FREE'];
clock=false;label='Your next match is free, no ticket';
}else if(at==='card'){lines=[null,n>0?(sp||over?n+NBSP+'LEFT':n+NBSP+'OF'+NBSP+T.max+NBSP+'LEFT'):'NONE'+NBSP+'LEFT'];label=sp?n+' match tickets left, '+sp+' of them spare':over?n+' match tickets left':n+' of '+T.max+' match tickets left';}
else if(n<=0){lines=at==='match'?['NO'+NBSP+'TICKETS'+NBSP+'LEFT',NEXT_IN]:[NEXT_IN,null];clock=true;label='Out of match tickets: the next one comes back free soon';}
else if(at==='match'){
lines=under?['THIS'+NBSP+'MATCH: NO'+NBSP+'TICKET'+NBSP+'· '+n+NBSP+'LEFT','IT HAS STARTED']
:n===1?['THIS'+NBSP+'MATCH: YOUR'+NBSP+'LAST'+NBSP+'TICKET',soon?NEXT_IN:'THEN ONE BACK EVERY '+refill]
:['THIS'+NBSP+'MATCH: '+stubWord(1)+NBSP+'· '+(n-1)+NBSP+'LEFT',soon?NEXT_IN:null];
clock=soon&& !under;
label=under?'This match has started, so it won\'t use a ticket. '+n+' left':'This match takes one ticket, '+(n-1)+' left after it';
}else if(lastOne){lines=['MATCH TICKETS','LAST'+NBSP+'ONE'];clock=true;label='Your last match ticket. The next one is free at '+clockTime(lastAt(T));}
else{lines=['MATCH TICKETS',n+NBSP+'LEFT'];label=sp?n+' match tickets left, '+sp+' of them spare':over?n+' match tickets left':n+' of '+T.max+' match tickets left';}
var adOn=(at==='hub'||at==='after')&& !op.free&& !house&&n<=1&& !/st-tix--side/.test(o.cls||'')&&adLine(T.max)!==null;
el.className='st-tix st-tix--'+at+(op.free||house?' is-free'+(house?' is-house':''):n<=0?' is-out':soon||lastOne?' is-soon':'')+(lastOne?' is-last':'')+(adOn?' has-ad':'')+(o.cls?' '+o.cls:'');
setText(adl,adOn?adLine(T.max):'');
ic.style.display=op.free||house?'':'none';




row.forEach(function(s,k){
s.hidden=k>=size;
var c=k<held?(takes&&k===held-1?'is-this':o.fresh&&k>=held-o.fresh?'is-on is-new':'is-on'):at==='after'&&k===held?'is-torn':'is-off';
s.className='st-stub '+c;
});
spareEl.hidden= !sp||op.free||house;
spareEl.textContent=sp?'+'+sp:'';
spareEl.className='st-stub st-stub--spare num'+(o.freshSpare?' is-new':'');
txt.innerHTML='';nt.innerHTML='';



var c=clock?h('b','num st-tix-clock'):null;
if(at==='match'||at==='after'){
if(lines[0])txt.appendChild(h('b',null,{text:lines[0]}));
if(lines[1]){var sm=h('small',null,{text:lines[1]+(c?NBSP:'')});if(c)sm.appendChild(c);txt.appendChild(sm);}
}else{
if(lines[0])txt.appendChild(h('small',null,{text:lines[0]}));
if(lines[1])txt.appendChild(h('b','num',{text:lines[1]}));else if(c)txt.appendChild(c);
if(c&&lines[1]){if(!lastOne)nt.appendChild(document.createTextNode(NEXT_IN+NBSP));nt.appendChild(c);}
}

if(c&&lastOne)live(c,function(){var x=S.tickets();return x.unlimited||x.n+Math.max(0,x.spare|0)!==1?null:lastWord(x);},paint);
else if(c)live(c,function(){var x=S.tickets();return x.unlimited|| !x.refillAt?null:mmss(x.msLeft);},paint);
el.setAttribute('aria-label',label+(tap?'. How match tickets work':''));
};
off=S.on(function(){paint();});


if(K.onGone)K.onGone(el,function(){if(off)off();off=null;});
paint();
if(tap)el.addEventListener('click',function(ev){ev.stopPropagation();sfx('ui_tap');ticketsInfo(o);});
return el;
}


function gateCareer(ctx,go){
var S=St();
if(!S){go();return true;}
var g=S.careerGate(ctx);
if(g.ok){go();return true;}
outOfMatches({p:ctx&&ctx.p,onGranted:go});
return false;
}


function outOfMatches(o){
o=o||{};
var S=St();
if(!S)return null;

try{if(S.adPrepare)S.adPrepare();}catch(e){}
var el=sheet(outBody(o),{cls:'st-card--out',label:'Out of matches',onClose:o.onClose});
followAds(el,'out',function(){return outBody(o);});
if(el)an('tickets',o);
return el;
}


function an(kind,o){try{var A=TC.Analytics;if(A&&typeof A.storeCard==='function')A.storeCard(kind,o||{});}catch(e){}}




function freeRow(sims){
var MD=TC.Modes,MU=TC.ModesUI;
sims=sims||[];
var modes= !!(MD&&typeof MD.start==='function'&&MD.info&&MD.info('quick'));
if(!modes&& !sims.length)return null;
var go=function(fn){
close('keep');
var PF=TC.ProFlow;
try{if(PF&&typeof PF.leaveFor==='function')PF.leaveFor(fn);else fn();}catch(e){}
};
var quick=modes?btn('btn-secondary st-free-b',[kicon('play'),h('span',null,{text:'QUICK MATCH'})],function(){go(function(){MD.start('quick');});},
{fid:'st-free-quick',label:'Play a Quick Match: free'}):null;
var nets=modes&&MU&&typeof MU.openSetup==='function'&&MD.info('nets')?btn('btn-secondary st-free-b',[kicon('play'),h('span',null,{text:'NETS'})],
function(){go(function(){MU.openSetup('nets');});},{fid:'st-free-nets',label:'Go to the nets: free'}):null;


var kids=[quick,nets].concat(sims).filter(Boolean);
return h('div','st-free',null,[h('p','st-ways-h',{text:'FREE NOW'}),h('div','st-free-row'+(kids.length===1?' st-free-row--one':''),null,kids)]);
}



function simBtns(o){
var out=[],PW=TC.ProWorldUI;
var canSim=typeof o.onSim==='function'|| !!(K.hasHandler&&K.hasHandler('onSim'));
if(!o.p|| !canSim)return out;
var sim=function(){close('keep');if(typeof o.onSim==='function')o.onSim();else K.act('onSim',[],function(){});};
var F=TC.UI&&TC.UI.fx,held= !!(F&&typeof F.hold==='function');
var simB=btn('btn-secondary st-free-b st-sim',[kicon('sim'),h('span',null,{text:'SIM MATCH'})],function(){if(!held)sim();},
{fid:'st-sim',label:'Sim the match: free'});
if(held){try{F.hold(simB,{onDone:sim});}catch(e){}}
out.push(simB);
if(typeof o.onSimTo==='function'||(PW&&typeof PW.simSheet==='function')){
out.push(btn('btn-secondary st-free-b st-simto',[h('span',null,{text:'SIM TO'}),kicon('next')],function(){
close('keep');
if(typeof o.onSimTo==='function')o.onSimTo();else PW.simSheet(o.p);
},{fid:'st-simto',label:'Sim to: free'}));
}
return out;
}
SU.freeRow=freeRow;

function nudgeRow(){
try{var U=TC.DailyUI;return U&&typeof U.nudgeRow==='function'?U.nudgeRow():null;}catch(e){return null;}
}









function dealsRow(o){
var S=St(),ctx={p:o.p},deals=S.ticketDeals?S.ticketDeals(ctx):[{id:'tickets',ads:1,gives:1}];
var cells=[],anyOk=false,why=null;
deals.forEach(function(d){
var r=S.adReady(d.id,ctx),two=d.id==='tickets2',second=two&&d.step===2;
if(r.ok)anyOk=true;else why=why||r.why;
var wait=r.ok?null:dealWait(r.why);
if(!r.ok&& !wait)return;
var big=two?(second?'+2 TICKETS':'ALL 3 BACK'):'+1 TICKET',small=two?(second?'ADVERT 2 OF 2':'2 ADVERTS'):'1 ADVERT';
var label=two?(second?'Advert 2 of 2: two more match tickets':'Two adverts: all three match tickets back'):'One advert: one match ticket';
var b=btn((two?'btn-primary':'btn-secondary')+' st-deal st-ad'+(two?' st-deal--two':' st-deal--one')+(wait?' is-wait':''),
[h('b','st-deal-big',{text:big}),wait
?h('span','st-deal-small st-deal-wait',null,[wait.spin?h('i','st-spin',{'aria-hidden':'true'}):icon('advert'),h('span',null,{text:wait.text})])
:h('span','st-deal-small',null,[icon('advert'),h('span',null,{text:small})])],
function(){watch(b,d.id,function(){if(two&& !second)dealSecond(b,o,ctx);else swap(two?adRewardBody(o,'deal'):adRewardBody(o,'one'));},ctx);},
{fid:two?'st-ad2':'st-ad',label:label+(wait?'. '+outWhy(r.why):''),disabled: !!wait,


onDisabled:function(){
sfx('ui_tap');
try{S.adPrepare();}catch(e){}
var r2=S.adReady(d.id,ctx);
if(r2.ok&&L.card&& !L.card.querySelector('.st-ad.is-busy')){swap(outBody(o));return;}
a11ySay(outWhy(r2.why));
}});
if(wait)b.classList.remove('is-disabled');
cells.push(two?primary(b):b);
});
var row=cells.length?h('div','st-deals'+(cells.length===1?' st-deals--one':''),null,cells):null;
return{el:row,ready:anyOk,why:why,solo:deals.length===1};
}
function outBody(o){
var S=St(),T=S.tickets(undefined,o.p?{p:o.p}:undefined);
if(T.n>0||T.unlimited)return backBody(o);
var full=priceOf('full'),D=dealsRow(o),max=T.max;
var clock=h('b','st-clock num');




var kids=[
head('MATCH DAY DONE',null,null),
ticketStrip({at:'card',p:o.p}),

h('p','st-wait st-wait--out',null,[h('span',null,{text:'Next ticket free in'}),clock]),

T.fullAt?h('p','st-note st-note--quiet st-wait-full',null,[h('span',null,{text:'Back to full at'+NBSP+clockTime(T.fullAt)})]):null,

freeRow(simBtns(o)),
note('Simming a match is always free.','st-note--quiet st-free-rule'),
h('p','st-ways-h st-ads-h',{text:'BETWEEN-MATCH ADVERTS'}),
D.el,
skipB('tickets',{p:o.p},function(){swap(adRewardBody(o,'one'));}),

D.ready|| !(D.why==='offline'||D.why==='neterror'||D.why==='gap'||noAdsHere())?null:note(outWhy(D.why),'st-note--quiet st-way-why'),
full&&full.offered?btn('btn-secondary btn-block st-buy st-buy--compact',[icon('bag'),h('span',null,{text:'GET THE FULL GAME'+NBSP+'· '+full.price})],function(){shop({focus:'full',context:'tickets',onDone:o.onGranted});},{fid:'st-buy-full'}):null,
full&&full.offered?note('One payment. No tickets, no adverts, yours for good.','st-note--quiet st-buy-says'):null,

nudgeRow(),
btn('btn-ghost btn-block st-later','MAYBE LATER',function(){close();},{fid:'st-later',back:true})
];
var body=h('div','st-body',{'data-st':'out'},kids);


live(clock,function(){var x=S.tickets();return x.n>0?null:mmss(x.msLeft);},function(){
var c=L.card;
if(!c||L.chain===c||(L.shown&&L.shown!==body)||(c.querySelector&&c.querySelector('.st-ad.is-busy')))return;
swap(backBody(o));
});
return body;
}

function backBody(o){
var Sb=St(),nb=Sb?Sb.tickets(undefined,o.p?{p:o.p}:undefined).n:1;
return h('div','st-body',null,[head(upper(numWord(Math.max(1,nb)))+' MORE',null,null),
primary(btn('btn-primary btn-block',[h('span',null,{text:'PLAY'}),kicon('play')],function(){close('keep');if(o.onGranted)o.onGranted();},{fid:'st-play'})),
btn('btn-ghost btn-block','NOT NOW',function(){close();},{fid:'st-later',back:true})]);
}



function adRewardBody(o,kind){
var deal=kind==='deal';
return h('div','st-body',{'data-st':'reward'},[head(null,deal?'ALL THREE BACK':'+1 MATCH TICKET',null),
ticketStrip({at:'card',fresh:deal?2:1}),
primary(btn('btn-primary btn-block',[h('span',null,{text:o.onGranted?'PLAY':'CARRY ON'}),kicon(o.onGranted?'play':'next')],function(){close('keep');if(o.onGranted)o.onGranted();},{fid:'st-play'}))]);
}





var DEAL_WAIT=15000,DEAL_POLL=300,DEAL_SETTLE=2000;
function dealSecond(b,o,ctx){
var S=St(),mine=L.card,t0=Date.now(),tm=0,done=false;
if(!mine)return;
var stop=function(){done=true;if(tm)clearTimeout(tm);tm=0;};
var half=function(why){
stop();if(L.chain===mine)L.chain=null;
if(L.card!==mine)return;

if(why==='full'||why==='owned'){swap(adRewardBody(o,'one'),mine);return;}
swap(dealHalfBody(o,why),mine);
followAds(mine,'reward-half',function(){return dealHalfBody(o,why);});
};
var go=function(){
tm=0;
if(done)return;
if(L.card!==mine){stop();return;}
var r=S.adReady('tickets2',ctx),age=Date.now()-t0;
if(r.ok){
stop();
S.watchAd('tickets2',ctx).then(function(v){
if(L.card!==mine)return;
if(v.granted||v.rewarded){L.chain=null;if(v.granted)sfx('ui_confirm');swap(adRewardBody(o,'deal'),mine);return;}
half(v.why);
},function(){half('failed');});
return;
}


var wait=r.why==='loading'||((r.why==='none'||r.why==='offline'||r.why==='neterror')&&age<DEAL_SETTLE);
if(!wait||age>=DEAL_WAIT){half(r.why);return;}
tm=setTimeout(go,DEAL_POLL);
};
busy(b,true,'ADVERT 2 OF 2\u2026');
L.chain=mine;
if(K.onGone)K.onGone(mine,stop);
go();
}


function dealHalfBody(o,why){
var S=St(),ctx={p:o.p},r=S.adReady('tickets2',ctx);
var b2=r.ok?btn('btn-secondary btn-block st-ad st-deal-next',[icon('advert'),h('span',null,{text:'ADVERT 2 OF 2: +2 TICKETS'})],function(){
watch(b2,'tickets2',function(){swap(adRewardBody(o,'deal'));},ctx);
},{fid:'st-ad2'}):null;

var said=why&& !(why==='loading'||why==='offline'||why==='neterror'||why==='none'||why==='gap'||why==='busy')?adAfter(why):null;
return h('div','st-body',{'data-st':'reward-half'},[head(null,'+1 MATCH TICKET',null),
ticketStrip({at:'card',fresh:1}),
primary(btn('btn-primary btn-block',[h('span',null,{text:o.onGranted?'PLAY':'CARRY ON'}),kicon(o.onGranted?'play':'next')],function(){close('keep');if(o.onGranted)o.onGranted();},{fid:'st-play'})),
b2,r.ok?skipB('tickets2',ctx,function(){swap(adRewardBody(o,'deal'));}):null,
said?note(said,'st-note--quiet st-adnote'):null,r.ok?null:note(adWhy(r.why,false),'st-note--quiet')]);
}

function rewardBody(big,line,onGo,label){
var play=label==='PLAY';
return h('div','st-body',null,[head(null,big,line),
primary(btn('btn-primary btn-block',[h('span',null,{text:label||'CARRY ON'}),kicon(play?'play':'next')],function(){close('keep');if(onGo)onGo();},{fid:'st-play'}))]);
}


function watch(b,placement,then,ctx){
var S=St(),mine=L.card;
busy(b,true,'THE ADVERT\u2026');
S.watchAd(placement,ctx).then(function(r){
busy(b,false);
if(L.card!==mine)return;
if(r.granted){sfx('ui_confirm');then();return;}
if(r.rewarded){then();return;}
if(r.why==='busy')return;
b.setAttribute('aria-disabled','true');b.classList.add('is-disabled');
var msg=adAfter(r.why);

var at=b.parentNode&&b.parentNode.classList&&b.parentNode.classList.contains('st-deals')?b.parentNode:b;
var n=at.parentNode&&at.parentNode.querySelector('.st-adnote');
if(!n&&at.parentNode){n=note('','st-note--quiet st-adnote');at.parentNode.insertBefore(n,at.nextSibling);}
if(n)setText(n,msg);
},function(){busy(b,false);});
}




function skipB(placement,ctx,then){
var A=TC.AdSkip,mine=L.card;
if(!A||typeof A.rewarded!=='function')return null;

var text=placement==='tickets'?function(n,g){return'+1 TICKET · '+g+' COINS';}:undefined;
return A.rewarded(placement,ctx,function(){if(L.card===mine|| !mine)then();},{cls:'btn-block st-skip',fid:'st-skip',text:text});
}


function ticketsInfo(o){
o=o||{};
var S=St();
if(!S)return null;
var T=S.tickets(undefined,o.p?{p:o.p}:undefined),op=o.p?S.opening(o.p):{free:false},full=priceOf('full'),max=T.max;
var now=h('p','st-now');

var strip=T.unlimited||op.free?null:ticketStrip({at:'card',p:o.p});
if(T.unlimited)setText(now,'The Full Game has no tickets.');
else if(op.free)setText(now,'Free until your first call-up or the end of this season.');

else if(T.n>0|| !T.refillAt)now=null;
else{now.appendChild(h('span',null,{text:'Your next ticket is free in '}));var c=h('b','num');now.appendChild(c);live(c,function(){var x=S.tickets();return x.n>0?null:mmss(x.msLeft);},function(){setText(now,'A ticket is back.');});}

var two=max===2;
an('tickets_info',o);

var rows=[['One for each match you play','Any match you play costs one ticket, from a T10 to a five-day Test. Once a match has started, finishing it never costs another.'],
[capWord(max)+' at most','Under '+numWord(max)+', one comes back free every '+everyWord(S)+', offline too.'],
['Or watch an advert',two?'Between matches only. One advert, one ticket.'
:'Between matches only. One advert, one ticket. Two adverts, all three back.'],
['Simming is free','A simmed match never uses a ticket.']];
return sheet(h('div','st-body',null,[head(null,'MATCH TICKETS',null),strip,now,
h('ul','st-rows',null,rows.map(function(r){return h('li',null,[h('b',null,{text:upper(r[0])}),h('span',null,{text:r[1]})]);})),
full&&full.offered?btn('btn-secondary btn-block st-buy',[icon('bag'),h('span',null,{text:'GET THE FULL GAME · '+full.price})],function(){shop({focus:'full',context:'tickets'});},{fid:'st-buy-full'}):null,
primary(btn('btn-ghost btn-block','GOT IT',function(){close();},{fid:'st-ok',back:true}))
]),{cls:'st-card--info',label:'Match tickets'});
}









var AD_BACK='Watching an advert between matches gives one back too.';
function ruleLine(p){
var S=St(),T=S.tickets(undefined,p?{p:p}:undefined),sp=Math.max(0,T.spare|0);
var mins=everyWord(S);
var hold=T.n+(sp?' + '+sp+' spare':'');



return'Your career runs on match tickets: each match you play costs 1. You hold '+hold+'. Under '+T.max+', one comes back free every '+mins+'. '+AD_BACK+' Simming is always free.';
}







function ruleShort(p){
var S=St(),T=S.tickets(undefined,p?{p:p}:undefined),sp=Math.max(0,T.spare|0);
var hold=T.n+(sp?' + '+sp+' spare':'');
return'1 ticket a match. You have '+hold+'. Simming is free.';
}
function startBody(o,done){
var line=ruleLine(o.p);
var go=o.onGo?primary(btn('btn-primary btn-block',[h('span',null,{text:'PLAY'}),kicon('play')],function(){close('keep');done();o.onGo();},{fid:'st-play'}))
:primary(btn('btn-primary btn-block',[h('span',null,{text:'GOT IT'}),kicon('next')],function(){close();},{fid:'st-ok'}));
return h('div','st-body',{'data-st':'tickets-start'},[head(null,'MATCH TICKETS START NOW',line),ticketStrip({at:'card',p:o.p}),go,
o.onGo?btn('btn-ghost btn-block st-later','NOT NOW',function(){close();},{fid:'st-later',back:true}):null]);
}

function ticketsStart(o){
o=o||{};
var S=St();
if(!S||S.tickets().unlimited)return null;
var fin=false,done=function(){if(fin)return;fin=true;if(o.onDone){try{o.onDone();}catch(e){}}};
var el=sheet(startBody(o,done),{cls:'st-card--info st-card--tix',label:'Match tickets start now',onClose:done});
if(el)an('tickets_start',o);
return el;
}


function gateChallenge(id,go){
var S=St();
if(!S){go();return true;}
var g=S.challengeGate(id);
if(g.ok){S.challengeStart(id);go();return true;}
retryOffer({id:id,onGo:function(){S.challengeStart(id);go();}});
return false;
}
function retryOffer(o){
o=o||{};
var S=St();
if(!S)return null;
var el=sheet(retryBody(o),{cls:'st-card--retry',label:'Another go',onClose:o.onClose});
followAds(el,'retry',function(){return retryBody(o);});
if(el)an('challenge',{id:o.id});
return el;
}


function retryBody(o){
var S=St(),g=S.challengeGate(o.id),full=priceOf('full');
if(g.ok){
return h('div','st-body',{'data-st':'retry-free'},[head(null,'ANOTHER GO?','Free retry.'),
primary(btn('btn-primary btn-block',[h('span',null,{text:'PLAY'}),kicon('play')],function(){close('keep');if(o.onGo)o.onGo();},{fid:'st-play'})),
btn('btn-ghost btn-block st-later','NOT NOW',function(){close();},{fid:'st-later',back:true})]);
}
var ready=S.adReady('challenge:'+o.id),clock=h('b','st-clock num');
var adB=ready.ok?primary(btn('btn-primary btn-block st-ad',[icon('advert'),h('span',null,{text:'WATCH AN ADVERT\u00a0· TRY NOW'})],function(){watch(adB,'challenge:'+o.id,function(){close('keep');if(o.onGo)o.onGo();});},{fid:'st-ad'})):null;
live(clock,function(){var x=S.challengeGate(o.id);return x.ok?null:mmss(x.msLeft||0);},function(){swap(retryBody(o));});
return h('div','st-body',{'data-st':'retry'},[
head(null,'ANOTHER GO?',null),
h('p','st-wait',null,[h('span',null,{text:'Next retry free in'}),clock]),
adB,
ready.ok?skipB('challenge:'+o.id,undefined,function(){close('keep');if(o.onGo)o.onGo();}):null,
ready.ok?null:note(adWhy(ready.why,true),'st-note--quiet'),
full&&full.offered?btn('btn-secondary btn-block st-buy',[icon('bag'),h('span',null,{text:'GET THE FULL GAME · '+full.price})],function(){shop({focus:'full',context:'challenge',onDone:o.onGo});},{fid:'st-buy-full'}):null,
btn('btn-ghost btn-block st-later','NOT NOW',function(){close();},{fid:'st-later',back:true})
]);
}







var GAMES3='ALL'+NBSP+'3'+NBSP+'BACK'+NBSP+'IN';

function gamesStrip(o){
o=o||{};
var S=St(),at=o.at||'hub';
if(!S||typeof S.games!=='function'||S.games().unlimited)return null;
var tap=at!=='card';
var el=h(tap?'button':'div',null,tap?{type:'button','data-fid':'st-games'}:null);
var stubs=h('span','st-stubs',{'aria-hidden':'true'}),txt=h('span','st-tix-txt'),nt=h('span','st-tix-note');
var row=[];
for(var i=0;i<S.GAMES_MAX;i++){row.push(h('i','st-stub'));stubs.appendChild(row[i]);}
appendAll(el,[stubs,txt,nt]);
var off=null;
var paint=function(){
if(!el.isConnected&&el.__painted){if(off)off();off=null;return;}
el.__painted=true;
var G=S.games(),n=G.n;
el.hidden= !!G.unlimited;
if(G.unlimited)return;
var topUp=tap&&n>0&&n<G.max;
el.className='st-tix st-tix--games st-tix--'+at+(n<=0?' is-out':topUp?' is-soon':'')+(o.cls?' '+o.cls:'');
row.forEach(function(s,k){s.className='st-stub '+(k<n?(o.fresh&&k>=n-o.fresh?'is-on is-new':'is-on'):'is-off');});
txt.innerHTML='';nt.innerHTML='';
var c=n<=0?h('b','num st-tix-clock'):null;



if(o.noClock&&n<=0)c=null;
txt.appendChild(h('small',null,{text:n>0||o.noClock?'PLAY'+NBSP+'NOW'+NBSP+'GAMES':GAMES3}));
if(n>0||o.noClock)txt.appendChild(h('b','num',{text:at==='card'?n+NBSP+'OF'+NBSP+G.max+NBSP+'LEFT':n+NBSP+'LEFT'}));
else txt.appendChild(c);
if(topUp)nt.appendChild(document.createTextNode('+3'+NBSP+'FOR'+NBSP+'AN'+NBSP+'ADVERT'));
if(c)live(c,function(){var x=S.games();return x.unlimited||x.n>0?null:mmss(x.msLeft);},paint);
el.setAttribute('aria-label',(n>0?n+' of '+G.max+' Play Now games left':'Out of Play Now games: all three back soon')+(tap?'. How Play Now games work':''));
};
off=S.on(function(){paint();});
if(K.onGone)K.onGone(el,function(){if(off)off();off=null;});
paint();
if(tap)el.addEventListener('click',function(ev){ev.stopPropagation();sfx('ui_tap');gamesInfo();});
return el;
}
function appendAll(el,kids){kids.forEach(function(k){if(k)el.appendChild(k);});return el;}

function gateGame(o,go){
var S=St();
o=o||{};
if(!S||typeof S.gameGate!=='function'){go();return true;}
var g=S.gameGate(o);
if(g.ok){S.gameStart(o);go();return true;}
gamesOffer({gate:o,onGo:go});
return false;
}
function gamesOffer(o){
o=o||{};
var S=St();
if(!S)return null;
var el=sheet(gamesBody(o),{cls:'st-card--out st-card--games',label:'Out of Play Now games',onClose:o.onClose});
followAds(el,'games',function(){return gamesBody(o);});
if(el)an('games',o);
return el;
}

function gamesGo(o){
var S=St(),gate={};
for(var k in o.gate||{})if(Object.prototype.hasOwnProperty.call(o.gate,k)&&k!=='house')gate[k]=o.gate[k];
var g=S.gameStart(gate);
close('keep');
if(g.ok&&o.onGo)o.onGo();
}
function gamesBody(o){
var S=St(),G=S.games();
if(G.n>0||G.unlimited){
return h('div','st-body',{'data-st':'games-back'},[head(null,'THREE MORE','Your three Play Now games are back.'),
primary(btn('btn-primary btn-block',[h('span',null,{text:'PLAY'}),kicon('play')],function(){gamesGo(o);},{fid:'st-play'})),
btn('btn-ghost btn-block st-later','NOT NOW',function(){close();},{fid:'st-later',back:true})]);
}
var full=priceOf('full'),ready=S.adReady('games'),clock=h('b','st-clock num');

var adB=ready.ok?primary(btn('btn-primary btn-block st-ad',[icon('advert'),h('span',null,{text:'+3 GAMES'})],function(){watch(adB,'games',function(){swap(gamesRewardBody(o));});},{fid:'st-ad'})):null;



var way=function(n,title,kids){
return h('li','st-way',null,[h('b','st-way-n num',{text:String(n),'aria-hidden':'true'}),h('div','st-way-b',null,[h('b','st-way-t',{text:title})].concat(kids))]);
};
var adWay=function(n){return way(n,'WATCH AN ADVERT',[adB,ready.ok?skipB('games',undefined,function(){swap(gamesRewardBody(o));}):null,ready.ok?null:note(gamesAdWhy(ready.why),'st-note--quiet st-way-why')]);};
var waitWay=function(n){return way(n,'WAIT',[h('p','st-wait',null,[h('span',null,{text:'All three back free in'}),clock]),note('Offline too.','st-note--quiet st-way-why')]);};
live(clock,function(){var x=S.games();return x.n>0?null:mmss(x.msLeft);},function(){swap(gamesBody(o));});
var body=h('div','st-body',{'data-st':'games'},[
head('OUT OF GAMES',null,null),
gamesStrip({at:'card',noClock:true}),
h('p','st-ways-h',{text:full&&full.offered?'THREE WAYS BACK':'TWO WAYS BACK'}),
h('ol','st-ways',null,[
ready.ok?adWay(1):waitWay(1),
ready.ok?waitWay(2):adWay(2),
full&&full.offered?way(3,'THE FULL GAME',[note('Unlimited games and no adverts.'),
btn('btn-secondary btn-block st-buy',[icon('bag'),h('span',null,{text:'GET THE FULL GAME'+NBSP+'· '+full.price})],function(){shop({focus:'full',context:'tickets',onDone:function(){gamesGo(o);}});},{fid:'st-buy-full'})]):null
]),
btn('btn-ghost btn-block st-later','MAYBE LATER',function(){close();},{fid:'st-later',back:true}),
note('Quick Match, Custom Match, World Cup and nets never count.','st-note--quiet')
]);

if(!ready.ok&&ready.why==='gap'&&ready.ms>0)setTimeout(function(){if(body.isConnected&& !body.querySelector('.st-ad.is-busy'))swap(gamesBody(o));},ready.ms+100);
return body;
}


function gamesAdWhy(why){
if(why==='offline')return'Adverts need the internet.';
if((why==='none'||why==='loading')&& !noAdsHere())return'No advert ready yet. Try again in a moment.';
return adWhy(why,false);
}

function gamesRewardBody(o){
return h('div','st-body',{'data-st':'games-reward'},[head(null,'+3 GAMES',null),
gamesStrip({at:'card',fresh:3}),
primary(btn('btn-primary btn-block',[h('span',null,{text:o.onGo?'PLAY':'CARRY ON'}),kicon(o.onGo?'play':'next')],function(){if(o.onGo)gamesGo(o);else close('keep');},{fid:'st-play'}))]);
}

function gamesInfo(){
var S=St();
if(!S||typeof S.games!=='function')return null;
var G=S.games(),full=priceOf('full'),ready=S.adReady('games');
var o={};
var adB= !G.unlimited&&G.n<G.max&&ready.ok?btn('btn-secondary btn-block st-ad',[icon('advert'),h('span',null,{text:'WATCH AN ADVERT\u00a0· +3 GAMES'})],function(){watch(adB,'games',function(){swap(gamesRewardBody(o));});},{fid:'st-ad'}):null;
var rows=[['Three free','Six Smash, Super Over, Last Over, Bowl Them Out, each Pass & Play match and each PLAY A MATCH are one game each.'],
['Challenges','Your first game of each challenge is free, and so is one Daily Challenge every day. After that, each one uses a game.'],
['Run out','All three come back free '+Math.round((S.GAMES_REFILL||30*60000)/60000)+' minutes later, offline too.'],
['Or watch an advert','One advert gives three games. Adverts need the internet.'],
['Never counted','Quick Match, Custom Match, World Cup, nets.']];
return sheet(h('div','st-body',{'data-st':'games-info'},[head(null,'PLAY NOW GAMES',null),
G.unlimited?note('The Full Game has no count.','st-note--owned'):gamesStrip({at:'card'}),
h('ul','st-rows',null,rows.map(function(r){return h('li',null,[h('b',null,{text:upper(r[0])}),h('span',null,{text:r[1]})]);})),
adB,
adB?skipB('games',undefined,function(){swap(gamesRewardBody(o));}):null,
!G.unlimited&&full&&full.offered?btn('btn-secondary btn-block st-buy',[icon('bag'),h('span',null,{text:'GET THE FULL GAME · '+full.price})],function(){shop({focus:'full',context:'tickets'});},{fid:'st-buy-full'}):null,
primary(btn('btn-ghost btn-block','GOT IT',function(){close();},{fid:'st-ok',back:true}))
]),{cls:'st-card--info',label:'Play Now games'});
}



function bonusButton(o){
var S=St();
if(!S||S.has('full'))return null;
var wrap=h('div','st-bonus'+(o.cls?' '+o.cls:''));
var off=null,done=false,t=0;
var paint=function(){
if(done)return;
var r=S.adReady(o.placement);
wrap.innerHTML='';
wrap.hidden= !r.ok&&r.why!=='gap';
if(wrap.hidden)return;
var b=btn('btn-secondary btn-block st-bonus-b',[icon('advert'),h('span',null,{text:o.label})],function(){
if(!r.ok)return;
busy(b,true,'THE ADVERT\u2026');
S.watchAd(o.placement).then(function(x){
busy(b,false);
if(x.granted||x.rewarded){done=true;wrap.innerHTML='';wrap.appendChild(h('p','st-bonus-done',{text:o.done||'Done. Thanks for watching.'}));sfx('ui_confirm');if(o.onGranted){try{o.onGranted();}catch(e){}}return;}
wrap.appendChild(note(adAfter(x.why),'st-note--quiet st-adnote'));
},function(){busy(b,false);});
},{fid:'st-bonus',disabled: !r.ok});

var sk=r.ok&&TC.AdSkip?TC.AdSkip.rewarded(o.placement,undefined,function(){
done=true;wrap.innerHTML='';wrap.appendChild(h('p','st-bonus-done',{text:'Done.'}));
if(o.onGranted){try{o.onGranted();}catch(e){}}
},{cls:'btn-block st-skip',fid:'st-bonus-skip'}):null;
appendAll(wrap,[b,sk,o.line?note(o.line,'st-note--quiet st-bonus-l'):null,r.ok?null:note(adWhy('gap'),'st-note--quiet')]);
if(!r.ok&&r.ms){clearTimeout(t);t=setTimeout(function(){if(wrap.isConnected)paint();},r.ms+100);}
};
off=S.on(function(e){if(!wrap.isConnected&&wrap.__p){if(off)off();off=null;return;}if(e.what==='ads')paint();});
if(K.onGone)K.onGone(wrap,function(){if(off)off();off=null;clearTimeout(t);});
paint();
wrap.__p=true;
return wrap;
}


function shop(o){
o=o||{};
var S=St();
if(!S)return null;

o.from=origin(o);o.checked={};
L.shopO=o;
var el=sheet(shopBody(o),{cls:'st-card--shop',label:'The shop',onClose:o.onClose,backLeft:true});
if(el)an('shop',{context:o.context,focus:o.focus});

var was=S.billingState();
if(S.billingAvailable())S.refreshPrices().then(function(changed){if((changed||S.billingState()!==was)&&L.card===el&&el.querySelector('[data-st="shop"]'))swap(shopBody(o));},function(){});
return el;
}
var THANKS={full:['THE FULL GAME IS YOURS','Every match, with no tickets and no adverts.'],
manager:['THE MANAGER CAREER IS YOURS',null],
bundle:['EVERYTHING IS YOURS','The Full Game and the Manager Career.'],
upgrade:['THE MANAGER CAREER IS YOURS',null]};




var OFFER={
full:{buy:'BUY THE FULL GAME',not:'It does not include the Manager Career.',ic:['tbat']},
manager:{buy:'BUY MANAGER CAREER',not:'Manager mode only. It does not remove match tickets.',ic:['clip']},
bundle:{buy:'BUY THE BUNDLE',not:null,ic:['tbat','clip']},
upgrade:{buy:'BUY MANAGER UPGRADE',not:null,ic:['clip']}
};
function offerOf(kind){return OFFER[kind]||{buy:'BUY',not:null,ic:[]};}
function offerMark(kind){return h('span','st-mark st-mark--'+kind,{'aria-hidden':'true'},offerOf(kind).ic.map(function(n){return icon(n);}));}
function buyText(p){return offerOf(p.kind).buy+NBSP+'· '+p.price;}




function origin(o){return o.focus==='full'||o.focus==='manager'?o.focus:o.context==='manager'?'manager':null;}
function needsCheck(o,kind){
if(!o.from||(kind!=='full'&&kind!=='manager')||kind===o.from||(o.checked&&o.checked[kind]))return false;

var S=St(),alt=null;
if(S)S.products().forEach(function(p){if(p.kind===o.from)alt=p;});
return!!(alt&&alt.offered);
}










var FAIL={
declined:{title:'THE PAYMENT DIDN\'T GO THROUGH',line:'UPI and some cards fail now and then: try again, or choose another way to pay in Google Play.',small:'Nothing was charged.',again:true},
failed:{title:'THE PAYMENT DIDN\'T GO THROUGH',line:'UPI and some cards fail now and then: try again, or choose another way to pay in Google Play.',again:true},
offline:{title:'YOU ARE OFFLINE',line:'Google Play needs the internet. Connect, then try again.',again:true},
pending:{title:'WAITING FOR THE PAYMENT',line:'Google Play is still waiting for the payment. It unlocks by itself when it clears; you don\'t need to buy again.',again:false}
};
var PRICE_NOW='The price above is now Google Play\'s price for your country. Tap BUY again.';
var NO_PRICE='Google Play has not sent its price yet. Try again in a moment.';

function offerRows(p,saving){
var not=offerOf(p.kind).not;
return[



h('div','st-offer-top',null,[h('b','st-offer-t',null,[offerMark(p.kind),h('span',null,{text:p.title})]),h('span','st-price num',{text:p.price})]),
h('ul','st-offer-lines',null,p.lines.map(function(l){return h('li',null,[h('span',null,{text:l})]);})),

not?h('p','st-offer-not',{text:not}):null,

p.kind==='bundle'&&saving?h('p','st-save num',{text:'SAVE '+saving.text}):null
];
}



function goBuy(b,p,o,back,redraw,retry){
var S=St(),mine=L.card;
if(!S||(b&&b.classList.contains('is-busy')))return;
var pay=function(){
busy(b,true,'GOOGLE PLAY\u2026');
L.lateFail=null;
S.buy(p.kind,retry?'retry':undefined).then(function(r){
busy(b,false);
if(r.ok){sfx('ui_confirm');var t=THANKS[p.kind]||THANKS.full;swap(rewardBody(t[0],t[1],o.onDone||null),mine);return;}
if(r.error==='cancelled'||L.card!==mine)return;
if(FAIL[r.error]){swap(failBody(o,p,r.error,back),mine);a11ySay(FAIL[r.error].title+'. '+FAIL[r.error].line);return;}

if(r.error==='timeout')L.lateFail=function(e){if(L.card===mine&&e.kind===p.kind&&FAIL[e.error]){swap(failBody(o,p,e.error,back),mine);a11ySay(FAIL[e.error].title+'. '+FAIL[e.error].line);}};
say(buyWord(r.error));
},function(){busy(b,false);});
};
if(p.local){pay();return;}

busy(b,true,'GOOGLE PLAY\u2026');
var after=function(){
busy(b,false);
if(L.card!==mine)return;
var np=priceOf(p.kind);
if(np&&np.local&&np.price===p.price){p=np;pay();return;}
if(np&&np.local){swap(redraw?redraw(np):back(),mine);say(PRICE_NOW);return;}
var bs=S.billingState();
say(bs==='offline'||bs==='unavailable'?buyWord(bs):NO_PRICE);
};
S.refreshPrices().then(after,after);
}


function buyCard(o,p,back){
var S=St(),saving=p.kind==='bundle'&&S&&S.bundleSaving?S.bundleSaving():null;
an('buy_card',{});
var buyB=primary(btn('btn-primary btn-block st-buyb',[offerMark(p.kind),h('span',null,{text:buyText(p)})],function(){
goBuy(buyB,p,o,back,function(np){return buyCard(o,np,back);});
},{fid:'st-card-buy'}));
return h('div','st-body st-body--buy',{'data-st':'buy-card'},[
head(null,'WHAT YOU GET',null),
h('section','st-offer st-offer--'+p.kind,null,offerRows(p,saving)),
note('A one-time purchase, paid in Google Play. No subscription.','st-note--quiet'),
buyB,
btn('btn-ghost btn-block st-later','NOT NOW',function(){swap(back());},{fid:'st-card-back'})
]);
}


function failBody(o,p,e,back){
var f=FAIL[e]||FAIL.failed,now=priceOf(p.kind)||p;
var tryB=f.again?primary(btn('btn-primary btn-block st-buyb st-tryb',[offerMark(now.kind),h('span',null,{text:'TRY AGAIN'+NBSP+'· '+now.price})],function(){
goBuy(tryB,now,o,back,function(np){return failBody(o,np,e,back);},true);
},{fid:'st-try-again'})):null;
var backB=btn((f.again?'btn-ghost':'btn-primary')+' btn-block st-later',f.again?'NOT NOW':'GOT IT',function(){swap(back());},{fid:'st-fail-back'});
if(!f.again)primary(backB);
return h('div','st-body st-body--fail',{'data-st':'buy-'+e},[
head(null,f.title,f.line),
f.small?note(f.small,'st-fail-small'):null,
h('section','st-offer st-offer--'+now.kind+' st-fail-what',null,[
h('div','st-offer-top',null,[h('b','st-offer-t',null,[offerMark(now.kind),h('span',null,{text:now.title})]),h('span','st-price num',{text:now.price})])
]),
tryB,
backB
]);
}
function shopBuy(b,p,o){goBuy(b,p,o,function(){return shopBody(o);});}
var CHECK={
manager:{title:'MANAGER CAREER ONLY',line:'This is the Manager Career only. It does not remove match tickets. Want the Full Game instead?',show:'SHOW THE FULL GAME'},
full:{title:'FULL GAME ONLY',line:'This is the Full Game only. It does not include the Manager Career. Want the Manager Career instead?',show:'SHOW THE MANAGER CAREER'}
};

function checkBody(o,p){
var c=CHECK[p.kind],alt=o.from;
an('shop_check',{kind:p.kind,context:o.context});
var showB=primary(btn('btn-primary btn-block st-chk-show',[offerMark(alt),h('span',null,{text:c.show})],function(){
o.focus=alt;
swap(shopBody(o));
var card=L.card&&L.card.querySelector('.st-offer--'+alt),b=card&&card.querySelector('.st-buyb');
try{if(card&&card.scrollIntoView)card.scrollIntoView({block:'nearest'});if(b)b.focus({preventScroll:true});}catch(e){}
},{fid:'st-chk-show'}));
var buyB=btn('btn-secondary btn-block st-buyb st-chk-buy',[offerMark(p.kind),h('span',null,{text:buyText(p)})],function(){
o.checked[p.kind]=1;
shopBuy(buyB,p,o);
},{fid:'st-chk-buy'});
return h('div','st-body st-body--check',{'data-st':'shop-check'},[head(null,c.title,c.line),showB,buyB]);
}
function shopBody(o){

var S=St(),bad=tampered(),web= !S.billingAvailable()||bad,E=S.entitlements(),play=web?null:playWord();

var webLabel=bad?null:web?(apple()?'NOT OPEN YET':'AVAILABLE IN THE APP'):null;

var list=S.offerFor(o.context||'shop');
S.offerFor('shop').forEach(function(p){if(!list.some(function(x){return x.kind===p.kind;}))list.push(p);});
var owned=[],saving=S.bundleSaving?S.bundleSaving():null;
if(E.full)owned.push('THE FULL GAME');
if(E.manager)owned.push('THE MANAGER CAREER');
var cards=list.map(function(p){
var focus=o.focus===p.kind||(!o.focus&&p===list[0]);
var buyB=btn((focus&& !web?'btn-primary':'btn-secondary')+' btn-block st-buyb',[webLabel?null:offerMark(p.kind),h('span',null,{text:webLabel||buyText(p)})],function(){
if(needsCheck(o,p.kind)){swap(checkBody(o,p));return;}
shopBuy(buyB,p,o);
},{fid:'st-buy-'+p.kind,disabled:web,onDisabled:function(){say(bad?TAMPERED:webBuyWord());}});
if(focus&& !web)primary(buyB);
return h('section','st-offer st-offer--'+p.kind+(focus?' is-focus':''),null,offerRows(p,saving).concat([buyB]));
});


var small='One-time purchases. No subscriptions.'+(!E.founders&& !owned.length&&TC.Grounds?' Every purchase includes the 3 premium grounds.':'');
return h('div','st-body',{'data-st':'shop'},[
head(null,'THE SHOP',null),


h('div','st-scroll',{'data-scroll':'shop'},[


!o.context||o.context==='shop'||o.context==='settings'?coinsRow():null,
E.founders?note('Everything is yours. Thank you, founder.','st-note--owned'):owned.length?note('YOU OWN '+owned.join(' AND ')+'.','st-note--owned'):null,
cards.length?h('div','st-offers',null,cards):note('You own everything.','st-note--owned'),
cards.length?note(small,'st-note--quiet st-grounds'):null,
bad?note(TAMPERED,'st-note--quiet st-play'):play?note(play,'st-note--quiet st-play'):null
]),
h('div','st-foot',null,[
bad?btn('btn-ghost st-restore st-getplay',[icon('bag'),h('span',null,{text:'GET IT ON GOOGLE PLAY'})],function(){S.openStore();},{fid:'st-getplay'})
:btn('btn-ghost st-restore',[icon('restore'),h('span',null,{text:'RESTORE PURCHASES'})],function(){restore();},{fid:'st-restore',disabled:web,onDisabled:function(){say(webRestoreWord());}}),

S.privacyRequired()?btn('btn-ghost st-privacy','PRIVACY OPTIONS',function(){privacy();},{fid:'st-privacy'}):null,
btn('btn-ghost st-later','CLOSE',function(){close();},{fid:'st-close',back:true})
])
]);
}
function coinsRow(){var C=TC.CoinsUI;try{return C&&typeof C.shopRow==='function'?C.shopRow():null;}catch(e){return null;}}

function privacy(){
var S=St();
if(!S)return;
S.showPrivacy().then(function(r){if(!r.ok)say(r.error==='offline'?'The privacy options need the internet. Try again when you are online.':'The privacy options would not open just now. Try again in a moment.');});
}

function landed(kinds){
if(!kinds|| !kinds.length)return;
var text='Google Play has finished: '+kindsWord(kinds)+(kinds.length>1?' are':' is')+' yours.';
if(L.card&&L.card.querySelector('.st-card--shop')){swap(shopBody(L.shopO||{}));say(text);return;}
if(L.card){say(text);return;}
toast(text.charAt(0).toUpperCase()+text.slice(1));
}

function restore(then){
var S=St();
if(!S)return;
S.restore().then(function(r){
if(r.ok&&L.card&&L.card.querySelector('.st-card--shop'))swap(shopBody(L.shopO||{}));
if(!r.ok)say(restoreWord(r.error));
else say(r.restored.length?'Restored: '+kindsWord(r.restored)+'.':'Nothing new to restore on this account. Everything you own is here.');
if(typeof then==='function'){try{then(r);}catch(e){}}
});
}







function managerGate(o){
o=o||{};
var S=St();
if(!S)return null;

if(o.ctx&&S.managerAdUnlock){
var g0=S.managerAdUnlock(o.ctx);
if(g0&&g0.ok&&g0.adOpen){an('manager',{opened:'ads'});return sheet(mgOpenBody(o),{cls:'st-card--gate',label:'The season is unlocked',onClose:o.onClose});}
}
an('manager',{});
var el=sheet(mgGateBody(o,null),{cls:'st-card--gate',label:o.elsewhere?'No free season in this career':'The starter season is over',onClose:o.onClose});

if(el&&S.billingAvailable())S.refreshPrices().then(function(changed){if(changed&&L.card===el&&el.querySelector('[data-st="mgate"]')&& !el.querySelector('.is-busy'))swap(mgGateBody(o,null),el);},function(){});
return el;
}

var GATE_QA={gate:{},'gate-noplay':{},'gate-upgrade':{full:true},'gate-ads2':{full:true,ads:2},'gate-ads2-free':{ads:2},
'gate-retry':{full:true,retry:true},'gate-open':{full:true,ads:3},
'buy-card':{card:'manager'},'buy-card-bundle':{card:'bundle'},'buy-card-upgrade':{full:true,card:'upgrade'},
'buy-card-declined':{card:'manager',fail:'declined'}};

function mgOpenBody(o){
var S=St(),need=S&&S.MGR_ADS>0?S.MGR_ADS:3;
return rewardBody('SEASON UNLOCKED','Your adverts unlocked this season. Next season needs '+need+' more.',o.onDone||null);
}

function mgDots(n,need){
var out=[];
for(var i=0;i<need;i++)out.push(h('i','st-dot'+(i<n?' is-on':''),{'aria-hidden':'true'}));
return h('span','st-dots',{role:'img','aria-label':n+' of '+need+' adverts watched'},out);
}

function mgGateBody(o,failed){
var S=St(),web= !S.billingAvailable(),list=S.offerFor('manager'),m=S.manager(),mine=null;
var g=o.ctx?S.managerGate(o.ctx):{ads:m.ads,need:m.need};
var need=g.need||S.MGR_ADS||3,n=Math.min(need,g.ads||0),full=S.has('full');
var previewB=o.onPreview&& !m.preview?btn('btn-ghost btn-block st-preview',[kicon('star'),h('span',null,{text:'THE AUCTION PREVIEW'})],function(){close('keep');o.onPreview();},{fid:'st-preview'}):null;

var adB=btn('btn-primary btn-block st-ad st-mgad',[kicon('play'),h('span',null,{text:failed?'RETRY':'WATCH AN ADVERT'})],function(){
if(adB.classList.contains('is-busy'))return;
if(noAdsHere()){say(adWhy('none',false));return;}
mine=L.card;
busy(adB,true,'THE ADVERT\u2026');
S.watchAd('mgrads').then(function(r){
busy(adB,false);
if(L.card!==mine)return;
if(r&&r.why==='busy')return;
if(r&&(r.granted||r.rewarded)){
sfx('ui_confirm');
var g2=o.ctx?S.managerAdUnlock(o.ctx):null;
swap(g2&&g2.ok?mgOpenBody(o):mgGateBody(o,null),mine);
return;
}
swap(mgGateBody(o,adAfter(r&&r.why)),mine);
},function(){busy(adB,false);if(L.card===mine)swap(mgGateBody(o,adAfter('failed')),mine);});
},{fid:'st-mgad',label:(failed?'Retry: advert ':'Watch advert ')+Math.min(need,n+1)+' of '+need});
primary(adB);
var offers=list.map(function(p){


var b=btn('btn-secondary btn-block st-buyb',[offerMark(p.kind),h('span',null,{text:buyText(p)})],function(){
swap(buyCard(o,p,function(){return mgGateBody(o,null);}));
},{fid:'st-buy-'+p.kind,disabled:web,onDisabled:function(){say(webBuyWord());}});
return b;
});



var own=full?'You own the Full Game. The Manager Career is a separate unlock, and it removes these adverts.'
:'The Manager Career is this mode only. It is not the Full Game.';
return h('div','st-body',{'data-st':'mgate'},[


o.elsewhere?head('FREE SEASON USED','IT WENT TO ANOTHER CAREER',
o.freeOpen&&o.freeName?'A phone has one free first season. '+o.freeName+'\u2019s career has it, and it is still going. Play that one for free, or watch '+need+' adverts a season to play this one.'
:'A phone has one free first season, and another Manager career on this phone used it. Watch '+need+' adverts a season to play this one.')

:head(!o.ctx||(g.career===o.ctx.career&&o.ctx.season===g.season+1)?'STARTER SEASON DONE':null,'THE BOARD WANTS TO SEE YOU','Watch '+need+' adverts to play the next season. Or buy the Manager Career once: every season, no adverts.'),
own?note(own,full?'st-note--owned st-mgown':'st-mgown st-mgnot'):null,
h('div','st-mgmeter',null,[mgDots(n,need),h('b','num',{text:n+' OF '+need})]),
adB,
noAdsHere()?null:skipB('mgrads',undefined,function(){var g2=o.ctx?S.managerAdUnlock(o.ctx):null;swap(g2&&g2.ok?mgOpenBody(o):mgGateBody(o,null));}),
failed?note(failed,'st-note--quiet st-adnote'):noAdsHere()?note(adWhy('none',false),'st-note--quiet st-adnote'):null,
h('div','st-offers st-offers--row',null,offers),
web?note(webBuyWord(),'st-note--quiet'):note(playWord()||'Your career is saved.','st-note--quiet'),
previewB,
h('div','st-foot',null,[
btn('btn-ghost st-restore',[icon('restore'),h('span',null,{text:'RESTORE'})],function(){restore(function(){if(S.has('manager')){close('keep');if(o.onDone)o.onDone();}});},{fid:'st-restore',disabled:web,onDisabled:function(){say(webRestoreWord());}}),
btn('btn-ghost st-later','MAYBE LATER',function(){close();},{fid:'st-later',back:true})
])
]);
}


function mockAd(placement){
var Pr=window.Promise;
return new Pr(function(resolve){
var n=3,done=false,t=0;
var count=h('b','st-mock-n num',{text:String(n)});
var finish=function(rewarded){if(done)return;done=true;clearInterval(t);if(el.parentNode)el.parentNode.removeChild(el);resolve({rewarded:rewarded});};
var take=btn('btn-primary st-mock-take','CLOSE: REWARD',function(){finish(true);},{fid:'st-mock-take',disabled:true});
var el=h('div','st-mock',{role:'dialog','aria-label':'An advert (QA)'},h('div','st-mock-card',null,[
h('small',null,{text:'AN ADVERT · '+upper(String(placement||''))}),h('p',null,{text:'A pretend one, for QA. Imagine a fizzy drink.'}),count,take,
btn('btn-ghost st-mock-skip','SKIP (NO REWARD)',function(){finish(false);},{fid:'st-mock-skip'})]));
layer().appendChild(el);
t=setInterval(function(){n-=1;setText(count,String(Math.max(0,n)));if(n<=0){clearInterval(t);take.removeAttribute('aria-disabled');take.classList.remove('is-disabled');}},700);
SU._mockFinish=finish;
});
}


function qa(state){
var S=St(),Pr=window.Promise;
if(!S||window.TC_RELEASE||(!window.__oa&& !TC.DEBUG))return Pr.resolve('SKIP: QA states need ?debug (or the overlap audit), never a release build');

if(L.el&&L.el.querySelector('.st-mock')&&SU._mockFinish)SU._mockFinish(false);
close(true);
S._reset();
var mock=S.mockBridge||(TC.Store&&TC.Store.mockBridge);
var INR={tonk_full_game:'\u20b9199.00',tonk_manager_career:'\u20b9299.00',tonk_bundle:'\u20b9329.00',tonk_manager_upgrade:'\u20b9149.00'};
var webQ=state==='shop-web';

var adState=state==='out-loading'?'loading':state==='out-offline'||state==='retry-offline'?'offline':state==='out-neterror'?'neterror':null;
var billState=state==='shop-noplay'||state==='gate-noplay'?'unavailable':state==='shop-offline'?'offline':null;
S._setBridge(mock({fill:state!=='out-noad',adState:adState,billing: !webQ,billingState:billState,privacy:state==='shop-privacy',integrity:state==='shop-resigned'?'resigned':null,
prices:billState?{}:state==='shop-inr'?INR
:{tonk_full_game:'$5.99',tonk_manager_career:'$7.99',tonk_bundle:'$9.99',tonk_manager_upgrade:'$4.99'}}));
var p={id:'qa-player',season:3,callups:[],callupEver:{'domestic:-':1}};
if(state.indexOf('games')===0){


var gm=state==='games-noad'?mock({fill:false,billing:true,prices:{tonk_full_game:'$5.99'}}):state==='games-offline'?mock({adState:'offline',billing:true,prices:{tonk_full_game:'$5.99'}}):
state==='games-loading'?mock({adState:'loading',billing:true,prices:{tonk_full_game:'$5.99'}}):null;
if(gm)S._setBridge(gm);
if(state==='games-reward'){S._setGames(3);sheet(gamesRewardBody({onGo:function(){}}),{cls:'st-card--out st-card--games',label:'An advert paid out'});return new Pr(function(res){later(function(){res('store '+state);},1300);});}
if(state==='games-back'){S._setGames(3);sheet(gamesBody({onGo:function(){}}),{cls:'st-card--out st-card--games',label:'Three more'});}
else if(state==='games-info'){S._setGames(1);gamesInfo();}
else if(state==='games-strip'){
S._setGames(2);
var grow=function(t,el){return h('div','st-qa-row st-qa-row--strip',null,[h('small',null,{text:t}),el]);};
var gbox=h('div','st-body st-qa-box',null,[head(null,'PLAY NOW GAMES',null),grow('THE HUB',gamesStrip({at:'hub'})),grow('THE CARDS',gamesStrip({at:'card'}))]);
sheet(gbox,{cls:'st-card--qa',label:'Play Now games'});
}
else{S._setGames(0,24*60*1000+13*1000);gamesOffer({gate:{mode:'sixsmash'},onGo:function(){}});}
return new Pr(function(res){later(function(){res('store '+state);},400);});
}
if(state==='reward'||state==='reward-deal'){

if(state==='reward-deal')S._setTickets(3);else S._setTickets(1,24*60*1000+13*1000);
sheet(adRewardBody({onGranted:function(){}},state==='reward-deal'?'deal':'one'),{cls:'st-card--out',label:'An advert paid out'});
return new Pr(function(res){later(function(){res('store '+state);},1300);});
}
if(state==='out-deal'){

S._setTickets(1,24*60*1000+13*1000);if(S._setDeal)S._setDeal(1);
sheet(dealHalfBody({onGranted:function(){}}),{cls:'st-card--out',label:'An advert paid out'});
return new Pr(function(res){later(function(){res('store '+state);},1300);});
}
if(state==='out-deal-wait'||state==='out-deal-skip'||state==='out-deal-two'){


var calls=0,qb=mock({billing:true,prices:{tonk_full_game:'$5.99'},ad:function(){
calls+=1;
if(state==='out-deal-wait'&&calls===1)qb.o.adState='loading';
return Pr.resolve(calls===1||state==='out-deal-two'?{rewarded:true}:{rewarded:false,error:'skipped'});
}});
S._setBridge(qb);
S._setTickets(0,24*60*1000+13*1000);
var noop0=function(){};
outOfMatches({p:p,onGranted:noop0,onSim:noop0,onSimTo:noop0});
var qd=L.card&&L.card.querySelector('[data-fid="st-ad2"]');
if(qd)qd.click();
return new Pr(function(res){later(function(){res('store '+state);},1300);});
}
if(state==='chip'||state==='chip-out'||state==='chip-last'||state==='chip-soon'||state==='chip-spare'){



if(state==='chip')S._setTickets(2);else if(state==='chip-last')S._setTickets(1);else if(state==='chip-soon')S._setTickets(1,24*60*1000+13*1000);
else if(state==='chip-spare')S._setTickets(3,undefined,1);
else S._setTickets(0,24*60*1000+13*1000);
var qrow=function(t,el){return h('div','st-qa-row st-qa-row--strip',null,[h('small',null,{text:t}),el]);};
var box=h('div','st-body st-qa-box',null,[head(null,'THE TICKET STRIP',null),
state==='chip'?qrow('A NEW CAREER',ticketStrip({p:{id:'qa-new',season:1}})):null,
qrow('THE HUB',ticketStrip({p:p})),
qrow('MATCH DAY',ticketStrip({p:p,key:'qa-player:3:qa',at:'match'})),
qrow('THE MATCH REPORT',ticketStrip({p:p,at:'after'}))]);
sheet(box,{cls:'st-card--qa',label:'The ticket strip'});
return new Pr(function(res){later(function(){res('store '+state);},260);});
}
if(state==='chip-gentle'||state==='chip-gentle-out'){

var gp={id:'qa-gentle',season:3,difficulty:'rookie',callups:[],callupEver:{'domestic:-':1}};
S._setHand(2);
if(state==='chip-gentle')S._setTickets(2);else S._setTickets(0,24*60*1000+13*1000);
var grow2=function(t,el){return h('div','st-qa-row st-qa-row--strip',null,[h('small',null,{text:t}),el]);};
var gbox2=h('div','st-body st-qa-box',null,[head(null,'GENTLE: TWO TICKETS',null),
grow2('THE HUB',ticketStrip({p:gp})),
grow2('MATCH DAY',ticketStrip({p:gp,key:'qa-gentle:3:qa',at:'match'})),
grow2('THE CARDS',ticketStrip({p:gp,at:'card'})),
grow2('THE MATCH REPORT',ticketStrip({p:gp,at:'after'}))]);
sheet(gbox2,{cls:'st-card--qa',label:'The ticket strip on GENTLE'});
return new Pr(function(res){later(function(){res('store '+state);},260);});
}
if(state.indexOf('tickets-start')===0){

var gentle=state==='tickets-start-gentle';
var fp={id:'qa-first',season:2,school:{ref:'sch:qa',name:'QA School'},difficulty:gentle?'rookie':'medium',callups:[],callupEver:{}};
if(gentle)S._setHand(2);
S._setTickets(gentle?2:3,undefined,state==='tickets-start-spare'?2:0);
ticketsStart({p:fp,onGo:state==='tickets-start-play'?function(){}:undefined,onDone:function(){}});
return new Pr(function(res){later(function(){res('store '+state);},400);});
}

var noop=function(){};
if(state==='out'||state==='out-noad'||state==='out-loading'||state==='out-offline'||state==='out-neterror'){S._setTickets(0,24*60*1000+13*1000);outOfMatches({p:p,onGranted:noop,onSim:noop,onSimTo:noop});}
else if(state==='out-backyard'){S._setTickets(0,24*60*1000+13*1000);outOfMatches({p:{id:'qa-player',season:3,difficulty:'rookie'},onGranted:noop,onSim:noop,onSimTo:noop});}
else if(state==='out-ready'){S._setTickets(0,1);later(function(){},0);outOfMatches({onGranted:function(){}});}
else if(state==='info'){S._setTickets(2);ticketsInfo({p:p});}
else if(state==='shop'||state==='shop-inr'||state==='shop-web'||state==='shop-noplay'||state==='shop-offline'||state==='shop-privacy'||state==='shop-resigned')shop({});
else if(state==='shop-full'){S._grant(['full']);shop({});}


else if(state==='shop-tickets')shop({context:'tickets',focus:'full'});
else if(state==='shop-manager')shop({context:'manager'});
else if(state==='shop-check'||state==='shop-check-full'){
shop(state==='shop-check'?{context:'tickets',focus:'full'}:{context:'manager'});
var cq=L.card&&L.card.querySelector('[data-fid="st-buy-'+(state==='shop-check'?'manager':'full')+'"]');
if(cq)cq.click();
}
else if(/^(shop|buy)-(declined|failed|pending|offline)$/.test(state)){


var fq=state.replace(/^(shop|buy)-/,''),fo={context:'tickets',focus:'full'};
S._setBridge(mock({purchase:fq,prices:INR}));
shop(fo);
later(function(){var bq=L.card&&L.card.querySelector('[data-fid="st-buy-full"]');if(bq)bq.click();},60);
}
else if(state==='shop-price'){


var slow=mock({prices:INR}),q0=slow.billing.query,held=null;
slow.billing.query=function(ids){return new Pr(function(res){held=function(){q0(ids).then(res);};});};
S._setBridge(slow);
shop({context:'tickets',focus:'full'});
slow.billing.query=q0;
var pq=L.card&&L.card.querySelector('[data-fid="st-buy-full"]');
if(pq)pq.click();
if(held)held();
}
else if(GATE_QA[state]){


var gq=GATE_QA[state],qctx={career:'qa-mgr',season:2};
if(gq.card)S._setBridge(mock({purchase:gq.fail||'cancelled',prices:INR}));
if(gq.ads)S._setBridge(mock({billing:true,pending:[1,2,3].slice(0,gq.ads).map(function(k){return{nonce:'qa'+k,placement:'mgrads',at:1};}),
prices:{tonk_full_game:'$5.99',tonk_manager_career:'$7.99',tonk_bundle:'$9.99',tonk_manager_upgrade:'$4.99'}}));
if(gq.full)S._grant(['full']);
for(var i=0;i<6;i++)S.managerUse('qa:'+i,{career:qctx.career,season:1});
S.manager(qctx);
if(gq.ads)S.drainRewards();
var qo={onPreview:function(){},onDone:function(){},ctx:qctx};
managerGate(qo);
if(gq.retry)swap(mgGateBody(qo,adAfter('show_failed')));


if(gq.card)later(function(){
var wq=L.card&&L.card.querySelector('[data-fid="st-buy-'+gq.card+'"]');
if(wq)wq.click();
var cb=gq.fail&&L.card&&L.card.querySelector('[data-fid="st-card-buy"]');
if(cb)cb.click();
},60);
}
else if(state==='retry'||state==='retry-offline'){S.challengeStart('scn-qa');retryOffer({id:'scn-qa',onGo:function(){}});}
else if(state==='retry-free'){S._chWait('scn-qa',0);retryOffer({id:'scn-qa',onGo:function(){}});}
else if(state==='landed'){shop({});S._grant(['full']);landed(['full']);}
else if(state==='thanks'){shop({});swap(rewardBody(THANKS.full[0],THANKS.full[1],null));}
else if(state==='mockad'){mockAd('tickets');}
else return Pr.resolve('SKIP: unknown state '+state);

var foot={'shop-noplay':1,'shop-offline':1,'shop-privacy':1,'shop-price':1,landed:1,'gate-noplay':1,'shop-resigned':1};
return new Pr(function(res){
later(function(){
var c=foot[state]&&L.card&&L.card.querySelector('.st-card');
if(c)c.scrollTop=c.scrollHeight;
res('store '+state);
},260);
});
}

SU.ticketStrip=ticketStrip;
SU.ticketChip=function(o){return ticketStrip(o);};
SU.gateCareer=gateCareer;
SU.outOfMatches=outOfMatches;
SU.clockTime=clockTime;
SU.houseLine=houseLine;
SU.rainLine=rainLine;
SU.idleLine=idleLine;
SU.lastWord=lastWord;
SU.ticketsInfo=ticketsInfo;
SU.ticketsStart=ticketsStart;

SU.ticketsRule=function(p){var S=St();if(!S||S.tickets().unlimited)return null;return{title:'MATCH TICKETS START NOW',line:ruleShort(p),full:ruleLine(p)};};
SU.gateChallenge=gateChallenge;
SU.gamesStrip=gamesStrip;
SU.gateGame=gateGame;
SU.gamesOffer=gamesOffer;
SU.gamesInfo=gamesInfo;
SU.bonusButton=bonusButton;
SU.retryOffer=retryOffer;
SU.shop=shop;
SU.managerGate=managerGate;
SU.restore=restore;
SU.privacy=privacy;
SU.landed=landed;
SU.mockAd=mockAd;

SU._shown=function(){return L.card?L.shown||null:null;};
SU.isOpen=function(){return!!L.card|| !!(L.el&&L.el.querySelector('.st-mock'));};
SU.close=function(){return close();};

SU.back=function(){
if(L.el&&L.el.querySelector('.st-mock')&&SU._mockFinish){SU._mockFinish(false);L.backAt=Date.now();return true;}
var r=close();
if(r)L.backAt=Date.now();
return r;
};


SU.backFirst=function(){
if(SU.isOpen()){SU.back();return true;}
return!!(L.backAt&&Date.now()-L.backAt<80);
};
SU._qa=qa;


SU.kit={sheet:sheet,close:close,swap:swap,head:head,note:note,primary:primary,busy:busy,icon:icon,adWhy:adWhy,adAfter:adAfter,watch:watch,
isOpen:function(){return!!L.card;},cardEl:function(){return L.card;}};



function lateWord(pl){
pl=String(pl||'');
if(pl==='tickets'||pl==='tickets2')return'Your advert\'s reward came through: match tickets added.';
if(pl==='games')return'Your advert\'s reward came through: three more games.';
if(pl==='streak')return'Your advert\'s reward came through: it counts towards your streak.';
if(pl.indexOf('challenge:')===0)return'Your advert\'s reward came through: another try.';
if(pl==='lane')return'Your advert\'s reward came through: another round in the lane.';
return'Your advert\'s reward came through.';
}
SU.lateWord=lateWord;
(function(){
var S=St();
if(!S||typeof S.on!=='function')return;
S.on(function(e){if(e&&e.what==='ad_late'&& !inPlay())toast(lateWord(e.placement));});

S.on(function(e){if(e&&e.what==='buy_late'&&L.lateFail){var f=L.lateFail;L.lateFail=null;if(!inPlay())f(e);}});
})();
TC.StoreUI=SU;
})(window.TC=window.TC||{});
