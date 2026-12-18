









(function(TC){
'use strict';
var MUI=TC.ManagerUI,X=MUI&&MUI.kit;
if(!X)return;
var K=X.K,h=X.h,upper=X.upper,num=X.num,arr=X.arr,icon=X.icon,card=X.card,note=X.note,safe=X.safe,open=X.open,marks=X.marks;
function RV(){return TC.ManagerRival||null;}
function mgr(){return X.mgr();}
function surnameUp(v){return upper(v.short||v.name||'');}


function answerBtn(q,a){
var o=q[a];
return K.btn('btn-secondary btn-block mrv-q-b mrv-q-b--'+a,[h('span','btn-2l-t',null,[h('span',null,{text:o.label}),h('small',null,{text:o.sub})])],
function(){answer(q,a);},{fid:'mrv-q-'+a,label:o.label.charAt(0)+o.label.slice(1).toLowerCase()+'. '+o.sub});
}
function answer(q,a){
var R=RV(),m=mgr();
if(!R|| !m)return;
var r=safe(function(){return R.answer(m,q.id,a);},null);
if(!r||r.error){X.toast({text:(r&&r.text)||'That has passed. Whatever it was, it has been dealt with.'});X.refresh();return;}
X.dirty();
X.toast({title:q[a].label,icon:'squad',text:r.text||''});
X.refresh();
}
MUI.momentOpen=function(m){var R=RV();return!!(R&&m&&safe(function(){return R.moment(m);},null));};
MUI.momentCard=function(m){
var R=RV(),q=R&&m?safe(function(){return R.moment(m);},null):null;
if(!q)return null;
return card(q.title,null,[
h('small','mg-dec-who mrv-q-who',{text:marks(q.who)}),
q.name?h('p','mrv-q-man',null,[X.nameEl('b','mrv-q-n',upper(q.name)),h('small','num',{text:marks([q.age?q.age+' YEARS':'',q.mood||''].filter(Boolean).join(' · '))})]):null,
h('p','mg-ask-line mrv-q-line',{text:q.text}),
h('div','mrv-q-acts',null,[answerBtn(q,'a'),answerBtn(q,'b')]),
note(q.note,'mg-note--quiet mg-ask-note')
],'mrv-q');
};



function strip(v,third){
return h('div','mg-sumstrip mg-sumstrip--3 mrv-strip',null,[X.kv('YOU',String(num(v.you,0)),v.you>v.him?'is-up':''),X.kv(surnameUp(v),String(num(v.him,0)),v.him>v.you?'is-down':''),
third||X.kv('DRAWN',String(num(v.d,0)))]);
}
function whoRow(v,label){
return h('p','mrv-who',null,[h('small',null,{text:(label||'THEIR COACH')+' '}),X.nameEl('b',null,upper(v.name)),h('span','mrv-who-p',{text:' · '+v.personaName})]);
}

MUI.rivalCard=function(md){
var R=RV(),m=mgr(),opp=md&&md.fixture&&md.fixture.opponent?md.fixture.opponent.ref:null;
var v=R&&m&&opp?safe(function(){return R.versus(m,opp);},null):null;
if(!v)return null;
return card('THE RIVAL MANAGER',v.first?h('small','mrv-first',{text:'FIRST MEETING'}):null,[
whoRow(v),
v.first?h('p','mrv-line',{text:v.personaLine}):strip(v),
v.quote?h('p','mg-dby-quote mrv-quote',{text:v.quote}):null
],'mrv-card');
};

MUI.rivalReport=function(r){
var v=r&&r.rival;
if(!v)return null;
var s=v.season||{};
return card('THE RIVAL MANAGER',h('b','mg-verdict mg-verdict--'+(v.r==='W'?'extend':v.r==='L'?'sacked':'keep'),{text:v.r==='W'?'YOU WON':v.r==='L'?surnameUp(v)+' WON':'NO WINNER'}),[
whoRow(v),
v.line?h('p','mrv-line',{text:v.line}):null,
strip(v,X.kv('THIS SEASON','W'+num(s.w,0)+' L'+num(s.l,0)+(num(s.d,0)?' D'+s.d:'')))
],'mrv-card mrv-rep');
};

MUI.rivalLines=function(m,sm,next){
var R=RV();
if(!R|| !m|| !next|| !sm|| !sm.next||sm.seasonOver||sm.over||sm.next.kind==='auction')return null;
var info=next.querySelector('.pui-next-info')||next,n=0;
var q=safe(function(){return R.moment(m);},null);
if(q){
var t=(R.WORDS.q.hub||'A WORD')+' · '+(q.name?upper(q.short||q.name):upper(q.title));
info.appendChild(K.tap('mg-next-ask mrv-ask mrv-ask--q',{'data-fid':'hub-moment','aria-label':t+': open the inbox'},[icon('squad','mg-mood-ic'),h('span',null,{text:t}),icon('next','mg-next-ask-go')],
function(){open('inbox',{});}));
n++;
}
var opp=sm.next.opponent?sm.next.opponent.ref:null,v=opp?safe(function(){return R.versus(m,opp);},null):null;
if(v){
var t2='THE RIVAL · '+upper(v.name)+(v.first?' · FIRST MEETING':' · YOU '+v.you+' · '+surnameUp(v)+' '+v.him);
info.appendChild(h('p','mrv-hub',{'aria-label':t2},[icon('mic','mg-mood-ic'),h('span',null,{text:marks(t2)})]));
n++;
}
return n||null;
};

MUI.rivalCareer=function(m){
var R=RV(),v=R&&m?safe(function(){return R.rival(m);},null):null;
if(!v)return null;
var log=arr(v.log);
return card('THE RIVAL MANAGER',null,[
whoRow(v,'SINCE SEASON '+v.since),
h('p','mrv-line',{text:v.gone?(v.gone==='sacked'?'Sacked. Out of the game for now.':'Retired from coaching.'):v.team?'Now at '+v.team+'. '+v.personaLine:v.personaLine}),
strip(v),
log.length?h('p','mrv-log num',{'aria-label':'The last meetings'},log.map(function(e){return X.resChip(e.r==='D'?'D':e.r);})):null,
arr(v.past).length?h('div','mrv-past',null,v.past.map(function(p){
return h('p','mrv-past-row',null,[h('small','mrv-past-k',{text:'THE ONE BEFORE'}),X.nameEl('b',null,upper(p.name)),
h('small','num',{text:marks('SEASONS '+p.s0+(p.s1>p.s0?'-'+p.s1:'')+' · YOU '+p.you+' · '+upper(p.name.split('. ').pop())+' '+p.him+(p.d?' · DRAWN '+p.d:''))})]);
})):null
],'mrv-card mrv-career');
};


function wait(ms){return new Promise(function(r){setTimeout(r,ms);});}
function qa(state,kind){
var F=TC.ManagerFlow,R=RV(),M=TC.Manager;
if(!F||typeof F._qa!=='function'|| !R)return Promise.resolve('SKIP: no flow');
var home=function(){try{if(TC.ManagerTour)TC.ManagerTour.skipAll();}catch(e){}MUI.dropToasts();F.home();return wait(900);};
return F._qa('hub').then(function(r){
if(/^SKIP/.test(String(r)))return r;
var m=F.mgr();
if(!m)return'ERROR: no career';
try{if(TC.ManagerTour)TC.ManagerTour.skipAll();}catch(e){}
M.summary(m);
if(state==='inbox'||state==='hub'){
if(!R.moment(m))R._qa(m,'moment',kind||'wedding');
if(!R.moment(m))return'ERROR: no moment';
}
if(state==='hub'||state==='matchday')R._qa(m,'meet');
if(state==='inbox')return home().then(function(){MUI.show('inbox',{});return wait(900);}).then(function(){return document.querySelector('.mrv-q')?'the moment':'ERROR: no card';});
if(state==='hub')return home().then(function(){return document.querySelector('.mrv-ask')?'the lines':'ERROR: no line';});
if(state==='matchday'){F.matchDay?F.matchDay():MUI.show('matchday',{});return wait(1200).then(function(){return document.querySelector('.mrv-card')?'the card':'ERROR: no card';});}
if(state==='report'){
var v=R._qa(m,'meet'),fx=m.cur&&m.cur.pending;
if(!v|| !fx)return'ERROR: no meeting';
var rep={key:'qa',won:true,result:'Won by 23 runs',fixture:M.matchDay(m).fixture,board:{before:50,after:52,delta:2},
rival:{name:v.nm,short:v.nm.split('. ').pop(),persona:v.p,personaName:(TC.ManagerData.DERBY.personas[v.p]||{}).name,team:'them',r:'W',you:4,him:5,d:1,
line:R.WORDS.res.won[0].replace('{rival}',v.nm),season:{w:1,l:1,d:0}}};
MUI.show('report',{report:rep});
return wait(1000).then(function(){
var el=document.querySelector('.mrv-rep');
if(!el)return'ERROR: no card';
try{el.scrollIntoView({block:'center'});}catch(e){}
return'the report';
});
}
if(state==='career'){
if(!m.rv)R._qa(m,'meet');
if(m.rv&& !arr(m.rv.past).length)m.rv.past=[{id:'qa1',nm:'B. Longbottom-Fairweather',p:'mind',h:[6,4,1],s0:1,s1:3,k:'sacked'}];
if(m.rv&& !arr(m.rv.lg).length)m.rv.lg=[[m.season,'W','a','b'],[m.season,'L','a','b'],[m.season,'D','a','b']];
open('career',{tab:'history'});
return wait(1200).then(function(){
var el=document.querySelector('.mrv-career');
if(!el)return'ERROR: no card';
try{el.scrollIntoView({block:'center'});}catch(e){}
return'the career card';
});
}
return'SKIP: unknown state '+state;
});
}
TC.ManagerRivalUI={_qa:qa};
})(window.TC=window.TC||{});
