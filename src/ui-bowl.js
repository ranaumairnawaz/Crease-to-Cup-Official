


















































































(function(TC){
'use strict';
var BU=TC.BowlUI={};
var E={},S={open:false,step:null,handlers:{},model:null,drag:null,varIds:[],keys:false,hideT:0,u:0,
info:null,wheelKey:'',mapT:0,coach:null,coachSeen:{},lastOverKey:'',infoAt:0,
aimAt:0,burstAt:0,armT:0,runAt:0,topKey:'',condOpen:false,condT:0,lineText:'',
lineFresh:false,lineT:0,fitRaf:0,resizeT:0,lt:false,stripKey:'',
scheme:'normal',pad:null,padRaf:0,markP:null,flk:null,sent:false,ghostKey:'',swipeCard:false,
otherDown:null};



var ARM={aim:600,burst:650,earlyU:0.3,spotMs:1500,spotPx:48};
var COACH_KEY='tonk.bowl.coach.v1';



var FIELD_TIP='Tap SET FIELD to pick a ready-made field.';
var RUN_NOW='Now tap RUN IN.';





var MAP_TIP='You set the field. Tap SET FIELD to move any fielder.',MAP_TIP_MS=5200;

var SWIPE_HINT='Slide up from BOWL to aim. Let go to run in.',RUN_NOW_SWIPE='Now slide up from BOWL and let go.';
var SWIPE_KEY_SEEN='swipe';

var LINE_MS=4200,COND_MS=4500,LINE_STALE=9000;







var TOP_FIT=['fit1','fit2','fit3','fit4','fit5','fit6','fit7','fit8'],V_FIT=['v1','v2'],V_ROW=['v2','v3','v5','v4'];

var STYLE_TIP={ANCHOR:'An anchor: {he} leaves a lot and waits for the bad ball. Dots barely bother {him}.',
HITTER:'A hitter: {he} goes over the top early. Dots make {him} swing harder.',
NUDGER:'A nudger: {he} keeps it on the ground and works the ones.',
TAIL:'A tail-ender: a bowler with a bat. Dots get to {him} quickly.'};
var ROW_ROOM=['has-line','has-tall'];
var WHEEL={minW:56,minWLt:62,minFont:9.5};


var PANEL_TOP=0.66;

var PICK_NOTE_MS=2600;

var L3_ROOM=150;

function now(){return TC.Util&&TC.Util.now?TC.Util.now():Date.now();}



var VP={w:0,h:0};
function vpReset(){VP.w=0;fitFresh();}
function vpW(){if(!VP.w){VP.w=window.innerWidth||0;VP.h=window.innerHeight||0;}return VP.w;}
function vpH(){vpW();return VP.h;}
try{
window.addEventListener('resize',vpReset,{passive:true});
window.addEventListener('orientationchange',vpReset,{passive:true});
if(window.visualViewport)window.visualViewport.addEventListener('resize',vpReset,{passive:true});
}catch(e){}
function evTime(ev){return TC.Util&&TC.Util.eventTime?TC.Util.eventTime(ev):now();}
function call(name){
var fn=S.handlers[name];
if(typeof fn!=='function')return undefined;
try{return fn.apply(null,Array.prototype.slice.call(arguments,1));}catch(e){if(window.console)console.error(e);}
return undefined;
}
function has(name){return typeof S.handlers[name]==='function';}
function h(tag,cls,attrs,kids){
var el=document.createElement(tag);
if(cls)el.className=cls;
if(attrs){
for(var k in attrs){
if(!Object.prototype.hasOwnProperty.call(attrs,k))continue;
if(k==='text')el.textContent=attrs[k];
else if(k==='html')el.innerHTML=attrs[k];
else el.setAttribute(k,attrs[k]);
}
}
(kids||[]).forEach(function(c){if(c)el.appendChild(c);});
return el;
}
function setText(el,t){if(el&&el.textContent!==t)el.textContent=t;}

function pron(text,p){return TC.Pron?TC.Pron.fill(text,p):text;}

function nameText(n){try{if(TC.ProUI&&TC.ProUI.kit&&typeof TC.ProUI.kit.nameText==='function')return TC.ProUI.kit.nameText(n);}catch(e){}return String(n||'');}
function toggle(el,cls,on){if(el)el.classList[on?'add':'remove'](cls);}
function sfx(name,opts){try{if(TC.Audio&&(!TC.Audio.has||TC.Audio.has(name)))TC.Audio.play(name,opts);}catch(e){}}
function store(){return TC.Util&&TC.Util.store?TC.Util.store:null;}
function fm(){try{return TC.Game&&TC.Game.fullMatch?TC.Game.fullMatch():null;}catch(e){return null;}}
function BM(){return TC.BowlMode||null;}
function bowlState(){try{return TC.Game&&TC.Game.bowlState?TC.Game.bowlState():null;}catch(e){return null;}}

function press(el,fn){
el.addEventListener('pointerdown',function(ev){
if(ev.button!==undefined&&ev.button>0)return;
ev.preventDefault();ev.stopPropagation();
fn(ev);
});
el.addEventListener('click',function(ev){if(ev.detail===0)fn(ev);});
}



function ownClick(ev){
if(!ev||ev.type!=='pointerdown')return;
var eat=function(e){if(e.detail>0){e.preventDefault();e.stopPropagation();}};
var end=function(e){
if(e.pointerId!==ev.pointerId)return;
window.removeEventListener('pointerup',end,true);window.removeEventListener('pointercancel',end,true);
setTimeout(function(){window.removeEventListener('click',eat,true);},60);
};
window.addEventListener('click',eat,true);
window.addEventListener('pointerup',end,true);window.addEventListener('pointercancel',end,true);
}


var GLYPH={
stock:'<circle cx="12" cy="12" r="7.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M8.2 6.6c2 3.4 2 7.4 0 10.8M15.8 6.6c-2 3.4-2 7.4 0 10.8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="1.6 1.6"/>',
yorker:'<path d="M12 3v11" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M7 10l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 20h14" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
wideyorker:'<path d="M8 3l7 11" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M11 13.5l4.6 1.4 1-4.7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 20h16" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M6 17v3" stroke="currentColor" stroke-width="2" opacity=".6"/>',
bouncer:'<path d="M3 20l6-12 3 5 3-9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 4h4v4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 21h16" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".6"/>',
outswing:'<path d="M8 21c0-7 1-12 9-16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><path d="M12.5 4.4L17 5l-1 4.4" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>',
inswing:'<path d="M16 21c0-7-1-12-9-16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><path d="M11.5 4.4L7 5l1 4.4" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>',
offcutter:'<path d="M14 21V12" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><path d="M14 12L6 5" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><path d="M6 9.5V5h4.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="14" cy="12" r="1.8" fill="currentColor"/>',
legcutter:'<path d="M10 21V12" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><path d="M10 12l8-7" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><path d="M18 9.5V5h-4.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="10" cy="12" r="1.8" fill="currentColor"/>',
slower:'<circle cx="12" cy="13" r="8" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M12 8.5V13l3 2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M9.5 3h5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
flight:'<path d="M3 19C6 5 14 3 21 15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="3 2.4"/><circle cx="20" cy="17" r="2.6" fill="currentColor"/>',
arm:'<path d="M3 12h15" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M14 7l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
quicker:'<path d="M3 12h12" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M12 7l5 5-5 5M16 7l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
carrom:'<path d="M18 5a7 7 0 1 0 1.6 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M20 4v5h-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9" cy="12" r="1.8" fill="currentColor"/>',
googly:'<path d="M18 5a7 7 0 1 0 1.6 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M20 4v5h-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
topspin:'<circle cx="12" cy="9" r="5.5" fill="none" stroke="currentColor" stroke-width="2.3"/><path d="M12 3.5a5.5 5.5 0 0 1 5.5 5.5" fill="none" stroke="currentColor" stroke-width="2.3"/><path d="M5 21l3.5-5.5L12 19l3.5-3.5L19 21" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
flipper:'<path d="M3 9c4 0 6 2 8 6s4 4 10 4" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><path d="M3 20h18" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".6"/>',


wobble:'<path d="M2.4 15.6l3.3-6.2 3.3 8.4 3.3-8.4 3.2 6.2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="19.7" cy="15.6" r="3.1" fill="currentColor"/>',
knuckle:'<path d="M3 9c5-3.4 10-3.4 13.4 0.6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="3 2.4"/><path d="M16.4 9.6c1.2 1.8 1.8 4 2 6.4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="18.6" cy="19" r="2.6" fill="currentColor"/>',
lock:'<rect x="6" y="11" width="12" height="9" rx="2" fill="currentColor"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3" fill="none" stroke="currentColor" stroke-width="2.2"/>',
repeat:'<path d="M4 12a8 8 0 0 1 13.6-5.7L20 8.7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M20 3.5v5.2h-5.2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 12a8 8 0 0 1-13.6 5.7L4 15.3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
side:'<path d="M7 20V9M17 20V9M12 20V9" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M4 6h16" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M4 6l3-3M20 6l-3-3" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
map:'<rect x="7" y="3" width="10" height="18" rx="1.5" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="10.5" cy="9" r="1.4" fill="currentColor"/><circle cx="13.5" cy="12.5" r="1.4" fill="currentColor"/><circle cx="11" cy="15.5" r="1.4" fill="currentColor"/>'
};
function glyph(id){return'<svg viewBox="0 0 24 24" aria-hidden="true">'+(GLYPH[id]||GLYPH.stock)+'</svg>';}



var GLYPH_SIDE={outswing:1,inswing: -1,offcutter: -1,legcutter:1,wideyorker:1};
function glyphFor(v,hand){
var drawn=GLYPH_SIDE[v.id];
if(!drawn)return glyph(v.id);
var off=hand==='L'?1: -1;
var want=v.id==='wideyorker'?off:v.dir==='AWAY'?off:v.dir==='IN'? -off:drawn;
if(want===drawn)return glyph(v.id);
return'<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="matrix(-1 0 0 1 24 0)">'+GLYPH[v.id]+'</g></svg>';
}
function strikerHand(){
try{var sd=TC.Game&&typeof TC.Game.sides==='function'?TC.Game.sides():null;if(sd&&sd.hand)return sd.hand;}catch(e){}
return'R';
}

var FOCUS_IC='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 8.5V4.8A1.8 1.8 0 014.8 3h3.7M15.5 3h3.7A1.8 1.8 0 0121 4.8v3.7M21 15.5v3.7a1.8 1.8 0 01-1.8 1.8h-3.7M8.5 21H4.8A1.8 1.8 0 013 19.2v-3.7" '+
'fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="12" r="4.6" fill="none" stroke="currentColor" stroke-width="2.2"/>'+
'<circle cx="12" cy="12" r="1.7" fill="currentColor"/></svg>';


BU.init=function(rootEl,handlers){
S.handlers=handlers||{};
if(E.root)return;
E.root=h('div','tb',{'aria-hidden':'true'});


E.root.inert=true;
E.drag=h('div','tb-drag',{role:'application','aria-label':'Aim: tap or drag on the pitch'});


E.mark=h('div','tb-mark',{'aria-hidden':'true'},[E.markLen=h('b','tb-mark-len'),E.markLine=h('span','tb-mark-line'),
h('span','tb-mark-wide',{text:'WIDE!'})]);
E.catcher=h('div','tb-catch',{'aria-label':'Tap to release'});

E.top=h('div','tb-top',null,[
E.strip=h('div','tb-strip',null,[
E.hand=h('span','tb-hand',{text:'RHB'}),
E.bat=h('span','tb-bat tc-name'),
E.batScore=h('span','tb-bat-score num'),

E.batStyle=h('span','tb-chip tb-chip--style'),
E.batState=h('span','tb-chip tb-chip--state'),
E.weak=h('span','tb-chip tb-chip--weak'),

E.stripFh=h('span','tb-chip tb-chip--fh',{text:'FREE HIT'})
]),
E.over=h('div','tb-over',null,[
E.title=h('span','tb-title',null,[E.titleL=h('span','tb-l'),E.titleS=h('span','tb-s')]),
E.figs=h('span','tb-figs num',null,[E.figsL=h('span','tb-l'),E.figsS=h('span','tb-s'),E.figsT=h('span','tb-t')]),
E.fh=h('span','tb-fh',{text:'FREE HIT'}),
E.condBtn=h('button','tb-cond-btn',{type:'button','aria-expanded':'false','aria-label':'Conditions'},
[E.condTxt=h('span','tb-cond-txt'),E.condMore=h('b','tb-cond-more num')]),
E.energy=h('span','tb-energy',{title:'Energy'},[E.energyFill=h('i','tb-energy-fill'),E.energyLabel=h('b','tb-energy-label')])
]),
E.conds=h('div','tb-conds',{role:'list','aria-label':'Conditions'}),
E.line=h('div','tb-line',{'aria-live':'polite'})
]);

E.plans=h('div','tb-plans',{role:'group','aria-label':'Plans'});
E.aim=h('div','tb-aim',null,[
h('div','tb-aim-row',null,[E.aimLen=h('b','tb-aim-len'),h('i','tb-dot'),E.aimLine=h('span','tb-aim-line'),E.wide=h('span','tb-wide',{text:'WIDE!'})]),
E.desc=h('div','tb-desc')
]);
E.wheel=h('div','tb-wheel',{role:'radiogroup','aria-label':'Delivery'});
E.fieldSeg=h('div','tb-seg');
E.sideBtn=h('button','tb-tool tb-tool--side',{type:'button','aria-label':'Over or around the wicket'},
[h('span','tb-tool-ic',{html:glyph('side')}),E.sideTxt=h('span','tb-tool-txt',{text:'OVER'})]);
E.mapBtn=h('button','tb-tool tb-tool--map',{type:'button','aria-label':'Pitch map'},[h('span','tb-tool-ic',{html:glyph('map')}),h('span','tb-tool-txt',{text:'MAP'})]);
E.go=h('button','tb-go',{type:'button','aria-label':'Run in: tap, then tap again in the lime'},[h('span','tb-go-in',{html:'<b>RUN IN</b>'})]);
E.toolsR=h('div','tb-tools-r',null,[E.sideBtn,E.mapBtn]);

E.focus=h('button','tb-focus',{type:'button',hidden:true,'aria-pressed':'false','aria-label':'Focus'},[
h('span','tb-focus-ic',{html:FOCUS_IC,'aria-hidden':'true'}),
h('span','tb-focus-txt',{text:'FOCUS','aria-hidden':'true'}),
E.focusPips=h('span','tb-focus-pips',{'aria-hidden':'true'}),
E.focusTrap=h('span','tb-focus-trap',{'aria-hidden':'true'})
]);
E.ctl=h('div','tb-ctl',null,[E.fieldSeg,E.go,E.toolsR,E.focus]);






E.bar=h('div','tb-bar',null,[
E.track=h('i','tb-track',null,[E.trackFill=h('i','tb-track-fill')]),
E.win=h('i','tb-win'),
E.zOk=h('i','tb-z tb-z--ok'),E.zGood=h('i','tb-z tb-z--good'),
E.zEffort=h('i','tb-z tb-z--effort'),E.zMax=h('i','tb-z tb-z--max'),E.zOver=h('i','tb-z tb-z--over'),
E.zPerfect=h('i','tb-z tb-z--perfect'),
E.tgt=h('i','tb-tgt'),
E.run=h('i','tb-run',null,[E.needle=h('i','tb-needle')])
]);
E.plate=h('div','tb-meter-plate',null,[
E.meterLabel=h('div','tb-meter-label',null,[E.sayA=h('span',null,{text:'TAP IN THE '}),E.sayB=h('b',null,{text:'LIME'})]),

E.read=h('div','tb-read',{role:'status'},[E.readW=h('b','tb-read-w'),E.readMs=h('span','tb-read-ms num')]),
E.bar,


E.keys=h('div','tb-meter-keys',{'aria-hidden':'true'},[
E.kPerfect=h('span','tb-k tb-k-perfect',{text:'PERFECT'}),
E.kPace=h('span','tb-k tb-k-pace',{text:'PACE \u25b8'}),
E.kNb=h('span','tb-k tb-k-nb',{'data-tl':'meter',text:'NB'})
])
]);
E.meter=h('div','tb-meter',null,[E.plate,E.grade=h('div','tb-grade')]);
E.speed=h('div','tb-speed num');
E.coach=h('div','tb-coach',{role:'dialog','aria-live':'polite'},[
h('div','tb-coach-head',null,[E.coachTitle=h('b','tb-coach-title'),E.coachStep=h('span','tb-coach-step num')]),
E.coachText=h('p','tb-coach-text'),
h('div','tb-coach-btns',null,[E.coachOk=h('button','tb-coach-ok',{type:'button',text:'GOT IT'}),E.coachSkip=h('button','tb-coach-skip',{type:'button',text:'SKIP TUTORIAL'})])
]);

E.panel=h('div','tb-panel',null,[E.coach,E.plans,E.aim,E.wheel,E.ctl,E.meter,E.speed]);
E.map=h('div','tb-map',{role:'dialog','aria-label':'Pitch map'},[
h('div','tb-map-head',null,[E.mapTitle=h('b','tb-map-title'),E.mapSub=h('div','tb-map-sub num'),E.mapSpell=h('div','tb-map-spell'),E.mapAsk=h('div','tb-map-ask num')]),
E.mapCoach=h('div','tb-map-coach'),
E.mapSvg=h('div','tb-map-pitch'),
E.mapKey=h('div','tb-map-key',{html:'<span class="k-w">WICKET</span><span class="k-0">DOT</span><span class="k-r">RUNS</span><span class="k-b">FOUR / SIX</span><span class="k-x">EXTRA</span>'})
]);


E.tether=h('i','tb-tether',{'aria-hidden':'true'});
E.ghost=h('i','tb-ghost',{'aria-hidden':'true'},[h('i','tb-ghost-thumb'),h('i','tb-ghost-arrow')]);
E.sab=h('i','tb-sab',{'aria-hidden':'true'});
[E.drag,E.mark,E.catcher,E.top,E.panel,E.tether,E.ghost,E.sab].forEach(function(el){E.root.appendChild(el);});
(rootEl||document.body).appendChild(E.root);
(rootEl||document.body).appendChild(E.map);


E.go.addEventListener('pointerdown',function(ev){
if(ev.button!==undefined&&ev.button>0)return;
ev.preventDefault();ev.stopPropagation();
if(S.step==='run'){release(ev);return;}
if(S.step!=='aim')return;
if(!armed()){cold(true);return;}
if(!freshTouch(ev)){cold(true);return;}
if(swipeOn()){padDown(ev);return;}
E.go.classList.add('is-down');
sfx('ui_tap');
coachDone('run');
call('onRunIn');
sideLock();
});
var lift=function(ev){if(S.pad)padUp(ev);E.go.classList.remove('is-down');};
E.go.addEventListener('pointerup',lift);
E.go.addEventListener('pointercancel',function(ev){if(S.pad)padUp(ev,true);E.go.classList.remove('is-down');});
E.go.addEventListener('pointermove',function(ev){if(S.pad)padMove(ev);});
E.go.addEventListener('click',function(ev){if(ev.detail===0&&S.step==='aim'){if(armed()){call('onRunIn');sideLock();}else cold(true);}});

E.root.addEventListener('pointerdown',function(ev){
if(S.step!=='aim'||armed())return;
if(E.coach.contains(ev.target))return;
var burst=bursting();
ev.preventDefault();ev.stopPropagation();
if(burst)S.burstAt=now();
cold(E.go.contains(ev.target));
},true);


window.addEventListener('pointerdown',swipeRunDown,true);
window.addEventListener('click',swipeClick,true);
window.addEventListener('pointermove',flickMove,true);
window.addEventListener('pointerup',flickUp,true);
window.addEventListener('pointercancel',flickUp,true);

window.addEventListener('pointerdown',function(ev){
if(S.step==='run'||(S.step==='aim'&&E.root.contains(ev.target)))return;
S.burstAt=now();
S.otherDown={t:S.burstAt,x:ev.clientX,y:ev.clientY};
if(S.step==='aim')armRefresh();
},true);

E.catcher.addEventListener('pointerdown',function(ev){if(S.step==='run')release(ev);});
E.panel.addEventListener('pointerdown',function(ev){if(S.step==='run'&&ev.target!==E.go)release(ev);});

E.drag.addEventListener('pointerdown',function(ev){
if(S.step!=='aim'||(ev.button!==undefined&&ev.button>0))return;
ev.preventDefault();
try{E.drag.setPointerCapture(ev.pointerId);}catch(e){}
S.drag={id:ev.pointerId,x:ev.clientX,y:ev.clientY,moved:false};
toggle(E.root,'is-aimdrag',true);
call('onAim','down',ev.clientX,ev.clientY);
});
E.drag.addEventListener('pointermove',function(ev){
var d=S.drag;
if(!d||d.id!==ev.pointerId||S.step!=='aim')return;
if(!d.moved&&Math.abs(ev.clientX-d.x)+Math.abs(ev.clientY-d.y)<7)return;
d.moved=true;
var p=dragPoint(d,ev);
call('onAim','move',p.x,p.y);
});
var up=function(ev){
var d=S.drag;
if(!d||d.id!==ev.pointerId)return;
S.drag=null;
toggle(E.root,'is-aimdrag',false);
if(S.step==='aim'){
if(d.moved){var p=dragPoint(d,ev);call('onAim','up',p.x,p.y);}
else call('onAim','tap',ev.clientX,ev.clientY);
coachDone('aim');
}


if(d.moved&&S.step==='aim')refresh(true);else preview();

if(S.fitDue||S.fitRaf){S.fitDue=false;fit();}
};
E.drag.addEventListener('pointerup',up);
E.drag.addEventListener('pointercancel',up);
press(E.focus,function(){focusTap();});
press(E.sideBtn,function(){if(S.step==='aim')toggleSide();});
press(E.mapBtn,function(){if(S.open){if(E.map.classList.contains('is-on'))BU.hideMap();else BU.showMap(null,true);}});
press(E.map,function(){BU.hideMap();});


document.addEventListener('pointerdown',function(ev){
if(!E.map.classList.contains('is-on')||E.map.contains(ev.target)||E.mapBtn.contains(ev.target))return;
BU.hideMap();
},true);
press(E.coachOk,function(){if(S.swipeCard)swipeSeen();else if(S.unlockCur)unlockDone();else coachNext(true);});
press(E.coachSkip,function(){if(S.swipeCard)swipeSeen();else if(!S.unlockCur)coachFinish();});
press(E.condBtn,function(){if(S.step==='aim')condToggle();});
press(E.conds,function(){condToggle(false);});

S.lt=document.documentElement.classList.contains('tc-lt');
try{
new MutationObserver(function(){
var lt=document.documentElement.classList.contains('tc-lt');
if(lt!==S.lt){S.lt=lt;S.fontGen=(S.fontGen|0)+1;fitFresh();scheduleFit();}
}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
}catch(e){}
var fontsIn=function(){S.fontGen=(S.fontGen|0)+1;fitFresh();scheduleFit();};
try{if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fontsIn);}catch(e){}
try{if(document.fonts&&document.fonts.addEventListener)document.fonts.addEventListener('loadingdone',fontsIn);}catch(e){}



try{
if(typeof ResizeObserver==='function'){
var ro=new ResizeObserver(function(){if(S.open)roFit();});
[E.top,E.plans,E.aim,E.wheel,E.ctl,E.coach].forEach(function(el){ro.observe(el);});
}
}catch(e){}
[E.drag,E.catcher,E.panel,E.top].forEach(function(el){el.addEventListener('contextmenu',function(ev){ev.preventDefault();});});
if(!S.keys){
S.keys=true;
window.addEventListener('keydown',onKey,true);
}
BU.setScheme(S.scheme);
};





var DRAG={land:[0.45,0.38],port:[1,1]};

function aimMoving(){return!!((S.drag&&S.drag.moved)||(S.pad&&S.pad.moved));}
function dragPoint(d,ev){
var g=E.root&&E.root.classList.contains('is-row')?DRAG.land:DRAG.port;
return{x:d.x+(ev.clientX-d.x)*g[0],y:d.y+(ev.clientY-d.y)*g[1]};
}
BU.DRAG=DRAG;
function release(ev){
if(S.step!=='run')return;
if(ev&&S.u<ARM.earlyU){
if(ev.preventDefault){ev.preventDefault();ev.stopPropagation();}
say('WAIT FOR THE ',true);
return;
}
if(ev&&ev.preventDefault){ev.preventDefault();ev.stopPropagation();}
E.go.classList.remove('is-down');
S.sent=true;
call('onRelease',ev?evTime(ev):now());
}


function K(){return TC.Swipe||null;}
function swipeOn(){return S.scheme==='swipe'&& !!K();}
function gear(){return E.root&&E.root.classList.contains('is-row')?DRAG.land:DRAG.port;}

function padDown(ev){
var Sw=K(),B=Sw.BOWL,r=E.go.getBoundingClientRect(),inset=E.sab?E.sab.offsetHeight||0:0;
var dead=Sw.deadZone(ev.clientX,ev.clientY,{w:vpW(),h:vpH(),insetBottom:inset,edge:B.edgeNoSlide,bottom:B.bottomDead});
if(dead==='bottom')return;
try{E.go.setPointerCapture(ev.pointerId);}catch(e){}
var m=S.markP;
S.pad={id:ev.pointerId,x0:ev.clientX,y0:ev.clientY,x:ev.clientX,y:ev.clientY,far:0,padTop:r.top,dead:dead,
mx:m?m.x:null,my:m?m.y:null,moved:false,aimed:false};
E.go.classList.add('is-down');
sfx('ui_tap');
}

function padPoint(p){var g=gear();return{x:p.mx+(p.x-p.x0)*g[0],y:p.my+(p.y-p.y0)*g[1]};}
function padMove(ev){
var p=S.pad;
if(!p||p.id!==ev.pointerId||S.step!=='aim')return;
p.x=ev.clientX;p.y=ev.clientY;
var d=Math.sqrt((p.x-p.x0)*(p.x-p.x0)+(p.y-p.y0)*(p.y-p.y0));
if(d>p.far)p.far=d;
if(!p.moved){
if(!K().padSlides(p.far,p.dead))return;
p.moved=true;
toggle(E.root,'is-aimdrag',true);
toggle(E.root,'is-padslide',true);
ghostShow(null);
if(p.mx!==null){p.aimed=true;call('onAim','down',p.mx,p.my);}
}

if(!S.padRaf)S.padRaf=window.requestAnimationFrame?window.requestAnimationFrame(padFrame):setTimeout(padFrame,16);
}
function padFrame(){
S.padRaf=0;
var p=S.pad;
if(!p|| !p.moved)return;
if(p.aimed&&S.step==='aim'){var q=padPoint(p);call('onAim','move',q.x,q.y);}
tetherDraw();
}

function tetherDraw(){
var p=S.pad,m=S.markP;
if(!E.tether)return;
if(!p|| !p.moved|| !m){toggle(E.tether,'is-on',false);return;}
var dx=m.x-p.x,dy=m.y-p.y,L=Math.sqrt(dx*dx+dy*dy)-(m.r||0)*0.9;
if(L<6){toggle(E.tether,'is-on',false);return;}
E.tether.style.width=Math.round(L)+'px';
E.tether.style.transform='translate3d('+Math.round(p.x)+'px,'+Math.round(p.y)+'px,0) rotate('+(Math.atan2(dy,dx)*180/Math.PI).toFixed(1)+'deg)';
toggle(E.tether,'is-on',true);
}

function padUp(ev,cancelled){
var p=S.pad;
if(!p||(ev&&ev.pointerId!==undefined&&p.id!==ev.pointerId))return;
if(ev&&typeof ev.clientX==='number'){
p.x=ev.clientX;p.y=ev.clientY;
var d=Math.sqrt((p.x-p.x0)*(p.x-p.x0)+(p.y-p.y0)*(p.y-p.y0));
if(d>p.far)p.far=d;
}
S.pad=null;
if(S.padRaf){if(window.cancelAnimationFrame)window.cancelAnimationFrame(S.padRaf);clearTimeout(S.padRaf);S.padRaf=0;}
toggle(E.root,'is-aimdrag',false);
toggle(E.root,'is-padslide',false);
toggle(E.tether,'is-on',false);
if(S.step!=='aim')return;
var kind=K().padLift({x0:p.x0,y0:p.y0,x:p.x,y:p.y,far:p.far,padTop:p.padTop,dead:p.dead,armed:armed()});
if(cancelled&&(kind==='runin'||kind==='tap'||kind==='cold'))kind='cancel';
S.lastPad=kind;
if(p.aimed){var q=padPoint(p);call('onAim','up',q.x,q.y);coachDone('aim');}
if(p.moved&&kind!=='runin'){refresh(true);if(S.fitDue||S.fitRaf){S.fitDue=false;fit();}}
if(kind==='cold'){cold(true);return;}
if(kind!=='tap'&&kind!=='runin')return;
coachDone('aim');
coachDone('run');
if(kind==='runin')swipeSeen();
call('onRunIn');
sideLock();
}

function goTaken(){var bs=bowlState();return!!(bs&&bs.go);}

function runOwns(){
if(!swipeOn()|| !S.open||S.sent)return false;
if(S.step!=='run'&& !(S.step==='aim'&&goTaken()))return false;
try{if(TC.Game&&TC.Game.isPaused&&TC.Game.isPaused())return false;}catch(e){}
try{if(TC.UI&&TC.UI.currentScreen&&TC.UI.currentScreen()!=='none')return false;}catch(e){}
var ui=E.root.parentNode,cl=ui&&ui.classList;
if(cl&&(cl.contains('has-screen')||cl.contains('stg-prompt')))return false;
return true;
}


function swipeRunDown(ev){
if(!runOwns()||(ev.button!==undefined&&ev.button>0))return;
S.eatAt=now();
if(S.step!=='run'){ev.preventDefault();ev.stopPropagation();return;}
S.flk={id:ev.pointerId,x0:ev.clientX,y0:ev.clientY,shown:false};
release(ev);
if(!S.sent)S.flk=null;
}

function swipeClick(ev){
if(!S.eatAt||ev.detail===0)return;
var fresh=now()-S.eatAt<1500;
S.eatAt=0;
if(fresh){ev.preventDefault();ev.stopPropagation();}
}

function flickShow(f,x,y){
if(!f||f.shown)return;
f.shown=true;
var Sw=K();
if(Sw&&Sw.streak)Sw.streak(E.root,(f.x0+x)/2,(f.y0+y)/2,Sw.angleOf(x-f.x0,y-f.y0));
}
function flickMove(ev){
var f=S.flk;
if(!f||f.id!==ev.pointerId||f.shown)return;
if(K().flick(ev.clientX-f.x0,ev.clientY-f.y0,false))flickShow(f,ev.clientX,ev.clientY);
}
function flickUp(ev){
var f=S.flk;
if(!f||f.id!==ev.pointerId)return;
S.flk=null;
if(!f.shown&&ev.type==='pointerup'&&K().flick(ev.clientX-f.x0,ev.clientY-f.y0,true))flickShow(f,ev.clientX,ev.clientY);
}

function ghostShow(key){
if(!E.ghost|| !E.go)return;
if(!key){if(S.ghostKey){toggle(E.ghost,'is-on',false);S.ghostKey='';}return;}
if(key===S.ghostKey&&E.ghost.classList.contains('is-on'))return;
var r=E.go.getBoundingClientRect();
if(r.width<4)return;
S.ghostKey=key;
E.ghost.style.transform='translate3d('+Math.round(r.left+r.width/2)+'px,'+Math.round(r.top)+'px,0)';
E.ghost.classList.remove('is-on');
void E.ghost.offsetWidth;
E.ghost.classList.add('is-on');
}

function swipeSeen(){
if(S.swipeCard){S.swipeCard=false;if(E.coach)E.coach.classList.remove('is-swipe');coachHide();}
var st=store();
if(!st||qaAutoplay())return;
var sv=st.get(COACH_KEY,null);
if(sv&&sv[SWIPE_KEY_SEEN])return;
var o={};
o[SWIPE_KEY_SEEN]=1;
st.set(COACH_KEY,Object.assign({},sv&&typeof sv==='object'?sv:{},o));
}
function swipeCardWanted(){
if(!swipeOn()||qaAutoplay()|| !S.open||S.step!=='aim'||S.unlockCur)return false;
if(TC.Game&&TC.Game.isPaused&&TC.Game.isPaused())return false;
var st=store(),sv=st?st.get(COACH_KEY,null):null;
return!(sv&&sv[SWIPE_KEY_SEEN]);
}
function swipeCardShow(){
var M=BM(),c=M&&M.SWIPE_CARD;
if(!c)return false;
S.swipeCard=true;
setText(E.coachStep,'');
setText(E.coachTitle,c.title);
setText(E.coachText,c.text);
E.coach.classList.add('is-on','is-swipe');
E.root.setAttribute('data-focus',c.focus);
ghostShow('card');
coachPlace();
if(S.open&&S.step==='aim')publishBand();
return true;
}

BU.setScheme=function(scheme){
var sw=scheme==='swipe';
S.scheme=sw?'swipe':scheme==='advanced'?'advanced':'normal';
if(!E.root)return;
if(E.root.classList.contains('is-swipe')===sw)return;
toggle(E.root,'is-swipe',sw);
E.go.firstChild.innerHTML=sw?'<b>BOWL</b><small>SLIDE UP</small>':'<b>RUN IN</b>';
E.go.setAttribute('aria-label',sw?'Bowl: slide up to aim, let go to run in, then tap anywhere in the lime. A tap runs in':'Run in: tap, then tap again in the lime');
if(!sw){S.pad=null;ghostShow(null);if(S.swipeCard){S.swipeCard=false;E.coach.classList.remove('is-swipe');coachHide();}}
if(S.open){scheduleFit();if(S.step==='aim'){preview();coachShow();}}
};
BU.scheme=function(){return S.scheme;};

BU.swipeState=function(){
return{on:swipeOn(),pad:S.pad?{moved:S.pad.moved,far:S.pad.far,aimed:S.pad.aimed}:null,last:S.lastPad||null,
owns:runOwns(),mark:S.markP,sent:S.sent,card: !!S.swipeCard,ghost:S.ghostKey||null};
};






function freshTouch(ev){
var o=S.otherDown;
if(!o||o.t>=S.aimAt||now()-o.t>ARM.spotMs|| !ev||typeof ev.clientX!=='number')return true;
var dx=ev.clientX-o.x,dy=ev.clientY-o.y;
if(dx*dx+dy*dy>ARM.spotPx*ARM.spotPx)return true;
S.otherDown=null;
return false;
}
BU.freshTouch=freshTouch;

function bursting(){return now()-S.burstAt<ARM.burst;}
function armed(){return S.step==='aim'&&now()-S.aimAt>=ARM.aim&& !bursting();}

function armRefresh(){
clearTimeout(S.armT);
if(!E.go)return;
var t=now(),left=Math.max(ARM.aim-(t-S.aimAt),ARM.burst-(t-S.burstAt));
var on=S.step==='aim'&&left>0;
toggle(E.go,'is-cold',on);
if(on)S.armT=setTimeout(armRefresh,left+16);
}
function cold(wobble){
armRefresh();
if(!wobble)return;
E.go.classList.remove('is-nope');
void E.go.offsetWidth;
E.go.classList.add('is-nope');
}
function onKey(ev){
if(!S.open||ev.repeat||ev.ctrlKey||ev.altKey||ev.metaKey)return;
var t=ev.target;
if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'||t.isContentEditable))return;

try{if(TC.UI&&TC.UI.currentScreen&&TC.UI.currentScreen()!=='none')return;}catch(e){}
try{if(TC.ProUI&&TC.ProUI.isOpen&&TC.ProUI.isOpen())return;}catch(e){}
if(fieldSheetOpen())return;
var code=ev.code||ev.key;
var handled=false;
var goKey=code==='Enter'||code==='NumpadEnter'||code==='Space';
if(goKey&&S.step!=='aim'&&S.step!=='run')S.burstAt=now();
if(S.step==='aim'){

var n= /^Digit([0-9])$/.exec(code)|| /^Numpad([0-9])$/.exec(code),nk=n?(+n[1]||10):code==='Minus'||code==='NumpadSubtract'?11:0;
if(nk){var id=S.varIds[nk-1];if(id){pick(id);handled=true;}}
else if(code==='ArrowLeft'||code==='KeyA'){call('onNudge',0.05,0);handled=true;}
else if(code==='ArrowRight'||code==='KeyD'){call('onNudge',-0.05,0);handled=true;}
else if(code==='ArrowUp'||code==='KeyW'){call('onNudge',0,-0.3);handled=true;}
else if(code==='ArrowDown'||code==='KeyS'){call('onNudge',0,0.3);handled=true;}
else if(code==='KeyF'||code==='KeyE'){openSetField();handled=true;}
else if(code==='KeyX'&&S.focus){focusTap();handled=true;}
else if(code==='KeyO'){toggleSide();handled=true;}
else if(code==='KeyR'){var l=S.info&&S.info.last;if(l){plan(l);handled=true;}}
else if(goKey){
if(armed()){coachDone('run');call('onRunIn');sideLock();}
else{if(bursting())S.burstAt=now();cold(true);}
handled=true;
}
}else if(S.step==='run'&&(code==='Enter'||code==='NumpadEnter'||code==='Space')){
release(ev);
handled=true;
}
if(handled){ev.preventDefault();ev.stopPropagation();}
}

function pick(id){
var list=S.info&&S.info.variations?S.info.variations:(S.model&&S.model.variations)||[],v=null;
list.forEach(function(x){if(x.id===id)v=x;});
if(!v)return;
if(v.locked){
sfx('wait_tick',{volume:0.5,pitch:0.8});
flash(E.wheel.querySelector('[data-id="'+id+'"]'));
return;
}
if(!S.model||S.model.selected!==id)sfx('ui_toggle',{volume:0.7});
if(E.aim.classList.contains('is-tip'))toastOff();


S.pickNote={id:id};
clearTimeout(S.pickNoteT);
S.pickNoteT=setTimeout(function(){S.pickNote=null;preview();},PICK_NOTE_MS);
call('onPick',id);
coachDone('pick');
if(S.unlockCur&&S.unlockCur.id===id)unlockDone();
}
function flash(el){
if(!el)return;
el.classList.remove('is-nope');
void el.offsetWidth;
el.classList.add('is-nope');
}







function focusTap(){
var f=S.focus;
if(S.step!=='aim'|| !f)return;
if(!f.available||(!f.on&& !(f.charges>0))){sfx('wait_tick',{volume:0.5,pitch:0.8});flash(E.focus);return;}
sfx('ui_toggle',{volume:0.7});
call('onFocus');
}

BU.setFocus=function(m){
if(!E.focus)return;
var was=S.focus,show= !!(m&&(m.max>0||m.charges>0));
S.focus=show?{charges:Math.max(0,m.charges|0),max:Math.max(0,m.max|0),on: !!m.on,spent: !!m.spent,available: !!m.available}:null;
if(E.focus.hidden===show){E.focus.hidden= !show;toggle(E.panel,'has-focus',show);scheduleFit();}
if(!show)return;
var f=S.focus,key=f.charges+'/'+f.max;
toggle(E.focus,'is-on',f.on);
toggle(E.focus,'is-empty',!f.on&&f.charges<=0);
if(E.focusPips.getAttribute('data-key')!==key){
E.focusPips.setAttribute('data-key',key);
E.focusPips.innerHTML='';
if(f.max<=5)for(var i=0;i<f.max;i++)E.focusPips.appendChild(h('i',i<f.charges?'is-on':''));
else E.focusPips.appendChild(h('b','num',{text:'×'+f.charges}));
scheduleFit();
}
if(f.on&& !(was&&was.on)){E.focus.classList.remove('is-go');void E.focus.offsetWidth;E.focus.classList.add('is-go');}
E.focus.setAttribute('aria-pressed',f.on?'true':'false');
focusTrapShow();
};
BU.focusState=function(){return{focus:S.focus,trap:S.trap?{n:S.trap.n,armed:S.trap.armed,id:S.trap.id,next:S.trap.next,aim:S.trap.aim}:null};};

function focusTrapShow(){
if(!E.focus|| !S.focus)return;
var t=S.trap,f=S.focus,txt= !t?'':t.armed?'TRAP SET':t.n>0?'TRAP '+t.n+'/2':'';
setText(E.focusTrap,txt);
toggle(E.focus,'is-armed',!!(t&&t.armed));
var al='Focus: slows your run-up and the ball. '+f.charges+' of '+f.max+' left'+(f.on?', on':'')+
(t&&t.armed?'. The trap is set: let it go in the lime':t&&t.n?'. Trap '+t.n+' of 2':'');
if(E.focus.__al!==al){E.focus.__al=al;E.focus.setAttribute('aria-label',al);}
}

function plan(p){
if(!p||S.step!=='aim')return;



if(p.id&& !(S.info&&p===S.info.last)){
refresh(true);
var now=S.info&&S.info.plans?S.info.plans.filter(function(q){return q.id===p.id&&q.variation===p.variation;})[0]:null;
if(now)p=now;
}
sfx('ui_toggle',{volume:0.7});
if(has('onPlan'))call('onPlan',p);
else{
try{if(TC.Game&&TC.Game.bowlCommand)TC.Game.bowlCommand({pick:p.variation,target:p.target});else call('onPick',p.variation);}catch(e){}
}
coachDone('plan');
refresh(true);
}







function fieldSheetOpen(){var FE=TC.ManagerFieldUI;return!!(S.fieldSheet&&FE&&FE.isOpen&&FE.isOpen());}
function fieldSheetClose(){
if(!S.fieldSheet)return;
S.fieldSheet=false;
try{if(TC.ManagerFieldUI&&TC.ManagerFieldUI.isOpen())TC.ManagerFieldUI.close(true);}catch(e){}
}
function fieldKind(inf){return inf&&inf.kind&&inf.kind!=='pace'?'spin':'pace';}
function lastField(kind){
var st=store(),FC=TC.FieldControl;
if(!st|| !FC)return null;
try{return FC.readLast(st.get(FC.KEY),kind);}catch(e){return null;}
}
function keepLast(kind,spec){
var st=store(),FC=TC.FieldControl;
if(!st|| !FC||qaAutoplay())return;
try{st.set(FC.KEY,FC.writeLast(st.get(FC.KEY),kind,spec));}catch(e){}
}

function useField(spec,kind){
var f=fm(),M=BM(),FC=TC.FieldControl;
if(!f|| !M|| !spec)return;
if(has('onField'))call('onField',spec);else M.setField(f,spec);
keepLast(kind,spec);
coachDone('field');
S.burstAt=now();
armRefresh();
refresh(true);
var ck=FC?FC.check(M.fieldFor(f,engineType())||[],FC.ruleFor(f)):null;
toast('FIELD: '+(FC?FC.label(spec):'')+(ck?' · '+ck.out+' OUT':''),2600);
}
function engineType(){
var inf=S.info;
if(inf&&inf.style&&TC.Sim&&TC.Sim.styleType)return TC.Sim.styleType(inf.style);
return fieldKind(inf)==='spin'?'spin':'medium';
}
function openSetField(){
var f=fm(),M=BM(),FC=TC.FieldControl,FE=TC.ManagerFieldUI;
if(!f|| !M|| !FC|| !FE|| !S.open||S.step!=='aim'||fieldSheetOpen())return false;
mapTipMark();
setOpenedMark();
var sh=E.fieldSeg?E.fieldSeg.querySelector('.tb-seg-set.is-hint'):null;
if(sh)sh.classList.remove('is-hint');
var bs=bowlState();
if(bs&&bs.go)return false;
var inf=S.info||(S.info=M.info(f));
if(!inf)return false;
var kind=fieldKind(inf),type=kind==='spin'?'spin':'medium',R=FC.ruleFor(f),test=inf.format==='TEST';
var now0=M.fieldFor(f,engineType())||[];
if(now0.length!==9)return false;
var hd=M.hand(f),pick=inf.field?inf.field.pick:null;

var dir=kind==='spin'&&TC.Sim&&TC.Sim.spinDir?TC.Sim.spinDir(inf.style,inf.arm)*(inf.hand==='L'? -1:1):0;
var presets=FC.presets({type:type,rule:R,test:test,turn:dir<0?'in':'away'}).map(function(p){
return{id:p.id,label:p.label,line:p.line+(p.up?' '+(p.up===1?'One man comes':p.up+' men come')+' up for the powerplay.':''),field:p.field};
});
var last=lastField(kind);
var sub=(kind==='spin'?'FOR A SPINNER':'FOR A QUICK')+(R&&R.label?' · '+R.label:'');


var my=typeof FC.my==='function'&& !qaAutoplay()?FC.my():null;
var mySheet=function(){return my?my.sheet({type:type,rule:FC.ruleFor(f)}):[];};
S.fieldSheet=FE.open({
quick:true,title:'SET FIELD',sub:sub,rule:R,type:kind==='spin'?'spin':'pace',mirror:inf.hand==='L',
field:now0.map(function(q){return{x:q.x,z:q.z};}),presets:presets,saved:mySheet(),
onKeep:my?function(o){return my.keep(o);}:null,
onDelete:my?function(id){return my.remove(id);}:null,
reload:function(){return{saved:mySheet()};},
presetId:hd?(hd.id!=='custom'?hd.id:null):pick&&pick!=='custom'?pick:null,
hasLast: !!last,note:'He reads your field: fewer men out and he goes over the top.',
check:function(fl,rl){return FC.check(fl,rl);},
onApply:function(r){
var b=r&&r.base&&r.base.kind==='preset'&& !r.dirty?r.base.id:null;
var book=b&&FC.BOOK.some(function(x){return x.id===b;});
var mineNm=r&&r.base&&r.base.kind==='mine'&& !r.dirty?r.base.name:null;
useField(book?b:mineNm?{id:'custom',name:mineNm,p:r.field}:{id:b||'custom',p:r.field},kind);
},
onLast:function(){
var l=lastField(kind);
if(!l)return;
if(typeof l==='string'){useField(l==='defensive'&&inf.field&&inf.field.powerplay?'standard':l,kind);return;}

var ft=FC.fit(l.p,FC.ruleFor(f),type);
useField({id:ft.up||ft.moved?'custom':l.id,p:ft.field},kind);
},
onClose:function(){S.fieldSheet=false;S.burstAt=now();armRefresh();}
});
if(S.fieldSheet){sfx('ui_toggle',{volume:0.6});toastOff();}
return S.fieldSheet;
}




function ranIn(){
if(S.step==='run'||S.step==='done')return true;
var bs=bowlState();
return!!(bs&&(bs.go||(bs.state&&bs.state!=='PRE_BALL')));
}
function sideLock(){
var on= !!S.step&&ranIn();
if(!!E.sideBtn.__lk!==on){E.sideBtn.__lk=on;toggle(E.sideBtn,'is-locked',on);}
sideLabel();
}
function sideLabel(){
var a= !!(S.info&&S.info.around),w=a?'Around':'Over';
var t=E.sideBtn.__lk?w+' the wicket for this ball. Tap to bowl '+(a?'over':'around')+' the wicket next ball':w+' the wicket: tap to change';
if(E.sideBtn.__al!==t){E.sideBtn.__al=t;E.sideBtn.setAttribute('aria-label',t);}
}
function toggleSide(){
var f=fm(),M=BM();
if(!f|| !M||(S.step!=='aim'&&S.step!=='run'))return;
if(ranIn()){

var nx= !(typeof S.nextAround==='boolean'?S.nextAround: !!(S.info&&S.info.around));
S.nextAround=nx;
try{if(TC.Game&&TC.Game.setAround)TC.Game.setAround(nx);}catch(e){}
sfx('ui_tap',{volume:0.35});
sideLock();
toast('NEXT BALL: '+(nx?'AROUND':'OVER')+' THE WICKET',2400);
return;
}
var around= !(S.info&&S.info.around);
S.nextAround=null;
sfx('ui_toggle',{volume:0.6});
if(has('onSide'))call('onSide',around);
else{
M.setSide(f,around);
try{if(TC.Game&&TC.Game.setAround)TC.Game.setAround(around);}catch(e){}
}
refresh(true);
}


function sideNewBall(){
var f=fm(),M=BM();
if(typeof S.nextAround==='boolean'&&f&&M&&M.setSide){try{M.setSide(f,S.nextAround);}catch(e){}}
S.nextAround=null;
sideLock();
}
var toastT=0;

function toastOff(){
clearTimeout(toastT);
E.aim.classList.remove('is-warn');
E.aim.classList.remove('is-tip');
}

function toast(text,ms,tip){
setText(E.desc,text);
E.aim.classList.add('is-warn');
toggle(E.aim,'is-tip',!!tip);
clearTimeout(toastT);
toastT=setTimeout(function(){
E.aim.classList.remove('is-warn');
E.aim.classList.remove('is-tip');
if(S.model&&S.model.aim)setText(E.desc,S.model.aim.hint&&swipeOn()?SWIPE_HINT:S.model.aim.desc||'');
preview();
},ms||1400);
}







function buildWheel(list,hand){
hand=hand==='L'||hand==='R'?hand:strikerHand();
var key=hand+'|'+list.map(function(v){return v.id+(v.locked?'!':'')+v.short+(v.dir||'')+(v.warn||'')+(v.left!==undefined?v.left:'');}).join('|');
if(key===S.wheelKey)return;
S.wheelKey=key;
E.wheel.innerHTML='';
var open=list.filter(function(v){return!v.locked;}),shut=list.filter(function(v){return v.locked;});
S.varIds=open.map(function(v){return v.id;});
open.forEach(function(v,i){
var badge=v.warn?h('span','tb-var-badge tb-var-badge--nb',{text:v.warn}):
v.dir?h('span','tb-var-badge',{text:v.dir}):
v.left!==undefined?h('span','tb-var-badge tb-var-badge--left num',{text:v.left+' LEFT'}):null;
var b=h('button','tb-var'+(v.warn?' is-warn':'')+(S.unlockCur&&S.unlockCur.id===v.id?' is-new':''),{
type:'button',role:'radio','data-id':v.id,'aria-checked':'false','data-key':i<9?String(i+1):i===9?'0':'-',
'aria-label':(v.name||v.short)+(v.dir?', moves '+v.dir.toLowerCase():'')+
(v.warn?', one more bouncer is a no ball':v.left!==undefined?', '+v.left+' left this over':'')
},[
h('span','tb-var-ic',{html:glyphFor(v,hand)}),
h('span','tb-var-name',{text:v.short||v.name}),
badge
]);
press(b,function(){if(S.step==='aim')pick(v.id);});
E.wheel.appendChild(b);
});
if(shut.length){
shut.sort(function(a,b){return a.unlock-b.unlock;});
var words='NEXT: '+(shut[0].short||shut[0].name)+' AT VARIATION '+shut[0].unlock+(shut.length>1?' · '+(shut.length-1)+' MORE LATER':'');
var lk=h('button','tb-var tb-var--lock',{
type:'button','data-id':'locked',
'aria-label':shut.length+' locked: '+shut.map(function(v){return(v.name||v.short)+' at variation '+v.unlock;}).join(', ')
},[
h('span','tb-var-ic',{html:glyph('lock')}),


h('span','tb-var-name',{text:shut.length+' LOCKED'})
]);
press(lk,function(){
if(S.step!=='aim')return;
sfx('wait_tick',{volume:0.5,pitch:0.8});
toast(words,2600);
});
E.wheel.appendChild(lk);
}
if(S.model&&S.model.selected)markSelected(S.model.selected);
scheduleFit();
}
function markSelected(id){
var btns=E.wheel.children;
for(var i=0;i<btns.length;i++){
var on=btns[i].getAttribute('data-id')===id;
toggle(btns[i],'is-on',on);
btns[i].setAttribute('aria-checked',on?'true':'false');
}
}



var COND_FIRST={pace:['reverse','new','overcast','humid','damp','green','old','dew','hot'],
spin:['wear','dry','cracked','dew','damp','hot']};
function condLead(list,kind){
var order=COND_FIRST[kind==='pace'?'pace':'spin'],best=null,rank=99;
list.forEach(function(c,i){
var r=order.indexOf(c.id);
r=r>=0?r:c.tone==='hot'?20+i:40+i;
if(r<rank){rank=r;best=c;}
});
return best;
}

function condWord(c){
var t=String(c&&c.text||''),parts=t.split(' · ');
if(parts.length<2)return t;
var last=parts[parts.length-1];
return/\d/.test(last)?parts[0]:last;
}
function condToggle(on){
S.condOpen=on===undefined? !S.condOpen: !!on;
if(!(S.info&&S.info.cond&&S.info.cond.length>1))S.condOpen=false;
toggle(E.conds,'is-open',S.condOpen);
toggle(E.top,'is-conds',S.condOpen);
E.condBtn.setAttribute('aria-expanded',S.condOpen?'true':'false');
clearTimeout(S.condT);
if(S.condOpen){sfx('ui_tap',{volume:0.5});S.condT=setTimeout(function(){condToggle(false);},COND_MS);}
}
function renderInfo(inf){
var b=inf.batter;
toggle(E.top,'has-bat',!!b);
if(b){
setText(E.hand,b.hand==='L'?'LHB':'RHB');
toggle(E.hand,'is-left',b.hand==='L');
setText(E.bat,nameText(b.short||b.name||''));
setText(E.batScore,b.runs+' ('+b.balls+')');
setText(E.batState,b.pressure?b.dots+' DOTS':b.state);
toggle(E.batState,'is-hot',!!b.pressure);
setText(E.batStyle,b.style||'');
E.batStyle.hidden= !b.style;
E.batStyle.title=b.style&&STYLE_TIP[b.style]?pron(STYLE_TIP[b.style],b):'';
setText(E.weak,b.weak?'WEAK: '+b.weak:'WEAK: ?');
toggle(E.weak,'is-known',!!b.weak);
E.weak.title=b.weak?'Found it. '+(b.strong?'Strong: '+b.strong:''):pron('Bowl at {him}: a play and miss or an edge gives {his} weakness away',b);
}

var cl=inf.cond||[],ck=cl.map(function(c){return c.id+c.text;}).join('|')+inf.kind;
if(ck!==S.condKey){
S.condKey=ck;
E.conds.innerHTML='';
cl.forEach(function(c){E.conds.appendChild(h('span','tb-cond tb-cond--'+(c.tone||'plan'),{role:'listitem',text:c.text}));});
var lead=condLead(cl,inf.kind);
setText(E.condTxt,lead?condWord(lead):'');
setText(E.condMore,cl.length>1?'+'+(cl.length-1):'');
E.condBtn.className='tb-cond-btn'+(lead?' tb-cond--'+(lead.tone||'plan'):'')+(cl.length>1?' has-more':'');
E.condBtn.hidden= !lead;
E.condBtn.setAttribute('aria-label','Conditions: '+cl.map(function(c){return c.text.toLowerCase();}).join(', '));
if(S.condOpen)condToggle(cl.length>1);
}
var en=inf.energy||{value:1,label:'FRESH'};
E.energyFill.style.width=Math.round(Math.max(0,Math.min(1,en.value))*100)+'%';
setText(E.energyLabel,en.label);
E.energy.className='tb-energy'+(en.value<0.35?' is-low':en.value<0.6?' is-mid':'');
E.energy.setAttribute('title','Energy: '+String(en.label||'').toLowerCase());

var bn=inf.bouncers;
if(bn&&inf.variations)inf.variations.forEach(function(v){if(v.id==='bouncer'&& !v.warn)v.left=Math.max(0,bn.limit-bn.used);});

var pl=(inf.plans||[]).slice(0,3),pk=pl.map(function(p){return p.id+p.variation;}).join('|')+'|'+(inf.last?inf.last.variation:'');
if(pk!==S.planKey){
S.planKey=pk;
E.plans.innerHTML='';

pl.forEach(function(p,at){
var c=h('button','tb-plan tb-plan--'+(p.tone||'plan')+(at?'':' tb-plan--coach'),{type:'button','aria-label':'Plan: '+p.text},
[at?null:h('b','tb-plan-k',{text:'COACH'}),h('span','tb-plan-txt',{text:p.text})]);
press(c,function(){plan(p);});
E.plans.appendChild(c);
});
if(inf.last){
var r=h('button','tb-plan tb-plan--repeat',{type:'button','aria-label':'Repeat the last delivery'},[h('span','tb-plan-ic',{html:glyph('repeat')}),h('span','tb-plan-txt',{text:'REPEAT'})]);
press(r,function(){plan(inf.last);});
E.plans.appendChild(r);
}
scheduleFit();
}


var fb=fieldButtonNow(inf);
var fk=fb?'fb'+fb.name+(fb.own?'own':'')+(fb.isNew?'new':'')+TC.SetFieldButton.sig(fb.field,fb.bat):'';
if(fk!==S.fieldKey){S.fieldKey=fk;if(fb)fieldButtonPaint(fb);else E.fieldSeg.innerHTML='';scheduleFit();}
setText(E.sideTxt,inf.around?'AROUND':'OVER');
toggle(E.sideBtn,'is-around',!!inf.around);
sideLabel();

if(inf.variations&&inf.variations.length)buildWheel(inf.variations,b?b.hand:null);
fitIfChanged();
}


function fieldButtonNow(inf){
var f=fm(),M=BM();
if(!f|| !M|| !inf|| !inf.field|| !TC.SetFieldButton|| !TC.FieldControl|| !TC.ManagerFieldUI)return null;
var now0=null;
try{now0=M.fieldFor(f,engineType());}catch(e){now0=null;}
return{field:now0||[],bat:inf.hand,name:inf.field.name||'',own: !!inf.field.pick,isNew: !setOpened()};
}
function fieldButtonPaint(o){
var b=E.fieldSeg.querySelector('.setfb');
o.cls='tb-seg-set'+(o.own?' is-on':'');
if(b){TC.SetFieldButton.paint(b,o);return;}
E.fieldSeg.innerHTML='';
o.attrs={'data-id':'set'};
b=TC.SetFieldButton.make(o);
press(b,function(ev){if(openSetField())ownClick(ev);});
E.fieldSeg.appendChild(b);
}

function fitIfChanged(){
var k=[E.hand.textContent,E.bat.textContent,E.batScore.textContent,E.batStyle.textContent,E.batState.textContent,E.weak.textContent,
E.titleL.textContent,E.figsL.textContent,E.fh.className,E.condTxt.textContent,E.condMore.textContent,
E.energyLabel.textContent,E.sideTxt.textContent,S.fieldKey].join('|');
if(k!==S.topKey){S.topKey=k;fitFresh();scheduleFit();}
}


function refresh(force){
var M=BM(),f=fm();
if(!M|| !f|| !M.info)return;
if(!force&&aimMoving())return;
var t=now();
if(!force&&t-S.infoAt<120)return;
S.infoAt=t;
try{S.info=M.info(f);}catch(e){S.info=null;if(window.console)console.error(e);}
if(S.info)renderInfo(S.info);
preview();
}




function preview(){
var a=S.model&&S.model.aim;
if(!a|| !E.aim||E.aim.classList.contains('is-warn'))return;
if(aimMoving())return;
var txt=a.hint&&swipeOn()?SWIPE_HINT:a.desc||'',cls=a.hint?'is-hint':'',seen=false;
var M=BM(),f=fm(),bs=bowlState();


var ts=null;
if(S.focus&&M&&f&&bs&&M.trapState){try{ts=M.trapState(f,bs.style,bs.variation,bs.target);}catch(e0){ts=null;}}
S.trap=ts;
focusTrapShow();
var sb=S.info&&S.info.batter,sqz=sb&&sb.squeeze&&sb.squeeze.on&&sb.squeeze.text?String(sb.squeeze.text):'';
if(!a.hint&&M&&f&&bs&&M.duelPreview){
var pv=null;
try{pv=M.duelPreview(f,bs.style,bs.variation,bs.target);}catch(e){pv=null;}
if(S.focus?ts&&ts.armed:pv&&pv.setup){txt='SET-UP ARMED · '+(S.focus?ts.text:pv.setup.text);cls='is-setup';}


else if(S.focus&&ts&& !ts.free&&ts.n>=2&&(ts.aim||ts.next)){txt='TRAP READY · '+(ts.aim||ts.next);cls='is-setup';}


else if(sqz&& !(pv&&pv.seen&&pv.seen.text)){txt=sqz;cls='is-squeeze';}
else if(pv&&pv.weak){txt=pron('{HIS} WEAK ZONE · ',S.info&&S.info.batter)+(S.info&&S.info.batter&&S.info.batter.weak?S.info.batter.weak:'');cls='is-weakzone';}


else if(pv&&pv.seen&&pv.seen.text){txt=pv.seen.text;cls='is-strong';seen=true;}
else if(pv&&pv.strong){txt=pron('{HIS} STRENGTH · ',S.info&&S.info.batter)+(S.info&&S.info.batter&&S.info.batter.strong?S.info.batter.strong:'CAREFUL');cls='is-strong';}
}


if(!cls&&planGone()){txt='COACH: '+S.info.plans[0].text;cls='is-coach';}



var note=S.pickNote&&bs&&bs.variation===S.pickNote.id?pickDesc(S.pickNote.id):'';
if(note&& !seen){txt=note;cls='is-note';}

if(runWaits()&& !seen){txt=swipeOn()?RUN_NOW_SWIPE:RUN_NOW;cls='is-hint';}
setText(E.desc,txt);
['is-hint','is-setup','is-weakzone','is-strong','is-note','is-squeeze','is-coach'].forEach(function(c){if(E.aim.classList.contains(c)!==(c===cls))toggle(E.aim,c,c===cls);});

var must=seen||cls==='is-note'||cls==='is-squeeze'||cls==='is-coach';
if(E.aim.classList.contains('is-must')!==must)toggle(E.aim,'is-must',must);
}

function planGone(){
var P=S.info&&S.info.plans,c=E.panel&&E.panel.classList;
return!!(P&&P[0]&&P[0].text&&c&&(E.root.classList.contains('is-row')?c.contains('v5'):c.contains('v1')));
}

function pickDesc(id){
var list=S.info&&S.info.variations?S.info.variations:(S.model&&S.model.variations)||[];
for(var i=0;i<list.length;i++)if(list[i].id===id)return String(list[i].desc||'');
return'';
}


function applyModel(m){
if(m.variations&& !(S.info&&S.info.variations))buildWheel(m.variations,S.info&&S.info.batter?S.info.batter.hand:null);
if(m.selected!==undefined)markSelected(m.selected);
var hd=m.header;
if(hd){



var title=String(hd.title||'').replace(/ OF (\d+)/,function(all,n){return+n>=99?'':all;}),figs=String(hd.figures||'');


var ask=hd.ask&&hd.ask.full?hd.ask:null;
setText(E.titleL,title+(ask?' · '+String(ask.who||'SKIPPER').toUpperCase()+': '+String(ask.full).toUpperCase():''));
setText(E.titleS,title.replace(/^YOUR OVER\b/,'OVER').replace(/ OF (\d)/,'/$1').replace(/ · BALL (\d)$/,ask?' · B$1':' · BALL $1')+(ask?' · '+String(ask.who||'SKIPPER').toUpperCase()+': '+String(ask.short||ask.full).toUpperCase():''));
toggle(E.title,'has-ask',!!ask);
setText(E.figsL,figs);
setText(E.figsS,figs.replace(/^YOU\s+/,''));
setText(E.figsT,figs.replace(/^YOU\s+/,'').replace(/\s*\(\d+(\.\d+)?\)/,''));
toggle(E.figs,'is-off',!figs);
toggle(E.fh,'is-on',!!hd.freeHit);
toggle(E.stripFh,'is-on',!!hd.freeHit);
if(E.hand)fitIfChanged();
}
var a=m.aim;
if(a){
setText(E.aimLen,a.length||'');
setText(E.aimLine,a.line||'');
toggle(E.aim,'is-wide',!!a.wide);

if(E.markLen.textContent!==(a.length||'')||E.markLine.textContent!==(a.line||'')||E.mark.classList.contains('is-wide')!== !!a.wide){
setText(E.markLen,a.length||'');setText(E.markLine,a.line||'');toggle(E.mark,'is-wide',!!a.wide);
MK.w=0;MK.x= -1;
}


preview();
}
if(m.line!==undefined){

var ln=String(m.line||'');
if(ln!==S.lineText){S.lineText=ln;S.lineFresh= !!ln;S.lineAt=Date.now();setText(E.line,ln);if(!ln)lineHide();}
if(S.step==='aim')lineShow();
}


if(m.side!==undefined&&E.root)E.root.setAttribute('data-bside',m.side<0?'r':'l');
if(m.meter)setZones(m.meter);
}
function lineShow(){
if(!S.lineFresh|| !S.lineText||S.condOpen)return;
S.lineFresh=false;


if(Date.now()-(S.lineAt||0)>LINE_STALE)return;
if(!lineRoom()|| !lineOffBatter())return;
E.line.classList.add('is-on');
clearTimeout(S.lineT);
S.lineT=setTimeout(lineHide,LINE_MS);

clearTimeout(S.lineChk);
S.lineChkN=0;
S.lineChk=setTimeout(lineCheck,350);
}
function lineCheck(){
if(!E.line|| !E.line.classList.contains('is-on'))return;
if(!lineOffBatter()){lineHide();return;}
S.lineChkN=(S.lineChkN||0)+1;
if(S.lineChkN<8)S.lineChk=setTimeout(lineCheck,450);
}
function lineHide(){clearTimeout(S.lineT);clearTimeout(S.lineChk);S.lineChkN=0;if(E.line)E.line.classList.remove('is-on');}




var LINE_SIDE=120;
function lineOffBatter(){
var ln=E.line,st=ln.style,b=null;
ln.classList.remove('is-snug');
st.maxWidth='';st.marginLeft='';
try{b=TC.Game&&typeof TC.Game.batterRect==='function'?TC.Game.batterRect():null;}catch(e){b=null;}
if(!b)return true;
var hits=function(){var r=ln.getBoundingClientRect();return r.height>0&&r.right>b.l+2&&r.left<b.r-2&&r.bottom>b.t+2&&r.top<b.b-2;};
if(!hits())return true;
ln.classList.add('is-snug');
if(!hits())return true;
var lr=ln.getBoundingClientRect(),m0=parseFloat(window.getComputedStyle(ln).marginLeft)||0,x0=lr.left-m0,g=8;
var W=vpW()||lr.right,left=b.l-g-lr.left,right=W-g-(b.r+g);
if(left>=LINE_SIDE&&left>=right)st.maxWidth=Math.floor(left)+'px';
else if(right>=LINE_SIDE){st.marginLeft=Math.ceil(b.r+g-x0)+'px';st.maxWidth=Math.floor(right)+'px';}
else return false;
return!hits();
}

function lineMeasures(){return!!(S.lineFresh&&S.lineText&& !S.condOpen&&E.root);}



function lineRoom(){
if(!E.root.classList.contains('is-row'))return true;
var lr=E.line.getBoundingClientRect(),top=Infinity;
if(E.aim.offsetHeight>2)top=E.aim.getBoundingClientRect().top;
if(E.wheel.offsetHeight>2)top=Math.min(top,E.wheel.getBoundingClientRect().top-8);
return!(lr.height>0)||lr.bottom+4<=top;
}







var MV={T:0.2,LEAD:0.06,k0:0.5,END:1.02,x: -1,f: -1,live:false};
function mapU(u){
u=Math.max(0,Math.min(MV.END,+u||0));
return u<=MV.k0?MV.T*u/MV.k0:MV.T+(1-MV.T)*(u-MV.k0)/(MV.END-MV.k0);
}
BU.meterX=mapU;
function pct(v){return(Math.max(0,Math.min(1,v))*100).toFixed(2)+'%';}
function span(el,z){
if(!el|| !z){if(el)el.style.width='0';return;}
var a=mapU(z[0]),b=mapU(z[1]);
el.style.left=pct(a);
el.style.width=pct(Math.max(0,b-a));
}
function setZones(mt){
var z=mt.zones||{};
var first=z.ok?z.ok[0]:z.good?z.good[0]:z.perfect?z.perfect[0]:0.56;
MV.k0=Math.max(ARM.earlyU,Math.min(0.9,first-MV.LEAD));
span(E.zOk,z.ok);span(E.zGood,z.good);span(E.zPerfect,z.perfect);
span(E.zEffort,z.effort);span(E.zMax,z.max);span(E.zOver,z.over?[z.over[0],MV.END]:null);
span(E.tgt,z.perfect);
S.zones=z;
MV.x= -1;
fitKeys();
}



function fitKeys(){
if(!E.keys|| !S.zones)return;
var W=E.keys.clientWidth,z=S.zones;
if(!(W>0))return;
E.meter.classList.remove('is-pace-off','is-nb-off');
var gap=6,pw=E.kPerfect.offsetWidth,nw=E.kNb.offsetWidth,cw=E.kPace.offsetWidth;
var pc=z.perfect?mapU((z.perfect[0]+z.perfect[1])/2)*W:W*0.6;
var px=Math.max(0,Math.min(W-pw,pc-pw/2)),nx=W-nw;
E.kPerfect.style.left=Math.round(px)+'px';
E.kNb.style.left=Math.round(nx)+'px';
var cc=z.effort&&z.max?(mapU(z.effort[0])+mapU(z.max[1]))/2*W:W*0.82;
var cx=Math.max(px+pw+gap,Math.min(nx-gap-cw,cc-cw/2));
E.kPace.style.left=Math.round(cx)+'px';
if(cx<px+pw+gap-0.5||cx+cw>nx-gap+0.5)E.meter.classList.add('is-pace-off');
if(px+pw+gap>nx)E.meter.classList.add('is-nb-off');
}


var LEARN=3;
function learnN(){
if(S.learn===undefined||S.learn===null){
var st=store(),sv=st?st.get(COACH_KEY,null):null;
S.learn=sv&&typeof sv.lime==='number'?sv.lime:0;
}
return S.learn;
}
function learnAdd(){
var n=learnN();
if(n>=LEARN||qaAutoplay())return;
S.learn=n+1;
var st=store();
if(!st)return;
var sv=st.get(COACH_KEY,null);
st.set(COACH_KEY,Object.assign({},sv&&typeof sv==='object'?sv:{},{lime:S.learn}));
}
function say(lead,on){
var cb=false;
try{cb=document.documentElement.classList.contains('tc-cb');}catch(e){cb=false;}
setText(E.sayA,lead);
setText(E.sayB,cb?'BLUE':'LIME');
toggle(E.meter,'has-say',!!on);
}

BU.show=function(m){
if(!E.root)BU.init(null,{});
m=m||{};
fitFresh();
S.model=Object.assign({},S.model||{},m);

if(m.step==='aim'||m.variations){S.unlockKey=m.unlockKey||null;if(S.unlockKey&&m.variations)unlockScan(S.unlockKey,m.variations);}
applyModel(m);


var openBefore=S.open;
S.quiet=true;
try{setStep(m.step||'aim');}finally{S.quiet=false;}
if(!S.open){
S.open=true;
clearTimeout(S.hideT);
E.root.setAttribute('aria-hidden','false');
E.root.inert=false;
E.root.classList.add('is-open');
document.body.classList.add('tb-on');
}
refresh(true);
fit();


if(S.step==='aim'&&S.watchTick){if(openBefore)S.watchTick();else toggle(E.top,'is-yield',false);}
coachShow();
};
BU.update=function(m){
if(!E.root|| !m)return;
S.model=Object.assign({},S.model||{},m);
applyModel(m);
if(m.step&&m.step!==S.step)setStep(m.step);
if(m.line!==undefined||m.header){

refresh(true);
var f=fm(),M=BM();
if(f&&M&&M.overJustEnded&&M.overJustEnded(f)){
var log=M.log(f),k=log.length?log[log.length-1].k+':'+log[log.length-1].o:'';
if(k&&k!==S.lastOverKey){
S.lastOverKey=k;



var lastE=log[log.length-1];
if((M.shownR?M.shownR(lastE):lastE.r)==='W'){clearTimeout(S.mapDueT);S.mapDue=false;mapHold();return;}
S.mapDue=true;
clearTimeout(S.mapDueT);
S.mapDueT=setTimeout(function(){S.mapDue=false;BU.showMap(null,false);},900);
}
}
}else if(m.aim||m.selected!==undefined)refresh(false);
};


function watchTop(){
clearInterval(S.watchT);
var was=null;
var tick=S.watchTick=function(){
if(!S.open||S.step!=='aim'){clearInterval(S.watchT);S.watchT=0;toggle(E.top,'is-yield',false);return;}

if(!E.sideBtn.__lk)sideLock();



var keyWas=S.stripKey||'',gapWas=S.capGap;
var hc=document.querySelector('.hud-cards'),on=false;
if(hc){var cs=window.getComputedStyle(hc);on=cs.visibility!=='hidden'&&cs.display!=='none'&& +cs.opacity>0.05;}
if(on!==was){
was=on;toggle(E.top,'is-yield',on);

if(!on){var topWas=E.root.style.getPropertyValue('--tb-aim-top');placeSurfaces();if(E.root.style.getPropertyValue('--tb-aim-top')!==topWas)fit();}
}


if(E.coach.classList.contains('is-on')&&E.root.classList.contains('is-row'))coachPlace();


var ms=modeStrip();


if(!ms)strayStrip();


if((ms?Math.round(ms.top)+':'+Math.round(ms.bottom):'')!==keyWas||capGap()!==gapWas||Math.abs(hudBottom()-(S.hudB||0))>1)fit();
};
if(!S.quiet)tick();
S.watchT=setInterval(tick,250);
}
function setStep(step){
if(step==='aim'&&S.step!=='aim')S.aimSeq=(S.aimSeq|0)+1;
if(step!==S.step)fitFresh();
S.step=step;
E.root.setAttribute('data-step',step);

if(step!=='aim'&&S.drag){S.drag=null;if(S.fitDue){S.fitDue=false;scheduleFit();}}
if(step!=='aim'&&S.pad){S.pad=null;toggle(E.root,'is-padslide',false);toggle(E.tether,'is-on',false);if(S.fitDue){S.fitDue=false;scheduleFit();}}
if(step!=='aim')ghostShow(null);
if(step==='aim'||step==='run'){S.sent=false;S.flk=null;}
if(step!=='aim'){toggle(E.root,'is-aimdrag',false);coachPlace();fieldSheetClose();}
if(step!=='aim'&&MK.on)BU.markAt(null);
if(step==='aim'){watchTop();S.aimAt=now();armRefresh();sideNewBall();}
else{
if(E.go){clearTimeout(S.armT);E.go.classList.remove('is-cold');}
if(E.sideBtn)sideLock();
}
if(step==='run'){
S.runAt=now();
S.u=0;
MV.live=false;
E.meter.classList.remove('is-live');
E.meter.removeAttribute('data-g');
needleDraw(0);
gradeText('');
E.grade.className='tb-grade';
E.speed.classList.remove('is-on');
toggle(E.meter,'is-graded',false);
toggle(E.meter,'has-read',false);

var foc= !!(S.focus&&S.focus.on);

var vb=swipeOn()?'FLICK IN THE ':'TAP IN THE ';
say(foc?(S.trap&&S.trap.armed?'TRAP SET: ':'FOCUS: ')+vb:vb,foc||learnN()<LEARN);
BU.hideMap();
coachShow();
}


if(step==='aim'){E.speed.classList.remove('is-on');if(!S.quiet||lineMeasures())placeSurfaces();lineShow();}
else{lineHide();if(S.condOpen)condToggle(false);}
if(step==='done')coachHide();
if(!S.quiet)bodyMarks();
}


function bodyMarks(){
var b=document.body;
if(!b)return;
toggle(b,'tb-aiming',!!(S.open&&S.step==='aim'));
toggle(b,'tb-sideways',!!(S.open&&E.root.classList.contains('is-row')));
if(S.open&&S.step==='aim')publishBand();
}








function bandVar(els,k,v){
for(var i=0;i<els.length;i++)if(els[i].style.getPropertyValue(k)!==v)els[i].style.setProperty(k,v);
}
function publishBand(){
var b=document.body,H=vpH()||800;
if(!b|| !E.panel)return;
var els=document.querySelectorAll('.tc-mid, .tc-bc, .tc-rpbadge');

var top=panelTopNow(),coach=E.coach.classList.contains('is-on')&&E.coach.offsetHeight>0&& !E.coach.classList.contains('is-top');
if(coach)top=Math.min(top,E.coach.getBoundingClientRect().top);
if(!isFinite(top))top=H;
bandVar(els,'--tb-band',Math.round(Math.max(0,H-top))+'px');
var row=E.root.classList.contains('is-row'),cardBottom=topFoot();
if(!row){

toggle(b,'tb-l3-tight',top-cardBottom<L3_ROOM);
return;
}
var l=0,r=vpW()||800;
[E.aim,E.wheel].forEach(function(k){if(k.offsetHeight>2)l=Math.max(l,k.getBoundingClientRect().right);});
[E.plans,E.ctl].forEach(function(k){if(k.offsetHeight>2)r=Math.min(r,k.getBoundingClientRect().left);});
S.mid=[l,r];MK.x= -1;

var blocks=[],add=function(el){if(el&&el.offsetHeight>2&&el.offsetWidth>2){var q=el.getBoundingClientRect();blocks.push([q.left,q.top,q.right,q.bottom]);}};
[].forEach.call(E.wheel.children,add);[].forEach.call(E.plans.children,add);
[E.desc,E.fieldSeg,E.sideBtn,E.mapBtn,E.go,E.top,E.focus].forEach(add);
if(coach||E.coach.classList.contains('is-top'))add(E.coach);
S.blocks=blocks;
var midB=coach?H-E.coach.getBoundingClientRect().top+8:8;
bandVar(els,'--tb-mid',Math.round(Math.max(120,r-l-28))+'px');
bandVar(els,'--tb-mid-b',Math.round(midB)+'px');
toggle(b,'tb-l3-tight',H-midB-cardBottom<L3_ROOM);
}

function hudBottom(){
var top=0,vh=vpH()||800;
['.tc-hud','.pui-mbar.is-on'].forEach(function(sel){
var el=document.querySelector(sel);
if(!el)return;
var r=el.getBoundingClientRect();
if(r.height>2&&r.bottom>top&&r.bottom<vh*0.45)top=r.bottom;
});
return top;
}



function modeStrip(){
var md=document.querySelector('.md-hud.is-in'),op=md?md.offsetParent:null;
if(!md||md.hidden|| !op|| !E.top)return null;

var pr=op.getBoundingClientRect(),t=pr.top+op.clientTop+md.offsetTop,l=pr.left+op.clientLeft+md.offsetLeft;
var r={top:t,bottom:t+md.offsetHeight,left:l,right:l+md.offsetWidth},c=E.top.getBoundingClientRect();
return md.offsetHeight>2&&c.height>2&&r.top>=c.bottom-6&&r.top<=c.bottom+40&&r.left<c.right&&r.right>c.left?r:null;
}


function strayStrip(){
var md=document.querySelector('.md-hud.is-in');
if(!md||md.hidden|| !md.offsetParent|| !E.top|| !TC.ModesUI|| !TC.ModesUI.place)return false;
var r=md.getBoundingClientRect(),c=E.top.getBoundingClientRect();
if(r.height<2||c.height<2||r.top>=c.bottom-3||r.bottom<=c.top||r.left>=c.right||r.right<=c.left)return false;
TC.ModesUI.place();
return true;
}

function topFoot(){
var tr=E.top.getBoundingClientRect(),ms=modeStrip(),b=tr.height>2?tr.bottom:hudBottom();
return ms?Math.max(b,ms.bottom):b;
}


function placeSurfaces(){
var top=S.hudB=hudBottom();
E.root.style.setProperty('--tb-top',Math.round(top+4)+'px');
var tr=E.top.getBoundingClientRect(),ms=modeStrip(),msCols=ms;


if(ms&&E.root.classList.contains('is-row')&&E.panel){
var pr=E.panel.getBoundingClientRect(),lw=E.wheel.offsetWidth||E.aim.offsetWidth,rw=E.ctl.offsetWidth||E.plans.offsetWidth;
if(lw&&rw&&ms.left>=pr.left+lw+4&&ms.right<=pr.right-rw-4)msCols=null;
}
S.aimTop=Math.round(Math.max(tr.height>2?tr.bottom:top,msCols?msCols.bottom:0)+4);
E.root.style.setProperty('--tb-aim-top',S.aimTop+'px');
E.top.style.setProperty('--tb-hang',ms?Math.round(Math.max(0,ms.bottom-tr.bottom+2))+'px':'0px');
S.stripKey=ms?Math.round(ms.top)+':'+Math.round(ms.bottom):'';
}
function layout(){
vpReset();
var W=vpW()||390,H=vpH()||844;
toggle(E.root,'is-row',W>H*1.05||H<560);
if(document.body)toggle(document.body,'tb-sideways',!!(S.open&&E.root.classList.contains('is-row')));
}




function overflows(el){return!!el&&el.clientWidth>0&&el.scrollWidth>el.clientWidth+1;}





function capGap(){
var b=document.querySelector('.bc-capbtn');
if(!b|| !E.top|| !E.root||E.root.classList.contains('is-row')|| !b.getClientRects().length)return 0;
var r=b.getBoundingClientRect(),t=E.top.getBoundingClientRect(),vw=vpW()||390;
if(r.width<2||r.left>=vw-4||r.top>t.top+64||r.bottom<t.top)return 0;
return Math.max(0,Math.round(vw-r.left+6));
}
function capRoom(){
if(!E.top)return;
var g=S.capGap=capGap(),v=g?'max(var(--tb-gr), '+g+'px)':'';
if(E.top.style.right!==v)E.top.style.right=v;
}
function scheduleFit(){


if(aimMoving()){S.fitDue=true;return;}
if(S.fitRaf|| !E.root)return;
var run=function(){S.fitRaf=0;fit();};
S.fitRaf=window.requestAnimationFrame?window.requestAnimationFrame(run):setTimeout(run,16);
}
function fit(){
if(!E.root)return;


if(TC.UI&&typeof TC.UI.flushWrites==='function')TC.UI.flushWrites();
if(S.fitRaf){if(window.cancelAnimationFrame)window.cancelAnimationFrame(S.fitRaf);clearTimeout(S.fitRaf);S.fitRaf=0;}
if(TC.MoveButtons)TC.MoveButtons.bowlOff();
layout();

if(S.open)placeSurfaces();

mapFit();
capRoom();
try{fitWheel();fitPlans();fitCtl();fitTop();fitV();fitKeys();}catch(e){if(window.console)console.error(e);}
S.roAsk=false;
if(planGone()!==S.planGone){S.planGone=planGone();if(S.open&&S.step==='aim')preview();}
if(S.open){placeSurfaces();coachPlace();bodyMarks();}
if(E.line.classList.contains('is-on')&& !lineRoom())lineHide();

if(TC.MoveButtons&&TC.MoveButtons.bowlSync(E.root)){
[].forEach.call(E.root.querySelectorAll(['.tb-seg','.tb-go','.tb-tool--side','.tb-tool--map'].join()),function(n){
var b=n.getBoundingClientRect();
if(b.width>0&&S.blocks)S.blocks.push([b.left,b.top,b.right,b.bottom]);
});
MK.x= -1;
}
}
BU.fit=fit;


BU.still=function(){
if(!E.root)return null;
var up=S.open,keep={model:S.model,coach:S.coach,info:S.info,key:S.unlockKey},el;
if(!up){
S.still=true;S.info=null;S.coach={done:true};
var men=[[5,13],[-9,16],[18,4],[26,-14],[9,-33],[-12,-31],[-27,2],[-24,22],[52,30]].map(function(p){return{x:p[0],z:p[1]};});
try{
BU.show({step:'aim',variations:[{id:'stock',name:'SEAM UP'},{id:'outswing',name:'OUTSWING'},{id:'inswing',name:'INSWING'},{id:'offcutter',name:'OFF-CUTTER'},{id:'yorker',name:'YORKER'}],
selected:'stock',aim:{length:'GOOD LENGTH',line:'OFF STUMP',desc:''}});
if(TC.SetFieldButton)fieldButtonPaint({field:men,bat:'R',name:'STANDARD PACE',own:false,isNew:false});
fit();
}catch(e){if(window.console)console.error(e);}
}
el=E.root.cloneNode(true);
if(!up){BU.hide(true);S.model=keep.model;S.coach=keep.coach;S.info=keep.info;S.unlockKey=keep.key;S.fieldKey=null;S.planKey=null;S.still=false;}
[].forEach.call(el.querySelectorAll(['.tb-drag','.tb-mark','.tb-catch','.tb-top','.tb-tether','.tb-ghost','.tb-coach','.tb-meter','.tb-speed'].join()),function(n){n.parentNode.removeChild(n);});
el.classList.add('is-open');
el.setAttribute('data-step','aim');
el.removeAttribute('data-focus');
return el;
};










var RO_MAX=4,RO_WIN=1000;
function fitFresh(){S.roHits=[];S.roBrake=false;S.topAt=0;}
function roFit(){
if(S.roBrake)return;
var h=S.topLv,t;
if(!aimMoving()&&h&&h[0]!==h[1]){
t=now();h=S.roHits||(S.roHits=[]);
h.push(t);
while(h.length&&t-h[0]>RO_WIN)h.shift();
if(h.length>RO_MAX){S.roBrake=true;topSettle();return;}
}
S.roAsk=true;
scheduleFit();
}
function topOver(){return overflows(E.strip)||overflows(E.over)||overflows(E.bat);}
function topLevel(n){for(var i=0;i<TOP_FIT.length;i++){if(i<n)E.top.classList.add(TOP_FIT[i]);else E.top.classList.remove(TOP_FIT[i]);}}
function topSettle(){
var h=S.topLv,n;
if(!E.top|| !h||h[0]===h[1])return;
n=Math.min(h[0],h[1]);
topLevel(n);
if(topOver()){n=Math.max(h[0],h[1]);topLevel(n);}
S.topAt=n;
}

function fitTop(){
var i=S.roAsk?(S.topAt|0):0;
topLevel(i);
while(i<TOP_FIT.length&&topOver()){i++;E.top.classList.add(TOP_FIT[i-1]);}
S.topAt=i;
S.topLv=[S.topLv?S.topLv[1]:i,i];
}



function fitWheel(wide){
var kids=E.wheel.children,n=kids.length;
if(!n)return;
var row=E.root.classList.contains('is-row'),cols,dense=false,key='';

var minW=document.documentElement.classList.contains('tc-lt')?WHEEL.minWLt:WHEEL.minW,w=0;
if(row){
cols=wide?Math.ceil(n/2):n>6?3:2;

if(wide&&n>10){w=E.wheel.clientWidth;dense=true;}
}else{

var cs=window.getComputedStyle(E.wheel),ps=window.getComputedStyle(E.panel),gap=parseFloat(cs.columnGap)||6;
w=E.panel.clientWidth-(parseFloat(ps.paddingLeft)||0)-(parseFloat(ps.paddingRight)||0);
var fits=function(c){return c*minW+(c-1)*gap<=w;};
cols=fits(n)?n:Math.ceil(n/2);



dense=cols<n&& !fits(cols);


key=[w,vpH(),gap,minW,cols,S.wheelKey,S.fontGen|0].join('|')+'|'+E.wheel.textContent;
if(key===S.wheelFit&&kids[0]===S.wheelFirst)return;
}
S.wheelFit=key;S.wheelFirst=kids[0];
E.wheel.style.setProperty('--tb-cols',String(cols));
toggle(E.wheel,'is-dense',!!dense);
densify(dense?cols:0,w);
toggle(E.wheel,'is-two',!row&&cols<n);

toggle(E.wheel,'is-tall',!!(row&&wide));
if(!fitNames()&&row&& !wide){toggle(E.wheel,'is-tall',true);fitNames();}
}


function densify(cols,w){
var kids=E.wheel.children,i;
for(i=0;i<kids.length;i++)kids[i].style.flex='';
if(!cols|| !(w>0))return;
var gap=parseFloat(window.getComputedStyle(E.wheel).columnGap)||3,need=[];
for(i=0;i<kids.length;i++){
var nm=kids[i].querySelector('.tb-var-name');
if(nm)nm.style.fontSize='';
need.push((nm?nm.scrollWidth:30)+12);
}
var sc1=0;
[[0,cols],[cols,kids.length]].forEach(function(rg){
var k=rg[1]-rg[0],sum=0,j;
if(k<=0)return;
for(j=rg[0];j<rg[1];j++)sum+=need[j];



var sc=(w-(k-1)*gap-1)/sum;
if(rg[0])sc=Math.min(sc,sc1*1.35);else sc1=sc;
for(j=rg[0];j<rg[1];j++)kids[j].style.flex='0 0 '+Math.floor(need[j]*sc*10)/10+'px';
});
}

function fitNames(){
var names=E.wheel.querySelectorAll('.tb-var-name'),i,ok=true,sizes=[];
for(i=0;i<names.length;i++)names[i].style.fontSize='';


for(i=0;i<names.length;i++){
var el=names[i];
sizes.push(null);
if(el.clientWidth<=0||el.scrollWidth<=el.clientWidth-2)continue;
var fs=parseFloat(window.getComputedStyle(el).fontSize)||12;
var want=Math.floor(fs*(el.clientWidth-2)/el.scrollWidth*10)/10;
if(want<WHEEL.minFont)ok=false;
sizes[i]=Math.max(WHEEL.minFont,want)+'px';
}
for(i=0;i<names.length;i++)if(sizes[i])names[i].style.fontSize=sizes[i];
return ok;
}


function fitPlans(){
var kids=[].slice.call(E.plans.children);
kids.forEach(function(k){k.hidden=false;});
if(kids.length<2)return;
var rep=kids.filter(function(k){return k.classList.contains('tb-plan--repeat');})[0];
var drop=kids.slice(1).filter(function(k){return k!==rep;}).reverse();
if(rep)drop.push(rep);
var row=E.root.classList.contains('is-row'),gap=parseFloat(window.getComputedStyle(E.plans).columnGap)||6;
var tooMuch=function(){
if(row)return rowOver();
var w=0,n=0;
for(var c=E.plans.firstElementChild;c;c=c.nextElementSibling)if(!c.hidden){w+=c.offsetWidth;n++;}
return w+Math.max(0,n-1)*gap>E.plans.clientWidth+1;
};
for(var i=0;i<drop.length&&tooMuch();i++)drop[i].hidden=true;
}

function fitCtl(){
E.panel.classList.remove('is-stack');
E.panel.classList.remove('is-foc-stack');
var g=E.go,s=E.fieldSeg,t=E.toolsR,gap=4;


var fbt=s?s.querySelector('.setfb'):null;
if(fbt)TC.SetFieldButton.block(fbt,!E.root.classList.contains('is-row')&& !E.panel.classList.contains('has-focus'));
if(E.root.classList.contains('is-row'))return;



if(E.panel.classList.contains('has-focus')){
var f=E.focus;
if(!s|| !f||f.hidden)return;
var sr=s.getBoundingClientRect(),fr=f.getBoundingClientRect(),cr=E.ctl.getBoundingClientRect();
var lh=fr.left<sr.left;
if((lh?fr.right>sr.left-gap:sr.right>fr.left-gap)||sr.left<cr.left-1||sr.right>cr.right+1||overflows(E.ctl))E.panel.classList.add('is-foc-stack');
return;
}

var onR=s.offsetLeft>g.offsetLeft,a=onR?t:s,z=onR?s:t;
var crowd=function(){return a.offsetLeft+a.offsetWidth>g.offsetLeft-gap||z.offsetLeft<g.offsetLeft+g.offsetWidth+gap||overflows(E.ctl);};
var stack=crowd();
if(stack){E.panel.classList.add('is-stack');if(fbt)TC.SetFieldButton.block(fbt,false);}
}






function fitV(){
V_FIT.concat(V_ROW,ROW_ROOM).forEach(function(c){E.panel.classList.remove(c);});
if(E.root.classList.contains('is-row')){
for(var k=0;k<V_ROW.length&&rowOver();k++){
if(V_ROW[k]==='v4'&&E.wheel.children.length<=6)continue;
E.panel.classList.add(V_ROW[k]);
if(V_ROW[k]==='v4')fitWheel(true);
fitPlans();
}
rowRoom();
return;
}
var lim=(vpH()||800)*PANEL_TOP;
for(var i=0;i<V_FIT.length;i++){
if(panelTopNow()>=lim)return;
if(V_FIT[i]==='v1'&&E.root.getAttribute('data-focus')==='plans')continue;
E.panel.classList.add(V_FIT[i]);
}
}






function rowRoom(){
if(!E.panel.classList.contains('v3'))return;
var room=function(){
E.panel.classList.add('is-measure');
var a=E.aim.getBoundingClientRect(),w=E.wheel.getBoundingClientRect();
E.panel.classList.remove('is-measure');

return a.height>2&&a.bottom<=w.top-8;
};
E.panel.classList.add('has-line');
if(rowOver()|| !room())E.panel.classList.remove('has-line');
E.panel.classList.add('has-tall');
if(rowOver()||(E.panel.classList.contains('has-line')&& !room()))E.panel.classList.remove('has-tall');
}


function rowOver(){
var pr=E.panel.getBoundingClientRect(),foot=pr.bottom-(parseFloat(window.getComputedStyle(E.panel).paddingBottom)||0)+1,over=false;
[E.plans,E.aim,E.wheel,E.ctl].forEach(function(k){if(k.offsetHeight>2&&k.getBoundingClientRect().bottom>foot)over=true;});
return over||E.panel.scrollHeight>E.panel.clientHeight+1;
}
function panelTopNow(){
var top=Infinity;
[E.plans,E.aim,E.wheel,E.ctl].forEach(function(k){
if(k.offsetHeight<2)return;
var r=k.getBoundingClientRect();
if(r.top<top)top=r.top;
});
return top;
}
BU.needle=function(u){
if(!E.needle||S.step!=='run')return;
S.u=u;
needleDraw(u);
};



function needleDraw(u){
var x=mapU(u);
if(Math.abs(x-MV.x)<0.0004)return;
MV.x=x;
E.run.style.transform='translate3d('+(x*100).toFixed(2)+'%,0,0)';
var f=Math.min(1,x/MV.T);
if(Math.abs(f-MV.f)>0.002){MV.f=f;E.trackFill.style.transform='scaleX('+f.toFixed(3)+')';}
if(!MV.live&&x>=MV.T){MV.live=true;E.meter.classList.add('is-live');}
}
var GRADE_TEXT={perfect:'PERFECT',good:'GOOD RELEASE',early:'EARLY',late:'LATE',miss:'MISSED IT'};


function gradeText(t){
if(!E.grade)return;
E.grade.textContent='';
if(t)E.grade.appendChild(h('span','tb-grade-txt',{text:t}));
}
BU.released=function(g){
if(!E.grade)return;
var M=BM(),lg=M&&M.lastGrade?M.lastGrade():null;
var k=g&&g.grade?g.grade:'miss';
var zone=lg&&lg.grade===k?lg.zone:k;
var label=(g&&g.label)||(lg&&lg.grade===k?lg.label:null)||GRADE_TEXT[k]||k.toUpperCase();
gradeText(label);
E.grade.className='tb-grade is-on tb-grade--'+k+' tb-zone--'+zone;
toggle(E.meter,'is-graded',true);

var rd=g&&g.read&&g.read.side!=='in'?g.read:null;
if(E.read){

var said=rd?rd.text||rd.word:'';
setText(E.readW,said);
setText(E.readMs,'');
toggle(E.meter,'has-read',!!rd);
if(rd)E.read.setAttribute('aria-label',said.charAt(0)+said.slice(1).toLowerCase());
}

E.meter.setAttribute('data-g',zone==='overstep'||zone==='none'||k==='miss'?'miss':zone==='effort'||zone==='max'||k==='early'||k==='late'?'off':k);
if(g&&typeof g.u==='number')BU.needleAt(g.u);
if(k==='perfect')learnAdd();
coachDone('effort');
};

BU.pulledOut=function(){
if(!E.grade|| !S.open)return;
E.go.classList.remove('is-down');
setStep('done');
gradeText('PULLED OUT');
E.grade.className='tb-grade is-on tb-grade--pulled';
E.meter.setAttribute('data-g','pulled');
toggle(E.meter,'is-graded',true);
};
BU.needleAt=function(u){if(E.run)needleDraw(u);};



var MK={on:false,x: -1,y: -1,r: -1,w:0,h:0};
BU.markAt=function(x,y,r){
if(!E.mark)return;

S.markP=typeof x==='number'&&isFinite(x)?{x:x,y:y,r:r||0}:null;
if(S.pad&&S.pad.moved)tetherDraw();
var on=typeof x==='number'&&isFinite(x)&&S.open&&S.step==='aim'&&E.root.classList.contains('is-row')&& !!E.markLen.textContent;
if(on!==MK.on){MK.on=on;toggle(E.mark,'is-on',on);MK.x= -1;}
if(!on)return;
if(Math.abs(x-MK.x)<0.5&&Math.abs(y-MK.y)<0.5&&Math.abs(r-MK.r)<0.5)return;
MK.x=x;MK.y=y;MK.r=r;
if(!MK.w){MK.w=E.mark.offsetWidth;MK.h=E.mark.offsetHeight;}

var w=MK.w,hh=MK.h,R=r*1.15+6,Rv=r*0.62+5,W=vpW(),H=vpH(),topMin=(S.aimTop||0)+2;
var spots=[[x+R,y-hh/2],[x-R-w,y-hh/2],[x-w/2,y+Rv],[x-w/2,y-Rv-hh]];
var free=function(p){
if(p[0]<4||p[0]+w>W-4||p[1]<topMin||p[1]+hh>H-4)return false;
return!(S.blocks||[]).some(function(b){return p[0]<b[2]+3&&p[0]+w>b[0]-3&&p[1]<b[3]+3&&p[1]+hh>b[1]-3;});
};

var at=spots.filter(free)[0];
toggle(E.mark,'is-shut',!at);
if(!at)return;
E.mark.style.transform='translate3d('+Math.round(Math.max(4,Math.min(W-4-w,at[0])))+'px,'+Math.round(Math.max(topMin,Math.min(H-4-hh,at[1])))+'px,0)';
};
BU.speed=function(text){
if(!E.speed)return;

var M=BM(),lb=M&&M.lastBall?M.lastBall():null,t=text||'';
if(t&&lb&&lb.delivery&&M.speedText){
var vn=null;
(S.info&&S.info.variations||[]).forEach(function(v){if(v.id===lb.variation)vn=v.name;});
try{t=M.speedText(lb.delivery,vn);}catch(e){}
}


if(t)setText(E.speed,t);
toggle(E.speed,'is-on',!!t);
};
BU.hide=function(hard){
if(!E.root|| !S.open)return;
fieldSheetClose();
S.open=false;
S.step=null;
S.drag=null;
S.pad=null;
S.flk=null;
ghostShow(null);
if(E.tether)toggle(E.tether,'is-on',false);
BU.markAt(null);
E.root.setAttribute('aria-hidden','true');
E.root.inert=true;
E.root.classList.remove('is-open');
E.root.removeAttribute('data-step');
document.body.classList.remove('tb-on','tb-aiming','tb-sideways','tb-l3-tight');
coachHide();
lineHide();
if(S.condOpen)condToggle(false);
if(hard){E.root.classList.add('is-hard');BU.hideMap();}
clearTimeout(S.hideT);
S.hideT=setTimeout(function(){if(E.root)E.root.classList.remove('is-hard');},50);
};
BU.isOpen=function(){return S.open;};

BU.openSetField=function(){return openSetField();};
BU.fieldSheetOpen=function(){return fieldSheetOpen();};
BU.fieldSheetBack=function(){if(!fieldSheetOpen())return false;TC.ManagerFieldUI.back();return true;};
BU.step=function(){return S.step;};
BU.panelTop=function(){
if(!E.panel|| !S.open)return null;
var r=(S.step==='run'?E.meter:E.panel).getBoundingClientRect();
if(S.step!=='run'){

var kids=[E.plans,E.aim,E.wheel,E.ctl],top=Infinity;
kids.forEach(function(k){var q=k.getBoundingClientRect();if(q.height>2&&q.top<top)top=q.top;});
return isFinite(top)?top:r.top;
}
return r.height>0?r.top:null;
};
BU.relayout=function(){fitFresh();if(S.open)fit();else scheduleFit();};
BU.refresh=function(){refresh(true);};

window.addEventListener('resize',function(){
BU.relayout();
clearTimeout(S.resizeT);
S.resizeT=setTimeout(function(){BU.relayout();},320);
});


var RES_CLASS={W:'w','0':'z',L:'z',B:'z',E:'z','4':'b','6':'b',wd:'x'};
function mapSvg(map){


var W=176,Hh=250,cx0=104,mx=function(x){return cx0+Math.max(-1.05,Math.min(1.05,x))/1.05*50;};
var my=function(d){return 24+Math.max(-0.8,Math.min(11,d))/11*(Hh-36);};
var bands=[[0,1.8,'yk'],[1.8,4,'fu'],[4,7,'gd'],[7,9.5,'sh'],[9.5,11,'bn']];
var s='<svg viewBox="0 0 '+W+' '+Hh+'" role="img" aria-label="Pitch map">';
s+='<rect x="'+(cx0-50)+'" y="14" width="100" height="'+(Hh-22)+'" rx="3" class="pm-pitch"/>';
bands.forEach(function(b){s+='<rect x="'+(cx0-50)+'" y="'+my(b[0]).toFixed(1)+'" width="100" height="'+(my(b[1])-my(b[0])).toFixed(1)+'" class="pm-band pm-'+b[2]+'"/>';});
s+='<rect x="'+(cx0-4.5)+'" y="8" width="9" height="7" rx="1" class="pm-stumps"/><path d="M'+(cx0-50)+' '+my(1.22).toFixed(1)+'h100" class="pm-crease"/>';
[[0.9,'YORKER'],[2.9,'FULL'],[5.5,'GOOD'],[8.2,'SHORT'],[10.2,'BOUNCER']].forEach(function(l){
s+='<text x="'+(cx0-54)+'" y="'+(my(l[0])+3).toFixed(0)+'" text-anchor="end" class="pm-lab">'+l[1]+'</text>';
});
var overs=map&&map.overs?map.overs:[],lastO=overs.length?overs[overs.length-1].o:null;


var cb=false;
try{cb=document.documentElement.classList.contains('tc-cb');}catch(e){cb=false;}
overs.forEach(function(ov){
var old=ov.o!==lastO;
ov.balls.forEach(function(b){
var c=b.ex?'x':RES_CLASS[b.r]||'r';
var cx=mx(b.wx),cy=my(b.d),rr=old?4:5.6,cls='pm-dot pm-'+c+(old?' pm-old':'');
if(cb&&c==='w'){var q=rr*1.25;s+='<path d="M'+cx.toFixed(1)+' '+(cy-q).toFixed(1)+'L'+(cx+q).toFixed(1)+' '+cy.toFixed(1)+'L'+cx.toFixed(1)+' '+(cy+q).toFixed(1)+'L'+(cx-q).toFixed(1)+' '+cy.toFixed(1)+'Z" class="'+cls+'"/>';}
else if(cb&&c==='b'){var t=rr*1.25;s+='<path d="M'+cx.toFixed(1)+' '+(cy-t).toFixed(1)+'L'+(cx+t).toFixed(1)+' '+(cy+t*0.8).toFixed(1)+'L'+(cx-t).toFixed(1)+' '+(cy+t*0.8).toFixed(1)+'Z" class="'+cls+'"/>';}
else s+='<circle cx="'+cx.toFixed(1)+'" cy="'+cy.toFixed(1)+'" r="'+rr+'" class="'+cls+'"/>';
if(b.w&& !old)s+='<circle cx="'+cx.toFixed(1)+'" cy="'+cy.toFixed(1)+'" r="9" class="pm-ring"/>';
});
});
return s+'</svg>';
}
BU.showMap=function(map,manual){
if(!E.map)return;


if(!manual&&simBusy()){BU.dropMap();return;}
if(!manual&&(S.mapHeld||catchLive())){mapHold();return;}
var M=BM(),f=fm();
if(!map&&M&&f){try{map=M.spellMap(f);}catch(e){map=null;}}
if(!map|| !map.overs|| !map.overs.length){if(manual)toast('NOTHING BOWLED YET THIS INNINGS');return;}
var ov=map.over,sp=map.spell||null;

var spellDone= !manual&& !!(sp&& !sp.test&&sp.quota>0&&sp.overs>=sp.quota);
setText(E.mapTitle,manual?'YOUR SPELL':spellDone?'SPELL DONE':'OVER DONE');

setText(E.mapSub,(ov?(ov.wkts+'-'+ov.runs)+' THIS OVER · ':'')+'FIGURES '+(map.figures?map.figures.line:''));
setText(E.mapSpell,spellDone?'NO MORE OVERS THIS INNINGS':'');
toggle(E.map,'has-spell',spellDone);

var sv=null;
if(!manual&&f&&TC.ProSkipper&&typeof TC.ProSkipper.verdict==='function'){try{sv=TC.ProSkipper.verdict(f,'bowl');}catch(eS){sv=null;}}
setText(E.mapAsk,sv?String((sv.who==='COACH'?'COACH\'S ':'SKIPPER\'S ')+sv.line).toUpperCase():'');
toggle(E.map,'has-ask',!!sv);
toggle(E.mapAsk,'is-done',!!(sv&&sv.ok));
E.mapSvg.innerHTML=mapSvg(map);

layout();
E.map.classList.add('is-on');
toggle(E.map,'is-row',E.root.classList.contains('is-row'));
toggle(E.root,'has-map',true);
mapFit();


if(document.body)document.body.classList.add('tb-has-map');
stageNote();
clearInterval(S.mapTopT);
S.mapTopT=setInterval(function(){
if(!E.map.classList.contains('is-on')){clearInterval(S.mapTopT);return;}
mapFit();
},120);

var card= !manual?coachCurrent():null;
if(card&&card.id==='map'){setText(E.mapCoach,card.text);coachFinish();}
toggle(E.map,'has-coach',!!(card&&card.id==='map'));


var ms=manual?6000:card&&card.id==='map'?6500:mapRead();
E.map.style.setProperty('--tb-map-ms',ms+'ms');
toggle(E.map,'is-timed',false);
void E.map.offsetWidth;
toggle(E.map,'is-timed',true);
clearTimeout(S.mapT);
S.mapT=setTimeout(function(){BU.hideMap();},ms);
};
var MAP_MAX=7000,MAP_ROOM=190;

function mapRead(){
var words=[E.mapTitle,E.mapSub,E.mapSpell,E.mapAsk].map(function(el){return el?el.textContent:'';}).join(' ');
var ms=4200;
try{if(TC.UI&&typeof TC.UI.readFor==='function')ms=TC.UI.readFor(words);}catch(e){ms=4200;}
return Math.min(MAP_MAX,Math.max(2500,ms||4200));
}

function simBusy(){
try{var fs=TC.Game&&TC.Game.fullState?TC.Game.fullState():null;if(fs&&fs.simming)return true;}catch(e){}
return!!document.querySelector('.pui-sim.is-on .tc-hold.is-holding');
}


function mapFoot(){
var vh=vpH()||window.innerHeight||800,el=document.querySelector('.pui-sim.is-on');
if(el&& !el.hidden){

var op=el.offsetParent,top=op?op.getBoundingClientRect().top+el.offsetTop:el.getBoundingClientRect().top;
if(top>0&&top<vh)return top;
}
var f=fm(),fs=null;
try{fs=TC.Game&&TC.Game.fullState?TC.Game.fullState():null;}catch(e){fs=null;}
if(f&&fs&& !fs.manager&& !fs.watch&& !fs.team&&TC.FullMatch&& !TC.FullMatch.isPlayerOnStrike(f)&& !TC.FullMatch.isPlayerBowling(f)){
var hv=0;
try{hv=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--pui-sim-h'))||0;}catch(e2){hv=0;}
if(hv>0)return vh-hv-10;
}
return vh;
}


function mapFit(){
if(!E.map|| !E.map.classList.contains('is-on'))return;
var vh=vpH()||window.innerHeight||800,top=Math.round(hudBottom()),foot=Math.max(0,Math.round(vh-mapFoot()));
var t=top+'px',b=foot+'px';
if(E.map.style.getPropertyValue('--tb-map-top')!==t)E.map.style.setProperty('--tb-map-top',t);
if(E.map.style.getPropertyValue('--tb-map-foot')!==b)E.map.style.setProperty('--tb-map-foot',b);
toggle(E.map,'is-compact',vh-foot-top-16<MAP_ROOM);
var dx=mapDodge()+'px';
if(E.map.style.getPropertyValue('--tb-map-dx')!==dx)E.map.style.setProperty('--tb-map-dx',dx);
}


function mapDodge(){
var tk=document.querySelector('.tc-ticker .tk-text');
if(!tk)return 0;
var a=tk.getBoundingClientRect(),b=E.map.getBoundingClientRect(),vw=window.innerWidth||800;
var cur=parseFloat(E.map.style.getPropertyValue('--tb-map-dx'))||0,l=b.left-cur,r=b.right-cur;
var tcs=window.getComputedStyle(tk.parentNode||tk);
if(!a.width|| !a.height||tcs.visibility==='hidden'||Number(tcs.opacity)<0.05)return 0;
if(a.bottom<=b.top||a.top>=b.bottom||a.right<=l||a.left>=r)return 0;
if(a.left+a.width/2<(l+r)/2)return Math.round(Math.max(0,Math.min(a.right+6-l,vw-8-r)));
return-Math.round(Math.max(0,Math.min(r-(a.left-6),l-8)));
}


BU.dropMap=function(){
clearTimeout(S.mapDueT);S.mapDue=false;
BU.hideMap();
};

function stageNote(){try{if(TC.UI&&typeof TC.UI.stageSync==='function')TC.UI.stageSync();}catch(e){}}


BU.mapOn=function(){return!!(S.mapDue||(E.map&&E.map.classList.contains('is-on'))||(S.mapHeld&& !catchLive()));};
BU.hideMap=function(){
clearTimeout(S.mapT);
mapUnhold();
if(E.map)E.map.classList.remove('is-on');
if(E.root)E.root.classList.remove('has-map');
if(document.body)document.body.classList.remove('tb-has-map');
clearInterval(S.mapTopT);
stageNote();
};







function catchLive(){
try{
if(TC.Game&&typeof TC.Game.isCatching==='function'&&TC.Game.isCatching())return true;
return!!(TC.CatchMode&&typeof TC.CatchMode.isActive==='function'&&TC.CatchMode.isActive());
}catch(e){return false;}
}
function mapHold(){
var f=fm();
if(!S.mapHeld)S.mapHeldAt=f?f.current:null;
S.mapHeld=true;
clearTimeout(S.mapT);
clearTimeout(S.mapDueT);S.mapDue=false;
if(E.map)E.map.classList.remove('is-on');
if(E.root)E.root.classList.remove('has-map');
if(document.body)document.body.classList.remove('tb-has-map');
clearInterval(S.mapTopT);
stageNote();
if(S.mapWait)return;
S.mapWait=setInterval(function(){
var f2=fm();
if(!S.mapHeld|| !f2||f2.result||f2.current!==S.mapHeldAt){mapUnhold();return;}
var st=null;
try{st=TC.Game.getState();}catch(e){st=null;}
if(catchLive()||st!=='PRE_BALL')return;
mapUnhold();
if(!bowlState())BU.showMap(null,false);
},200);
}
function mapUnhold(){
S.mapHeld=false;
if(S.mapWait){clearInterval(S.mapWait);S.mapWait=0;}
}

BU.catchStart=function(){
if(S.mapHeld||S.mapDue||(E.map&&E.map.classList.contains('is-on')))mapHold();
};

BU.mapState=function(){return{on: !!(E.map&&E.map.classList.contains('is-on')),due: !!S.mapDue,held: !!S.mapHeld};};




function coachState(){
if(S.coach)return S.coach;
var st=store(),saved=st?st.get(COACH_KEY,null):null;
S.coach=saved&&saved.done?{done:true}:{done:false,step:0,balls:0};
return S.coach;
}
function coachSteps(){var M=BM();return M&&M.COACH?M.COACH:[];}

function coachCard(card){
var M=BM();
if(!card|| !swipeOn()|| !M||typeof M.coach!=='function')return card;
return M.coach(coachState().step,'swipe');
}

var qa=null;
function qaAutoplay(){
if(qa!==null)return qa;
qa=false;
try{
var m= /[?&]autoplay(?:=([^&#]*))?/.exec(String(window.location&&window.location.search||''));
qa= !!m&&m[1]!=='0';
}catch(e){qa=false;}
return qa;
}
BU.qaAutoplay=qaAutoplay;
function coachCurrent(){
if(qaAutoplay())return null;
var c=coachState(),list=coachSteps();
if(c.done|| !list.length||c.step>=list.length)return null;
return list[c.step];
}

BU.coaching=function(){return!!coachCurrent();};
function coachWanted(card){
if(!card|| !S.open||TC.Game&&TC.Game.isPaused&&TC.Game.isPaused())return false;
if(card.id==='effort')return S.step==='run';
if(card.id==='map')return false;
return S.step==='aim';
}
function coachShow(){
var card=coachCard(coachCurrent());
if(!E.coach||S.still)return;
if(!card){

if((S.swipeCard||swipeCardWanted())&& !S.unlockCur&&S.open&&S.step==='aim'&&swipeCardShow())return;
if(S.swipeCard){S.swipeCard=false;E.coach.classList.remove('is-swipe');}
unlockShow();if(!S.unlockCur&& !fieldTip())mapTip();return;
}
if(S.unlockCur)unlockLeave();
if(!coachWanted(card)){coachHide();return;}
if(card.id==='field')fieldTipMark();
var list=coachSteps();
setText(E.coachStep,(coachState().step+1)+'/'+list.length);
setText(E.coachTitle,card.title);
setText(E.coachText,card.text);
E.coach.classList.add('is-on');
E.root.setAttribute('data-focus',card.focus);
ghostShow(swipeOn()&&(card.id==='aim'||card.id==='run')&&S.step==='aim'?'coach-'+card.id:null);
coachMark();
coachPlace();
if(S.open&&S.step==='aim')publishBand();
}
function coachHide(){
if(E.coach)E.coach.classList.remove('is-on');
if(!S.swipeCard)ghostShow(null);
if(E.root){


if(runWaits())E.root.setAttribute('data-focus','go');else E.root.removeAttribute('data-focus');
}
coachMark();
coachPlace();
if(S.open&&S.step==='aim'){publishBand();preview();}
}

function runWaits(){
var card=coachCurrent();
return!!(card&&card.id==='effort'&&S.open&&S.step==='aim');
}



function fieldHidden(){return!!(TC.MoveButtons&&TC.MoveButtons.isHidden(E.fieldSeg));}
function fieldTipSeen(){
if(S.fieldTip===undefined){
var st=store(),sv=st?st.get(COACH_KEY,null):null;
S.fieldTip= !!(sv&&sv.field);
}
return S.fieldTip;
}
function fieldTipMark(){
if(fieldTipSeen()||qaAutoplay())return;
S.fieldTip=true;
var st=store();
if(!st)return;
var sv=st.get(COACH_KEY,null);
st.set(COACH_KEY,Object.assign({},sv&&typeof sv==='object'?sv:{},{field:1}));
}
function fieldTip(){
if(!S.open||S.step!=='aim'||qaAutoplay()||fieldTipSeen())return;
if(!E.fieldSeg|| !E.fieldSeg.children.length||E.fieldSeg.offsetWidth<3||fieldHidden())return;
if(TC.Game&&TC.Game.isPaused&&TC.Game.isPaused())return;


if(S.model&&S.model.aim&&S.model.aim.hint)return;
fieldTipMark();
S.fieldTipSeq=S.aimSeq|0;
toast(FIELD_TIP,5200,true);
return true;
}



function mapTipSeen(){
if(S.mapTip===undefined){
var st=store(),sv=st?st.get(COACH_KEY,null):null;
S.mapTip= !!(sv&&sv.fset)||setOpened();
}
return S.mapTip;
}


function setOpened(){
if(S.setOpened===undefined){
var st=store(),sv=null,lf=null;
try{sv=st?st.get(COACH_KEY,null):null;lf=st&&TC.FieldControl?st.get(TC.FieldControl.KEY,null):null;}catch(e){sv=null;lf=null;}
S.setOpened= !!(sv&&sv.fopen)|| !!(lf&&typeof lf==='object'&&(lf.pace||lf.spin));
}
return S.setOpened;
}
function setOpenedMark(){
if(setOpened()||qaAutoplay())return;
S.setOpened=true;
S.fieldKey=null;
var st=store();
if(!st)return;
try{var sv=st.get(COACH_KEY,null);st.set(COACH_KEY,Object.assign({},sv&&typeof sv==='object'?sv:{},{fopen:1}));}catch(e){}
}
function mapTipMark(){
if(mapTipSeen()||qaAutoplay())return;
S.mapTip=true;
var st=store();
if(!st)return;
var sv=st.get(COACH_KEY,null);
st.set(COACH_KEY,Object.assign({},sv&&typeof sv==='object'?sv:{},{fmap:1,fset:1}));
}
function mapTip(force){
if(!S.open||S.step!=='aim')return false;
if(!force&&(qaAutoplay()||mapTipSeen()|| !fieldTipSeen()||S.fieldTipSeq===(S.aimSeq|0)))return false;
var sb=E.fieldSeg?E.fieldSeg.querySelector('.tb-seg-set'):null;
if(!sb||sb.offsetWidth<3||fieldHidden())return false;
if(TC.Game&&TC.Game.isPaused&&TC.Game.isPaused())return false;
if(!force&&S.model&&S.model.aim&&S.model.aim.hint)return false;
if(!force&&E.aim.classList.contains('is-warn'))return false;
if(!force)mapTipMark();
sb.classList.add('is-hint');
clearTimeout(S.mapTipT);
S.mapTipT=setTimeout(function(){sb.classList.remove('is-hint');},MAP_TIP_MS);
toast(MAP_TIP,MAP_TIP_MS,true);
return true;
}
BU.mapTip=function(force){return mapTip(!!force);};



function coachMark(){
if(!E.root)return;
var card=coachCurrent(),was=E.root.hasAttribute('data-coach');
if(card)E.root.setAttribute('data-coach',card.id);else E.root.removeAttribute('data-coach');
if(was!== !!card&&TC.MoveButtons)TC.MoveButtons.bowlSync(E.root);
}









var COACH_TOP={gap:8,minW:250,maxW:380};
function coachUnplace(){
var c=E.coach;
if(!c|| !c.classList.contains('is-top'))return;
c.classList.remove('is-top');
['top','left','width'].forEach(function(k){c.style.removeProperty(k);});
}
function rectOf(el){
if(!el||el.offsetHeight<3||el.offsetWidth<3)return null;
var cs=window.getComputedStyle(el);
if(cs.visibility==='hidden'|| +cs.opacity<0.05)return null;
return el.getBoundingClientRect();
}



function coachOffSeg(){
var c=E.coach;
if(!c)return;
if(E.fieldSeg)E.fieldSeg.classList.remove('is-undercard');
var top=c.classList.contains('is-top');
(top?['margin-left','margin-right']:['width','margin-left','margin-right']).forEach(function(k){c.style.removeProperty(k);});
if(top|| !c.classList.contains('is-on')|| !E.root|| !E.root.classList.contains('is-row'))return;
var sr=rectOf(E.fieldSeg),q=c.getBoundingClientRect();
if(!sr|| !(q.width>0)|| !(q.right>sr.left&&q.left<sr.right&&q.bottom>sr.top&&q.top<sr.bottom))return;
var w=Math.floor(sr.left-6-q.left);


if(w<200){if(E.fieldSeg&&E.root.getAttribute('data-focus')!=='tools')E.fieldSeg.classList.add('is-undercard');return;}
c.style.marginLeft=(parseFloat(window.getComputedStyle(c).marginLeft)||0)+'px';
c.style.marginRight='auto';
c.style.width=w+'px';
}
function coachPlace(){
coachPlaceTop();
coachOffSeg();
}
function coachPlaceTop(){
var c=E.coach;
if(!c|| !E.root|| !E.panel)return;
if(!(S.open&&S.step==='aim'&&c.classList.contains('is-on')&&E.root.classList.contains('is-row'))){coachUnplace();return;}
var W=vpW()||800,g=COACH_TOP.gap,pr=E.panel.getBoundingClientRect();
var top=hudBottom()+g,left=0,right=W;

var cr=rectOf(E.ctl);
right=cr?cr.right:pr.right-8;

var bat=null;
try{bat=TC.Game&&typeof TC.Game.batterRect==='function'?TC.Game.batterRect():null;}catch(e){bat=null;}
[E.strip,E.over,E.conds,E.line].forEach(function(k){var r=rectOf(k);if(r&&r.right>left)left=r.right;});
var ms=modeStrip();
if(ms&&ms.right>left)left=ms.right;
if(bat&&bat.r>left)left=bat.r;
left+=g+4;
var w=Math.min(COACH_TOP.maxW,right-left);
if(w<COACH_TOP.minW){coachUnplace();return;}
left=right-w;
c.classList.add('is-top');
c.style.top=Math.round(top-pr.top)+'px';
c.style.left=Math.round(left-pr.left)+'px';
c.style.width=Math.round(w)+'px';


var q=c.getBoundingClientRect(),hit=function(r){return!!r&&r.right>q.left&&r.left<q.right&&r.bottom>q.top&&r.top<q.bottom;};
var bad=q.bottom>(vpH()||360)-g||hit(bat?{left:bat.l,right:bat.r,top:bat.t,bottom:bat.b}:null);
[E.ctl,E.plans,E.focus,E.wheel,E.aim,E.go,document.querySelector('.hud-cards')].forEach(function(k){if(!bad&&hit(rectOf(k)))bad=true;});
if(bad)coachUnplace();
}

function coachDone(id){
var card=coachCurrent();
if(!card)return;


if(card.id==='line'&&(id==='aim'||id==='run')){
if(id==='aim'&&now()-(S.coachAdv||0)<400)return;
S.coachAdv=now();
coachNext(false);
if(id==='run')coachDone('run');
return;
}
if(card.id!==id)return;
S.coachAdv=now();
coachNext(false);
}
function coachNext(manual){
var c=coachState();
if(c.done||qaAutoplay())return;
c.step++;
var card=coachCurrent();
if(!card){coachFinish();return;}
if(manual&&(card.id==='effort'||card.id==='map')){coachHide();return;}
coachShow();
}
function coachFinish(){
if(qaAutoplay()){coachHide();return;}
var c=coachState();
c.done=true;
var st=store();


var sw0=st?st.get(COACH_KEY,null):null,sw1= !!(sw0&&sw0[SWIPE_KEY_SEEN])||swipeOn();
var rec=fieldTipSeen()?{done:true,lime:learnN(),field:1}:{done:true,lime:learnN()};
if(sw1)rec[SWIPE_KEY_SEEN]=1;
if(st)st.set(COACH_KEY,rec);
coachHide();
fieldTip();
}






var UNLOCK_KEY='tonk.bowl.unlocks.v1',UNLOCK_KEEP=40;
function unlockScan(key,list,back){
var M=BM(),st=store();
if(!M||typeof M.unlockNews!=='function'|| !st||qaAutoplay()|| !key)return;
var all=st.get(UNLOCK_KEY,null);
if(!all||typeof all!=='object'||Array.isArray(all))all={};

if(typeof back!=='boolean')back=bowledBefore(key);
var news=M.unlockNews(Object.prototype.hasOwnProperty.call(all,key)?all[key]:null,list,{back:back});
var was=all[key];
if(!Array.isArray(was)||was.length!==news.seen.length){
all[key]=news.seen;
var keys=Object.keys(all);
while(keys.length>UNLOCK_KEEP){delete all[keys.shift()];}
st.set(UNLOCK_KEY,all);
}
var q=S.unlockQ||(S.unlockQ=[]);
news.fresh.forEach(function(v){if(!q.some(function(x){return x.id===v.id;})&& !(S.unlockCur&&S.unlockCur.id===v.id))q.push(v);});
}


function bowledBefore(key){
var p=null;
try{p=TC.ProFlow&&typeof TC.ProFlow.player==='function'?TC.ProFlow.player():null;}catch(e){p=null;}
if(!p||p.id===undefined||p.id===null||String(key).split('|')[0]!==String(p.id))return false;
var L=p.stats&&p.stats.lines,n=0;
if(!L||typeof L!=='object')return false;
for(var k in L)if(Object.prototype.hasOwnProperty.call(L,k)&&L[k]&&L[k].bowl)n+=Number(L[k].bowl.balls)||0;
return n>0;
}
function unlockShow(){
var v=S.unlockCur||(S.unlockQ&&S.unlockQ.length?S.unlockQ[0]:null),M=BM();
if(!v|| !S.open||S.step!=='aim'|| !M||(TC.Game&&TC.Game.isPaused&&TC.Game.isPaused())){if(S.unlockCur)unlockLeave();else coachHide();return;}
if(!S.unlockCur){S.unlockCur=v;S.unlockQ.shift();}
var c=M.unlockCard(v);
setText(E.coachStep,'');
setText(E.coachTitle,c.title);
setText(E.coachText,c.text);
E.coach.classList.add('is-on','is-unlock');
unlockMark(v.id);
E.root.setAttribute('data-focus','wheel');
if(S.open&&S.step==='aim')publishBand();
}


function unlockMark(id){
if(!E.wheel)return;
[].forEach.call(E.wheel.querySelectorAll('.tb-var'),function(b){toggle(b,'is-new',!!id&&b.getAttribute('data-id')===id);});
}

function unlockDone(){
S.unlockCur=null;
unlockMark(null);
if(E.coach)E.coach.classList.remove('is-unlock');
coachHide();
if(S.unlockQ&&S.unlockQ.length)unlockShow();
}

function unlockLeave(){
S.unlockCur=null;
unlockMark(null);
if(E.coach)E.coach.classList.remove('is-unlock');
coachHide();
}


BU.unlockCheck=function(key,back){
var list=S.info&&S.info.variations?S.info.variations:(S.model&&S.model.variations)||[];
unlockScan(key||S.unlockKey,list,back===undefined?undefined: !!back);
coachShow();
return{cur:S.unlockCur?S.unlockCur.id:null,queue:(S.unlockQ||[]).map(function(v){return v.id;})};
};
BU.resetCoach=function(){var st=store();if(st)st.set(COACH_KEY,{done:false});S.coach=null;S.learn=null;S.fieldTip=undefined;S.swipeCard=false;};
})(window.TC=window.TC||{});
