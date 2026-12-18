











(function(TC){
'use strict';
var MU=TC.ModesUI,K=MU&&MU.kit;
if(!K)return;
var h=K.h,tap=K.tap,btn=K.btn,svg=K.svg,glued=K.glued;
var SU=TC.SeasonsUI={};
var RELEASE= !!window.TC_RELEASE;
var QA=null;
function SE(){return TC.Seasons||null;}
function when(){var S=SE();return QA?QA.date:S?S.now():new Date();}
function view(){var S=SE();if(!S)return null;try{return S.view(when());}catch(e){return null;}}
function owned(v){return!!(v&&(v.owned||(QA&&QA.owned)));}
function itemOf(v){var C=TC.Coins,it=null;try{it=C&&C.item?C.item(v.item.id):null;}catch(e){it=null;}return it;}
function helmName(v){return(v.item&&v.item.name?v.item.name:'ITS')+' HELMET';}
function stopLive(){try{if(TC.CoinsUI&&TC.CoinsUI.stopLive)TC.CoinsUI.stopLive();}catch(e){}}



var HELMET='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3.5 14C3.5 8.4 7.4 4.5 12.4 4.5c4.6 0 7.6 3.3 7.6 7.6V14z"/>'+
'<path d="M3.5 13.5v3.1c0 1 .8 1.9 1.9 1.9h4.1v-5z"/>'+
'<path d="M11.5 14.2h11M14 14.6v3.7c0 1 .8 1.8 1.8 1.8h3.7c1 0 1.7-.8 1.7-1.7v-3.8M14 17.3h7.2" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"/></svg>';
function helmIc(){return h('span','ic md-ic md-sea-helm',{'aria-hidden':'true',html:HELMET});}
function pips(v,cls){
return h('span','md-sea-pips'+(cls?' '+cls:''),{'aria-hidden':'true'},v.goals.map(function(g){return h('span','md-sea-pip'+(g.done?' is-on':''));}));
}

SU.strip=function(o){
var S=SE(),v=view();
if(!S|| !v)return null;
if(!QA&& !(o&&o.any)){var vis=false;try{vis=S.visible(when());}catch(e){vis=false;}if(!vis)return null;}

var until=String(v.until||'').replace(/ /g,' ');

var line=v.complete?'ALL THREE DONE · IN THE CABINET':v.done?v.done+' OF '+v.of+' TEST GOALS DONE · '+until:'THREE TEST GOALS · '+until;
return tap(h('button','md-sea'+(v.complete?' is-done':''),{type:'button','data-season':v.key,
'aria-label':v.name+'. '+(v.complete?'All three goals done. Its medal is in the cabinet.':v.done+' of '+v.of+' goals done, until '+v.until.slice(6).toLowerCase()+'.')+' Tap for the goals.'},[
h('span','md-sea-ic',null,helmIc()),
h('span','md-sea-txt',null,[h('span','md-sea-k',{text:v.name}),h('span','md-sea-l num',{text:glued(line)})]),
pips(v)
]),function(){SU.sheet();});
};


function boardEl(v,cls){
var main=v.complete?[h('b','md-wkb-m',{text:'ALL THREE DONE'}),h('span','md-wkb-l num',{text:glued(upper(v.medal||'gold')+' · IN THE CABINET · THE '+helmName(v)+' IN THE LOCKER')})]
:[h('b','md-wkb-m',{text:v.done+' OF '+v.of+' DONE'}),h('span','md-wkb-l num',{text:glued(v.until+' · ALL THREE PUT A MEDAL IN THE CABINET')})];
return h('div','md-wkb md-sea-b'+(v.complete?' is-won':'')+(cls?' '+cls:''),{'aria-label':v.name+', '+v.years+'. '+(v.complete?'All three done: a '+(v.medal||'gold')+' medal in the cabinet.':v.done+' of '+v.of+' goals done.')},[
h('span','md-wkb-k',{text:v.name+' · '+v.years}),
h('span','md-wkb-row',null,[K.medalEl(v.complete?(v.medal||'gold'):null,false,'bat'),h('span','md-wkb-t',null,main)])
]);
}
function upper(s){return String(s||'').toUpperCase();}

function nice(s){return String(s||'').replace(/\b([A-Z])([A-Z]{2})\b/g,function(m,a,b){return a+b.toLowerCase();}).replace(/ TO /g,' to ');}


SU.sheet=function(){
var v=view();
if(!v)return null;
var it=itemOf(v),mine=owned(v),CUI=TC.CoinsUI;
var pic=it&&CUI&&typeof CUI.helmPreview==='function'?CUI.helmPreview(it,'md-sea-pic'):null;
var goals=v.goals.map(function(g){
return h('li','md-sea-g'+(g.done?' is-done':''),{'aria-label':g.t+': '+g.how+' '+(g.done?'Done.':g.line.toLowerCase())},[
h('span','md-sea-gx',{'aria-hidden':'true'},g.done?svg('check'):null),
h('span','md-sea-gt',null,[h('b',null,{text:g.t}),h('span',null,{text:g.how}),h('small','num',{text:g.done?'DONE':g.line})])
]);
});
var rwLine=mine?(v.complete?'Yours. Wear it from THE LOCKER.':'Yours already. This year\'s three put a new medal in THE CABINET.')
:(it?it.line+' ':'')+'And a medal for THE CABINET.';
var reward=h('div','md-sea-rw',null,[pic,h('span','md-sea-rwt',null,[
h('small',null,{text:mine?'IN YOUR LOCKER':'ALL THREE EARN'}),h('b',null,{text:'THE '+helmName(v)}),h('span',null,{text:rwLine})])]);
var S0=TC.Scenarios,pick=testScenario();


var card=h('div','md-confirm-card md-cabs md-cabs--foot md-sea-sheet',{role:'dialog','aria-label':v.name},[h('div','md-cabs-scroll',null,[
h('p','md-sea-eb num',{text:glued(v.label+' · '+v.years)}),
h('h3','md-confirm-t',{text:v.name}),
v.complete?boardEl(v):h('p','md-sea-line',{text:v.line}),
h('ul','md-sea-goals',null,goals),
reward,
h('p','md-sea-back',{text:(v.complete?'':'Open until '+nice(v.until.slice(6))+'. ')+v.back})]),
h('div','md-confirm-row',null,[
btn('btn-ghost','CLOSE',function(){MU.closeOverlay();},{label:'Close the season'}),
pick&&S0?btn('btn-secondary md-sea-go',[h('span',null,{text:'A TEST SCENARIO'}),svg('next')],function(){MU.closeOverlay();K.scnOpen(pick);},{label:'Play a Test scenario: '+(S0.get(pick)||{}).title}):null
])
]);
return MU.overlay(card,stopLive);
};

function testScenario(){
var S0=TC.Scenarios,now=K.scnNow?K.scnNow():new Date(),pick=null;
if(!S0)return null;
var ok=function(id){var s=S0.get(id);return!!s&&s.format==='TEST'&&s.kind==='bat'&&(!S0.isUnlocked||S0.isUnlocked(id,now));};
try{(S0.featured(now)||[]).forEach(function(id){if(!pick&&ok(id)&&S0.best(id)<3)pick=id;});}catch(e){pick=null;}
if(!pick)(S0.LIBRARY||[]).forEach(function(s){if(!pick&&ok(s.id)&&S0.best(s.id)<3)pick=s.id;});
if(!pick)(S0.LIBRARY||[]).forEach(function(s){if(!pick&&ok(s.id))pick=s.id;});
return pick;
}


SU.resultBoard=function(r){
var v=r&&r.view;
if(!v||(!r.complete&& !(r.ticked&&r.ticked.length)))return null;
if(r.complete)return boardEl(v,'md-wkm');
var names=v.goals.filter(function(g){return r.ticked.indexOf(g.id)>=0;}).map(function(g){return g.t;});
return h('div','md-wkb md-wkm md-sea-b',{role:'status','aria-label':v.name+': '+names.join(', ')+' done. '+v.done+' of '+v.of+' goals done.'},[
h('span','md-wkb-k',{text:v.name+' · '+v.years}),
h('span','md-wkb-row',null,[K.medalEl(null,false,'bat'),h('span','md-wkb-t',null,[
h('b','md-wkb-m',{text:names.join(' · ')}),
h('span','md-wkb-l num',{text:glued('DONE · '+v.done+' OF '+v.of+' · '+v.until)})])])
]);
};

SU.cabinetBoard=function(){var v=view();return v?boardEl(v):null;};
SU.cabinetHow=function(){
var v=view();
if(!v)return null;
return h('li',null,null,[h('b',null,{text:v.name}),h('span',null,{text:'All three of its goals, '+nice(v.label)+': a '+(v.prize||'gold')+' medal. It comes back every year.'})]);
};



SU._qa=function(name){
if(RELEASE&& !window.__oa)return'SKIP: never in a release build';
var S=SE(),M=TC.Modes,S0=TC.Scenarios;
if(!S|| !M|| !K.qaMem)return'SKIP: no seasons';
var arg=String(name).split(':')[1]||(name.indexOf('cab_season')===0?'done':'');
if(name.indexOf('scn_result:season')===0)arg=String(name).split(':')[2]==='done'?'done':'some';
var mem=K.qaMem();
S.useStorage(mem);
try{M.useStorage(K.qaMem());if(S0&&S0.useStorage)S0.useStorage(K.qaMem());}catch(e){}
QA={date:new Date(2026,11,27,12,0,0),owned:arg==='done'||arg==='owned'};
var Lv=S.live(QA.date),key=Lv.key,inst={b:{win:0,runs:0,balls:0,wkts:0},d:{},done:0,mk:null,at:0};
if(arg==='some'||arg==='owned'){inst.b={win:1,runs:34,balls:41,wkts:1};inst.d={win:'2026-12-21'};}
if(arg==='done'){
inst.b={win:2,runs:61,balls:88,wkts:0};inst.d={win:'2026-12-21',fifty:'2026-12-26',stay:'2026-12-27'};inst.done='2026-12-27';
inst.mk=M.cabinet.add('season','gold',Lv.w.name+' · '+Lv.years);
M.cabinet.add('scenario','silver','THE BOXING DAY MORNING');
}
var o={v:1,s:{}};
o.s[key]=inst;
mem.setItem(S.KEY,JSON.stringify(o));
K.setNav('fwd');
if(name.indexOf('season_hub')===0){MU.openHub('title');return'ok';}
if(name.indexOf('season_sheet')===0){MU.openHub('title');return SU.sheet()?'ok':'SKIP: no sheet';}
if(name.indexOf('cab_season')===0){MU.openHub('title');K.cabinetSheet();return'ok';}
if(name.indexOf('scn_result:season')===0){
var sc=S0&&S0.get('declaration');
if(!sc)return'SKIP: no scenario';
var out={done:true,runs:54,balls:48,left:12,lost:1,need:null},vd=S0.verdict(sc,out,3);
var r=arg==='done'?{ticked:['stay'],complete:true,view:S.view(QA.date)}:{ticked:['fifty'],complete:false,view:null};
if(arg!=='done'){inst.d.fifty='2026-12-27';inst.b.runs=54;mem.setItem(S.KEY,JSON.stringify(o));r.view=S.view(QA.date);}
MU.show('scn_result',{scn:sc,card:S0.card(sc.id,QA.date),out:out,v:vd,rec:{newBest:true,best:vd.stars,prev:0,stars:vd.stars},share:S0.shareText(sc,vd,out,QA.date),next:null,season:r});
return'ok';
}
return'SKIP: '+name;
};
})(window.TC=window.TC||{});
