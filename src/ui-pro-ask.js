




















(function(TC){
'use strict';
var PUI=TC.ProUI;
if(!PUI|| !PUI.kit||typeof PUI.define!=='function')return;
var K=PUI.kit,h=K.h,icon=K.icon,btn=K.btn,upper=K.upper,str=K.str,arr=K.arr;
var UI=TC.ProAskUI={};
var LIM=8,MAXLEN=120;


if(K.ICONS&& !K.ICONS.pencil&&typeof K.svg==='function'){
K.ICONS.pencil=K.svg('<path d="M4.2 19.8l1.1-4.6L15.6 4.9a2 2 0 012.8 0l.7.7a2 2 0 010 2.8L8.8 18.7z"/><path d="M13.7 6.8l3.5 3.5" fill="none" stroke="#0E1210" stroke-opacity=".45" stroke-width="1.6"/><path d="M3.2 21.6h8.4" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2"/>');
}
function Ask(){return TC.ProAsk&&typeof TC.ProAsk.answer==='function'?TC.ProAsk:null;}
function st(){var S=K.state();return S.ui.scorer||(S.ui.scorer={log:[],draft:'',warmed:null,focus:false});}
function ownT(t){return TC.Pron&&typeof TC.Pron.fill==='function'&&typeof t==='string'?TC.Pron.fill(t,null,{}):t;}

function warm(p,u){
var B=TC.ProBook;
if(!B||typeof B.warm!=='function'|| !p|| !p.id)return;
if(typeof B.warmed==='function'&&B.warmed(p))return;
if(u.warmed===p.id)return;
u.warmed=p.id;
try{
B.warm(p).then(function(){if(PUI.current&&PUI.current()==='scorer')K.refresh();},function(){});
}catch(e){}
}
function ask(p,q,quiet){
var u=st(),A=Ask();
q=str(q).replace(/\s+/g,' ').trim().slice(0,MAXLEN);
if(!q|| !A)return;
var a=null;
try{a=A.answer(p,q);}catch(e){a={family:'none',title:'THE SCORER',big:'\u2014',text:'I\'ve lost my place in the book on that one. Ask me another way.',follow:[]};}
u.log.unshift({q:q,a:a,id:(u.seq=(u.seq||0)+1)});
if(u.log.length>LIM)u.log.length=LIM;
u.draft='';
if(quiet)return;
K.refresh();
var sc=document.querySelector('.pui-panel--scorer .panel-body');
if(sc)sc.scrollTop=0;
}
function chips(list,p,fid){
return h('div','ask-chips',{role:'group','aria-label':'Questions to ask'},arr(list).map(function(q,i){
return K.tap('ask-chip tx-press',{'data-fid':fid+'-'+i,'aria-label':'Ask: '+q},[h('span',null,{text:q})],function(){ask(p,q);});
}));
}

function textOf(a){
var lines=arr(a.lines).length?a.lines:[str(a.text)],out=[],para=[],pts=[];
var flushP=function(){if(para.length)out.push(h('p','ask-text',{text:ownT(para.join(' '))}));para=[];};
var flushL=function(){if(pts.length)out.push(h('ul','ask-points',null,pts.map(function(x){return h('li',null,{text:ownT(x)});})));pts=[];};
lines.forEach(function(l){l=str(l);if(/^· /.test(l)){flushP();pts.push(l.slice(2));}else{flushL();para.push(l);}});
flushP();flushL();
return h('div','ask-words',null,out);
}


function goLabel(to,p){var Hr=TC.ProHeir;return Hr&&typeof Hr.her==='function'?Hr.her(p,to.g.label):to.g.label;}



function fnOf(path){
var parts=str(path).split('.'),o=TC,owner=null;
for(var i=0;i<parts.length;i++){if(!o)return null;owner=o;o=o[parts[i]];}
return typeof o==='function'?{f:o,self:owner}:null;
}
function midMatch(){
try{
var G=TC.Game,PF=TC.ProFlow;
if(PF&&typeof PF.isBusy==='function'&&PF.isBusy())return true;
if(!G||typeof G.inMatch!=='function'|| !G.inMatch())return false;
var fm=typeof G.fullMatch==='function'?G.fullMatch():null,FM=TC.FullMatch;
if(fm&&FM&&typeof FM.isOver==='function')return!FM.isOver(fm);
return true;
}catch(e){return true;}
}
function canLeave(){return!!(TC.ProFlow&&typeof TC.ProFlow.leaveFor==='function');}
function whenOk(w,p){
try{
if(!w)return true;
if(w==='cheat')return!!(TC.CheatUI&&TC.CheatUI.isCheat(p));
if(w==='notCheat')return!(TC.CheatUI&&TC.CheatUI.isCheat(p));
if(w==='retired')return!!(p&&p.retired);
if(w==='plans'){var t=TC.ProFormatsUI&&typeof TC.ProFormatsUI.tile==='function'?TC.ProFormatsUI.tile(p):null;return!!(t&&t.show);}
if(w==='coins'){var C=TC.Coins;return!!(C&&C.on()&&C.ready());}
}catch(e){return false;}
return false;
}

function goFor(a,p){
var H=TC.ProAskHelp,ids=arr(a.go);
if(!H|| !ids.length||midMatch())return null;
for(var i=0;i<ids.length;i++){
var g=H.GO[ids[i]];
if(!g|| !whenOk(g.when,p))continue;
if(g.kind==='pro'&&PUI.has&&PUI.has(g.screen))return{id:ids[i],g:g};
if(g.kind==='call'&&fnOf(g.fn))return{id:ids[i],g:g};
if(g.kind==='leave'&&fnOf(g.fn)&&canLeave())return{id:ids[i],g:g};
if(g.kind==='settings'&&canLeave()&&TC.UI&&typeof TC.UI.showScreen==='function'&&TC.Game&&typeof TC.Game.getSettings==='function')return{id:ids[i],g:g};
}
return null;
}
function argsOf(g,p){
if(g.args)return g.args.map(function(x){return x===null?undefined:x;});
if(g.arg==='P')return[p];
if(g.arg==='OP')return[{p:p}];
if(g.arg==='DAILY')return[{from:'pro',leave:function(go){if(canLeave())TC.ProFlow.leaveFor(go);else go();}}];
return g.arg===undefined?[]:[g.arg];
}
function goTo(x,p){
var g=x.g;
if(midMatch())return;
try{
if(g.kind==='pro'){
K.open(g.screen,{});
if(g.tab){var b=K.state().ui[g.screen];if(b&&b.tab!==g.tab){b.tab=g.tab;K.refresh();}}
return;
}
var F=g.kind==='settings'?null:fnOf(g.fn),A0=argsOf(g,p);
if(g.kind==='call'){F.f.apply(F.self,A0);return;}
if(g.kind==='leave'){TC.ProFlow.leaveFor(function(){F.f.apply(F.self,A0);});return;}
if(g.kind==='settings'){
TC.ProFlow.leaveFor(function(){
var s0=TC.Game.getSettings()||{},s={};
for(var k in s0)if(Object.prototype.hasOwnProperty.call(s0,k))s[k]=s0[k];
s.backTo='title';
TC.UI.showScreen('settings',s);

setTimeout(function(){
var b=document.querySelector('.tc-screen--settings .seg-btn[data-id="'+g.tab+'"]');
if(b&&b.getAttribute('aria-checked')!=='true')b.click();
},60);
});
}
}catch(e){if(window.console)console.warn('[TC.ProAskUI] take me there',e);}
}

function pathOf(a){
var steps=arr(a.path),kids=[];
steps.forEach(function(s,i){
if(i)kids.push(h('span','ask-path-arr',{text:'\u2192','aria-hidden':'true'}));
kids.push(h('span','ask-path-step',{text:str(s)}));
});
return h('p','ask-path',{'aria-label':'The way there: '+steps.join(', then ')},kids);
}



function sameWords(a,b){
var f=function(s){return upper(s).replace(/^THE /,'').replace(/[^A-Z0-9]/g,'');};
return!!a&& !!b&&f(a)===f(b);
}
function answerCard(p,e,i){
var a=e.a||{},last=i===0;
var to=a.family==='howto'&&last?goFor(a,p):null;
var kids=[
h('p','ask-q',null,[h('small',null,{text:'YOU ASKED'}),h('span',null,{text:e.q})]),
h('div','bk-cap ask-cap',null,[h('span','bk-stamp',{text:a.title||'THE SCORER'})]),
a.big&& !(a.family==='howto'&&sameWords(a.title,a.big))?h('p','ask-big num',{text:upper(a.big)}):null,
arr(a.path).length?pathOf(a):null,
textOf(a),
a.aside?h('p','ask-aside',{text:'\u201c'+a.aside+'\u201d'}):null,
a.since?h('p','ask-since',{text:'From my book '+a.since+'.'}):null,
to?btn('btn-secondary btn-block ask-take',[h('span',null,{text:'TAKE ME THERE'}),h('small',null,{text:goLabel(to,p)}),icon('next')],
function(){goTo(to,p);},{fid:'ask-take',label:'Take me there: '+goLabel(to,p)}):null
];
var next=arr(a.suggest).length?a.suggest:arr(a.follow);
if(last&&next.length)kids.push(h('div','ask-next',null,[h('small',null,{text:arr(a.suggest).length?'DID YOU MEAN':'ASK NEXT'}),chips(next.slice(0,3),p,'ask-next')]));
return h('section','bk-card ask-card tx-item'+(last?' is-new':''),{'aria-live':last?'polite':null,'data-fid':'ask-answer-'+i,style:{'--i':String(Math.min(i,3))}},kids);
}

PUI.define('scorer',function(d){
var p=K.player(d),u=st(),A=Ask();
if(!A|| !p|| !p.stats)return K.panelScreen({title:'THE SCORER',cls:'pui-panel--scorer',body:[K.empty('Start a Pro Career and the scorer will keep your scorebook.','stats')]});
warm(p,u);
if(d&&d.q&& !d.__asked){d.__asked=true;ask(p,d.q,true);}
var S=A.SCORER||{name:'The scorer'};
var intro=h('div','ask-intro',null,[
h('span','ask-face',null,icon('pencil')),
h('div','ask-intro-t',null,[h('b',null,{text:upper(S.name)}),h('small',null,{text:'CLUB SCORER · KEEPS YOUR BOOK'}),


h('p',null,{text:u.log.length?'Anything else? Ask away.':'Ask me anything about your career. If it\'s in the book, I\'ll find it.'})])
]);
var input=h('input','ask-input',{type:'text',value:u.draft,maxlength:String(MAXLEN),placeholder:'My best score?',
autocomplete:'off',autocapitalize:'sentences',
spellcheck:'true',enterkeyhint:'go','aria-label':'Ask the scorer a question','data-fid':'ask-input'});
input.addEventListener('input',function(){u.draft=input.value;});
input.addEventListener('click',function(ev){ev.stopPropagation();});
input.addEventListener('keydown',function(ev){if(ev.key==='Enter'){ev.preventDefault();try{input.blur();}catch(e){}ask(p,input.value);}});
var go=btn('btn-primary ask-go',[h('span',null,{text:'ASK'})],function(){try{input.blur();}catch(e){}ask(p,input.value);},{fid:'ask-go',label:'Ask the scorer'});
var form=h('div','ask-row',null,[h('div','pw-searchrow ask-box',null,[icon('pencil'),input]),go]);
var sug=[];
try{sug=A.suggest(p,6);}catch(e){sug=[];}
var body=[intro,form];
if(!u.log.length)body.push(h('div','ask-sug',null,[K.label('TRY ASKING'),chips(sug,p,'ask-sug')]));
u.log.forEach(function(e,i){body.push(answerCard(p,e,i));});
if(u.log.length){

var top=u.log[0].a||{},shown=arr(top.suggest).length?top.suggest:arr(top.follow).slice(0,3);
var more=sug.filter(function(q){return!u.log.some(function(e){return e.q===q;})&&shown.indexOf(q)<0;}).slice(0,4);
if(more.length)body.push(h('div','ask-sug ask-sug--more',null,[K.label('MORE QUESTIONS'),chips(more,p,'ask-more')]));
}
return K.panelScreen({title:'THE SCORER',cls:'pui-panel--scorer',scrollKey:'scorer',body:h('div','ask-wrap',null,body)});
},'The scorer');


UI.tileSub=function(){return'ASK ABOUT YOUR CAREER';};

UI.open=function(q){K.open('scorer',q?{q:q}:{});};

UI.ask=function(q){ask(K.player({}),q);};
})(window.TC=window.TC||{});
