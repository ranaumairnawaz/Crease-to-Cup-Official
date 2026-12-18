













































(function(TC){
'use strict';
var T={};
var KEY='tonk.mgr.tour.v1';
var MODES=['none','on','skip','off'];
var NAME='Pat Clipboard',ROLE='ASSISTANT MANAGER';

var LOOK={skin:'#D7A27A',hair:'bob',hairColor:'#5A4636',brows:'thin',headShape:'round',build:'average',
eyes:{size:1,lid:0.58,pupil:0.25,bloodshot:0,bags:0.5},facialHair:'none',glasses:'round',headwear:'none',mouth:'smirk'};
var KIT={shirt:'#14264A',trousers:'#0B1733',accent:'#C8F03C'};
var HELP_SVG='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2.4"/>'+
'<path d="M9.2 9.3a2.9 2.9 0 115 2c-.9.8-2.2 1.4-2.2 3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="17.6" r="1.4" fill="currentColor"/></svg>';
var CHEV_SVG='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8.5 4.5l7.5 7.5-7.5 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';


function Mui(){return TC.ManagerUI||null;}
function Kit(){var P=TC.ProUI;return P&&P.kit?P.kit:null;}
function Ctr(){var C=TC.ManagerCentre;return C&&typeof C.isOpen==='function'?C:null;}
function Flow(){return TC.ManagerFlow||null;}
function isNum(v){return typeof v==='number'&&isFinite(v);}
function str(v){return v===null||v===undefined?'':String(v);}
function arr(v){return Array.isArray(v)?v:[];}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function warn(msg,e){try{if(window.console)console.warn('[TC.ManagerTour] '+msg,e||'');}catch(x){}}
function safe(fn,d){try{var v=fn();return v===undefined?d:v;}catch(e){warn('call',e);return d;}}
function later(fn,ms){return setTimeout(function(){try{fn();}catch(e){warn('timer',e);}},ms||0);}
function raf(fn){return(window.requestAnimationFrame||function(f){return setTimeout(f,16);})(function(){try{fn();}catch(e){warn('frame',e);}});}
function rm(){
try{var de=document.documentElement;if(de&&de.classList&&de.classList.contains('tc-rm'))return true;}catch(e){}
var K=Kit();
return!!(K&&typeof K.reducedMotion==='function'&&safe(function(){return K.reducedMotion();},false));
}
function upper(s){return str(s).toUpperCase();}

function h(tag,cls,a,kids){
var e=document.createElement(tag);
if(cls)e.className=cls;
if(a){
for(var k in a){
if(!Object.prototype.hasOwnProperty.call(a,k))continue;
var v=a[k];
if(v===null||v===undefined||v===false)continue;
if(k==='text')e.textContent=String(v);
else if(k==='html')e.innerHTML=String(v);
else if(k==='on'){for(var ev in v)if(Object.prototype.hasOwnProperty.call(v,ev))e.addEventListener(ev,v[ev]);}
else e.setAttribute(k,v===true?'':String(v));
}
}
(Array.isArray(kids)?kids:kids?[kids]:[]).forEach(function(c){
if(c===null||c===undefined||c===false)return;
e.appendChild(typeof c==='string'?document.createTextNode(c):c);
});
return e;
}
function button(cls,kids,onTap,attrs){
var b=h('button','btn '+cls,attrs||null,kids);
b.setAttribute('type','button');
b.setAttribute('data-noskip','');
b.addEventListener('click',function(ev){ev.stopPropagation();try{onTap(ev);}catch(e){warn('tap',e);}});
return b;
}
function sfx(name){try{if(TC.Audio&&typeof TC.Audio.play==='function')TC.Audio.play(name,{volume:0.5});}catch(e){}}


var Q={on:null,force:null,local:null,cBalls: -1,cAt:0,runs:{}};
function params(){return TC.Params||{};}
function enabled(){
if(Q.on!==null)return Q.on;
var P=params();
if(P.tour==='1')return true;
if(P.tour==='0')return false;
if(typeof process==='object'&&process&&process.versions&&process.versions.node)return false;
if(window.__oa||P.tutorial==='0'||P.qa!==undefined||P.autoplay!==undefined||P.mgrShow!==undefined||P.mgrCentre!==undefined||P.soak!==undefined)return false;
return true;
}


var STORE=null;
function store(){
if(STORE)return STORE;
var v=null;
try{v=JSON.parse(window.localStorage.getItem(KEY)||'null');}catch(e){v=null;}
if(!v||typeof v!=='object'||v.v!==1)v={v:1,mode:'none',seen:{},offer:0,hold:0};
if(!v.seen||typeof v.seen!=='object')v.seen={};
if(MODES.indexOf(v.mode)<0)v.mode='none';
v.offer=v.offer?1:0;
v.hold=v.hold?1:0;
STORE=v;
return v;
}
function persist(){try{window.localStorage.setItem(KEY,JSON.stringify(store()));}catch(e){}}
function seen(id){return store().seen[id]===1;}
function markSeen(id){var st=store();if(st.seen[id]!==1){st.seen[id]=1;persist();}}


var STEPS=[],AREAS=[],AREA={},SEQ=0;
T.step=function(o){
if(!o|| !o.id|| !o.screen|| !o.text)return false;
for(var i=STEPS.length-1;i>=0;i--)if(STEPS[i].id===o.id)STEPS.splice(i,1);
SEQ++;
STEPS.push({id:String(o.id),screen:String(o.screen),area:String(o.area||o.screen),text:String(o.text),target:o.target||null,
when:typeof o.when==='function'?o.when:null,sheet:o.sheet||null,gap:isNum(o.gap)?o.gap:(o.sheet?0:1),
feature:typeof o.feature==='function'?o.feature:null,msheet:o.msheet?String(o.msheet):null,order:isNum(o.order)?o.order:SEQ*10,seq:SEQ});
STEPS.sort(function(a,b){return a.order-b.order||a.seq-b.seq;});
return true;
};
T.area=function(id,o){
if(!id|| !o)return false;
var a=AREA[id];
if(!a){a=AREA[id]={id:String(id),title:'',screens:[],numbers:[],order:AREAS.length*10};AREAS.push(a);}
if(o.title)a.title=String(o.title);
if(o.screens)a.screens=arr(o.screens).map(String);
if(o.numbers)a.numbers=arr(o.numbers).map(String);
if(o.extra)a.extra=arr(o.extra).map(String);
if(isNum(o.order))a.order=o.order;
if(o.howto===false)a.howto=false;
if(typeof o.feature==='function')a.feature=o.feature;
AREAS.sort(function(x,y){return x.order-y.order;});
return true;
};
T.steps=function(screen){return STEPS.filter(function(s){return!screen||s.screen===screen;}).map(function(s){return s.id;});};
function stepById(id){for(var i=0;i<STEPS.length;i++)if(STEPS[i].id===id)return STEPS[i];return null;}
function areaSteps(id){return STEPS.filter(function(s){return s.area===id;});}
function areaFor(screen){for(var i=0;i<AREAS.length;i++)if(AREAS[i].screens.indexOf(screen)>=0)return AREAS[i];return null;}


function visible(el){
if(!el|| !el.getBoundingClientRect)return false;
if(document.body&&typeof document.body.contains==='function'&& !document.body.contains(el))return false;
var r=el.getBoundingClientRect();
if(!(r.width>2&&r.height>2))return false;
var cs=window.getComputedStyle?window.getComputedStyle(el):null;
return!(cs&&(cs.visibility==='hidden'||cs.display==='none'));
}
function firstVisible(root,sel){
if(!root|| !root.querySelectorAll)return null;
var list=root.querySelectorAll(sel);
for(var i=0;i<list.length;i++)if(visible(list[i]))return list[i];
return null;
}

function targetOf(step,root,ctx){
var t=step.target,out=[];
if(!t|| !root)return null;
if(typeof t==='function'){
var v=safe(function(){return t(root,ctx||{});},null);
arr(Array.isArray(v)?v:v?[v]:[]).forEach(function(e){if(visible(e))out.push(e);});
}else(Array.isArray(t)?t:[t]).forEach(function(sel){var e=firstVisible(root,sel);if(e)out.push(e);});
return out.length?out:null;
}

function cardNamed(root,name){
if(!root|| !root.querySelectorAll)return null;
var list=root.querySelectorAll('section.mg-card');
for(var i=0;i<list.length;i++)if(upper(list[i].getAttribute('aria-label'))===upper(name)&&visible(list[i]))return list[i];
return null;
}

function headOf(card,rowSel){
if(!card)return null;
var out=[],cap=card.querySelector('.mg-cap'),row=firstVisible(card,rowSel);
if(cap&&visible(cap))out.push(cap);
if(row)out.push(row);
return out.length?out:card;
}

function sheetButton(root,re){
var sh=root&&root.querySelector?root.querySelector('.mmc-sheet:not([hidden]) .mmc-panel'):null;
if(!sh)return null;
var list=sh.querySelectorAll('button');
for(var i=0;i<list.length;i++)if(re.test(str(list[i].textContent).replace(/\s+/g,' ').trim())&&visible(list[i]))return list[i];
return null;
}


function centreState(){var C=Ctr();return C&&C.isOpen()?safe(function(){return C.state();},null):null;}
function centreRoot(){return document.getElementById('tc-mmc');}
function centreCtx(){
var s=centreState(),mm=safe(function(){var F=Flow();return F&&typeof F.liveMatch==='function'?F.liveMatch():null;},null);
var fm=mm&&mm.fm,inn=fm&&fm.innings?fm.innings[fm.current]:null,balls=0,bat=true;
if(fm&&fm.innings){fm.innings.forEach(function(i){if(i)balls+=i.balls|0;});bat= !!inn&&inn.battingSide===(mm.side||'A');}
else{

var C=Ctr(),list=C&&C.debug&&typeof C.debug.innings==='function'?safe(function(){return C.debug.innings();},[]):[];
arr(list).forEach(function(i){balls+=i.balls|0;});
var last=arr(list)[arr(list).length-1];
bat= !last||last.side==='A';
}
return{screen:'centre',root:centreRoot(),centre:s,bat:bat,bowl: !bat,balls:balls,live: !!(s&&s.open&& !s.result)};
}

function blocked(screen){
if(!enabled())return'off';
if(document.visibilityState==='hidden')return'hidden';


var G=TC.Game;
if(screen!=='centre'&&G&&typeof G.inMatch==='function'&&safe(function(){return G.inMatch();},false))return'match';
if(screen!=='centre'&&TC.UI&&typeof TC.UI.currentScreen==='function'&&safe(function(){return TC.UI.currentScreen();},'none')!=='none')return'ui';
if(TC.UI&&typeof TC.UI.toastBusy==='function'&&safe(function(){return TC.UI.toastBusy();},false))return'toast';
if(TC.ProUI&&typeof TC.ProUI.isOpen==='function'&&safe(function(){return TC.ProUI.isOpen();},false))return'pro';
var SU=TC.StoreUI;
if(SU&&typeof SU.isOpen==='function'&&safe(function(){return SU.isOpen();},false))return'store';
var FE=TC.ManagerFieldUI;
if(FE&&typeof FE.isOpen==='function'&&safe(function(){return FE.isOpen();},false))return'editor';
var U=Mui();
if(!U)return'nomui';
if(typeof U.isBusy==='function'&&U.isBusy())return'busy';
if(U.stage&&typeof U.stage.busy==='function'&&U.stage.busy())return'stage';
var onSheet=isSheetScreen(screen);
if(!onSheet&&typeof U.sheetOpen==='function'&&U.sheetOpen())return'sheet';
var S0=U.S;
if(S0&&S0.toastCur&& !S0.toastCur.gone)return'toast';
if(screen==='centre'){
var s=centreState();
if(!s|| !s.open)return'closed';
var root=centreRoot();
if(!root||root.hidden)return'away';


if(s.run||s.anim||s.glide||s.reel||s.card||arr(s.modalQ).length||s.result)return'play';
return null;
}
var C=Ctr();
if(C&&C.isOpen())return'centre';
if(onSheet?sheetScreen()!==screen:U.current()!==screen)return'screen';
if(S0&&S0.hidden)return'away';
return null;
}


function pending(screen,ctx){
var st=store(),list=STEPS;
for(var i=0;i<list.length;i++){
var s=list[i];
if(s.screen!==screen)continue;
var forced=Q.force===s.id,local= !!(Q.local&&Q.local.ids.indexOf(s.id)>=0);
if(Q.force&& !forced)continue;
if(!forced&& !local&&(st.mode!=='on'||seen(s.id)))continue;
if(!forced&& !local&&st.hold&&screen==='hub')continue;
if(screen==='centre'){
var cs=ctx.centre||{};
if((s.sheet||null)!==(cs.sheet||null))continue;
if(!forced&& !local&&s.gap>0&&Q.cBalls>=0&&ctx.balls-Q.cBalls<s.gap)continue;
if(!ctx.live)continue;
}
if(s.feature&& !safe(s.feature,false))continue;
if(s.when&& !safe(function(){return s.when(ctx);},false))continue;
var els=targetOf(s,ctx.root,ctx);
if(!els)continue;
return{step:s,els:els};
}
return null;
}

function screenPlan(step){
var st=store(),list=STEPS.filter(function(s){return s.screen===step.screen&&(s.sheet||null)===(step.sheet||null);});
var open=list.filter(function(s){return s===step||(Q.local?Q.local.ids.indexOf(s.id)>=0:st.mode==='on'&& !seen(s.id));});
var i=open.indexOf(step);


var key=step.screen+'|'+(step.sheet||''),run=Q.runs[key];
if(!run||run.ids.indexOf(step.id)<0)run=Q.runs[key]={ids:open.map(function(s){return s.id;})};
var n=run.ids.indexOf(step.id);
return{n:n+1,of:run.ids.length,next:step.screen!=='centre'&&i>=0&&i<open.length-1};
}


var L=null,CUR=null,WATCH=0,POLL=0,CHECK_T=0;
function layer(){
if(L){mount();return L;}
L={};
L.el=h('div','tc-ui mgt',{'data-noskip':'','aria-hidden':'true'});
L.scrim=h('div','mgt-scrim',{'data-noskip':''});
L.scrim.addEventListener('click',function(ev){ev.stopPropagation();ev.preventDefault();if(CUR)done('tap');});
L.face=h('img','mgt-face',{alt:'',draggable:'false'});
L.who=h('span','mgt-who',null,[h('b','tc-name mgt-who-n',{text:upper(NAME)}),h('small','mgt-who-r',{text:ROLE})]);
L.count=h('span','mgt-count num');
L.text=h('p','mgt-text',{'aria-live':'polite'});
L.skip=button('btn-ghost btn-sm mgt-skip',[h('span',null,{text:'SKIP TUTORIAL'})],function(){skipAll();},{'aria-label':'Skip the tutorial','data-fid':'tour-skip'});
L.goT=h('span','mgt-go-t',{text:'GOT IT'});
L.go=button('btn-primary btn-sm mgt-go',[L.goT],function(){done(L.go.__next?'next':'got');},{'data-fid':'tour-go'});
L.bub=h('div','mgt-bub',{role:'dialog','aria-modal':'false','aria-label':'Your assistant, '+NAME,'data-noskip':''},[
h('div','mgt-bub-top',null,[h('span','mgt-face-w',null,L.face),L.who,L.count]),
L.text,
h('div','mgt-bub-foot',null,[L.skip,L.go])
]);
L.bub.addEventListener('click',function(ev){ev.stopPropagation();});
L.el.appendChild(L.scrim);
L.el.appendChild(L.bub);
mount();
return L;
}
function mount(){
if(!L)return;
var root=document.getElementById('ui-root')||document.body;
if(L.el.parentNode!==root||root.lastChild!==L.el)root.appendChild(L.el);
}
var FACE='';
function faceSrc(){
if(FACE)return FACE;
var K=Kit();
if(K&&typeof K.portraitImg==='function'){
var img=safe(function(){return K.portraitImg(LOOK,KIT,null,null,true);},null);
var src=img&&img.getAttribute?img.getAttribute('src'):'';
if(src)FACE=src;
}
return FACE||'';
}
T.face=function(cls){var img=h('img','mgt-face '+(cls||''),{alt:'',draggable:'false'});var s=faceSrc();if(s)img.setAttribute('src',s);return img;};


var PROBE=null;
function insets(){
try{
if(!PROBE){PROBE=h('div','mgt-probe',{'aria-hidden':'true'});(document.getElementById('ui-root')||document.body).appendChild(PROBE);}
var cs=window.getComputedStyle(PROBE);
return{t:parseFloat(cs.paddingTop)||0,r:parseFloat(cs.paddingRight)||0,b:parseFloat(cs.paddingBottom)||0,l:parseFloat(cs.paddingLeft)||0};
}catch(e){return{t:0,r:0,b:0,l:0};}
}
function rectOf(els){
var u=null;
arr(els).forEach(function(e){
var r=e.getBoundingClientRect();
if(!u)u={l:r.left,t:r.top,r:r.right,b:r.bottom};
else{u.l=Math.min(u.l,r.left);u.t=Math.min(u.t,r.top);u.r=Math.max(u.r,r.right);u.b=Math.max(u.b,r.bottom);}
});
return u;
}
function scrollerOf(el){
for(var e=el.parentElement;e&&e!==document.body;e=e.parentElement){
var cs=window.getComputedStyle(e);
if((cs.overflowY==='auto'||cs.overflowY==='scroll')&&e.scrollHeight>e.clientHeight+1)return e;
}
return null;
}

function bringIn(els){
var first=els[0],sc=scrollerOf(first);
if(!sc)return false;
var u=rectOf(els),sr=sc.getBoundingClientRect(),H=sr.bottom-sr.top,hh=u.b-u.t;
var want=H>hh*2.2?Math.round(H*0.14):Math.round(Math.max(6,(H-hh)/2));
if(u.t>=sr.top+4&&u.b<=sr.bottom-4&&u.b<=window.innerHeight-8&&(u.t-sr.top)<=H*0.55)return false;
var to=snapTop(sc,els,clamp(sc.scrollTop+(u.t-sr.top)-want,0,Math.max(0,sc.scrollHeight-sc.clientHeight)));
if(Math.abs(to-sc.scrollTop)<2)return false;
sc.scrollTop=to;
return true;
}




function snapTop(sc,els,to){
var sr=sc.getBoundingClientRect(),base=sc.scrollTop,u=rectOf(els),H=sc.clientHeight;
var top=u.t-sr.top+base,bot=u.b-sr.top+base,maxTo=Math.max(0,sc.scrollHeight-H),best=null,bd=Infinity;
var consider=function(c){
c=Math.round(c);
if(c<0||c>maxTo||c>top-10||bot-c>H-10)return;
var dd=Math.abs(c-to);
if(dd<bd){bd=dd;best=c;}
};
consider(0);
for(var e=els[0];e&&e!==sc;e=e.parentElement){
for(var x=e;x;x=x.previousElementSibling)if(visible(x))consider(x.getBoundingClientRect().top-sr.top+base-6);
}

if(best===null){var c2=Math.round(top-4);if(c2>=0&&c2<=maxTo&&bot-c2<=H)best=c2;}
return best===null?to:best;
}
function holeOf(els,ins){
var u=rectOf(els),W=window.innerWidth,H=window.innerHeight,pad=6;

var sc=scrollerOf(els[0]);
if(sc){var sr=sc.getBoundingClientRect();u={l:Math.max(u.l,sr.left),t:Math.max(u.t,sr.top),r:Math.min(u.r,sr.right),b:Math.min(u.b,sr.bottom)};}
return{l:clamp(u.l-pad,ins.l+2,W-ins.r-2),t:clamp(u.t-pad,ins.t+2,H-ins.b-2),r:clamp(u.r+pad,ins.l+2,W-ins.r-2),b:clamp(u.b+pad,ins.t+2,H-ins.b-2)};
}
var PATH_OK=null;
function cutPath(W,H,o){
var r=Math.min(12,(o.r-o.l)/2,(o.b-o.t)/2),f=function(n){return Math.round(n*10)/10;};
if(PATH_OK===null)PATH_OK= !!(window.CSS&&typeof CSS.supports==='function'&&(CSS.supports('clip-path',"path('M0 0H1V1Z')")||CSS.supports('-webkit-clip-path',"path('M0 0H1V1Z')")));
if(!PATH_OK){

return'polygon(evenodd, 0 0, '+f(W)+'px 0, '+f(W)+'px '+f(H)+'px, 0 '+f(H)+'px, 0 0, '+f(o.l)+'px '+f(o.t)+'px, '+f(o.l)+'px '+f(o.b)+'px, '+
f(o.r)+'px '+f(o.b)+'px, '+f(o.r)+'px '+f(o.t)+'px, '+f(o.l)+'px '+f(o.t)+'px)';
}
return"path(evenodd, 'M0 0H"+f(W)+'V'+f(H)+'H0Z'+
'M'+f(o.l+r)+' '+f(o.t)+'H'+f(o.r-r)+'A'+r+' '+r+' 0 0 1 '+f(o.r)+' '+f(o.t+r)+'V'+f(o.b-r)+'A'+r+' '+r+' 0 0 1 '+f(o.r-r)+' '+f(o.b)+
'H'+f(o.l+r)+'A'+r+' '+r+' 0 0 1 '+f(o.l)+' '+f(o.b-r)+'V'+f(o.t+r)+'A'+r+' '+r+' 0 0 1 '+f(o.l+r)+' '+f(o.t)+"Z')";
}

function place(){
if(!CUR|| !L)return;
var els=CUR.els,W=window.innerWidth,H=window.innerHeight,ins=insets(),M=10;
var o=holeOf(els,ins);
L.scrim.style.clipPath=cutPath(W,H,o);
L.scrim.style.webkitClipPath=L.scrim.style.clipPath;
L.scrim.style.setProperty('--hx',Math.round(o.l)+'px');
L.scrim.style.setProperty('--hy',Math.round(o.t)+'px');
L.scrim.style.setProperty('--hw',Math.round(o.r-o.l)+'px');
L.scrim.style.setProperty('--hh',Math.round(o.b-o.t)+'px');
var minX=ins.l+M,maxX=W-ins.r-M,minY=ins.t+M,maxY=H-ins.b-M,gapP=14;
var cx=(o.l+o.r)/2,cy=(o.t+o.b)/2;
var bub=L.bub,wide=Math.min(W>=700?400:360,maxX-minX);
var measure=function(w,compact){
bub.classList.toggle('is-compact',!!compact);
bub.style.width=Math.round(w)+'px';
bub.style.left='0px';bub.style.top='0px';
return{w:bub.offsetWidth,h:bub.offsetHeight};
};
var tryAt=function(side,w,compact){
var m=measure(w,compact),x,y;
if(side==='below'||side==='above'){
x=clamp(cx-m.w/2,minX,maxX-m.w);
y=side==='below'?o.b+gapP:o.t-gapP-m.h;
if(y<minY||y+m.h>maxY)return null;
}else{
y=clamp(cy-m.h/2,minY,maxY-m.h);
x=side==='right'?o.r+gapP:o.l-gapP-m.w;
if(x<minX||x+m.w>maxX||m.h>maxY-minY)return null;
}
return{side:side,x:x,y:y,w:m.w,h:m.h,compact:compact};
};
var roomR=maxX-(o.r+gapP),roomL=(o.l-gapP)-minX,best=null;
var plan=[['below',wide,false],['above',wide,false]];
if(roomR>=220)plan.push(['right',Math.min(wide,roomR),false]);
if(roomL>=220)plan.push(['left',Math.min(wide,roomL),false]);
plan.push(['below',wide,true],['above',wide,true]);
if(roomR>=200)plan.push(['right',Math.min(wide,roomR),true]);
if(roomL>=200)plan.push(['left',Math.min(wide,roomL),true]);
for(var i=0;i<plan.length&& !best;i++)best=tryAt(plan[i][0],plan[i][1],plan[i][2]);
if(!best){


var m=measure(wide,true),down=(o.t+o.b)/2<H/2;
best={side:down?'below':'above',x:clamp(cx-m.w/2,minX,maxX-m.w),y:down?maxY-m.h:minY,w:m.w,h:m.h,compact:true};
if(down)o.b=Math.min(o.b,best.y-gapP);else o.t=Math.max(o.t,best.y+m.h+gapP);
if(o.b-o.t<24){if(down)o.t=o.b-24;else o.b=o.t+24;}
L.scrim.style.clipPath=cutPath(W,H,o);
L.scrim.style.webkitClipPath=L.scrim.style.clipPath;
L.scrim.style.setProperty('--hy',Math.round(o.t)+'px');
L.scrim.style.setProperty('--hh',Math.round(o.b-o.t)+'px');
}
bub.classList.toggle('is-compact',!!best.compact);
bub.style.width=Math.round(best.w)+'px';
bub.style.left=Math.round(best.x)+'px';
bub.style.top=Math.round(best.y)+'px';
bub.setAttribute('data-side',best.side);
var ax=best.side==='below'||best.side==='above'?clamp(cx-best.x,22,best.w-22):clamp(cy-best.y,22,best.h-22);
bub.style.setProperty('--ax',Math.round(ax)+'px');
}
function show(step,els,ctx){
var Lr=layer();
var plan=screenPlan(step);
CUR={step:step,els:els,screen:step.screen,at:Date.now()};
if(!Lr.face.getAttribute('src')){var s=faceSrc();if(s)Lr.face.setAttribute('src',s);}
Lr.text.textContent=step.text;
Lr.count.textContent=plan.of>1?plan.n+'/'+plan.of:'';
Lr.count.hidden=plan.of<=1;
Lr.go.__next=plan.next;
Lr.goT.textContent=plan.next?'NEXT':'GOT IT';
Lr.go.setAttribute('aria-label',plan.next?'Next':'Got it');
Lr.skip.hidden= !!Q.local;
Lr.el.setAttribute('data-step',step.id);
Lr.el.removeAttribute('aria-hidden');
Lr.el.classList.remove('is-on','is-off');
Lr.el.classList.toggle('is-rm',rm());
mount();

if(step.id==='hub-hello'){var sc0=scrollerOf(els[0]);if(sc0&&sc0.scrollTop>0){sc0.scrollTop=0;CUR.els=targetOf(step,ctx.root,ctx)||els;els=CUR.els;}}
if(bringIn(els)){CUR.els=targetOf(step,ctx.root,ctx)||els;}
place();
if(rm())Lr.el.classList.add('is-on');
else{void Lr.el.offsetWidth;Lr.el.classList.add('is-on');}
sfx('ui_tap');
try{Lr.go.focus({preventScroll:true});}catch(e){}
clearInterval(WATCH);
WATCH=setInterval(watch,450);
listen(true);
}


function watch(){
if(!CUR){clearInterval(WATCH);WATCH=0;return;}
var b=blocked(CUR.screen);

if(b){hideMark(false);schedule(700);return;}
if(CUR.screen==='centre'){
var cs=centreState()||{};
if((CUR.step.sheet||null)!==(cs.sheet||null)){hideMark(false);schedule(500);return;}
}
var root=rootOf(CUR.screen);
var alive=CUR.els.every(function(e){return visible(e);});
if(!alive){
var again=targetOf(CUR.step,root,CUR.screen==='centre'?centreCtx():{screen:CUR.screen,root:root});
if(!again){hideMark(false);schedule(500);return;}
CUR.els=again;
}
place();
}
var LST=null;
function listen(on){
if(on&& !LST){
LST={
down:function(ev){

if(!CUR)return;
var t=ev.target;
if(L&&L.el.contains(t))return;
if(CUR.els.some(function(e){return e===t||(e.contains&&e.contains(t));}))done('used',true);
},
move:function(){if(CUR&& !LST.due){LST.due=true;raf(function(){LST.due=false;if(CUR)place();});}}
};
document.addEventListener('pointerdown',LST.down,true);
window.addEventListener('resize',LST.move);
document.addEventListener('scroll',LST.move,true);
}else if(!on&&LST){
document.removeEventListener('pointerdown',LST.down,true);
window.removeEventListener('resize',LST.move);
document.removeEventListener('scroll',LST.move,true);
LST=null;
}
}

function hideMark(quick){
var was=CUR;
CUR=null;
clearInterval(WATCH);WATCH=0;
listen(false);
if(!L)return was;
var el=L.el;
el.classList.remove('is-on');
el.setAttribute('aria-hidden','true');
el.removeAttribute('data-step');
if(quick||rm())el.classList.add('is-off');
else later(function(){if(!CUR)el.classList.add('is-off');},200);
return was;
}

function done(how,quick){
var was=hideMark(quick||how==='used');
if(!was)return;
var s=was.step;
if(Q.force===s.id)Q.force=null;
if(Q.local){var i=Q.local.ids.indexOf(s.id);if(i>=0)Q.local.ids.splice(i,1);if(!Q.local.ids.length)Q.local=null;}
markSeen(s.id);
if(s.screen==='centre'){var c=centreCtx();Q.cBalls=c.balls;}
if(how!=='used')sfx('ui_back');
schedule(how==='next'?120:how==='used'?900:380);
}
function skipAll(){
var st=store();
st.mode='skip';
persist();
Q.local=null;Q.force=null;
var was=hideMark(false);
if(was)markSeen(was.step.id);
var U=Mui();
if(U&&typeof U.toast==='function')later(function(){U.toast({text:'Tour skipped. The ? on each screen still explains it.'});},260);
}


function schedule(ms){
clearTimeout(CHECK_T);
CHECK_T=later(check,rm()?Math.min(ms,160):ms);
}
function current(){
var C=Ctr();
if(C&&C.isOpen())return'centre';
var U=Mui(),sh=sheetScreen();
if(sh)return sh;
return U&&typeof U.current==='function'?U.current():'none';
}

function isSheetScreen(screen){for(var i=0;i<STEPS.length;i++)if(STEPS[i].screen===screen&&STEPS[i].msheet)return true;return false;}
function sheetScreen(){
var U=Mui(),el=U&&U.S&&U.S.sheet?U.S.sheet.el:null;
if(!el|| !el.querySelector)return null;
for(var i=0;i<STEPS.length;i++)if(STEPS[i].msheet&&el.querySelector(STEPS[i].msheet))return STEPS[i].screen;
return null;
}
function rootOf(screen){
if(screen==='centre')return centreRoot();
var U=Mui();
if(!U|| !U.S)return null;
return isSheetScreen(screen)?(U.S.sheet?U.S.sheet.el:null):U.S.screenEl;
}
function check(){
CHECK_T=0;
if(!enabled())return;
if(CUR){watch();return;}
var screen=current();
if(screen==='none')return;
if(screen==='hub'&&offerDue()){if(!blocked('hub'))offer();else schedule(700);return;}
var b=blocked(screen);
if(b){if(b!=='off'&&b!=='screen'&&b!=='nomui')schedule(screen==='centre'?500:700);return;}
var ctx=screen==='centre'?centreCtx():{screen:screen,root:rootOf(screen)};
var p=pending(screen,ctx);
if(p)show(p.step,p.els,ctx);
}

function poll(on){
clearInterval(POLL);POLL=0;
if(!on)return;
POLL=setInterval(function(){
var C=Ctr();
if(!C|| !C.isOpen()){clearInterval(POLL);POLL=0;return;}
if(!centreLeft()){clearInterval(POLL);POLL=0;return;}
if(!CUR&& !CHECK_T)check();
},500);
}
function centreLeft(){
var st=store();
return STEPS.some(function(s){return s.screen==='centre'&&(Q.force===s.id||(Q.local&&Q.local.ids.indexOf(s.id)>=0)||(st.mode==='on'&& !seen(s.id)));});
}



function helpAreaOf(name){var a=areaFor(name);return a&&(!a.feature||safe(a.feature,false))?a.id:null;}


T.screen=function(name,el){
try{decorate(name,el);}catch(e){warn('decorate '+name,e);}
if(!enabled())return;
if(name==='letter'){

var st=store();


if(st.mode==='none'){st.mode='on';st.offer=1;st.hold=1;persist();}
}
if(name==='hub'){try{holdRow(el);}catch(eH){warn('tour row',eH);}}
schedule(CUR?60:520);
};

T.centre=function(on){
try{decorateCentre();}catch(e){warn('decorate centre',e);}
if(!enabled())return;
if(on===false){poll(false);return;}
Q.cBalls= -1;
if(centreLeft()){poll(true);schedule(900);}
};

T.action=function(a){
if(!CUR)return false;
if(a==='back'||a==='pause'){done('back');return true;}
if(a==='confirm'||a==='skip'){done(L&&L.go.__next?'next':'got');return true;}
return false;
};
T.back=function(){return T.action('back');};

T.owns=function(screen){
if(!enabled())return false;
var st=store();
return st.mode==='on'||(st.mode==='none'&&screen==='hub');
};
T.isUp=function(){return!!CUR;};
T.current=function(){return CUR?CUR.step.id:null;};
T.next=function(){if(CUR)done(L&&L.go.__next?'next':'got');};

T.replay=function(){
var st=store();
st.mode='on';st.seen={};st.offer=1;st.hold=0;
persist();
Q.local=null;Q.force=null;Q.cBalls= -1;Q.runs={};
hideMark(true);
schedule(500);
return true;
};
T.skipAll=skipAll;
T.mode=function(){return store().mode;};
T.seen=function(id){return id?seen(id):Object.keys(store().seen);};


function helpBtn(area,cls){
var b=button('btn-icon pui-iconbtn mgt-help '+(cls||''),[h('span','ic pui-ic',{html:HELP_SVG,'aria-hidden':'true'})],function(){T.help(area);},
{'aria-label':'How this works','data-fid':'help-'+area});
return b;
}
function decorate(name,el){
var area=name==='centre'?null:helpAreaOf(name);
if(!area|| !el|| !el.querySelector||el.querySelector('.mgt-help'))return;
if(name==='hub'){
var hr=el.querySelector('.pui-hub-right');
if(hr){hr.insertBefore(helpBtn(area,'mgt-help--hub'),hr.firstChild);raf(function(){fitHubHelp(el);});}
if(!HUBFIT){HUBFIT=true;window.addEventListener('resize',function(){var U=Mui();if(U&&U.current&&U.current()==='hub'&&U.S)raf(function(){fitHubHelp(U.S.screenEl);});});}
return;
}
var head=el.querySelector('.panel-head');
if(!head)return;
var right=null;
for(var i=0;i<head.children.length;i++)if(head.children[i].classList&&head.children[i].classList.contains('pui-head-right'))right=head.children[i];
if(!right){right=h('div','pui-head-right mgt-head-right');head.appendChild(right);}
right.appendChild(helpBtn(area));
head.classList.add('has-help');
}


var HUBFIT=false;
function fitHubHelp(el){
if(!el|| !el.querySelector)return;
var b=el.querySelector('.mgt-help--hub'),bar=el.querySelector('.pui-hub-right'),t=el.querySelector('.pui-bar-t'),tc=el.querySelector('.mg-tc-top');
if(!b|| !bar|| !t)return;
if(b.parentNode!==bar){bar.insertBefore(b,bar.firstChild);b.classList.remove('is-card');}
if(t.scrollWidth>t.clientWidth+1&&tc){tc.appendChild(b);b.classList.add('is-card');}
}
function decorateCentre(){
var root=centreRoot(),info=root?root.querySelector('.mmc-info'):null;
if(!info||info.querySelector('.mgt-help'))return;
info.classList.add('mgt-has-help');
info.appendChild(helpBtn('centre','mgt-help--mmc'));
}

function pageParts(a){
var live=function(s){return!s.feature||safe(s.feature,false);};
var lines=areaSteps(a.id).filter(live).map(function(s){return s.text;});
(a.extra||[]).forEach(function(id){areaSteps(id).filter(live).forEach(function(s){lines.push(s.text);});});
return{lines:lines,numbers:a.numbers.slice()};
}
function pageEl(a,cls){
var P=pageParts(a);
return h('div','mgt-page '+(cls||''),null,[
P.lines.length?h('ul','tips mgt-lines',null,P.lines.map(function(t){return h('li',null,{text:t});})):null,
P.numbers.length?h('h4','mgt-nums-h',{text:'HOW THE NUMBERS WORK'}):null,
P.numbers.length?h('ul','tips mgt-nums',null,P.numbers.map(function(t){return h('li',null,{text:t});})):null
]);
}

T.help=function(areaId){
var U=Mui(),a=AREA[areaId];
if(!U|| !a||typeof U.sheet!=='function')return false;
var X=U.kit||{},here=current(),mine=areaSteps(areaId).filter(function(s){return s.screen===here&& !s.sheet;});
if(areaId==='centre')mine=STEPS.filter(function(s){return s.screen==='centre'&& !s.sheet&&(!s.when||safe(function(){return s.when(centreCtx());},false));});
var acts=[];
if(mine.length&&enabled()!==false)acts.push(button('btn-secondary',[h('span',null,{text:'SHOW ME'})],function(){
U.closeSheet(true);
hideMark(true);
Q.local={ids:mine.map(function(s){return s.id;})};
Q.cBalls= -1;Q.runs={};
if(here==='centre')poll(true);
schedule(260);
},{'data-fid':'help-show'}));
if(areaId==='hub')acts.push(button('btn-primary',[h('span',null,{text:'REPLAY THE MANAGER TUTORIAL'})],function(){
U.closeSheet(true);
T.replay();
},{'data-fid':'help-replay'}));
U.sheet(h('div','mgt-help-sheet',null,[
X.sheetTitle?X.sheetTitle(upper(a.title),null):h('h3','pui-modal-t',{text:upper(a.title)}),
h('div','mgt-help-who',null,[h('span','mgt-face-w',null,T.face()),h('span','mgt-who',null,[h('b','tc-name mgt-who-n',{text:upper(NAME)}),h('small','mgt-who-r',{text:ROLE})])]),
pageEl(a),
acts.length?h('div','mgt-help-acts'+(acts.length>1?' is-two':''),null,acts):null
]),{label:'How it works: '+a.title.toLowerCase(),key:'help-'+areaId,cls:'mg-sheet--narrow mgt-sheet'});
return true;
};

T.howtoEl=function(){
var wrap=h('div','mgt-howto');
wrap.appendChild(h('p','howto-p',{text:'The whole side, from the dugout. A page for each part: the same words '+NAME+', your assistant, says the first time you get there.'}));
var rows=[];
AREAS.filter(function(a){return a.howto!==false&&(!a.feature||safe(a.feature,false));}).forEach(function(a){
var page=pageEl(a,'mgt-hpage');
page.hidden=true;
var row=h('button','mgt-hrow',{type:'button','aria-expanded':'false','data-area':a.id},[h('span','mgt-hrow-t',{text:upper(a.title)}),h('span','ic mgt-hrow-ic',{html:CHEV_SVG,'aria-hidden':'true'})]);
row.addEventListener('click',function(){
var open=row.getAttribute('aria-expanded')!=='true';
rows.forEach(function(x){x.row.setAttribute('aria-expanded','false');x.page.hidden=true;});
row.setAttribute('aria-expanded',open?'true':'false');
page.hidden= !open;
});
rows.push({row:row,page:page});
wrap.appendChild(row);
wrap.appendChild(page);
});
var rp=h('button','btn btn-secondary btn-block mgt-hreplay',{type:'button','data-fid':'howto-mgr-replay'},[h('span',null,{text:'REPLAY THE MANAGER TUTORIAL'})]);
rp.addEventListener('click',function(){
T.replay();
try{if(TC.UI&&typeof TC.UI.toast==='function')TC.UI.toast('The tour starts again next time you open the Manager Career.',2600);}catch(e){}
});
wrap.appendChild(rp);
return wrap;
};


function offerDue(){
if(!enabled())return false;
var st=store();
if(st.mode!=='none'||st.offer)return false;
var F=Flow(),m=F&&typeof F.mgr==='function'?safe(function(){return F.mgr();},null):null;



if(!m||(Number(m.season)||1)>(Number(m.s0)||1)||(m.record&&Number(m.record.m)>0))return false;
return true;
}
var OFFER=null;
function offer(){
var U=Mui();
if(!U|| !U.stage||OFFER)return;
var st=store();
st.offer=1;
persist();
U.stage.push({id:'mgt-offer',screen:'hub',run:function(fin){
var card=offerCard(fin);
this.skip=function(){card.answer(false);return true;};
this.cancel=function(){card.remove();};
},drop:function(){var s2=store();s2.offer=0;persist();}});
}
T.offer=function(){if(offerDue())offer();return!!OFFER;};
function offerCard(fin){
var U=Mui(),top=U&&U.S?U.S.top:document.body,closed=false,el;
var close=function(){
if(closed)return;
closed=true;
OFFER=null;
el.classList.remove('is-in');el.classList.add('is-leaving');
later(function(){if(el.parentNode)el.parentNode.removeChild(el);},rm()?0:240);
fin();
};
var answer=function(yes){
var st=store();
st.mode=yes?'on':'off';st.hold=0;
persist();
sfx(yes?'ui_confirm':'ui_back');
close();
if(yes)schedule(700);
else if(U&&typeof U.toast==='function')later(function(){U.toast({text:'No tour. The ? on each screen explains it, if you ever wonder. Settings can replay the tour.'});},300);
};
el=h('div','mg-moment mgt-offer',{role:'dialog','aria-modal':'true','aria-label':'The Manager tutorial','data-noskip':''},[
h('div','mg-moment-scrim'),
h('div','mg-moment-card mgt-offer-card',null,[
h('div','mgt-offer-top',null,[h('span','mgt-face-w mgt-face-w--big',null,T.face()),h('span','mgt-who',null,[h('b','tc-name mgt-who-n',{text:upper(NAME)}),h('small','mgt-who-r',{text:ROLE})])]),
h('div','mg-moment-eyebrow',{text:'NEW'}),
h('h3','mg-moment-t mgt-offer-t',{text:'THE MANAGER TUTORIAL'}),
h('p','mg-moment-line mgt-offer-line',{text:'Take the tour? I point at each thing once, the first time you get there. Skip it whenever you like.'}),
h('div','mgt-offer-acts',null,[
button('btn-secondary',[h('span',null,{text:'NO THANKS'})],function(){answer(false);},{'data-fid':'tour-no'}),
button('btn-primary',[h('span',null,{text:'TOUR'})],function(){answer(true);},{'data-fid':'tour-yes','data-primary':''})
])
])
]);
top.appendChild(el);
OFFER={el:el,answer:answer};
if(rm())el.classList.add('is-in');
else{void el.offsetWidth;el.classList.add('is-in');}
return{answer:answer,remove:function(){if(closed)return;closed=true;OFFER=null;if(el.parentNode)el.parentNode.removeChild(el);}};
}






function holdRow(el){
var st=store();
if(!enabled()||st.mode!=='on'|| !st.hold|| !el|| !el.querySelector||el.querySelector('.mgt-hold'))return;
var host=el.querySelector('.mg-next .pui-next-info');
if(!host)return;
var row=null;
var answer=function(yes){
var s2=store();
s2.hold=0;
if(!yes)s2.mode='off';
persist();
sfx(yes?'ui_confirm':'ui_back');
if(row&&row.parentNode)row.parentNode.removeChild(row);
if(yes)schedule(160);
else{var U=Mui();if(U&&typeof U.toast==='function')later(function(){U.toast({text:'No tour. The ? on each screen explains it. Settings can replay the tour.'});},260);}
};
row=h('div','mgt-hold',{role:'group','aria-label':'The office tour'},[
h('span','mgt-face-w mgt-face-w--hold',null,T.face()),
h('span','mgt-hold-t',null,[h('b',null,{text:'NEW HERE?'}),h('small',null,{text:'Your assistant shows you round.'})]),
button('btn-primary btn-sm mgt-hold-go',[h('span',null,{text:'TOUR'})],function(){answer(true);},{'data-fid':'tour-start','aria-label':'Start the tour of the office','data-primary':''}),
button('btn-secondary btn-sm mgt-hold-no',[h('span','mgt-hold-x',{text:'×','aria-hidden':'true'})],function(){answer(false);},{'data-fid':'tour-hold-no','aria-label':'No tour'})
]);
host.insertBefore(row,host.firstChild);
}
T.held=function(){var st=store();return!!(enabled()&&st.mode==='on'&&st.hold);};



function fieldEditor(){
var E=TC.ManagerFieldUI||TC.ManagerField||TC.ManagerFieldEditor||TC.FieldEditorUI||null;
return!!(E&&(typeof E==='object'||typeof E==='function'));
}
T.fieldEditor=fieldEditor;

function legendsIn(){return!!(TC.ManagerLegendsUI&&TC.ManagerLegends);}
function historyIn(){var U=Mui();return!!(TC.ManagerHistoryUI&&U&&typeof U.historyOpen==='function');}

function clubIn(){var Mg=TC.Manager,U=Mui();return!!(Mg&&Mg.club&&U&&typeof U.officeTile==='function');}

function charterIn(){var U=Mui();return!!(TC.ManagerCharter&&U&&typeof U.charterBody==='function');}

function feelIn(){return!!(TC.ManagerFeel&&typeof TC.ManagerFeel.pitchReport==='function');}
var S=T.step,A=T.area;


function wholeRows(box,lists){
if(!box|| !box.querySelector)return null;
var sc=scrollerOf(box)||(box.scrollHeight>box.clientHeight+1?box:null);
var room=sc?sc.clientHeight-24:window.innerHeight-24,out=null;
for(var i=0;i<lists.length;i++){
out=[];
lists[i].forEach(function(sel){var e=box.querySelector(sel);if(e&&visible(e))out.push(e);});
if(!out.length)continue;
var u=rectOf(out);
if(u.b-u.t<=room)return out;
}
return out&&out.length?out:null;
}
function inPanel(sel){return function(root){return root.querySelector?firstVisible(root,sel):null;};}




S({id:'hub-hello',screen:'hub',order:10,text:'I\'m '+NAME+', your assistant. This is your next match: who, where, and how strong they are.',





target:function(root){return wholeRows(root&&root.querySelector?root.querySelector('.mg-next .pui-next-info'):null,[
['.mg-starter','.pui-next-top','.pui-vs','.mg-next-odds','.mg-next-stakes'],['.pui-next-top','.pui-vs','.mg-next-odds','.mg-next-stakes'],
['.pui-next-top','.pui-vs','.mg-next-odds'],['.pui-next-top','.pui-vs']])||
[firstVisible(root,'.mg-next .pui-next-top'),firstVisible(root,'.mg-next .pui-vs'),firstVisible(root,'.mg-next .mg-next-odds')].filter(Boolean);}});
S({id:'hub-next',screen:'hub',order:12,text:'MATCH DAY when you\'re ready. Hold SIM MATCH for a second if you only want the score. I won\'t tell anyone.',target:'[data-fid="hub-matchday"]'});
S({id:'hub-board',screen:'hub',order:14,text:'This is your side. The BOARD bar is their patience with you. Keep it up.',target:'.mg-teamcard'});

S({id:'hub-tiles',screen:'hub',order:28,text:'The tabs. SQUAD: your players, the XI and tactics. FIXTURES and LEAGUE: the season. INBOX: your post. CLUB: this page.',
target:function(root){var b=(document.querySelector&&document.querySelector('.mg.has-tabs .mg-tabbar'))||root.querySelector('.mg-tabbar');return b?[b]:null;}});

S({id:'squad-ovr',screen:'squad',text:'OVR is how good they are today, out of 99. The stars are how good they might get. The scouts are guessing.',
target:function(root){var r=firstVisible(root,'.mg-prow');return r?r:null;}});
S({id:'squad-row',screen:'squad',text:'The chip is form, from SLUMP to PEAK. TO S3 is the season the contract ends. Tap anyone for the full card.',
target:function(root){var r=firstVisible(root,'.mg-prow'),m=r?r.querySelector('.mg-prow-m'):null;return m&&visible(m)?m:null;}});

S({id:'sel-auto',screen:'selection',text:'PICK FOR ME and I pick the XI. In pencil, so you can change it.',target:'[data-fid="sel-auto"]'});
S({id:'sel-xi',screen:'selection',text:'Or pick it yourself: tap one player, then another, to swap them. The order is the batting order.',
target:function(root){var r=root.querySelectorAll('.mg-xi > li'),out=[];for(var i=0;i<r.length&&out.length<2;i++)if(visible(r[i]))out.push(r[i]);return out;}});
S({id:'sel-roles',screen:'selection',text:'Gloves, armband, 12th man. Tap one to change who keeps wicket or who captains.',target:'.mg-roles'});
S({id:'sel-notes',screen:'selection',text:'My notes. A red one stops the match until it\'s fixed. The rest is me worrying out loud.',
target:function(root){return headOf(firstVisible(root,'.mg-card--notes'),'.mg-notes > li, .mg-note');}});

S({id:'tac-toss',screen:'tactics',text:'The captain\'s book: what the side does when you\'re not shouting. First, the toss: bat, bowl or AUTO.',target:function(root){return cardNamed(root,'THE TOSS');}});
S({id:'tac-field',screen:'tactics',text:'A field for each phase: the powerplay, the middle, the death. AUTO reads the moment. Usually correctly.',
target:function(root){var c=cardNamed(root,'THE FIELD');return c?firstVisible(c,'.mg-bookseg')||firstVisible(c,'[role="radiogroup"]')||c:null;}});

S({id:'tac-fieldedit',screen:'tactics',feature:fieldEditor,text:'Or build your own field: drag the men to their spots and save it. The captain sets it for that phase.',
target:'.mg-edfield'});
S({id:'tac-bowl',screen:'tactics',text:'Your new-ball pair and your death bowlers. The captain handles the overs in between.',
target:function(root){var c=cardNamed(root,'THE BOWLING'),rows=c?c.querySelectorAll('.mg-bookrow'):[],out=[];for(var i=0;i<rows.length&&out.length<2;i++)if(visible(rows[i])&&rows[i].querySelector('.mg-bowlchips'))out.push(rows[i]);return out.length?out:c;}});
S({id:'tac-sliders',screen:'tactics',text:'The side\'s default aggression, batting and bowling. Anyone with their own setting keeps it.',
target:function(root){var c=cardNamed(root,'THE SLIDERS'),rows=c?c.querySelectorAll('.mg-bookrow'):[];var out=[];for(var i=0;i<rows.length&&out.length<2;i++)if(visible(rows[i]))out.push(rows[i]);return out.length?out:c;}});


S({id:'md-pitch',screen:'matchday',feature:feelIn,text:'THE PITCH REPORT: the pitch, when the spinners come in, the forecast and my call at the toss. The pundit\'s opinion comes free.',
target:function(root){var c=cardNamed(root,'PITCH REPORT'),t=c?c.querySelector('.mg-pr-kind'):null;return t&&visible(t)?t:c;}});
S({id:'md-go',screen:'matchday',text:'Call the toss. Then PLAY THE MATCH yourself, or MANAGE IT from the dugout. Switch any time.',
target:function(root){return firstVisible(root,'[data-fid="md-toss"]')||firstVisible(root,'[data-fid="md-play"]')||firstVisible(root,'[data-fid="md-resume"]');}});

S({id:'c-sim',screen:'centre',gap:0,text:'SIM BALL bowls one ball. SIM OVER bowls six. SIM TO goes further. Go on, press one.',target:['.mmc-b-ball','.mmc-b-over']});
S({id:'c-approach',screen:'centre',text:'APPROACH has a slider for each batter. AGGRESSIVE scores faster and gets out more. Try one.',target:'.mmc-ap',
when:function(c){return c.bat;}});
S({id:'c-sliders',screen:'centre',sheet:'approach',text:'Five steps, VERY DEFENSIVE to VERY AGGRESSIVE. NORMAL leaves them be. Each step up: more runs, more risk.',
when:function(c){return c.bat;},target:function(root){return firstVisible(root,'.mmc-sheet .mmc-sl:not(.mmc-fq) .mmc-sl-bar');}});
S({id:'c-score',screen:'centre',text:'Tap the score for the scorecard, the worm and the commentary.',target:'.mmc-score'});

S({id:'c-line',screen:'centre',area:'centre',feature:feelIn,
text:'This line has their captain, then every ball: the speed gun, the batter, and what your slider made them do.',
target:function(root){return firstVisible(root,'.mmc-tline')||firstVisible(root,'.mmc-drow--ball')||firstVisible(root,'.mmc-drow--cap');}});
S({id:'c-watch',screen:'centre',text:'WATCH sets the highlights and the camera: 1 from above, 2 TV, 3 side-on, 4 the umpire\'s view.',target:'.mmc-wb'});
S({id:'c-cams',screen:'centre',sheet:'watch',text:'The cameras. 1 shows every ball from above. 2 to 4 play the highlights in 3D.',target:'.mmc-sheet .mmc-cams'});
S({id:'c-play',screen:'centre',text:'PLAY THE MATCH: you bat and bowl yourself. HAND BACK in the pause menu and I take over again.',target:'.mmc-b-hero'});
S({id:'c-more',screen:'centre',text:'We\'re bowling. MORE picks who bowls the next over, and sets the field.',target:'.mmc-b-more',when:function(c){return c.bowl;}});
S({id:'c-bowler',screen:'centre',sheet:'more',area:'centre',text:'The next over\'s bowler. The ticked name is the captain\'s pick. Overrule them if you like.',
when:function(c){return c.bowl;},

target:function(root){var s=firstVisible(root,'.mmc-sheet .mmc-sec');var o=s&& /NEXT OVER/i.test(str(s.textContent))?s.querySelector('.mmc-opts'):null;return o&&visible(o)?o:null;}});
S({id:'c-field',screen:'centre',sheet:'more',text:'The field. AUTO follows your plan. SLIPS IN puts catchers close to the bat. ON THE ROPE sends fielders back to the boundary.',
when:function(c){return c.bowl;},target:'.mmc-sheet .mmc-fields'});

S({id:'c-fieldedit',screen:'centre',sheet:'more',area:'field',text:'SET FIELD: drag the fielders where you want them.',
feature:fieldEditor,when:function(c){return c.bowl;},
target:function(root){return firstVisible(root,'.mmc-sheet .mmc-edf')||sheetButton(root,/^SET FIELD\b/i);}});

S({id:'c-plan',screen:'centre',area:'plans',text:'THE PLAN is how your bowler bowls: a length, a line and a field to match. Pick one, or leave it to me.',
when:function(c){return c.bowl;},target:function(root){var b=firstVisible(root,'.mmc-ap');return b&& /PLAN/i.test(str(b.textContent))?b:null;}});

S({id:'rep-board',screen:'report',text:'The board\'s confidence, before and after. Wins push it up. You can work out the rest.',target:'.mg-panel--report .mg-sumstrip'});

S({id:'rep-sliders',screen:'report',text:'What your tactics did: each part of the match with your call in it, against your own average. Evidence, for once.',
target:function(root){return cardNamed(root,'WHAT THE TACTICS DID')||cardNamed(root,'WHAT THE SLIDERS DID');}});

S({id:'sign-money',screen:'signings',text:'BANK pays the fees and the season wages, WAGES must stay under the cap, and the WINDOW allows three signings a season.',target:'.mg-panel--mkt .mg-sumstrip'});
S({id:'sign-list',screen:'signings',text:'Tap a player for the card, then hold SIGN. A free agent costs wages but no fee.',target:'.mg-mkt > li'});
S({id:'acad-tabs',screen:'academy',text:'The academy: boys of 15 to 19. THE INTAKE is this season\'s prospects. The 2ND XI gives them games.',target:inPanel('.mg-sub .pui-tabs, .mg-sub [role="tablist"]')});
S({id:'acad-places',screen:'academy',text:'Every boy takes a place. Build the academy up at THE CLUB for more. At 20 they are promoted or let go.',target:'.mgd-head'});
S({id:'train-squad',screen:'training',text:'Each player works on their weakest skill unless you pick one. A better coach, faster progress.',target:'[data-fid^="trow-"]'});
S({id:'board-conf',screen:'board',text:'Confidence, out of 100. Under 35 they want to see you. Under 25 at the season\'s end, the job goes.',target:function(root){return cardNamed(root,'CONFIDENCE');}});
S({id:'board-obj',screen:'board',text:'The objectives. Meet them and the season ends happily. MATTERS MOST means what it says.',
target:function(root){return headOf(cardNamed(root,'THE OBJECTIVES'),'.mg-objs > li, .mg-note');}});
S({id:'rev-verdict',screen:'review',text:'The season\'s verdict: your record, and where the board\'s confidence ended up.',
target:function(root){var c=firstVisible(root,'.mg-card--rev');if(!c)return null;var out=[],a=c.querySelector('.mg-cap'),b=c.querySelector('.mg-sumstrip');if(a&&visible(a))out.push(a);if(b&&visible(b))out.push(b);return out.length?out:c;}});
S({id:'rev-offers',screen:'review',text:'Offers. ACCEPT takes the job, DECLINE stays put. Some jobs can be held alongside your own.',target:function(root){var c=cardNamed(root,'OFFERS');return c?firstVisible(c,'.mg-offer')||c:null;}});

S({id:'rev-story',screen:'review',area:'history',feature:historyIn,text:'THE SEASON IN ONE CARD: the whole season on one image. Share it, or pin it to the dressing room wall.',target:'.mgh-card--sc'});
S({id:'rev-next',screen:'review',text:'NEXT SEASON: everyone a year older, new boys in the academy, the board hopeful again.',target:'[data-fid="rev-next"]'});
S({id:'auc-keep',screen:'auction_pre',area:'auction',text:'Auction day. First, who you keep: each one comes out of the purse, and the purse is all you get.',target:'.mga-strip'});
S({id:'lg-tabs',screen:'legends',feature:legendsIn,text:'LEGENDS: friendlies against history. The best-ever XIs, your club\'s own, and eight classic moments to win again.',target:'.mgl-tabs'});
S({id:'hist-tabs',screen:'clubhistory',area:'history',feature:historyIn,text:'Every season, trophy and manager of a side. HONOURS BOARD: every hundred and five-for. Hold one for its scorecard.',target:'.mgh-tabs'});

S({id:'hub-office',screen:'hub',order:25,feature:clubIn,text:'THE OFFICE: rename players, redesign your kit, loan players in and out, and see who might leave.',target:'[data-fid="tile-office"]'});
S({id:'edp-pick',screen:'club_players',area:'office',feature:clubIn,text:'EDIT PLAYERS: pick a side, then a player. A new name or a new look, in this career only.',
target:function(root){return firstVisible(root,'.mgy-trow')||firstVisible(root,'.mgy-prow');}});
S({id:'kit-edit',screen:'club_kit',area:'office',feature:clubIn,text:'EDIT MY CLUB: the name, the code, the shirt, the sleeves, the trim and the design. The crest follows the kit.',target:'.mgy-kitprev'});
S({id:'plan-card',screen:'club_plan',area:'office',feature:clubIn,text:'Before the season: who might retire, whose contract ends, who is unhappy, who is ready. My advice is under each.',target:'.mgy-plan-n'});
S({id:'loans-head',screen:'club_loans',area:'office',feature:clubIn,text:'LOANS: send a spare player out for games, or bring one in for cover. A long injury to a key man opens one extra signing.',target:'.mgy-ln-n'});
S({id:'table-offer',screen:'table',msheet:'.mgy-table-holder',area:'table',feature:clubIn,text:'THE TABLE: offer a wage and a length, hear the answer, then ACCEPT, counter or WALK AWAY. Or pay what is asked.',
target:function(root){var out=[],y=firstVisible(root,'.mgy-yours'),st=root.querySelectorAll('.mgy-step');if(y)out.push(y);for(var i=0;i<st.length&&out.length<3;i++)if(visible(st[i]))out.push(st[i]);return out.length?out:firstVisible(root,'.mgy-acts');}});

S({id:'club-charter',screen:'club',area:'club',feature:charterIn,text:'CHARTER: one rule for the club, like HOME-GROWN. I keep the score. Nothing is ever blocked.',
target:'[data-fid="seg-Club-charter"]'});
S({id:'auc-tools',screen:'auction_pre',area:'auction',text:'FRANCHISES shows the other owners and what they need. ASSISTANT ticks my picks. Hold CONFIRM to go in.',target:'.mga-tools'});


A('hub',{title:'The hub',screens:['hub'],numbers:[
'Board confidence runs from 0 to 100. Results against what your squad should manage move it most.',
'SIM TO plays the matches for you, ball by ball, with your plan and your sliders. It stops before a final and on auction day.']});
A('squad',{title:'The squad',screens:['squad'],numbers:[
'OVR, 0 to 99, is today\'s ability: batting, bowling and fielding together.',
'The potential stars (1 to 5) are the scouts\' estimate of a player\'s ceiling, shown as a range: better scouts, a narrower range.',
'Form moves with every match. A player in form times the ball better, and the young ones grow faster on it.',
'TO S3 means the contract ends after season 3. It renews at the season\'s end unless you mark them for release.']});
A('selection',{title:'Selection',screens:['selection'],numbers:[
'Red notes stop the match: not eleven, a player twice, a player who isn\'t ours. The rest are warnings.',
'No keeper picked? Someone else takes the gloves.',
'The chip by each batter is how they start every match, from VERY DEFENSIVE to VERY AGGRESSIVE.']});
A('tactics',{title:'Tactics',screens:['tactics'],numbers:[
'AUTO is the captain\'s call at the time: the phase, the score, the batter.',
'SLIPS IN brings the catchers in, ON THE ROPE sends them back to the boundary, STANDARD is in between.',
'The two positions you always want are swapped into every field the captain sets.']});
A('matchday',{title:'Match day',screens:['matchday'],numbers:[
'The pitch matters: green helps the seamers, dry helps the spinners, cracked helps nobody\'s nerves.',
'Their danger men are the ones most likely to hurt you. TACTICS is where to plan for them.',
'THE PITCH REPORT reads this match\'s own conditions: in a Test the spinners come in from day 3 as the pitch wears (a dry one turns from the start). Nothing here rains a match off.',
'THE TOSS on the report is the captain\'s read of the pitch and the sky: what AUTO will choose.']});
A('centre',{title:'The match centre',screens:['centre'],extra:['plans','field'],numbers:[
'Batting, in a T20: VERY DEFENSIVE scores about a quarter fewer runs and loses about half as many wickets. VERY AGGRESSIVE scores about a tenth more and loses about one and a half times as many.',
'Bowling moves less: about 5% on the runs and 15% on the wickets, either way.',
'NORMAL is the player\'s own game. No setting wins every match: read the game.',
'The highlights show the settings: a VERY DEFENSIVE batter\'s leaves and blocks, a VERY AGGRESSIVE one\'s swings and edges. The engine decides every shot; the reel picks the ones that show it.',
'The speed gun reads every ball in km/h: the over sheet lists the over\'s balls and the quickest.',
'Every ball is played on the real engine, whether you watch it, sim it or play it.']});
A('plans',{title:'Bowling plans',screens:[],numbers:[
'A plan pulls the bowler\'s lengths and lines towards its targets. The better and fresher the bowler, the harder the pull.',
'Batters learn: the same ball again is read better. A mixed plan keeps them guessing.',
'Tired bowlers lose accuracy. The centre says when one is tiring: rest them an over.']});
A('field',{title:'Your own fields',screens:[],feature:fieldEditor,numbers:[
'The laws are always on: the powerplay\'s limit outside the ring, five out at most in white-ball cricket, two behind square on the leg side. A field that breaks one cannot be saved.',
'Eight fields can be kept. Use one from THE FIELD in the match centre, for a phase in TACTICS, or in a bowling plan.']});
A('report',{title:'The report',screens:['report'],numbers:[
'The board judges results against expectations: beating a better side counts for more than beating a worse one.',
'THE TURNING POINT is the stand, the collapse, the spell or the over that decided the match.',
'WHAT THE TACTICS DID takes each part of the match (the powerplay, the middle overs, the death) with your field or your batting in it, against your average. A slider off NORMAL also gets a verdict: PAID OFF, COST YOU or EVEN, in runs against your NORMAL balls.']});
A('signings',{title:'Signings',screens:['signings'],extra:['table'],numbers:[
'A signing\'s fee and the rest of the season\'s wages come out of the BANK. Their wage counts against the cap every season.',
'THE BOOKS (THE CLUB): the sponsor, the gate and prize money come in; the wages are paid each summer. In the red, the board gets restless.',
'Three signings a window. The selling province keeps at least thirteen, and a squad tops out at eighteen.']});
A('academy',{title:'The academy',screens:['academy'],numbers:[
'The stars are a range, not a number. The better your scouts and network, the narrower it gets.',
'Boys grow with games, coaching and their work ethic. The board likes a debut at 21 or under.']});
A('training',{title:'Training',screens:['training'],numbers:[
'Points land after matches. The training ground\'s level and the head coach\'s stars set the pace.']});
A('board',{title:'The board',screens:['board'],numbers:[
'Confidence moves after every match, and again at the season\'s end with the objectives.',
'Below 35: a warning. Below 25 at the season\'s end: the sack (12 in your first season there). Below 5 mid-season, after six matches, it can come early.',
'Several jobs at once cost confidence at each board for divided attention. A job on AUTO costs half.']});
A('review',{title:'The season\'s end',screens:['review'],numbers:[
'Contracts ending renew at the player\'s new worth unless marked for release.',
'An offer shows the salary and the length. Some jobs go alongside your own; a province\'s replaces it.']});
A('legends',{title:'Legends',screens:['legends','legendsxi','moment','legendsend'],feature:legendsIn,numbers:[
'Legends matches are friendlies: they never touch the season, the table or the board.',
'Every man plays at his best: the all-time XIs come from the world\'s own records.',
'The LEGENDS record keeps every win, save and loss, and each classic moment remembers your best.']});
A('history',{title:'History',screens:['clubhistory','story'],feature:historyIn,numbers:[
'HISTORY: every season of a side, its trophies, its managers, its leading run-scorers and wicket-takers.',
'The HONOURS BOARD lists every hundred and five-for, for the side and against it.',
'THE SEASON\'S CARD comes with each season\'s review. MY BOOK, MY CAREER and THE CLUB open the history too.']});
A('office',{title:'Your club',screens:['club_players','club_kit','club_plan','club_loans'],feature:clubIn,extra:['table'],numbers:[
'Every edit stays in this career: its world, its names, its kit. Another save never sees them.',
'Loans: up to three out at once, home at the season\'s end. A loan in costs half the player\'s wage. A long injury to one of the best seven opens one INJURY COVER signing outside the window; the academy\'s best is offered first.',
'The planning card reads the world\'s own odds (age, games, form) and the dressing room. Each name comes with what I would do.']});

A('club',{title:'The club',screens:['club'],feature:charterIn,numbers:[
'Facilities are paid from the bank and ready next season. Each goes from level 1 to 5.',
'A charter is one rule for the club. It is kept a season when the rule holds all season; three seasons in a row and it goes on the honours board.',
'HOME-GROWN and THE BUILDERS are goals: on course until your third season, then the tally must be reached.',
'Breaking a charter costs nothing. It is noted, and a new one is signed at the season\'s end.']});
A('table',{title:'The table',screens:[],feature:clubIn,numbers:[
'Up to three offers. Their patience comes from their mood, your club\'s pull and their age.',
'A star asks more and gives less; a veteran wants one year. Lowball too far and it costs you two rounds.',
'PAY WHAT THEY ASK signs at the asking price in one tap. A renewal left alone renews at the ask.']});
A('auction',{title:'Auction day',screens:['auction_pre','auction_cat'],numbers:[
'One purse for the season, T$10M. Every price is a salary until the next mega auction.',
'A mega auction every third season: up to four kept, two overseas at most. Mini auctions in between.',
'Squads of 15 to 18, seven overseas at most, every role covered.']});


T._enable=function(on){Q.on=on===null||on===undefined?null: !!on;return enabled();};
T._reset=function(){STORE=null;try{window.localStorage.removeItem(KEY);}catch(e){}Q.force=null;Q.local=null;Q.cBalls= -1;Q.runs={};hideMark(true);return store();};
T._reload=function(){STORE=null;return store();};
T._state=function(){return{mode:store().mode,hold:store().hold,seen:Object.keys(store().seen),offer:store().offer,up:CUR?CUR.step.id:null,force:Q.force,local:Q.local?Q.local.ids.slice():null,cBalls:Q.cBalls};};
T._blocked=function(screen){return blocked(screen||current());};
T._pending=function(screen,ctx){var p=pending(screen,ctx||{screen:screen,root:null});return p?p.step.id:null;};
T._done=function(how){done(how||'got');};
T._see=function(id){markSeen(id);};
T._offerDue=offerDue;
T._check=check;
T._place=function(){if(CUR)place();return CUR?L.bub.getAttribute('data-side'):null;};


T._qa=function(id,o){
o=o||{};
var F=Flow(),U=Mui(),P=window.Promise;
if(!F|| !F._qa|| !U|| !P)return P?P.resolve('SKIP: no Manager Career'):null;
Q.on=true;
var wait=function(ms){return new P(function(r){setTimeout(r,ms);});};
var until=function(fn,ms,what){
return new P(function(res,rej){
var t0=Date.now();
(function go(){var v=false;try{v=fn();}catch(e){v=false;}if(v){res(v);return;}if(Date.now()-t0>(ms||20000)){rej(new Error('timeout: '+what));return;}setTimeout(go,60);})();
});
};
hideMark(true);
Q.local=null;
var st=T._reset();
var C0=Ctr(),toCentre= /^(c-|help-centre)/.test(String(id));
if(!toCentre&&C0&&C0.isOpen()){try{C0.close();}catch(e){}try{U.setHidden(false);}catch(e2){}}
try{U.closeSheet(true);U.stage.clear();}catch(e3){}
if(id==='offer'){
Q.force=null;
return F._qa('slots').then(function(){st=T._reset();return F._qa('hub');}).then(function(){
return until(function(){return document.querySelector('.mgt-offer.is-in');},8000,'the tour card');
}).then(function(){return wait(rm()?60:450);}).then(function(){return'tour offer: '+U.current();},function(e){return'ERROR: '+e.message;});
}
if(id==='hold'){

Q.force=null;
return F._qa('hub-starter').then(function(){
var s3=store();s3.mode='on';s3.offer=1;s3.hold=1;persist();
U.refresh();
return until(function(){return document.querySelector('.mgt-hold');},8000,'the TOUR row');
}).then(function(){return wait(rm()?60:450);}).then(function(){return'tour hold: '+U.current();},function(e){return'ERROR: '+e.message;});
}
var help= /^help-(.+)$/.exec(id);
var step=help?null:stepById(id);
if(!help&& !step)return P.resolve('SKIP: no step '+id);

st.mode=help?'off':'on';st.offer=1;
STEPS.forEach(function(s){if(step&&s.order<step.order&&s.screen===step.screen)st.seen[s.id]=1;});
persist();
Q.force=help?'__none__':id;
var scr=help?({auction:'auction_pre',history:'clubhistory',office:'club_plan'}[help[1]]||help[1]):step.screen,chain;
var YC={club_players:'yc-players',club_kit:'yc-kit-before',club_plan:'yc-plan',club_loans:'yc-loans-out',table:'yc-haggle'};
if(scr==='centre')chain=qaCentre(step,o,wait,until);
else if(/^(legends|legendsxi|moment|legendsend)$/.test(scr))chain=TC.ManagerLegendsUI&&TC.ManagerLegendsUI._qa?TC.ManagerLegendsUI._qa('legends'):P.resolve('SKIP: no legends');
else if(YC[scr])chain=F._qa(YC[scr]);
else if(scr==='clubhistory'||scr==='story')chain=TC.ManagerHistoryUI&&TC.ManagerHistoryUI._qa?TC.ManagerHistoryUI._qa(scr==='story'?'story':'history'):P.resolve('SKIP: no history');
else if(scr==='auction_pre')chain=F._qa('auction_pre');
else if(scr==='review')chain=F._qa('review').then(function(r){

var m=safe(function(){return F.mgr();},null);
try{U.stage.clear();}catch(e){}
if(m&& !/^SKIP/.test(String(r))&& !arr(m.offers).length){
m.offers.push({id:'qa:tour',kind:'franchise',ref:'tpl:mmn',team:'Mumbai Insomniacs',salary:200000,salaryText:'T$200k',length:2,text:'We have watched your province. We would like the same, but in pink.'});
U.refresh();
}
return wait(300).then(function(){return r;});
});
else if(scr==='report')chain=F._qa('report');
else if(scr==='matchday')chain=F._qa('matchday');
else if(scr==='hub')chain=F._qa('hub');
else chain=F._qa(scr);
return chain.then(function(r){
if(/^SKIP/.test(String(r)))return r;
try{U.dropToasts();}catch(e){}
if(help){
Q.force=null;
return wait(300).then(function(){
var b=document.querySelector(scr==='centre'?'#tc-mmc .mgt-help':'.mg-screen.is-in .mgt-help');
if(!b)return'ERROR: no ? on '+scr;
b.click();
return until(function(){return document.querySelector('.mgt-sheet');},6000,'the help sheet').then(function(){return'tour help '+help[1]+': '+current();});
});
}
if(scr==='centre'){poll(true);}
schedule(80);
return until(function(){return CUR&&CUR.step.id===id;},o.ms||25000,'the mark '+id).then(function(){
return wait(rm()?60:320).then(function(){place();return'tour '+id+': '+current();});
},function(){return'SKIP: the mark '+id+' did not come ('+blocked(scr)+')';});
},function(e){return'ERROR: '+(e&&e.message);});
};

function qaCentre(step,o,wait,until){
var F=Flow(),C=Ctr();

var bowl= !!(step&&step.when&&safe(function(){return step.when({bat:false,bowl:true,live:true})&& !step.when({bat:true,bowl:false,live:true});},false));
var open=function(){
if(C&&C.isOpen())return wait(200);
return F._qa('matchday').then(function(){
var Fs=F._state;
if(!Fs.toss)F.toss('heads');
if(Fs.toss&&Fs.toss.choose)F.tossChoose('bat');
return wait(300);
}).then(function(){F.toCentre();return until(function(){return Ctr()&&Ctr().isOpen();},30000,'the centre');}).then(function(){return wait(900);});
};
return open().then(function(){
C=Ctr();
var D=C.debug;
try{D.closeSheet();D.hideCard();}catch(e){}
var ctx=centreCtx();
var chain=window.Promise.resolve();
if(bowl&&ctx.bat){
chain=chain.then(function(){D.watch('none');D.stopW(false);D.run('innings');return until(function(){var x=C.state();return!x.run&& !x.anim&& !x.reel;},90000,'the innings');})
.then(function(){return wait(600);}).then(function(){

for(var g=0;g<4;g++){var x=C.state();if(x.sheet||x.card){try{D.closeSheet();D.hideCard();}catch(e){}}}
var b=document.querySelector('.mmc-panel--innings .mmc-tos button, .mmc-panel--innings button.btn-primary');
if(b)b.click();
return wait(500);
}).then(function(){D.over();return until(function(){var x=C.state();return!x.run&& !x.anim&& !x.reel;},30000,'an over');})
.then(function(){try{D.closeSheet();D.hideCard();}catch(e){}return wait(300);});
}
return chain.then(function(){
try{D.closeSheet();D.hideCard();}catch(e){}
if(step&&step.sheet){var tab=step.sheet==='more'?'tactics':null;D.sheet(step.sheet,tab);}
return wait(400).then(function(){return'centre';});
});
});
}

TC.ManagerTour=T;
})(window.TC=window.TC||{});
