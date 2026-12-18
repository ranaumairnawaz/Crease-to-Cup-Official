

















(function(TC){
'use strict';
var PUI=TC.ProUI;
if(!PUI|| !PUI.kit||typeof PUI.define!=='function')return;
var K=PUI.kit,h=K.h,icon=K.icon,btn=K.btn,upper=K.upper;
var UI=TC.ProHomeUI={};

function HM(){return TC.ProHome||null;}
function save(p){try{if(TC.Pro&&typeof TC.Pro.save==='function')TC.Pro.save(p);if(TC.Saves&&TC.Saves.flush)TC.Saves.flush();}catch(e){}}
function safe(fn,d){try{return fn();}catch(e){if(window.console)console.warn('[TC.ProHomeUI]',e);return d;}}
function career(){try{return TC.ProFlow&&typeof TC.ProFlow.player==='function'?TC.ProFlow.player():null;}catch(e){return null;}}
function hash(s){s=String(s);var x=2166136261;for(var i=0;i<s.length;i++){x^=s.charCodeAt(i);x=Math.imul(x,16777619);}return x>>>0;}


var LOOKS={};
function lookFor(p,who,age,girl){
var key=(p.id||'pro')+':'+who+':'+age+(girl?':f':'');
if(LOOKS[key]!==undefined)return LOOKS[key];
var hp=TC.Pro&&TC.Pro._u19h,PD=TC.ProData,n=PD&&PD.nation?PD.nation(p.nation):null,U=TC.Util,lk=null;
if(hp&&typeof hp.genLook==='function'&&U&&U.makeRng){
try{
lk=hp.genLook(U.makeRng(U.hashString(key)||1),n?n.skin:{fair:1},Math.min(age,60),!!girl);
if(age<18)lk.facialHair='none';
if(lk.glasses==='shades')lk.glasses='none';


var F=TC.HomeFolk,mine=p.appearance&&p.appearance.skin;
if(F&&mine&&who!=='pt')lk=F.recolor(lk,F.near(mine,key),key);
}catch(e){lk=null;}
}
LOOKS[key]=lk;
return lk;
}
UI._lookFor=lookFor;

function proOf(p){return{name:p.name,short:p.short,look:p.appearance||{},g:p.g==='f'?'f':null,seed:hash(String(p.id||p.name))};}
UI._proOf=proOf;
function kitOf(p){
var PD=TC.ProData,n=PD&&PD.nation?PD.nation(p.nation):null,k=n&&n.kit?n.kit:{shirt:'#1E3563',accent:'#C8F03C'};
return{shirt:k.shirt,trousers:'#F4ECD8',accent:k.accent,helmet:k.shirt,cap:k.shirt};
}
function face(p,x){
var H=HM(),C=H.cast(p),sib=H.sibling(p),age=p.age|0,lk=null;
if(x.id==='par')lk=lookFor(p,'par',age+28,C.par==='mum');
else if(x.id==='sib')lk=lookFor(p,'sib',sib.age,sib.g==='f');
else if(x.id==='mate')lk=lookFor(p,'mate',age,p.g==='f');
else if(x.id==='pt')lk=lookFor(p,'pt',age,hash((p.id||'')+':ptg')%2===1);
else if(x.id==='kid'){
var HU=TC.ProHeirUI,Hr=TC.ProHeir,V=Hr&&typeof Hr.view==='function'?safe(function(){return Hr.view(p);},null):null;
lk=V&&HU&&typeof HU._lookOf==='function'?safe(function(){return HU._lookOf(V);},null):null;
}
if(!lk)return h('span','hm-face hm-face--ic',null,icon(x.id==='kids'?'bat':'home'));
return h('span','hm-face',null,K.lazyPortrait(lk,kitOf(p),'hm-img'));
}


var DRAW={
family:'<path d="M14 58V30L44 10l30 20v28M24 58V40h14v18M52 40h12v10H52z" /><path d="M80 58h46M86 58V48h34v10" /><circle cx="112" cy="30" r="4" />',
flat:'<path d="M18 58V14h44v44M28 24h8v8h-8zM44 24h8v8h-8zM28 40h8v8h-8zM44 40h8v8h-8z" /><path d="M70 58V26h40v32M78 34h8v8h-8zM94 34h8v8h-8z" />',
own:'<path d="M14 58V32L42 14l28 18v26M26 58V42h12v16M48 42h12v10H48z" /><path d="M76 58h50M80 58c4-12 10-12 14 0M100 58c4-14 12-14 16 0" /><circle cx="110" cy="24" r="5" />'
};
function drawing(id){

var se=TC.SeasonDress?safe(function(){return TC.SeasonDress.now();},null):null,extra=se?TC.SeasonDress.svg(id,se):'';
return h('span','hm-draw'+(se?' hm-draw--'+se:''),{'aria-hidden':'true',html:'<svg viewBox="0 0 140 64" focusable="false" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'+(DRAW[id]||DRAW.family)+extra+'</svg>'});
}


function leave(go){if(TC.ProFlow&&typeof TC.ProFlow.leaveFor==='function')TC.ProFlow.leaveFor(go);else go();}
var GARDEN={visit:{title:'THE BACK GARDEN',eyebrow:'BEFORE {BIG}'},rest:{title:'THE BACK GARDEN',eyebrow:'RESTING AT HOME'},alfie:{title:'THE BACK GARDEN',eyebrow:'A SESSION WITH {KID}'}};
var GARDEN_SUB={visit:'{Par} set the targets out.',rest:'No running. Just the targets.',alfie:'{Kid} is watching.'};
function fillC(t,C){return String(t).replace(/\{(\w+)\}/g,function(m,k){return C[k]!==undefined?String(C[k]):m;});}

function take(p,m){
var H=HM(),GI=TC.GullyInvite,M=TC.Modes,C=H.cast(p);
if(!m)return false;
C.BIG=upper(m.big||'the big match');
if(m.id==='holiday'){
if(!GI)return false;
var r=GI.choose(p,'yes');
save(p);
if(!r|| !r.ok){K.refresh();return false;}
return GI.play(p,'home');
}
if(m.id==='mates'||m.id==='last'){H.played(p,m);save(p);return!!(GI&&GI.play(p,m.id));}
if(m.id==='wet'){
var Hw=TC.Hallway;
if(!Hw||typeof Hw.start!=='function')return false;
H.played(p,m);save(p);


var sib=H.sibling(p),hid=typeof H.hallFor==='function'?H.hallFor(p):'family';
var sl=lookFor(p,'sib',sib.age,sib.g==='f'),pl=lookFor(p,'par',(p.age|0)+28,C.par==='mum');
leave(function(){Hw.start({from:'pro',home:{id:hid,who:'sib',name:C.Sib,g:sib.g,look:sl,keeper:C.Par,keeperG:C.par==='mum'?'f':'m',keeperLook:pl,
title:'THE HALLWAY',sub:C.Sib+' is bowling.',eyebrow:'A WET DAY AT HOME'},pro:proOf(p),nation:p.nation});});
return true;
}
var G=GARDEN[m.id];
if(!G|| !M||typeof M.start!=='function')return false;
H.played(p,m);save(p);
var opts={from:'pro',home:{title:fillC(G.title,C),eyebrow:fillC(G.eyebrow,C),sub:fillC(GARDEN_SUB[m.id],C),line:'Back to the career next. Nothing here changes your ratings.',
pro:proOf(p),nation:p.nation}};
leave(function(){M.start('garden',M.setup('garden'),opts);});
return true;
}
UI._take=take;
var LANE_M={holiday:1,mates:1,last:1};
function plain(p){var GI=TC.GullyInvite;return!!(GI&&typeof GI.play==='function'&&GI.play(p,'plain'));}



UI.tile=function(p,tile,first){
var H=HM();
if(!H|| !p|| !p.stats||p.retired||first||typeof tile!=='function')return null;
var pl=safe(function(){return H.place(p);},null),m=safe(function(){return H.due(p);},null);
if(!pl)return null;
var who=safe(function(){return H.people(p);},[]).filter(function(x){return x.id!=='kids';}).map(function(x){return upper(x.name);}).slice(0,2).join(' · ');
return tile('home','home',pl.short,m?m.tag:who||'HOME',0,function(){UI.open();});
};
var MSG={
last:'The kids in the lane want one last round with you.',
visit:'{Par} is round before {big}. The targets are out in the garden.',
rest:'{Par} has the targets out in the garden. No running.',
wet:'{Sib} wants a game in the hallway while it rains.',
alfie:'{Kid} is round for a session in the garden.',
mates:'The old lot from school are in the lane.'
};
UI.MSG=MSG;
var FROM={par:function(C){return C.PAR;},sib:function(C){return C.SIB;},mate:function(C){return C.MATE;},kid:function(C){return C.KID;}};

function message(p){
var H=HM();
if(!H|| !p||p.retired)return null;
var m=safe(function(){return H.due(p);},null),C=H.cast(p);
if(m&&m.id!=='holiday'&&MSG[m.id]){
C.big=m.big;
return{id:'home:'+m.key,kind:'home',icon:'home',prio:3,title:'AT HOME',line:fillC(MSG[m.id],C),open:function(){UI.open();}};
}
if(m)return null;
var n=safe(function(){return H.notice(p);},null);
if(!n)return null;
return{id:'home:'+n.key,kind:'home',icon:'home',prio:4,title:'MESSAGE FROM '+(FROM[n.who]?FROM[n.who](C):'HOME'),line:n.line,open:function(){UI.open();}};
}
UI._message=message;
if(PUI.msgs&&typeof PUI.msgs.add==='function')PUI.msgs.add(message);


UI.open=function(){
var p=career();
if(!p|| !HM())return false;
K.open('home',{});
return true;
};


function person(p,x){
var m=x.moment,kids=[
face(p,x),
h('div','hm-who',null,[h('b','hm-name',{text:upper(x.name)}),x.role?h('small','hm-role',{text:x.role}):null,
h('p','hm-line',{text:x.line})])
];
var row=h('li','hm-person'+(m?' is-on':''),{'data-fid':'home-'+x.id},kids);
if(m){
var acts=[btn('btn-primary btn-block hm-go',[h('span',null,{text:m.btn})],function(){take(p,m);},{fid:'home-go'})];
acts[0].setAttribute('data-primary','');
if(m.id==='holiday')acts.push(btn('btn-ghost hm-not',[h('span',null,{text:'NOT TODAY'})],function(){
var GI=TC.GullyInvite,r=GI?GI.choose(p,'no'):null;
if(r&&r.ok)save(p);
K.refresh();
},{fid:'home-not'}));
row.appendChild(h('div','hm-acts',null,acts));
}
return row;
}
PUI.define('home',function(d){
var p=K.player(d),H=HM();
var pl=H&&p&&p.stats?safe(function(){return H.place(p);},null):null;
if(!pl)return K.panelScreen({title:'HOME',cls:'pui-panel--home',body:[K.empty('Home opens once your career has started.','home')]});
var people=safe(function(){return H.people(p);},[]),m=null;
people.forEach(function(x){if(x.moment)m=x.moment;});
if(m&&H.seen(p,m))save(p);
var body=[
h('section','hm-place hm-place--'+pl.id,{'aria-label':pl.name},[drawing(pl.home==='flat'?'flat':pl.id),h('div','hm-place-t',null,[
h('small','num',{text:'SEASON '+(p.season|0)+' · AGE '+(p.age|0)}),h('p',null,{text:pl.line})])]),
h('ul','hm-people',{'aria-label':'At home'},people.map(function(x){return person(p,x);})),
h('p','gl-fine hm-fine',{text:m?'Only if you want to. Nothing here changes your ratings, form or selection, and skipping it costs nothing.'
:'Nothing on today. The lane is always there for a round of six overs.'})
];

var foot=m&&LANE_M[m.id]?null:[btn((m?'btn-secondary':'btn-primary')+' btn-block',[h('span',null,{text:'TO THE LANE'})],function(){plain(p);},{fid:'home-lane',label:'To the lane: a round of six overs'})];
if(foot&& !m)foot[0].setAttribute('data-primary','');
return K.panelScreen({title:pl.name,cls:'pui-panel--home',bodyCls:'hm-body',body:body,foot:foot,footCls:'hm-foot'});
},'HOME');


UI._qa=function(id){
var H=HM();
if(!H||window.TC_RELEASE)return'none';
H.force=id||null;
UI.open();
return id||'plain';
};
})(window.TC=window.TC||{});
