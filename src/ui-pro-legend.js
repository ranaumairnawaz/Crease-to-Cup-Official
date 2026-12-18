























(function(TC){
'use strict';
var PUI=TC.ProUI;
if(!PUI|| !PUI.kit||typeof PUI.define!=='function')return;
var K=PUI.kit,h=K.h,append=K.append,icon=K.icon,btn=K.btn,tap=K.tap,label=K.label,upper=K.upper,str=K.str;
var num=K.num,plural=K.plural,clamp=K.clamp;
var SU={};

K.ICONS.laurel=K.svg('<path d="M8.2 20.6C4.2 17.8 2.6 13 3.9 7.6M15.8 20.6c4-2.8 5.6-7.6 4.3-13" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>'+
'<path d="M4.3 16.6c1.9-.2 3.3.6 4 2.3-1.9.2-3.3-.6-4-2.3zM3.2 12.6c1.8.3 3 1.4 3.4 3.1-1.8-.3-3-1.4-3.4-3.1zM3.3 8.4c1.6.7 2.5 2 2.5 3.8-1.6-.8-2.5-2-2.5-3.8z'+
'M19.7 16.6c-1.9-.2-3.3.6-4 2.3 1.9.2 3.3-.6 4-2.3zM20.8 12.6c-1.8.3-3 1.4-3.4 3.1 1.8-.3 3-1.4 3.4-3.1zM20.7 8.4c-1.6.7-2.5 2-2.5 3.8 1.6-.8 2.5-2 2.5-3.8z"/>'+
'<path d="M12 3.2l1.6 3.3 3.6.5-2.6 2.5.6 3.6L12 11.4l-3.2 1.7.6-3.6-2.6-2.5 3.6-.5z"/>');

function L(){return TC.Legend||null;}

function ownT(t){return TC.Pron&&typeof t==='string'?TC.Pron.fill(t,null,{}):t;}
function sfxAny(list,o){
for(var i=0;i<list.length;i++){
try{if(TC.Audio&&(!TC.Audio.has||TC.Audio.has(list[i]))){TC.Audio.play(list[i],o);return;}}catch(e){}
}
}
function persist(p){
if(K.hasHandler('onLegendSave')){K.call('onLegendSave',p);return;}
try{if(TC.Pro&&typeof TC.Pro.save==='function')TC.Pro.save(p);}catch(e){}
}

var ERR={points:'No legend points to spend. A mastery feat pays one.',locked:'That opens at 80 OVR.',
taken:'Your signature is for good. That was the deal.',owned:'Already yours.',unknown:'That did not work.',slot:'That did not work.',
closed:'That path opens with its milestone.',top:'Rank III. As high as it goes.'};
var RW={pt:'+1 SKILL POINT',lp:'+1 LEGEND POINT'};

var ROMAN=['','I','II','III'];
function rankEl(t){return t&&t.rank?h('i','lg-rk num',{text:ROMAN[t.rank]||''}):null;}
function named(t){return[upper(t.name),t&&t.rank?'\u00a0':'',rankEl(t)];}
function fxChips(list,cls){
return h('span','lg-fx '+(cls||''),null,(list||[]).map(function(e){return h('i',null,{text:e});}));
}
function nickText(t){return t&&t.nick?upper(t.nick):'';}
function celName(id){
var c=(TC.ProData&&TC.ProData.CELEBRATIONS||[]).filter(function(x){return x.id===id;})[0];
return c?c.name.replace(/-/g,'\u2011'):'';
}
function trait(id){var LG=L();return LG&&LG.TRAITS[id]?LG.TRAITS[id]:null;}



SU.row=function(p){
var LG=L();
if(!LG|| !p|| !p.ratings)return null;
var v=null;
try{v=LG.view(p);}catch(e){v=null;}
if(!v)return null;
var used=v.slots.filter(function(s){return!!s;}).length;
var title=v.sig?upper(v.sig.name):v.open?'PICK YOUR SIGNATURE':'PATHS AND FEATS';

var sub=v.spend?v.spend+' LEGEND '+plural(v.spend,'POINT')+' TO SPEND'
:v.paths+'/'+v.pathsOf+' '+plural(v.pathsOf,'PATH')+' · '+v.featsDone+'/'+v.feats.length+' FEATS';
var live=(v.open&& !v.sig)||v.spend>0;
return tap('lg-row'+(v.open||v.paths?' is-open':'')+(live?' is-live':''),{'data-fid':'legend','aria-label':'Legend: '+title.toLowerCase()+', '+sub.toLowerCase()},[
h('span','lg-row-ic',null,icon('laurel')),
h('span','lg-row-txt',null,[h('small',null,{text:'LEGEND'}),h('b',null,{text:title}),h('span','num',{text:K.marks(sub)})]),
v.paths?h('span','lg-row-n num',{text:used+'/'+LG.SLOTS}):null,
icon('next')
],function(){K.open('legend',{player:p});});
};


function sigCard(t,mode,p){
var picked=mode==='picked';
return tap('lg-sig lg-sig--'+mode,{'data-fid':'sig-'+t.id,'aria-label':t.name+'. '+t.when+'. '+t.effects.join(', ')},[
h('span','lg-sig-k',{text:K.marks(t.when)}),
h('b','lg-sig-n',{text:upper(t.name)}),
h('span','lg-sig-nick',{text:(picked?ownT('THEY CALL {own.HIM} '):'THE NAME: ')+nickText(t)}),
h('p','lg-sig-l',{text:t.line}),
fxChips(t.effects),
picked&&t.cel?h('span','lg-sig-cel',null,[icon('star'),h('span',null,{text:'CELEBRATION: '+celName(t.cel)})]):null
],function(){sigSheet(t,mode,p);});
}

function sigSheet(t,mode,p){
var LG=L(),box=h('div','lg-sheet');
var act=null;
if(mode==='pick'){
act=K.confirmBtn('btn-primary btn-block lg-sheet-go','THIS ONE. FOR GOOD.','TAP AGAIN: FOR GOOD',function(){
var r=LG.pickSignature(p,t.id);
if(!r||r.error){K.toast({text:ERR[r&&r.error]||ERR.unknown});return;}
persist(p);
K.closeModal(true);

K.toast({title:upper(t.nick),icon:'laurel',text:'For good.'});
K.refresh();
},{fid:'sig-pick'});
act.setAttribute('data-primary','');
}
append(box,[
h('small','lg-sheet-k',{text:K.marks(mode==='picked'?'YOUR SIGNATURE · FOR GOOD':mode==='pick'?'A SIGNATURE · ONE, FOR GOOD':'A SIGNATURE · OPENS AT 80 OVR')}),
h('h3','lg-sheet-t',{text:upper(t.name)}),
h('p','lg-sheet-nick',{text:ownT('THE COMMENTATORS CALL {own.HIM} ')+nickText(t)}),
h('p','lg-sheet-l',{text:t.line}),
h('p','lg-sheet-when',null,[h('small',null,{text:'WHEN'}),h('b',null,{text:K.marks(t.when)})]),
fxChips(t.effects,'is-sheet'),
t.cel?h('p','lg-sheet-cel',null,[icon('star'),h('span',null,{text:'SIGNATURE CELEBRATION: '+celName(t.cel)})]):null,
act
]);
K.openModal(box,{cls:'lg-modal',label:t.name});
}
function slotBox(v,i,p){
var t=v.slots[i],LG=L();
var kids=t?[h('small','lg-slot-k',{text:'SLOT '+(i+1)}),h('b','lg-slot-n',null,named(t)),h('span','lg-slot-w',{text:K.marks(t.when)}),fxChips(t.effects)]
:[h('small','lg-slot-k',{text:'SLOT '+(i+1)}),h('b','lg-slot-n',{text:'EMPTY'}),
h('span','lg-slot-w',{text:v.traits.some(function(x){return x.owned&&x.slot<0;})?'TAP TO PUT A PATH IN':'A BIG MILESTONE OPENS A PATH'})];
return tap('lg-slot'+(t?' is-full':'')+(!v.paths?' is-locked':''),{'data-fid':'slot-'+i,'aria-label':'Slot '+(i+1)+': '+(t?t.name:'empty')},kids,function(){
if(!v.paths){K.toast({text:'No legend paths yet. Each one opens with its own milestone.'});return;}
slotSheet(i,p);
});
}

function slotSheet(i,p){
var LG=L(),v=LG.view(p),cur=v.slots[i];
var own=v.traits.filter(function(t){return t.owned;});
var box=h('div','lg-sheet');
var list=own.length?h('ul','lg-pick',null,own.map(function(t){
var on=cur&&cur.id===t.id;
return h('li',null,tap('lg-pick-b'+(on?' is-on':''),{'data-fid':'slotpick-'+t.id,'aria-pressed':on?'true':'false'},[
h('span','lg-pick-t',null,[h('b',null,null,named(t)),h('span',null,{text:K.marks(t.when)})]),
h('span','lg-pick-s num',{text:on?'HERE':t.slot>=0?'SLOT '+(t.slot+1):''})
],function(){
if(on){K.closeModal();return;}
var r=LG.equip(p,i,t.id);
if(!r||r.error){K.toast({text:ERR[r&&r.error]||ERR.unknown});return;}
persist(p);K.closeModal(true);K.refresh();
}));
})):h('p','sec-note lg-sheet-l',{text:'No legend paths yet. Each one opens with its own big milestone, and goes straight in.'});
var empty=cur?btn('btn-secondary btn-sm lg-sheet-empty',[icon('close'),h('span',null,{text:'EMPTY THIS SLOT'})],function(){
LG.equip(p,i,null);persist(p);K.closeModal(true);K.refresh();
},{fid:'slot-empty'}):null;
append(box,[h('small','lg-sheet-k',{text:'SLOT '+(i+1)}),h('h3','lg-sheet-t',{text:cur?upper(cur.name):'AN EMPTY SLOT'}),
h('p','sec-note lg-sheet-l',{text:'Swap any time between matches.'}),list,empty]);
K.openModal(box,{cls:'lg-modal',label:'Slot '+(i+1)});
}
var GROUP_NAME={bat:'BATTING',bowl:'BOWLING',field:'FIELDING',both:'ALL-ROUND'};

function howEl(t){
if(t.owned|| !t.how)return null;
return h('span','lg-tr-how',null,[h('small',null,{text:'TO OPEN'}),h('b',null,{text:t.how}),t.prog?h('span','num',{text:t.prog}):null]);
}
function traitRow(t,v,p){
var state=t.slot>=0?'SLOT '+(t.slot+1):t.owned?'YOURS':'LOCKED';
return h('li',null,tap('lg-tr'+(t.owned?' is-owned':' is-locked')+(t.slot>=0?' is-on':''),
{'data-fid':'trait-'+t.id,'aria-label':t.name+(t.rank?', rank '+t.rank:'')+', '+t.when+', '+t.effects.join(', ')+', '+(t.owned?state.toLowerCase():'to open: '+t.how.toLowerCase())},[
h('span','lg-tr-t',null,[h('b',null,null,named(t)),howEl(t),h('span','lg-tr-w',{text:K.marks(t.when)}),fxChips(t.effects)]),
h('span','lg-tr-s num',null,[t.owned?icon(t.slot>=0?'check':'star'):icon('lock'),h('span',null,{text:state})])
],function(){traitSheet(t,p);}));
}

function featRow(f){
return h('li','lg-ft'+(f.done?' is-done':''),{'data-fid':'feat-'+f.id},[
h('span','lg-ft-ic',null,icon(f.done?'check':'star')),
h('span','lg-ft-t',null,[h('b',null,{text:f.t}),h('span','num',{text:K.marks(f.done?'DONE · SEASON '+f.season+' · '+RW[f.rw]:RW[f.rw])})])
]);
}

function rankBox(t,v,p){
var LG=L(),kids=[h('small','lg-sheet-k',{text:'RANK '+ROMAN[t.rank]+' OF '+ROMAN[t.max]})];
if(!t.up){kids.push(h('p','sec-note lg-sheet-l',{text:'As high as it goes.'}));return h('div','lg-rank',null,kids);}
kids.push(h('p','lg-rank-next',null,[h('small',null,{text:'AT RANK '+ROMAN[t.rank+1]}),fxChips(t.up,'is-sheet is-next')]));
var go=K.confirmBtn('btn-primary btn-block lg-sheet-go',v.spend?K.marks('RANK UP TO '+ROMAN[t.rank+1]+' · 1 POINT'):'NO LEGEND POINTS','TAP AGAIN: SPEND IT',function(){
var r=LG.rankUp(p,t.id);
if(!r||r.error){K.toast({text:ERR[r&&r.error]||ERR.unknown});return;}
persist(p);K.closeModal(true);
K.toast({title:upper(t.name)+' '+ROMAN[r.rank],icon:'laurel',text:r.rank>=t.max?'Ranked up. The top.':'Ranked up.'});
K.refresh();
},{fid:'trait-rank',disabled: !v.spend,onDisabled:function(){K.toast({text:ERR.points});}});
if(v.spend)go.setAttribute('data-primary','');
kids.push(go);
return h('div','lg-rank',null,kids);
}


function traitSheet(t0,p){
var LG=L(),v=LG.view(p),t=v.traits.filter(function(x){return x.id===t0.id;})[0]||t0;
var box=h('div','lg-sheet'),acts=[];
if(t.owned&&t.rank)acts.push(rankBox(t,v,p));
if(!t.owned){
acts.push(h('p','lg-sheet-when lg-sheet-how',null,[h('small',null,{text:'TO OPEN IT'}),h('b',null,{text:t.how||''}),t.prog?h('span','num',{text:t.prog}):null]));
acts.push(h('p','sec-note lg-sheet-l',{text:'It opens by itself the day you do it, at rank I, and goes into an empty slot.'}));
}else if(t.slot>=0){
acts.push(btn('btn-secondary btn-block lg-sheet-go',[icon('close'),h('span',null,{text:'TAKE IT OUT OF SLOT '+(t.slot+1)})],function(){
LG.equip(p,t.slot,null);persist(p);K.closeModal(true);K.refresh();
},{fid:'trait-out'}));
}else{
acts.push(h('p','lg-sheet-k',{text:'PUT IT IN'}));
acts.push(h('div','lg-sheet-slots',null,v.slots.map(function(s,i){
var b=btn('btn-secondary lg-sheet-slot',[h('b',null,{text:'SLOT '+(i+1)}),h('small',null,{text:s?upper(s.name):'EMPTY'})],function(){
LG.equip(p,i,t.id);persist(p);K.closeModal(true);K.refresh();
},{fid:'trait-in-'+i,label:'Put '+t.name+' in slot '+(i+1)+(s?', instead of '+s.name:'')});
if(!s)b.setAttribute('data-primary','');
return b;
})));
}
append(box,[h('small','lg-sheet-k',{text:'LEGEND PATH · '+(GROUP_NAME[t.group]||'ANY')}),h('h3','lg-sheet-t',null,named(t)),
h('p','lg-sheet-l',{text:t.line}),h('p','lg-sheet-when',null,[h('small',null,{text:'WHEN'}),h('b',null,{text:K.marks(t.when)})]),
fxChips(t.effects,'is-sheet')].concat(acts));
K.openModal(box,{cls:'lg-modal',label:t.name});
}
PUI.define('legend',function(d){
var p=K.player(d),LG=L();
var v=LG?LG.view(p):null;
if(!v)return K.panelScreen({title:'LEGEND',cls:'pui-panel--legend',body:K.empty?K.empty('Nothing here yet.'):h('p',null,{text:'Nothing here yet.'})});
var status=v.spend?v.spend+' LEGEND '+plural(v.spend,'POINT')+' TO SPEND'
:v.paths&& !v.left?'EVERY PATH AT RANK III'
:v.paths+'/'+v.pathsOf+' PATHS · '+v.featsDone+'/'+v.feats.length+' FEATS';
var head=h('div','lg-head',null,[K.ovrRing(v.ovr,null,'pui-ovr--sm'),
h('div','lg-head-txt',null,[h('b','tc-fit',null,K.nameEl('span',null,upper(K.playerName(p)))),
h('small',null,{text:v.nick?ownT('THEY CALL {own.HIM} ')+v.nick:v.roleName}),h('small','lg-head-st num'+(v.spend?' is-live':''),{text:K.marks(status)})])]);

var sigBody;
if(v.sig)sigBody=sigCard(v.sig,'picked',p);
else{
sigBody=h('div','lg-sigs',null,v.sigs.map(function(t){return sigCard(t,v.open?'pick':'later',p);}));
}
var sigSec=h('section','lg-sec lg-sec--sig',{'aria-label':'Your signature'},[
label(v.sig?'YOUR SIGNATURE':v.open?'PICK YOUR SIGNATURE':'YOUR SIGNATURE AT 80',v.sig?h('span','pui-label-note',{text:'FOR GOOD'}):null),
v.sig?null:h('p','sec-note lg-note',{text:v.open?'One of these four is yours for the rest of the career, with the name the commentators use and a celebration. Tap one to see it whole.'
:'Four for a '+v.roleName.toLowerCase()+'. At 80 OVR one becomes yours for good.'}),
sigBody
]);

var used=v.slots.filter(function(s){return!!s;}).length;
var slotSec=h('section','lg-sec lg-sec--slots',{'aria-label':'Legend slots'},[
label('LEGEND SLOTS',h('span','pui-label-note num',{text:used+'/'+LG.SLOTS})),
h('div','lg-slots',null,v.slots.map(function(s,i){return slotBox(v,i,p);}))
]);

var order=v.role==='pace'||v.role==='spin'?['bowl','bat','field']:v.role==='ar_pace'||v.role==='ar_spin'?['bat','bowl','field']:['bat','field','bowl'];
var groups=order.map(function(g){
var ts=v.traits.filter(function(t){return t.group===g;});
return ts.length?h('div','lg-group',null,[h('h4','lg-group-t',{text:GROUP_NAME[g]}),h('ul','lg-trs',null,ts.map(function(t){return traitRow(t,v,p);}))]):null;
});
var trSec=h('section','lg-sec lg-sec--traits',{'aria-label':'Legend paths'},[
label('LEGEND PATHS',h('span','pui-label-note num',{text:v.paths+'/'+v.pathsOf})),
h('p','sec-note lg-note',{text:'Each big milestone opens its own path. Three can be used at a time. A legend point ranks one up.'}),
h('div','lg-groups',null,groups)]);

var ftSec=h('section','lg-sec lg-sec--feats',{'aria-label':'Mastery feats'},[
label('MASTERY FEATS',h('span','pui-label-note num',{text:v.featsDone+'/'+v.feats.length})),
h('p','sec-note lg-note',{text:'Each one once, in a match you play. Each pays at once.'}),
h('ul','lg-fts',null,v.feats.map(featRow))]);
var note=h('p','sec-note lg-foot',{text:'Paths count your senior record. Feats count only matches you play. Not used in simmed balls.'});
return K.panelScreen({title:'LEGEND',cls:'pui-panel--legend panel--wide',scrollKey:'legend',
right:v.paths&&v.left?K.pill([h('b','num',{text:String(v.spend)}),h('small',null,{text:' '+plural(v.spend,'PT')})],'pui-pts'+(v.spend?' is-live':'')):null,
body:h('div','lg-grid',null,[head,sigSec,slotSec,trSec,ftSec,note])});
},'Legend');




var GATE=380,SHIELD=400;
var M={el:null,beats:null,i: -1,onDone:null,timers:[],p:null,pick:null,gate:0};
function rm(){return K.reducedMotion();}
function after(ms,fn){var t=setTimeout(function(){try{fn();}catch(e){if(window.console)console.error(e);}},rm()?Math.min(ms,120):ms);M.timers.push(t);return t;}
function endMoment(){
M.timers.forEach(function(t){clearTimeout(t);});M.timers=[];
var el=M.el,cb=M.onDone;
M.el=null;M.beats=null;M.i= -1;M.onDone=null;M.pick=null;
if(el){el.classList.add('is-out','is-shield');setTimeout(function(){el.classList.remove('is-shield');if(el.parentNode)el.parentNode.removeChild(el);},SHIELD);}
try{K.refresh();}catch(e){}
if(typeof cb==='function'){try{cb();}catch(e){if(window.console)console.error(e);}}
}
function ctl(){
var b=M.beats&&M.beats[M.i];
var nx=M.el&&M.el.querySelector('.lg-next'),sk=M.el&&M.el.querySelector('.lg-skip');
if(!b|| !nx)return;
var pickBeat=b.id==='pick';
K.setText(nx.querySelector('span'),pickBeat?'THIS ONE. FOR GOOD.':M.i===M.beats.length-1?(b.cta||'CONTINUE'):'NEXT');
K.toggle(nx,'is-disabled',pickBeat&& !M.pick);
nx.setAttribute('aria-disabled',pickBeat&& !M.pick?'true':'false');
if(sk)K.setText(sk.querySelector('span'),pickBeat?'LATER':'SKIP');
}
function retireBeats(stage){
[].slice.call(stage.children).forEach(function(old){
if(old.classList.contains('is-leaving'))return;
old.classList.add('is-leaving');
old.setAttribute('aria-hidden','true');
setTimeout(function(){if(old.parentNode)old.parentNode.removeChild(old);},rm()?0:260);
});
}

function tapOk(layer){return!!M.el&&M.el===layer&&Date.now()-M.gate>=GATE;}
function nextBeat(){
if(!M.el|| !M.beats)return;
var cur=M.beats[M.i];
if(cur&&cur.id==='pick'){
if(!M.pick)return;
var LG=L(),r=LG.pickSignature(M.p,M.pick);
if(!r||r.error){K.toast({text:ERR[r&&r.error]||ERR.unknown});return;}
persist(M.p);
}
M.gate=Date.now();
M.i++;
if(M.i>=M.beats.length){endMoment();return;}
var beat=M.beats[M.i],stage=M.el.querySelector('.lg-stage');
retireBeats(stage);
var node=beat.build();
node.classList.add('lg-beat');
stage.appendChild(node);
void node.offsetWidth;
node.classList.add('is-in');
M.el.setAttribute('data-beat',beat.id);
ctl();
if(typeof beat.enter==='function')beat.enter(node);
}

SU.moment=function(p,o){
o=o||{};
var LG=L();
if(M.el)endMoment();
if(!LG|| !p){if(o.onDone)o.onDone();return;}
var v=LG.view(p),first=v.first>=LG.OPEN&&v.earned===0&&v.best===v.first;
var kit=K.kitOf(K.nationOf(p.nation));
M.p=p;M.pick=null;M.onDone=o.onDone||null;
var beats=[{id:'open',build:function(){
var face=K.portraitImg(K.lookOf(p),kit,'lg-face-img',null,true);
return h('div','lg-open',null,[
h('div','lg-kick',null,[icon('laurel'),h('span',null,{text:'OVR '+v.ovr})]),
h('div','lg-face',null,[face]),
h('h2','lg-title',{text:'THE LEGEND YEARS'}),
h('p','lg-open-l',{text:(first?'You are '+v.ovr+'. The legend years started without anyone telling you. They are telling you now.'
:'Eighty. The overall moves slowly from here. The big days are what people will remember.')+
(v.sig?'':' Next: your signature. An edge, a name, a celebration. For good.')}),
h('p','lg-open-s num',{text:K.marks('A SIGNATURE FOR GOOD · LEGEND PATHS FROM BIG MILESTONES')})
]);
},enter:function(){sfxAny(['fanfare_big','fanfare','reveal_legendary']);after(520,function(){sfxAny(['ovation','crowd_cheer'],{intensity:0.7});});}}];
if(!v.sig)beats.push({id:'pick',build:function(){
var cards=v.sigs.map(function(t){


var b=tap('lg-opt',{'data-fid':'opt-'+t.id,'aria-pressed':'false','aria-label':t.name+'. '+nickText(t)+': '+t.line+' '+t.when+'. '+t.effects.join(', ')},[
h('span','lg-opt-k',{text:K.marks(t.when)}),h('b','lg-opt-n',{text:upper(t.name)}),h('span','lg-opt-nick',{text:nickText(t)}),
h('span','lg-opt-why',{text:t.line}),fxChips(t.effects)
],function(){
M.pick=t.id;
[].forEach.call(b.parentNode.children,function(x){var on=x===b;K.toggle(x,'is-on',on);x.setAttribute('aria-pressed',on?'true':'false');});
ctl();
});
return b;
});

return h('div','lg-pickbeat',null,[h('h3','lg-pick-h',{text:'PICK YOUR SIGNATURE'}),
h('p','lg-pick-l',{text:'Four for a '+v.roleName.toLowerCase()+'. One is yours for good: an edge, a name, a celebration.'}),
h('div','lg-opts',null,cards)]);
}});
beats.push({id:'name',cta:'TO THE LEGEND SCREEN',build:function(){
var LG2=L(),v2=LG2.view(p),t=v2.sig;
if(!t)return h('div','lg-name',null,[h('h3','lg-pick-h',{text:'LATER, THEN'}),h('p','lg-pick-l',{text:'The pick waits for you: SKILLS, then LEGEND.'})]);
return h('div','lg-name',null,[
h('p','lg-name-k',{text:ownT('THE COMMENTATORS HAVE STARTED CALLING {own.HIM}')}),
h('h2','lg-name-n',{text:upper(t.nick)}),
h('p','lg-name-why',{text:t.line}),
h('p','lg-name-sig',null,[h('b',null,{text:upper(t.name)}),h('span',null,{text:K.marks(' · '+t.when)})]),
t.cel?h('p','lg-name-cel',null,[icon('star'),h('span',null,{text:'SIGNATURE CELEBRATION: '+celName(t.cel)})]):null,
h('p','lg-name-pts num',{text:v2.spend?v2.spend+' LEGEND '+plural(v2.spend,'POINT')+' TO SPEND ON YOUR PATHS'
:v2.paths?v2.paths+' LEGEND '+plural(v2.paths,'PATH')+' OPEN · '+v2.featsDone+' FEATS DONE':'LEGEND PATHS OPEN WITH BIG MILESTONES'})
]);
},enter:function(){sfxAny(['crowd_cheer','star_pop'],{intensity:0.6});}});
M.beats=beats;M.i= -1;
var root=document.getElementById('ui-root')||document.body;
var el=M.el=h('div','lg-moment',{role:'dialog','aria-modal':'true','aria-label':'The legend years'});
var skip=btn('btn-secondary btn-sm lg-skip',[h('span',null,{text:'SKIP'}),icon('skip')],function(){if(M.el===el)endMoment();},{label:'Skip: pick later on the legend screen',fid:'legend-skip'});
var next=btn('btn-primary lg-next',[h('span',null,{text:'NEXT'}),icon('next')],function(){
if(!tapOk(el))return;
var b=M.beats&&M.beats[M.i];
if(b&&b.id==='name'&&M.i===M.beats.length-1&&L().view(p).sig){var cb=M.onDone;M.onDone=null;endMoment();if(cb)cb();K.open('legend',{player:p});return;}
nextBeat();
},{fid:'legend-next',onDisabled:function(){K.toast({text:'Tap a signature first. Or LATER: it waits for you.'});}});
next.setAttribute('data-primary','');
append(el,[h('div','lg-bg',{'aria-hidden':'true'}),h('div','lg-stage'),h('div','lg-ctl',null,[next]),skip]);

el.addEventListener('click',function(ev){
if(ev.target.closest&&ev.target.closest('button'))return;
var b=M.beats&&M.beats[M.i];
if(b&&b.id==='pick')return;
if(tapOk(el))nextBeat();
});
root.appendChild(el);
void el.offsetWidth;
el.classList.add('is-in');
nextBeat();
try{if(TC.Input&&TC.Input.enableBackTrap)TC.Input.enableBackTrap(true);}catch(e){}
};
SU.isPlaying=function(){return!!M.el;};
SU.skip=function(){if(M.el){endMoment();return true;}return false;};


var Q={key:null};


SU.queue=function(p,o){
o=o||{};
var LG=L(),stage=PUI.stage;


if(LG&&p&&p.legend&&typeof o.earned0==='number'&&p.legend.earned>o.earned0&& !LG.momentDue(p)){
var n=p.legend.earned-o.earned0;


if(LG.view(p).spend)K.toast({title:n>1?n+' LEGEND POINTS':'A LEGEND POINT',icon:'laurel',text:'Rank up a path.'});
return false;
}
if(!LG|| !stage|| !p|| !LG.momentDue(p)||Q.key===p.id)return false;
Q.key=p.id;
stage.push({id:'lg:'+p.id,kind:'moment',screen:o.screen||null,wait:450,prio:1,
run:function(done){
Q.key=null;
var cur=TC.ProFlow&&typeof TC.ProFlow.player==='function'?TC.ProFlow.player():p;
if(!cur||cur.id!==p.id|| !LG.momentDue(cur)){done();return;}
LG.momentSeen(cur);
persist(cur);
try{SU.moment(cur,{onDone:done});}catch(e){if(window.console)console.error(e);done();}
},
skip:function(){return SU.skip();},
cancel:function(){SU.skip();},
drop:function(){Q.key=null;}});
return true;
};








SU.debug=function(what,o){
o=o||{};
var LG=L(),p=TC.ProFlow&&typeof TC.ProFlow.player==='function'?TC.ProFlow.player():null;
if(!LG|| !p)return Promise.resolve('SKIP: no career');
var wait=function(ms){return new Promise(function(r){setTimeout(r,ms);});};
var ord=p.role==='batter'&&o.order&&LG.ORDERS[o.order];
if(ord)p.batOrder=o.order;
if(ord||typeof o.own==='number'){p.legend=null;LG.ensure(p);}
var lift=function(v){(TC.ProData.RATING_KEYS||[]).forEach(function(k){p.ratings[k]=v;});LG.sync(p);};
if(SU.isPlaying())SU.skip();
if(what==='open'||what==='moment'){if(!LG.isOpen(p))lift(80);}
if(what==='full'||what==='sheet'){
if(!LG.isOpen(p)||LG.view(p).best<86)lift(86);
var v=LG.view(p);
if(!v.sig)LG.pickSignature(p,v.sigs[0].id);
var order=v.role==='pace'||v.role==='spin'?['bowl','field','bat']:['bat','field','bowl'],ids=[];
order.forEach(function(g){LG.SLOT_IDS.forEach(function(id){if(LG.TRAITS[id].group===g)ids.push(id);});});
var opened=typeof o.own==='number'?o.own:4;
for(var i=0;i<ids.length&&p.legend.own.length<opened;i++)LG.grant(p,ids[i]);

if(typeof o.rank==='number')p.legend.own.forEach(function(id){if(o.rank>1)p.legend.ranks[id]=Math.min(LG.MAX_RANK,o.rank);else delete p.legend.ranks[id];});
else if(p.legend.own.length&& !p.legend.ranks[p.legend.own[0]]){if(p.legend.pts<1)p.legend.pts=1;LG.rankUp(p,p.legend.own[0]);}
if(typeof o.pts==='number')p.legend.pts=Math.max(0,Math.min(99,o.pts));

var fv=LG.view(p).feats,nf=typeof o.feats==='number'?o.feats:5;
p.legend.feat={};
for(var fi=0;fi<fv.length&&fi<nf;fi++)p.legend.feat[fv[fi].id]=3+fi;
}

if(what==='locked'&&o.fresh!==false){p.legend.own=[];p.legend.slots=[null,null,null];p.legend.ranks={};p.legend.feat={};p.legend.pts=0;}
if(what!=='moment')LG.momentSeen(p);
persist(p);
if(what==='moment'){
try{PUI.show('hub',{player:p});}catch(e){}
LG.momentSeen(p);
SU.moment(p,{});
var n=Math.max(0,num(o.beat,0));
var chain=wait(900);
for(var k=0;k<n;k++){
chain=chain.then(function(){
var b=M.beats&&M.beats[M.i];
if(b&&b.id==='pick'&& !M.pick){var c=document.querySelector('.lg-opt');if(c)c.click();return wait(300).then(function(){var x=document.querySelector('.lg-next');if(x)x.click();return wait(900);});}
var nx=document.querySelector('.lg-next');if(nx)nx.click();return wait(900);
});
}
return chain.then(function(){
if(o.pick&&M.beats&&M.beats[M.i]&&M.beats[M.i].id==='pick'){var c2=document.querySelector('.lg-opt');if(c2)c2.click();return wait(400).then(function(){return'the legend years: pick, one tapped';});}
return'the legend years: beat '+(M.beats&&M.beats[M.i]?M.beats[M.i].id:'done');
});
}
try{PUI.show('legend',{player:p});}catch(e){return Promise.resolve('ERROR: '+e.message);}
if(what!=='sheet')return wait(700).then(function(){return'legend: '+what;});
return wait(700).then(function(){
var sel=o.sheet==='slot'?'[data-fid=slot-0]':o.sheet==='trait'?'.lg-tr:not(.is-owned)':o.sheet==='rank'?'.lg-tr.is-owned':o.sheet==='feats'?'.lg-sec--feats'
:o.sheet==='paths'?'.lg-tr.is-locked':'.lg-sig';
if(o.sheet==='feats'||o.sheet==='paths'){
var fs=document.querySelector('.pui-screen--legend '+sel)||document.querySelector(sel);
if(!fs)return'SKIP: no '+sel;
fs.scrollIntoView({block:'start'});
return wait(400).then(function(){return'legend: the '+o.sheet;});
}
var el=document.querySelector('.pui-screen--legend '+sel)||document.querySelector(sel);
if(!el)return'SKIP: no '+sel;
el.click();
return wait(600).then(function(){return'legend sheet: '+(o.sheet||'sig');});
});
};

TC.LegendUI=SU;
})(window.TC=window.TC||{});
