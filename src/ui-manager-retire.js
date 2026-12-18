












(function(TC){
'use strict';
var PUI=TC.ProUI;
if(!PUI|| !PUI.kit)return;
var K=PUI.kit,h=K.h,label=K.label,upper=K.upper,icon=K.icon;
var UI=TC.ManagerRetireUI={};
function R(){return TC.ManagerRetire||null;}
function safe(fn,d){try{return fn();}catch(e){if(window.console)console.warn('[TC.ManagerRetireUI]',e);return d;}}

function confirm(p,off){
var go=K.btn('btn-primary btn-block',[h('span',null,{text:'START AS COACH'}),icon('next')],function(){
K.closeModal();
K.act('onCoach',[],function(){});
},{fid:'rmg-go'});
go.setAttribute('data-primary','');
var box=h('div','rmg-confirm',null,[
h('small',null,{text:'TAKE A JOB AS A COACH'}),
h('b','tc-fit',null,[h('span',null,{text:'HEAD COACH · '+upper(off.team)})]),
h('p',null,{text:'Your Pro career stays exactly as it is, in its own slot. The Manager career goes into Manager slot '+off.slot+'.'}),
h('p',null,{text:off.gate.text}),
go,
K.btn('btn-secondary btn-block','NOT NOW',function(){K.closeModal();},{fid:'rmg-no'})
]);
return K.openModal(box,{cls:'pui-modal-card--rmg',label:'Take a job as a coach'});
}


function linkLine(link){
var D=String.fromCharCode(160)+'· ';
var t='COACHING'+D+upper(link.team||'BETWEEN JOBS')+D+'MANAGER SLOT'+String.fromCharCode(160)+link.slot;
return K.tap('rmg-link',{'data-fid':'rmg-open','aria-label':'Open your Manager career: '+t},[h('span','rmg-offer-ic',null,icon('whistle')),h('b','tc-fit',null,[h('span',null,{text:t})]),icon('next')],function(){
K.act('onCoachOpen',[link.slot],function(){});
});
}


UI.card=function(p){
var Rm=R();
if(!Rm|| !p|| !p.retired|| !TC.ManagerFlow|| !K.hasHandler('onCoach'))return null;
var off=safe(function(){return Rm.offer(p);},null);
if(off&&off.error==='started'&&off.link)return K.hasHandler('onCoachOpen')?linkLine(off.link):null;
if(!off|| !off.ok)return null;
var kit=off.kit||{};
var btn=K.btn('btn-secondary btn-block',[icon('whistle'),h('span',null,{text:off.full?'NO FREE MANAGER SLOT':'TAKE THE JOB'})],function(){
if(!off.full)confirm(p,off);
},{fid:'hof-coach',label:'Take a job as a coach: '+off.team});
if(off.full)btn.setAttribute('disabled','');
return h('div','rmg-offer',{style:{'--kit':kit.shirt||'#1E3563','--kit2':kit.accent||'#C8F03C'}},[
h('div','rmg-offer-head',null,[h('span','rmg-offer-ic',null,icon('whistle')),h('b',null,{text:'TAKE A JOB AS A COACH'})]),
h('p','rmg-offer-line',{text:off.line}),
h('ul','rmg-offer-list',null,[
h('li',null,{text:'A Manager career in this world: the same players a season older, the same record books.'}),
h('li',null,{text:off.gate.text}),
off.full?h('li','is-warn',{text:'Your three Manager slots are full. Delete one in MANAGER CAREER to make room.'}):null
]),
btn
]);
};

UI.hofBlock=function(p){var c=UI.card(p);return c?[label('AFTER THE GAME'),c]:[];};

UI.hubBlock=function(p){var c=UI.card(p);return c?h('div','rmg-hub',null,c):null;};


UI.mark=function(mgr,row){
var Rm=R(),m=Rm&&row?safe(function(){return Rm.mate(mgr,row.id);},null):null;
return m?h('span','rmg-mark',{title:'Played with you','aria-label':'Played with you'},[icon('whistle'),h('span',null,{text:'PLAYED WITH YOU'})]):null;
};

UI.cardTag=function(mgr,id,pill){
var Rm=R(),m=Rm?safe(function(){return Rm.mate(mgr,id);},null):null;
if(!m||typeof pill!=='function')return null;
return pill([icon('whistle'),h('b',null,{text:'PLAYED WITH YOU'+(m.where?' · '+upper(m.where):'')})],'rmg-pill');
};
})(window.TC=window.TC||{});
