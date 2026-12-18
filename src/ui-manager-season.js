








(function(TC){
'use strict';
var MUI=TC.ManagerUI,X=MUI&&MUI.kit;
if(!X)return;
var K=X.K,h=X.h,upper=X.upper,num=X.num,arr=X.arr,icon=X.icon,card=X.card,note=X.note,panel=X.panel,pill=X.pill,
crestOf=X.crestOf,nameEl=X.nameEl,safe=X.safe,open=X.open,fmtInt=X.fmtInt,marks=X.marks;
function SN(){return TC.ManagerSeason||null;}
function mgr(){return X.mgr();}
function dirty(){try{X.dirty();}catch(e){}}
var SCREEN={leave:'club_plan',intake:'academy',sign:'signings',xi:'selection',ahead:'ahead'};


function progress(t,played){
if(t.met)return'MET';
if(!played||t.now===null||t.now===undefined)return'';
if(t.k==='runs1'||t.k==='wkts1')return'BEST SO FAR '+fmtInt(t.now)+' · '+fmtInt(t.left)+' TO GO';
if(t.k==='winsBest'||t.k==='winsHalf')return fmtInt(t.now)+' SO FAR · '+fmtInt(t.left)+' TO GO';
return fmtInt(t.left)+' TO GO';
}
function targetRow(t,i,played){
var pr=progress(t,played);
return h('li','mgs-t'+(t.met?' is-met':''),null,[
h('b','mgs-t-n num',{text:String(i+1)}),
h('span','mgs-t-txt',null,[h('b','mgs-t-fig num',{text:t.fig}),h('span','mgs-t-line',{text:t.text}),pr?h('small','mgs-t-pr num',{text:pr}):null]),
t.met?h('span','mgs-t-ok',{'aria-label':'Met'},icon('check')):null
]);
}
MUI.define('ahead',function(d){
var m=mgr(),S=SN(),A=m&&S?safe(function(){return S.ahead(m);},null):null;
if(!A)return panel({title:'THE SEASON AHEAD',body:[K.empty('No side, no season to look ahead to. The job market has the vacancies.','calendar')]});
var top=h('div','mgs-top',null,[crestOf(A.ref,'mgs-badge'),h('span','mgs-top-t',null,[h('b',null,{text:upper(A.team)}),h('small','num',{text:'SEASON '+A.season+' · PAT CLIPBOARD\'S CARD'})])]);
var pun=A.pundits?card('THE PUNDITS',h('b','mgs-place num',{text:A.pundits.place}),[h('p','mgs-line',{text:A.pundits.text})],'mgs-card mgs-card--pun'):null;
var brd=A.board?card('THE BOARD',null,[h('p','mgs-line',null,[icon('pin','mgs-line-ic'),h('span',null,{text:A.board})])],'mgs-card mgs-card--board'):null;
var tg=card('THREE TARGETS',h('b','num',{text:A.met+' OF '+A.targets.length+' MET'}),[
h('ol','mgs-targets',null,A.targets.map(function(t,i){return targetRow(t,i,A.played);}))
],'mgs-card mgs-card--targets');
var body=[top,pun,brd,tg,note(A.note,'mg-note--quiet')];
return panel({title:'THE SEASON AHEAD',cls:'mgs-panel',cols:{a:[top,pun,brd],b:[tg,note(A.note,'mg-note--quiet')]},body:body,scrollKey:'ahead',
right:pill([h('small',null,{text:'SEASON '}),h('b','num',{text:String(A.season)})])});
},'The season ahead');


function stepTap(m,st){
var S=SN(),scr=SCREEN[st.id];
if(st.id==='leave'&& !MUI.has('club_plan'))scr='squad';
if(S&&scr!==SCREEN[st.id]&&S.visit(m,st.id))dirty();
open(scr,{});
}
function summerStrip(m,sv){
var all=sv.done===sv.n;
var steps=sv.steps.map(function(st,i){
return h('li','mgs-step'+(st.done?' is-done':''),null,K.tap('mgs-step-b',{'data-fid':'summer-'+st.id,'aria-label':st.label+(st.done?', done':', to do')},[
h('span','mgs-step-n num',null,st.done?icon('check'):String(i+1)),
h('span','mgs-step-t',{text:st.label}),
st.done?null:icon('next','mgs-step-go')
],function(){stepTap(m,st);}));
});
return h('section','mgs-sum'+(all?' is-all':''),{'aria-label':'The summer: '+sv.done+' of '+sv.n+' done','data-fid':'hub-summer'},[
h('div','mgs-sum-head',null,[h('b','mgs-sum-t',{text:'THE SUMMER'}),h('small','mgs-sum-opt',{text:'OPTIONAL'}),h('b','mgs-sum-n num',{text:sv.done+'/'+sv.n})]),
h('ol','mgs-steps mgs-steps--'+sv.n,null,steps),
h('p','mgs-sum-sub',{text:all?'ALL DONE. MATCH DAY WHEN YOU ARE READY.':'YOUR ASSISTANT, PAT CLIPBOARD, DOES WHAT YOU SKIP AT THE FIRST MATCH.'})
]);
}


MUI.seasonStrip=function(m,sm,live,next){
var S=SN();
if(!S|| !m|| !next||(sm&&(sm.seasonOver||sm.over))|| !(sm&&sm.next)||sm.next.kind==='auction')return null;
var info=next.querySelector('.pui-next-info')||next;
var sv=safe(function(){return S.summer(m);},null);
if(sv&& !live){info.appendChild(summerStrip(m,sv));return true;}
if(sv||live||arr(m.cur&&m.cur.played).length)return null;
var A=safe(function(){return S.ahead(m);},null);
if(!A)return null;
var t='THE SEASON AHEAD'+(A.pundits?' · THE PUNDITS SAY '+A.pundits.place:' · THREE TARGETS');
info.appendChild(K.tap('mg-next-ask mgs-ahead-ask',{'data-fid':'hub-ahead','aria-label':t+'. Open the card.'},[icon('calendar','mg-mood-ic'),h('span',null,{text:marks(t)}),icon('next','mg-next-ask-go')],
function(){open('ahead',{});}));
return true;
};

MUI.onScreen=function(name){
var S=SN(),m=mgr(),step=S&&S.STEP_OF?S.STEP_OF[name]:null;
if(step&&m&&S.visit(m,step))dirty();
};

MUI.aheadLink=function(m,p){
var S=SN();
if(!S|| !m|| !p|| !m.cur||m.cur.ended)return null;
var A=safe(function(){return S.ahead(m);},null);
if(!A||A.ref!==p.ref)return null;
return K.btn('btn-secondary btn-block mgs-board-b',[icon('calendar'),h('span','btn-2l-t',null,[h('span',null,{text:'THE SEASON AHEAD'}),
h('small',null,{text:marks((A.pundits?'THE PUNDITS: '+A.pundits.place+' · ':'')+A.met+' OF '+A.targets.length+' TARGETS MET')})]),icon('next')],
function(){open('ahead',{});},{fid:'board-ahead',label:'The season ahead'});
};


function wait(ms){return new Promise(function(r){setTimeout(r,ms);});}
function qa(state){
var F=TC.ManagerFlow,S=SN();
if(!F||typeof F._qa!=='function'|| !S)return Promise.resolve('SKIP: no flow');
var home=function(){try{if(TC.ManagerTour)TC.ManagerTour.skipAll();}catch(e){}MUI.dropToasts();F.home();return wait(900);};
return F._qa('hub').then(function(r){
if(/^SKIP/.test(String(r)))return r;
var m=F.mgr();
if(!m)return'ERROR: no career';
S._qa.summer=false;
if(state==='ahead'||state==='ahead-met'){
if(state==='ahead-met'&&m.sa){m.sa.t[0].met=1;}
MUI.show('ahead',{});
return wait(700).then(function(){return'ahead';});
}
if(state==='hub-line')return home().then(function(){return document.querySelector('.mgs-ahead-ask')?'the line':'ERROR: no line';});
if(state==='hub-summer'||state==='hub-summer-done'){
S._qa.summer=true;
if(m.sm)delete m.sm;
var ids=state==='hub-summer-done'?['leave','intake','sign','xi','ahead']:['leave','xi'];
ids.forEach(function(k){S.visit(m,k);});
return home().then(function(){
var el=document.querySelector('.mgs-sum');
if(!el)return'ERROR: no strip';
try{el.scrollIntoView({block:'end'});}catch(e){}
return'the strip';
});
}
if(state==='honours'){
var H=TC.ManagerHistory,p=m.posts[0],opp=null;
(m.cur&&m.cur.comps?Object.keys(m.cur.comps):[]).forEach(function(k){var c=m.cur.comps[k];if(!opp&&c&&Array.isArray(c.teams))c.teams.forEach(function(t){if(!opp&&t!==p.ref)opp=t;});});
if(H&&H.addRecord&&opp&& !m.__qaRec){
m.__qaRec=1;
var ids=TC.Manager.xi(m,p.ref,'T20');
H.addRecord(m,{s:m.season,k:'hs',c:'c',ref:p.ref,oref:opp,f:'T20',id:ids[0],nm:(TC.Manager.player(m,ids[0])||{}).name||'A Longname-Batter',a:118,b:1,n:0,cn:''});
H.addRecord(m,{s:m.season,k:'bb',c:'p',ref:p.ref,oref:opp,f:'T20',id:ids[10],nm:(TC.Manager.player(m,ids[10])||{}).name||'A Bowler',a:6,b:11,n:0,cn:'T20 Championship, Division 1'});
H.addRecord(m,{s:m.season,k:'tt',c:'c',ref:p.ref,oref:opp,f:'T20',id:null,nm:'',a:226,b:4,n:0,cn:''});
}
if(MUI.historyOpen)MUI.historyOpen(p.ref,'board');
return wait(900).then(function(){return document.querySelector('.mgh-hb')?'the honours board':'ERROR: no board';});
}
return'SKIP: unknown state '+state;
});
}
TC.ManagerSeasonUI={_qa:qa};
})(window.TC=window.TC||{});
