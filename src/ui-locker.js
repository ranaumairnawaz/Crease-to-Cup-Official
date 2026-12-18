











(function(TC){
'use strict';
var PUI=TC.ProUI,K=PUI&&PUI.kit,SU=TC.StoreUI,SK=SU&&SU.kit;
if(!K|| !SK)return;
var h=K.h,btn=K.btn,kicon=K.icon,setText=K.setText,later=K.later;
var LU=TC.LockerUI={};
var NB=' ',RELEASE= !!window.TC_RELEASE;
var S={tab:'helmet',el:null,coins:null,facts:null};
function Co(){return S.coins||TC.Coins||null;}
function Lk(){return TC.Locker||null;}
function CUI(){return TC.CoinsUI||null;}
function sfx(n){try{K.sfx(n);}catch(e){}}
function fmt(n){n=Math.max(0,Math.round(Number(n)||0));return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,',');}

function items(){
var L=Lk(),C=Co();
if(!L|| !C)return[];
var list=C.locker?C.locker():[],F=S.facts||L.facts();
return list.map(function(it){
var R=L.RULES[it.id]||{how:'',need:1},pr=L.progress(it.id,F)||{have:0,need:1};
it.how=R.how;it.need=R.need;it.have=it.owned?R.need:pr.have;
return it;
});
}
function counts(list){var n=0;list.forEach(function(it){if(it.owned)n++;});return{n:n,of:list.length};}

function say(text){
var el=S.el&&S.el.querySelector('.lk-say');
if(!el)return;
setText(el,text);el.hidden=false;
if(TC.A11y&&typeof TC.A11y.say==='function')TC.A11y.say(text);
later(function(){if(el.textContent===text)el.hidden=true;},5000);
}
function redraw(){
if(!S.el|| !SK.isOpen|| !SK.isOpen())return;
var card=S.el.querySelector('.st-card'),body=card&&card.querySelector('.lk-body');
if(!body)return;
var sc=body.querySelector('[data-scroll]'),top=sc?sc.scrollTop:0;
var nb=bodyEl();
body.parentNode.replaceChild(nb,body);
var sc2=nb.querySelector('[data-scroll]');
if(sc2)sc2.scrollTop=top;
}
function wearNow(helm){
try{if(helm){if(TC.HelmetLook)TC.HelmetLook.refresh();}else if(TC.StumpLook)TC.StumpLook.refresh();}catch(e){}
}
function card(it){
var C=Co(),U=CUI(),helm=it.kind==='helmet',pic=null;
if(U)pic=helm?U.helmPreview(it,'lk-prev'):U.stumpPreview(it,'lk-prev');
var act=null,foot=null;
if(it.equipped)act=h('span','cn-state is-on',{text:helm?'WEARING':'EQUIPPED'});
else if(it.owned)act=btn('btn-secondary btn-block cn-act',helm?'WEAR':'EQUIP',function(){
var r=C.equip(it.id);
if(r&&r.ok){sfx('ui_confirm');wearNow(helm);redraw();say(helm?'The '+it.name+' helmet is on. You wear it whenever you bat.':'The '+it.name+' stumps are up: in your next match, and in the nets.');}
},{fid:'lk-equip-'+it.id,label:(helm?'Wear ':'Equip ')+it.name});
if(!it.owned){
var pct=it.need>0?Math.min(1,it.have/it.need):0,big=it.need>1;
foot=h('div','lk-prog',null,[
h('span','cn-bar lk-bar',{role:'progressbar','aria-valuemin':'0','aria-valuemax':String(it.need),'aria-valuenow':String(it.have),'aria-label':it.name+': '+it.have+' of '+it.need},
[h('i','cn-bar-f',{style:{width:Math.round(pct*1000)/10+'%'}})]),
big?h('small','num',{text:fmt(it.have)+' / '+fmt(it.need)}):h('small',null,{text:'NOT YET'})
]);
}
return h('section','lk-item cn-item'+(helm?' cn-item--helm':'')+(it.owned?' is-owned':' is-locked')+(it.equipped?' is-equipped':'')+
(it.finish==='GOLD'?' is-gold':'')+(it.joke?' is-joke':''),{'data-item':it.id},[
pic,
h('div','cn-item-top',null,[h('small','lk-fin'+(it.finish==='GOLD'?' is-gold':''),{text:it.finish||'EARNED'}),it.isNew?h('small','cn-new',{text:'NEW'}):null]),
h('b','cn-item-n',{text:it.name}),
h('span','lk-how',{text:it.how}),
it.owned?h('span','cn-owned lk-got',{text:it.joke?'YOURS: CHEATED':'EARNED'}):null,
foot,act
]);
}
function bodyEl(){
var C=Co(),L=Lk(),helm=S.tab!=='stumps',all=items(),list=all.filter(function(it){return(it.kind==='helmet')===helm;});
var c=counts(all),groups=C&&C.LOCKER_GROUPS?C.LOCKER_GROUPS:[];
var grid=[];
groups.forEach(function(g){
var mine=list.filter(function(it){return it.group===g.id;});
if(!mine.length)return;
grid.push(h('h4','lk-group',{text:g.name}));
grid.push(h('div','cn-grid lk-grid',null,mine.map(card)));
});
var kids=[
SK.head('EARNED, NEVER SOLD','THE LOCKER',null),
h('div','lk-count',null,[kicon('locker','lk-count-ic'),h('b','num',{text:c.n+' OF '+c.of}),h('small',null,{text:'EARNED'})]),
K.segmented([{id:'helmet',label:'HELMETS'},{id:'stumps',label:'STUMPS'}],helm?'helmet':'stumps',function(id){S.tab=id;if(CUI())CUI().stopLive();redraw();},'Locker shelf','pui-tabs cn-tabs lk-tabs'),
h('p','st-note st-note--quiet lk-note',{text:'Earned by playing: your Pro and Manager careers, Quick Play and the modes. Coins can\'t buy them, and a cheat career never earns one. '+
(helm?'Tap a helmet to see it on your player.':'Tap a set to see it bowled.')}),
h('div','lk-scroll',{'data-scroll':'lk'},grid),
h('p','st-note lk-say',{role:'status',hidden:true}),
h('div','st-foot',null,[btn('btn-ghost st-later','CLOSE',function(){SK.close();},{fid:'lk-close',back:true})])
];
later(function(){try{if(C&&C.markSeen)C.markSeen(list.filter(function(it){return it.isNew;}).map(function(it){return it.id;}));}catch(e){}},800);
return h('div','st-body cn-body lk-body',{'data-st':'locker'},kids);
}

LU.open=function(o){
o=o||{};
var C=Co(),L=Lk();
if(!C|| !L||(typeof C.ready==='function'&& !C.ready()))return null;
try{if(!o.qa)L.check();}catch(e){}
if(o.tab==='helmet'||o.tab==='stumps')S.tab=o.tab;
if(!o.qa){S.coins=null;S.facts=null;}

var HL=TC.HelmetLook;
if(o.look&&HL&&HL.useLook)HL.useLook(o.look);
var el=SK.sheet(bodyEl(),{cls:'st-card--shop st-card--coins st-card--locker',label:'The locker',backLeft:true,
onClose:function(){if(CUI())CUI().stopLive();if(HL&&HL.useLook)HL.useLook(null);S.el=null;S.coins=null;S.facts=null;if(o.onClose)o.onClose();}});
S.el=el;
return el;
};

LU.row=function(){
var all=items();
if(!all.length)return null;
var c=counts(all);
return btn('btn-secondary btn-block lk-row',[kicon('locker'),h('span','lk-row-t',null,[h('b',null,{text:'THE'+NB+'LOCKER'}),h('small',null,{text:'Earned by playing. Never sold.'})]),
h('span','lk-row-n num',{text:c.n+' OF '+c.of}),kicon('next')],function(){SK.close(true);LU.open({});},{fid:'lk-row',label:'The locker: '+c.n+' of '+c.of+' earned'});
};


(function(){
var E=TC.Events;
if(!E||typeof E.on!=='function')return;
E.on('locker:earned',function(o){
var C=TC.Coins,ids=o&&o.ids?o.ids:[];
if(!ids.length|| !C)return;
try{if(TC.Game&&typeof TC.Game.inMatch==='function'&&TC.Game.inMatch())return;}catch(e){return;}
var it=C.item(ids[0]),more=ids.length-1;
if(!it)return;




var on='';
try{on=PUI&&typeof PUI.current==='function'?String(PUI.current()||''):'';}catch(e){on='';}
var wait=(on&&on!=='none'&&on!=='hub')||(o.pro&&on!=='hub')?'hub':null;
K.toast({text:'Earned for THE LOCKER: the '+it.name+' '+(it.kind==='helmet'?'helmet':'stumps')+(more>0?', and '+more+' more.':'.'),kind:'info',screen:wait});
});
})();

LU._qa=function(state){
if(RELEASE&& !window.__oa)return'SKIP: never in a release build';
var C0=TC.Coins,mem={},t=Date.UTC(2026,10,12,12);
if(!C0|| !C0.create)return'SKIP: no TC.Coins';
var C2=C0.create({now:function(){return t;},tzMin:0,qa:true,events:null,saves:{getItem:function(k){return mem[k]||null;},setItem:function(k,v){mem[k]=v;return true;}}});
if(state==='locker-some'||state==='locker-stumps'){
['helmet_e_fifty','helmet_e_ton','helmet_e_triple','helmet_e_captain','helmet_e_no1','helmet_cheater','stumps_cheater','stumps_e_fivefor','stumps_e_power','stumps_e_long6'].forEach(function(id){C2.grantItem(id,C2.exclusive(id));});
C2.equip('helmet_e_triple');
}

if(state==='locker-season'){C2.grantItem('helmet_e_fifty','earned');C2.grantItem('helmet_s_tests','earned');}
S.coins=C2;
S.facts={pro:{h50:3,h100:4,hs:212,h150:2,h200:1,runs:6120,wkts:41,seasonSixes:22,seasonRuns:740,caps:31,capped:1},mgr:{seasons:3,w:37},modes:{streak:9,longest:104,pnp:12},track:{leaves:17}};
return LU.open({qa:true,tab:state==='locker-stumps'?'stumps':'helmet'})?'ok':'SKIP';
};
})(window.TC=window.TC||{});
