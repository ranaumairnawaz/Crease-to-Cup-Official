























(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var doc=root.document;

var S={on:false,built:false,hand:'R',view:'classic',bowler:'medium',screen:null,mode:null,drag:null,loftMode:'toggle',glow:[]};
var E={};
var CTL_SCALE={s:0.86,m:1,l:1.16};

function report(e,where){
try{if(TC.Game&&TC.Game.reportError)TC.Game.reportError(e,'batadv.'+where);else if(root.console)root.console.error(e);}catch(x){}
}
function sfx(name,opts){try{if(TC.Audio&&TC.Audio.play)TC.Audio.play(name,opts);}catch(e){}}
function now(){return TC.Util&&TC.Util.now?TC.Util.now():Date.now();}
function evTime(ev){return TC.Util&&TC.Util.eventTime?TC.Util.eventTime(ev):now();}
function h(tag,cls,attrs,kids){
var el=doc.createElement(tag);
if(cls)el.className=cls;
if(attrs)for(var k in attrs){
if(!Object.prototype.hasOwnProperty.call(attrs,k)||attrs[k]===null||attrs[k]===undefined)continue;
if(k==='text')el.textContent=attrs[k];
else if(k==='html')el.innerHTML=attrs[k];
else el.setAttribute(k,attrs[k]);
}
if(kids)(Array.isArray(kids)?kids:[kids]).forEach(function(c){if(c)el.appendChild(c);});
return el;
}
function toggle(el,cls,on){if(el)el.classList[on?'add':'remove'](cls);}
function BA(){return TC.BatAdv||null;}
function handSign(){return S.hand==='L'? -1:1;}


var PLAY_SVG='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 4.6l12 7.4-12 7.4z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
var MODE_META={
defend:{label:'DEFEND',aria:'Defend: the dead bat'},
loft:{label:'LOFT',aria:'Loft: in the air'},
cheeky:{label:'CHEEKY',aria:'Cheeky: sweeps, scoops, ramps, the charge'}
};

function bindPress(el,fn,up){
var active={},count=0;
el.addEventListener('pointerdown',function(ev){
if(ev.button!==undefined&&ev.button>0)return;
ev.preventDefault();ev.stopPropagation();
if(!active[ev.pointerId]){active[ev.pointerId]=true;count++;}
el.classList.add('is-down');
fn(ev);
});
var release=function(ev){
if(active[ev.pointerId]){delete active[ev.pointerId];count--;}
if(count<=0){count=0;active={};el.classList.remove('is-down');if(up)up(ev);}
};
['pointerup','pointercancel','pointerleave','lostpointercapture'].forEach(function(t){el.addEventListener(t,release);});
el.addEventListener('contextmenu',function(ev){ev.preventDefault();});
}
function modeButton(m){
var meta=MODE_META[m];
var el=h('button','adv-mode adv-mode--'+m,{type:'button',tabindex:'-1','aria-pressed':'false','aria-label':meta.aria,'data-noskip':'','data-mode':m},
[h('span','adv-dot',{'aria-hidden':'true'}),h('span','adv-mtxt',{text:meta.label})]);
bindPress(el,function(){
setMode(S.mode===m?null:m);
if(S.mode==='cheeky'&&TC.FirstBall)TC.FirstBall.cheeky('advanced');
sfx('ui_toggle',{volume:0.6});
});
return el;
}
function build(){
if(S.built|| !doc)return!!S.built;
var foot=doc.querySelector('.tc-play .tc-foot');
if(!foot)return false;
S.built=true;
E.knob=h('span','adv-knob',{'aria-hidden':'true'});
E.arrow=h('span','adv-arrow',{'aria-hidden':'true'});
E.base=h('span','adv-base',{'aria-hidden':'true'},[h('span','adv-ring'),h('span','adv-tick adv-tick--up'),h('span','adv-tick adv-tick--down'),
h('span','adv-tick adv-tick--l'),h('span','adv-tick adv-tick--r'),E.arrow,E.knob]);
E.label=h('span','adv-aim',{'aria-hidden':'true'});
E.stick=h('div','adv-stick',{role:'slider','aria-label':'Aim the shot','aria-valuetext':'No aim: straight','data-noskip':''},[E.label,E.base]);
E.play=h('button','adv-play',{type:'button',tabindex:'-1','aria-label':'Play the shot','data-noskip':''},
h('span','adv-plate',{'aria-hidden':'true'},[h('span','adv-pic',{html:PLAY_SVG}),h('span','adv-pcap',{text:'PLAY'})]));
E.modes={};
MODES().forEach(function(m){E.modes[m]=modeButton(m);});
E.ref=h('span','adv-footref',{'aria-hidden':'true'});
E.root=h('div','tc-adv',{'data-noskip':'','aria-label':'Aim batting controls'},[E.ref,E.stick,E.modes.cheeky,E.modes.defend,E.modes.loft,E.play]);
foot.appendChild(E.root);



try{if(typeof ResizeObserver==='function')new ResizeObserver(syncGrow).observe(E.root);}catch(e){}
bindStick();
bindPress(E.play,function(ev){
var t=evTime(ev);
try{if(TC.Input&&typeof TC.Input.pressAdv==='function')TC.Input.pressAdv({screen:S.screen,mode:S.mode},t,'touch');}catch(e){report(e,'play');}
});
applyPrefs(S.prefs||null);
render();
return true;
}
function syncGrow(){
try{
var play=doc.querySelector('.tc-play');
if(!play|| !E.root|| !E.ref)return;
var g=Math.max(0,Math.round((+E.root.offsetHeight||0)-(+E.ref.offsetHeight||0)));
if(g!==S.grow){S.grow=g;play.style.setProperty('--adv-grow',g+'px');}
}catch(e){}
}
function MODES(){var B=BA();return B?B.MODES.slice():['defend','loft','cheeky'];}


function bindStick(){
var el=E.stick;
function vec(ev){
var r=E.base.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,rad=Math.max(10,r.width/2);
var dx=(ev.clientX-cx)/rad,dy=(ev.clientY-cy)/rad,m=Math.sqrt(dx*dx+dy*dy);
if(m>1){dx/=m;dy/=m;m=1;}
return{x:dx,y: -dy,m:m};
}
function apply(v){
var B=BA(),dead=B?B.TUNING.dead:0.3;
S.vec=v;
S.screen=v.m>=dead?Math.round(Math.atan2(v.x,v.y)*1800/Math.PI)/10:null;
render();
}
el.addEventListener('pointerdown',function(ev){
if(ev.button!==undefined&&ev.button>0)return;
ev.preventDefault();ev.stopPropagation();
S.drag={id:ev.pointerId,moved:false,t0:now()};
try{el.setPointerCapture(ev.pointerId);}catch(e){}
el.classList.add('is-down');
apply(vec(ev));
});
el.addEventListener('pointermove',function(ev){
if(!S.drag||S.drag.id!==ev.pointerId)return;
ev.preventDefault();
S.drag.moved=true;
apply(vec(ev));
});
var end=function(ev){
if(!S.drag||S.drag.id!==ev.pointerId)return;
S.drag=null;
el.classList.remove('is-down');

render();
};
['pointerup','pointercancel','lostpointercapture'].forEach(function(t){el.addEventListener(t,end);});
el.addEventListener('contextmenu',function(ev){ev.preventDefault();});
}


function aimWord(){
var B=BA();
if(!B)return'';

if(S.screen===null)return S.mode==='cheeky'&&B.TUNING?B.cheekyLabel(B.TUNING.noAim||0,S.bowler):'';
var field=B.fieldFromScreen?B.fieldFromScreen(S.screen,handSign(),S.view):handSign()*S.screen;
if(S.mode==='cheeky')return B.cheekyLabel(field,S.bowler);
var z=B.zoneOf(field);
return z?z.label:'';
}
function render(){
if(!S.built)return;
var r=1,B=BA(),dead=B?B.TUNING.dead:0.3;
var on=S.screen!==null;
var m=on&&S.vec&&S.vec.m>=dead?Math.min(1,S.vec.m):on?1:0;
var a=on?S.screen*Math.PI/180:0;

E.stick.style.setProperty('--kx',(on?Math.sin(a)*m*r:0).toFixed(3));
E.stick.style.setProperty('--ky',(on? -Math.cos(a)*m*r:0).toFixed(3));
E.stick.style.setProperty('--ka',(on?S.screen:0).toFixed(1)+'deg');
toggle(E.stick,'is-aimed',on);
toggle(E.stick,'is-cheeky',S.mode==='cheeky');
var w=aimWord();
E.label.textContent=w;
toggle(E.label,'is-on',!!w);
E.stick.setAttribute('aria-valuetext',w||'No aim: straight');
MODES().forEach(function(k){
var el=E.modes[k];
toggle(el,'is-on',S.mode===k);
el.setAttribute('aria-pressed',S.mode===k?'true':'false');
});
toggle(E.root,'has-mode',!!S.mode);
}
function setMode(m){
var B=BA();
S.mode=B?B.normMode(m):m||null;
render();
}
function setAim(screen){
S.screen=screen===null||screen===undefined|| !isFinite(screen)?null:Math.round(+screen*10)/10;
S.vec=S.screen===null?null:{x:Math.sin(S.screen*Math.PI/180),y:Math.cos(S.screen*Math.PI/180),m:1};
render();
}


function setOn(on){
on= !!on;
if(on)build();
S.on=on;
var play=doc?doc.querySelector('.tc-play'):null;
toggle(play,'tc-batadv',on);
if(TC.UI&&TC.UI.moveSync)TC.UI.moveSync();
if(!on){S.drag=null;glow(null);}
return on;
}
function applyPrefs(settings){
var s=settings&&typeof settings==='object'?settings:S.prefs||{};
S.prefs=s;
S.loftMode=s.loftMode||'toggle';
if(!E.root)return;
var k=CTL_SCALE[s.controlSize]||1,op=Number(s.controlOpacity);
E.root.style.setProperty('--ctl-scale','calc('+k+' * var(--ctl-k, var(--ui-k, 1)))');
E.root.style.setProperty('--ctl-op',(isFinite(op)&&op>0?Math.max(0.35,Math.min(1,op)):0.85).toFixed(2));
E.root.setAttribute('data-size',s.controlSize||'m');
}

function newBall(o){
o=o||{};
if(o.bowler)S.bowler=o.bowler;
if(o.loftMode)S.loftMode=o.loftMode;
S.screen=null;S.vec=null;S.drag=null;
if(S.mode==='cheeky'||(S.mode==='loft'&&S.loftMode==='one'))S.mode=null;
if(E.stick)E.stick.classList.remove('is-down');
render();
}
function glow(list){
S.glow=list?(Array.isArray(list)?list:[list]):[];
if(!S.built)return;
toggle(E.stick,'is-coach',S.glow.indexOf('stick')>=0);
toggle(E.play,'is-coach',S.glow.indexOf('play')>=0);
MODES().forEach(function(m){toggle(E.modes[m],'is-coach',S.glow.indexOf(m)>=0);});
}
function restart(el,cls,ms){
if(!el)return;
el.classList.remove(cls);
void el.offsetWidth;
el.classList.add(cls);
clearTimeout(el.__tcAdvT);
el.__tcAdvT=setTimeout(function(){el.classList.remove(cls);},ms);
}
function wobble(){restart(E.play,'is-wobble',420);}
function flash(name){restart(name==='stick'?E.stick:name&&E.modes&&E.modes[name]?E.modes[name]:E.play,'is-flash',240);}
function safeEls(){return S.on&&S.built?[E.base,E.play,E.modes.loft,E.modes.defend,E.modes.cheeky]:[];}


function topLayer(){
if(E.top&&E.top.parentNode)return E.top;
var ui=doc.getElementById('ui-root')||doc.body;
E.top=h('div','tc-bc tc-bc-top tc-adv-top',{'aria-live':'polite'});
ui.appendChild(E.top);
return E.top;
}
function press(el,fn){
el.setAttribute('data-noskip','');
var fired=0;
el.addEventListener('pointerdown',function(ev){
if(ev.button!==undefined&&ev.button>0)return;
ev.preventDefault();ev.stopPropagation();
el.classList.add('is-down');
fired=Date.now();
try{fn(ev);}catch(e){report(e,'card');}
});
el.addEventListener('pointerup',function(){el.classList.remove('is-down');});
el.addEventListener('pointerleave',function(){el.classList.remove('is-down');});
el.addEventListener('click',function(ev){if(Date.now()-fired>600&&ev.detail===0){try{fn(ev);}catch(e){report(e,'card');}}});
return el;
}
function hideCards(){
if(!E.card)return;
var old=E.card;
E.card=null;
old.classList.add('is-leaving');
setTimeout(function(){if(old.parentNode)old.parentNode.removeChild(old);},220);
}
function cardShell(kind,label,kick){
if(E.card&&E.card.parentNode)E.card.parentNode.removeChild(E.card);
var el=E.card=h('div','bc-ftue is-advc is-advc--'+kind,{role:'dialog','aria-label':label});
topLayer().appendChild(el);
var body=h('div','ft-body');
el.appendChild(h('div','ft-card',null,[h('div','ft-kick',null,h('span',null,{text:kick})),body]));
return body;
}
var STICK_IC='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="15.2" cy="8.8" r="3.6" fill="currentColor"/></svg>';
var BTN_IC='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.6" y="7" width="8" height="10" rx="2" fill="currentColor" transform="skewX(-10)"/><rect x="14" y="7" width="8" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2.2" transform="skewX(-10)"/></svg>';
var SWIPE_IC='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19L17.5 6.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M10.5 6h7.5v7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="5" cy="19" r="2.4" fill="currentColor"/></svg>';


function choiceCard(o){
o=o||{};
var done=false;
var once=function(fn){return function(){if(done)return;done=true;sfx('ui_confirm',{volume:0.7});try{if(typeof fn==='function')fn();}catch(e){report(e,'choice');}};};
var res=typeof o.result==='string'&&o.result?o.result:null;





var pk= !!o.pick;
var body=cardShell(pk?'pick':'choice',pk?String(o.title||'Which felt best?'):res?res+' How do you want to bat?':'How do you want to bat?',res?'RESULT':'YOUR CONTROLS');
if(res&&E.card)E.card.classList.add('has-result');
if(pk&&E.card)E.card.classList.add('is-pick');
var pick=function(scheme){return once(function(){if(typeof o.onPick==='function')o.onPick(scheme);});};
function choice(cls,title,line,fn,ic){
return press(h('button','ft-choice '+cls,{type:'button'},[h('span','ft-ic',{html:ic}),h('span','ft-ch-t',null,[h('b',null,{text:title}),h('small',null,{text:line})])]),fn);
}
var B=BA(),cur=B?B.normScheme(o.current):'normal',bestV=pk&&B?B.normScheme(o.best||o.current):null;


var LBL=B&&B.SCHEME_LABELS?B.SCHEME_LABELS:{normal:'TAP',swipe:'SWIPE',advanced:'AIM'};
var NOTE=B&&B.SCHEME_NOTES?B.SCHEME_NOTES:{};
var IC={normal:BTN_IC,swipe:SWIPE_IC,advanced:STICK_IC};
var CLS={normal:'ft-choice--normal',swipe:'ft-choice--swipe',advanced:'ft-choice--adv'};
var order=B&&B.ORDER?B.ORDER:['normal','swipe','advanced'];



var kids=[
res?h('b','ft-title advc-res',{text:res}):null,
pk?h('b','ft-title',{text:String(o.title||'WHICH FELT BEST?')})
:res?h('p','ft-text advc-q',{text:'HOW DO YOU WANT TO BAT?'}):h('b','ft-title',{text:'HOW DO YOU WANT TO BAT?'}),
h('div','advc-pair advc-three',null,order.map(function(v){
var line=pk&&o.lines&&typeof o.lines[v]==='string'?o.lines[v]:NOTE[v]||'';
var el=choice(CLS[v]+(cur===v?' is-current':'')+(pk&&bestV===v?' is-best':''),LBL[v],line,pick(v),IC[v]);
el.setAttribute('data-scheme',v);
return el;
})),
o.tried===false&&typeof o.onTry==='function'?press(h('button','ft-skip advc-try',{type:'button',text:'TRY AIM FIRST: 6 BALLS'}),once(o.onTry)):null,
h('p','ft-text advc-note',{text:pk&&o.note?String(o.note):(B&&B.SCHEME_SHARED)||'Same leaderboards. Change it any time.'}),

pk&&typeof o.onAgain==='function'&&typeof o.onSkip==='function'?h('div','ft-row advc-foot',null,[
press(h('button','ft-skip advc-again',{type:'button',text:String(o.againText||'TRY THEM AGAIN')}),once(o.onAgain)),
press(h('button','ft-skip advc-skip',{type:'button',text:String(o.skipText||'SKIP')}),once(o.onSkip))
])
:pk&&typeof o.onSkip==='function'?press(h('button','ft-skip advc-skip',{type:'button',text:String(o.skipText||'SKIP')}),once(o.onSkip)):null
];
kids.forEach(function(k){if(k)body.appendChild(k);});
return E.card;
}

function newCard(o){
o=o||{};
var done=false;
var once=function(fn){return function(){if(done)return;done=true;sfx('ui_confirm',{volume:0.7});try{if(typeof fn==='function')fn();}catch(e){report(e,'new');}};};
var body=cardShell('new','New: aim batting','NEW');
[h('b','ft-title',{text:'AIM BATTING'}),
h('p','ft-text',{text:'A stick to aim it. DEFEND, LOFT or CHEEKY. Then PLAY, on time. Sweeps, scoops and ramps, if you dare.'}),
press(h('button','ft-go',{type:'button'},[h('b',null,{text:'TRY IT'}),h('small',null,{text:'SIX BALLS · ABOUT A MINUTE'})]),once(o.onTry)),
press(h('button','ft-skip',{type:'button',text:'NOT NOW'}),once(o.onLater)),
h('p','ft-text advc-note',{text:'Settings has it too: Controls, HOW YOU BAT.'})
].forEach(function(k){body.appendChild(k);});
return E.card;
}

TC.BatAdvUI={
setOn:setOn,isOn:function(){return S.on;},build:build,
newBall:newBall,
setHand:function(hd){S.hand=hd==='L'?'L':'R';render();},

setView:function(v){v=v==='tv'?'tv':'classic';if(S.view!==v){S.view=v;render();}},
setBowler:function(t){S.bowler=t||'medium';render();},
state:function(){return{screen:S.screen,mode:S.mode,on:S.on,hand:S.hand,label:aimWord()};},
setAim:setAim,setMode:setMode,glow:glow,wobble:wobble,flash:flash,
applyPrefs:applyPrefs,safeEls:safeEls,
choiceCard:choiceCard,newCard:newCard,hideCards:hideCards,cardUp:function(){return!!(E.card&&E.card.parentNode);}
};
})(typeof window!=='undefined'?window:globalThis);
