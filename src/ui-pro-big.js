









(function(TC){
'use strict';
var PUI=TC.ProUI;
if(!PUI|| !PUI.kit)return;
var K=PUI.kit,h=K.h,icon=K.icon,btn=K.btn;
function B(){return TC.ProBig||null;}


function hubLine(p){
var Bg=B(),l=null;
try{l=Bg?Bg.line(p):null;}catch(e){l=null;}
if(!l)return null;
return h('p','pui-next-goal pui-next-big',{'data-goal':'big','data-big':l.kind,'aria-label':l.label+': '+l.text},[
h('b','pui-next-big-k',{text:l.label}),h('span','pui-next-big-t',{text:l.text})
]);
}


function endCard(p,next){
var Bg=B();
if(!Bg|| !p|| !Bg.endDue(p))return false;
var m=null;
try{m=Bg.hooks(p);}catch(e){m=null;}
Bg.endSeen(p);
if(!m|| !m.hooks.length)return false;
var finished=false,stageDone=null;
function finish(go){
if(finished)return;
finished=true;
if(stageDone){var d=stageDone;stageDone=null;d();}
if(go&&typeof next==='function')next();
}
var item={
kind:'season1',id:'pro-season1-end',
run:function(done){
stageDone=done;
var cont=btn('btn-primary btn-block pbig-go',[h('span',null,{text:'CONTINUE'}),icon('next')],function(){K.closeModal(true);finish(true);},{fid:'pbig-go'});
cont.setAttribute('data-primary','');
var box=h('div','pbig-card',{'data-scroll':'pbig-card'},[
h('small','pbig-kicker',{text:m.kicker}),
h('h2','pbig-t',{text:m.title}),
h('p','pbig-sub num',{text:m.sub}),
h('ol','pbig-hooks',null,m.hooks.map(function(x){
return h('li','pbig-hook pbig-hook--'+x.id,{'data-hook':x.kind},[h('b','pbig-hook-k',{text:x.label}),h('span','pbig-hook-t',{text:x.text})]);
})),
h('p','pbig-foot',{text:m.foot}),
h('div','pbig-acts',null,[cont])
]);
try{K.openModal(box,{cls:'pui-modal-card--pbig',label:'Your first season',onClose:function(){finish(true);}});}catch(e){finish(true);}
},
skip:function(){K.closeModal(true);finish(true);return true;},
cancel:function(){finish(false);K.closeModal(true);},
drop:function(){finish(false);}
};
if(PUI.stage&&typeof PUI.stage.push==='function')PUI.stage.push(item);
else item.run(function(){});
return true;
}





function reviewCard(p,r,next){
var Bg=B();
if(!Bg|| !p||typeof Bg.review!=='function'|| !Bg.reviewDue(p))return false;
var m=null;
try{m=Bg.review(p,r);}catch(e){m=null;}
Bg.reviewSeen(p);
if(!m)return false;
var finished=false,stageDone=null;
function finish(go){
if(finished)return;
finished=true;
if(stageDone){var d=stageDone;stageDone=null;d();}
if(go&&typeof next==='function')next();
}
var EUI=TC.ProEconomyUI;
var item={
kind:'review',id:'pro-season-review-'+m.season,
run:function(done){
stageDone=done;
var cont=btn('btn-primary btn-block pbig-go',[h('span',null,{text:'CONTINUE'}),icon('next')],function(){K.closeModal(true);finish(true);},{fid:'srv-go'});
cont.setAttribute('data-primary','');
var nums=h('div','srv-nums num',{role:'list'},m.nums.map(function(x){
return h('span','srv-num',{role:'listitem'},[h('b',null,{text:x.v}),h('small',null,{text:x.k})]);
}));
var goal=m.goal?h('div','srv-row srv-goal'+(m.goal.met?' is-met':' is-missed'),{'data-srv':'goal'},[
h('b','srv-k',{text:m.goal.label}),h('span','srv-t',{text:m.goal.text})]):null;
var hon=m.honours.length?h('div','srv-row srv-hon',{'data-srv':'honours'},[h('b','srv-k',{text:Bg.WORDS.review.honours}),
h('ul','srv-hon-list',null,m.honours.map(function(x){
return h('li',null,[icon('trophy','srv-hon-ic'),h('span',null,[h('b',null,{text:x.name}),x.sub?h('small',null,{text:x.sub}):null])]);
}))]):null;
var money=null;
if(m.money){
var stEl=null,more=null;

if(EUI&&typeof EUI.statementEl==='function'&&m.money.sm){
more=btn('btn-secondary btn-sm srv-more',[h('span',null,{text:'THE ACCOUNTS'})],function(){
if(!stEl){
try{stEl=EUI.statementEl(m.money.sm,'SEASON '+m.season);}catch(eS){stEl=null;}
if(stEl){stEl.classList.add('srv-st');more.parentNode.insertBefore(stEl,more.nextSibling);}
}else stEl.hidden= !stEl.hidden;
more.setAttribute('aria-expanded',stEl&& !stEl.hidden?'true':'false');
},{fid:'srv-accounts',label:'The season\'s accounts'});
more.setAttribute('aria-expanded','false');
}
money=h('div','srv-row srv-money',{'data-srv':'money'},[h('b','srv-k',{text:Bg.WORDS.review.money}),
h('span','srv-t num',{text:m.money.line}),

m.money.from&&m.money.from.length?h('small','srv-note srv-from num',{'data-srv':'money-from'},m.money.from.map(function(x,i){
return h('span','srv-from-i',null,[i?' · ':null,h('span',null,{text:x.label}),' ',h('b',null,{text:x.amount})]);
})):null,
m.money.note?h('small','srv-note',{text:m.money.note}):null,more]);
}
var hooks=m.hooks.length?h('ol','pbig-hooks srv-hooks',null,m.hooks.map(function(x){
return h('li','pbig-hook pbig-hook--'+x.id,{'data-hook':x.kind},[h('b','pbig-hook-k',{text:x.label}),h('span','pbig-hook-t',{text:x.text})]);
})):null;

var cc=m.central?h('div','srv-row srv-central srv-central--'+m.central.k,{'data-srv':'central'},[
h('b','srv-k',{text:Bg.WORDS.central.label+' · '+m.central.label}),h('span','srv-t',{text:m.central.text})]):null;

var box=h('div','pbig-card srv-card'+(m.first?' is-first':''),null,[
h('div','srv-head',null,[h('small','pbig-kicker',{text:m.kicker}),h('h2','pbig-t',{text:m.title})]),
h('div','srv-scroll',{'data-scroll':'srv-card'},[
h('div','srv-a',null,[nums,goal,TC.ProStandingUI?TC.ProStandingUI.reviewRow(p):null,hon]),
h('div','srv-b',null,[cc,money,hooks,h('p','pbig-foot',{text:m.foot})])
]),
h('div','pbig-acts srv-acts',null,[cont])
]);
try{K.openModal(box,{cls:'pui-modal-card--pbig pui-modal-card--srv',label:m.title+': the season review',onClose:function(){finish(true);}});}catch(e){finish(true);}
},
skip:function(){K.closeModal(true);finish(true);return true;},
cancel:function(){finish(false);K.closeModal(true);},
drop:function(){finish(false);}
};
if(PUI.stage&&typeof PUI.stage.push==='function')PUI.stage.push(item);
else item.run(function(){});
return true;
}


function wait(ms){return new Promise(function(r){setTimeout(r,ms);});}
function qa(state){
var F=TC.ProFlow,Pro=TC.Pro,Bg=B();
if(!F|| !Pro|| !Bg||typeof F._debugSchoolCareer!=='function')return Promise.resolve('SKIP: no Pro flow');
try{PUI.kit.closeModal(true);}catch(e){}
if(state==='hub'){
var p=F._debugSchoolCareer('RSA',true,2);
if(!p)return Promise.resolve('ERROR: no career');
PUI.show('hub',{player:p});
return wait(900).then(function(){var el=document.querySelector('.pui-next-big');return el?el.textContent:'ERROR: no line';});
}
if(state==='end'||state==='end-f'){
var q=F._debugSchoolCareer(state==='end-f'?'ENG':'RSA',true,0);
if(!q)return Promise.resolve('ERROR: no career');
if(state==='end-f'){q.g='f';q.name='Brenda Botha';try{if(TC.Pron)TC.Pron.self(q);}catch(e){}}
for(var i=0;i<20;i++){var ev=Pro.nextEvent(q);if(!ev)break;Pro.completeMatch(q,Pro.quickSim(q,{event:ev,boost:6,seed:7919*(i+3)}),{simulated:true});}
try{Pro.endSeason(q);}catch(e2){return Promise.resolve('ERROR: '+e2.message);}
if(q.flags)delete q.flags.s1end;
PUI.show('hub',{player:q});

var t0=Date.now();
var look=function(){
var el=document.querySelector('.pbig-card');
if(el)return wait(600).then(function(){return el.querySelectorAll('.pbig-hook').length+' hooks';});
if(Date.now()-t0>5000)return'ERROR: the card did not open';
try{if(PUI.stage.busy()&&PUI.stage.playing()!=='season1')PUI.stage.skip();}catch(e){}
return wait(250).then(look);
};
return wait(700).then(function(){
if(q.flags)delete q.flags.s1end;
try{PUI.kit.closeModal(true);}catch(e){}
if(!endCard(q,function(){}))return'ERROR: not due';
return look();
});
}


if(state==='review'||state==='review1'||state==='review-f'){
var w=null;
if(state==='review1')w=F._debugSchoolCareer('RSA',true,0);
else w=typeof F._debugFormats==='function'?F._debugFormats({age:24,season:4,nation:state==='review-f'?'ENG':'NAM',role:'allrounder_pace',style:'fast',name:state==='review-f'?'Brenda Botha':'Riaan Botha'}):null;
if(!w)return Promise.resolve('ERROR: no career');
if(state==='review-f'){w.g='f';try{if(TC.Pron)TC.Pron.self(w);}catch(e){}}
for(var j=0;j<60;j++){var e2=Pro.nextEvent(w);if(!e2)break;Pro.completeMatch(w,Pro.quickSim(w,{event:e2,boost:6,seed:7919*(j+3)}),{simulated:true});}
var rv=null;
try{rv=Pro.endSeason(w);}catch(e3){return Promise.resolve('ERROR: '+e3.message);}
if(!rv||rv.error)return Promise.resolve('ERROR: '+(rv?rv.error:'no review'));

if(!rv.goals)rv.goals={goal:'Score 400 runs in the T20s',met:false,have:'312'};
if(!rv.awards|| !rv.awards.length)rv.awards=[{name:'Leading run-scorer · The T20 Cup',text:'412 runs'}];
PUI.show('hub',{player:w});
var t1=Date.now();
var look2=function(){
var el=document.querySelector('.srv-card');
if(el)return wait(600).then(function(){return el.querySelectorAll('.srv-num').length+' numbers, '+el.querySelectorAll('.pbig-hook').length+' hooks';});
if(Date.now()-t1>5000)return'ERROR: the review did not open';
try{if(PUI.stage.busy()&&PUI.stage.playing()!=='review')PUI.stage.skip();}catch(e){}
return wait(250).then(look2);
};
return wait(700).then(function(){
if(w.flags)delete w.flags.rv;
try{PUI.kit.closeModal(true);}catch(e){}
if(!reviewCard(w,rv,function(){}))return'ERROR: not due';
return look2();
});
}
return Promise.resolve('SKIP: unknown state '+state);
}

TC.ProBigUI={hubLine:hubLine,endCard:endCard,reviewCard:reviewCard,_qa:qa};
})(window.TC=window.TC||{});
