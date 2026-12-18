














(function(TC){
'use strict';
var PUI=TC.ProUI,K=PUI&&PUI.kit;
if(!K)return;
var h=K.h,icon=K.icon,btn=K.btn,tap=K.tap;
var XU=TC.ProChallengeUI={};
function X(){return TC.ProChallenge||null;}
var LOCK_LINE='Career challenges come with the Full Game, like custom careers.';

function pickedCh(dr){
var C=X(),ch=C&&dr&&typeof dr.challenge==='string'&& !dr.custom&& !dr.cheat?C.get(dr.challenge):null;
return ch&&C.canStart()&&C.roleOk(ch,dr.role)?ch:null;
}
XU.picked=function(dr){var ch=pickedCh(dr);return ch?X().words(ch,{g:dr.g,nation:dr.nation}):null;};


function offer(then){
var SU=TC.StoreUI;
if(SU&&typeof SU.shop==='function'){SU.shop({context:'tickets',focus:'full',onDone:function(){var C=X();if(C&&C.canStart())then();}});return;}
K.toast({text:LOCK_LINE+' The shop opens in the app.',kind:'info'});
}

function card(ch,dr,owned,on,onTap){
var w=X().words(ch,{g:dr.g,nation:dr.nation}),rw=w.reward;
var rwText=rw.name?'The '+rw.name+' '+(rw.kind==='helmet'?'helmet':'stumps')+', for THE LOCKER.':'A Locker item.';
return tap('pch-card'+(on?' is-on':'')+(owned?'':' is-locked'),{role:owned?'radio':'button','aria-checked':owned?(on?'true':'false'):null,
'data-fid':'pch-'+ch.id,'aria-label':w.title+'. '+w.story+' Goal: '+w.goal+(owned?'':' Comes with the Full Game.')},[


h('span','pch-head',null,[h('b','pch-t',{text:w.title}),h('small','pch-start',{text:w.start}),
owned?null:h('small','pch-lk',null,[icon('lock','pch-lk-ic'),h('span',null,{text:'FULL GAME'})])]),
h('span','pch-story',{text:w.story}),
h('span','pch-line',null,[h('b',null,{text:'GOAL'}),h('span',null,{text:w.goal})]),
h('span','pch-line pch-line--rw',null,[h('b',null,{text:'REWARD'}),h('span',null,{text:rwText})])
],onTap);
}

XU.open=function(dr,onPick){
var C=X();
if(!C||typeof K.openModal!=='function')return false;
var owned=C.canStart(),cur=pickedCh(dr);
function pick(ch){
dr.role=C.roleFor(ch,dr.role);
K.closeModal(true);
onPick({challenge:ch.id});
}
var items=C.list().map(function(ch){
return card(ch,dr,owned,!!cur&&cur.id===ch.id,function(){
if(!owned){K.closeModal(true);offer(function(){pick(ch);});return;}
pick(ch);
});
});
var box=h('div','pch',null,[
h('h3','pui-celebs-t pch-title',{text:'CAREER CHALLENGES'}),
h('p','sec-note pch-sub',{text:'A set start with a goal. Win it for a Locker item. Miss it and the career goes on.'}),
owned?null:h('p','sec-note pch-lock',null,[icon('lock','pch-lock-ic'),h('span',null,[h('b',null,{text:'LOCKED. '}),h('span',null,{text:LOCK_LINE+' Read them all here.'})])]),
h('div','pch-list',{role:owned?'radiogroup':'list','aria-label':'Career challenges'},items),
h('p','sec-note pch-fair',{text:'A challenge is a custom career: it doesn\u2019t count for leaderboards or achievements.'}),
owned?null:h('div','pcu-prev-btns pch-btns',null,[
btn('btn-secondary',[h('span',null,{text:'NOT NOW'})],function(){K.closeModal();},{fid:'pch-no'}),
(function(){var b=btn('btn-primary',[h('span',null,{text:'GET THE FULL GAME'})],function(){K.closeModal(true);offer(function(){});},{fid:'pch-buy'});b.setAttribute('data-primary','');return b;})()
])
]);
K.openModal(box,{cls:'pui-modal-card--pch',label:'Career challenges'});
return true;
};

XU.row=function(dr,onPick){
var C=X();
if(!C|| !dr|| !C.list().length)return null;
var owned=C.canStart(),ch=pickedCh(dr),w=ch?C.words(ch,{g:dr.g,nation:dr.nation}):null;
var tag=w?w.title:owned?C.list().length+' SET STARTS':'FULL GAME';
return tap('pcu-mode pcu-mode--chal'+(ch?' is-on':'')+(owned?'':' is-locked'),{role:'radio','aria-checked':ch?'true':'false','data-fid':'mode-challenges',
'aria-label':'Career challenges. '+(w?'Picked: '+w.title+'.':'Set starts with a goal.')+(owned?'':' Comes with the Full Game.')},[
h('span','pcu-mode-ic',null,icon(owned?'flag':'lock')),
h('span','pcu-mode-txt',null,[h('b','pcu-mode-t',{text:'CHALLENGES'}),h('small','pcu-mode-tag pcu-mode-tag--chal',{'aria-hidden':'true',text:tag})])
],function(){XU.open(dr,onPick);});
};
})(window.TC=window.TC||{});
