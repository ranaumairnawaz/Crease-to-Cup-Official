


















(function(TC){
'use strict';
var MUI=TC.ManagerUI,X=MUI&&MUI.kit;
if(!X)return;
var K=X.K,h=X.h,upper=X.upper,icon=X.icon,card=X.card,note=X.note,safe=X.safe,marks=X.marks;
function C(){return TC.ManagerChallenge||null;}
var LOCK_LINE='Challenges come with the Manager Career (or the Full Game).';

function picked(dr){var Ch=C();return Ch&&dr&&dr.start==='chal'&&dr.chal?Ch.get(dr.chal):null;}


function firstLine(s){var m= /^[\s\S]*?[.!?](?=\s|$)/.exec(String(s||''));return m?m[0]:String(s||'');}



function chCard(ch,dr,o){
var w=C().words(ch,dr.nation),on= !!(o&&o.on),dis= !!w.needs,brief= !!(o&&o.brief),lk= !!(o&&o.locked);
var kids=[
h('span','mch-head',null,[h('b','mch-t',{text:w.title}),h('small','mch-start',{text:w.start}),
lk?h('small','mch-lk',null,[icon('lock','mch-lk-ic'),h('span',null,{text:'MANAGER CAREER'})]):null]),
h('span','mch-story',{text:brief?firstLine(w.story):w.story}),
h('span','mch-line',null,[h('b',null,{text:'GOAL'}),h('span',null,{text:w.goal})]),
brief?null:h('span','mch-line',null,[h('b',null,{text:'DEADLINE'}),h('span',null,{text:w.by})]),
dis?h('span','mch-needs',null,[icon('info','mch-needs-ic'),h('span',null,{text:w.needs})]):null
];
if(!o|| !o.onTap)return h('div','mch-card'+(on?' is-on':''),{'data-fid':'mch-'+ch.id},kids);
return K.tap('mch-card'+(on?' is-on':'')+(dis?' is-needs':'')+(o.locked?' is-locked':''),{role:'radio','aria-checked':on?'true':'false','data-fid':'mch-'+ch.id,
'aria-label':w.title+'. '+w.story+' Goal: '+w.goal+' Deadline: '+w.by.toLowerCase()+'.'+(dis?' '+w.needs:'')+(o.locked?' '+LOCK_LINE:'')},kids,o.onTap);
}


MUI.chalOpen=function(dr,refresh){
var Ch=C();
if(!Ch)return false;
var owned=Ch.canStart(),cur=picked(dr);
var items=Ch.list().map(function(ch){
return chCard(ch,dr,{on: !!cur&&cur.id===ch.id,locked: !owned,brief:true,onTap:function(){
if(!owned){X.closeSheet();X.act('buy');return;}
var k=Ch.ok(ch,dr.nation);
if(!k.ok){X.toast({text:k.line||'This one cannot start here.'});return;}
dr.start='chal';dr.chal=ch.id;dr.team=null;
X.closeSheet(true);
refresh();
}});
});
var box=h('div','mch',null,[
X.sheetTitle('CHALLENGES','A set start with one goal and a deadline. Miss it and the career goes on.'),
owned?null:h('p','sec-note mch-lock',null,[icon('lock','mch-lock-ic'),h('span',null,[h('b',null,{text:'LOCKED. '}),h('span',null,{text:LOCK_LINE})])]),
h('div','mch-list',{role:owned?'radiogroup':'list','aria-label':'Challenges'},items),
h('p','sec-note mch-fair',{text:'The challenge only sets the start: the side, the money and the board. After that the rules are the same as any career.'}),
owned?null:h('div','mch-btns',null,[X.primary(K.btn('btn-primary btn-block',[h('span',null,{text:'GET THE MANAGER CAREER'})],function(){X.closeSheet();X.act('buy');},{fid:'mch-buy'}))])
]);
X.sheet(box,{cls:'mch-sheet',label:'Challenges',key:'mch'});
return true;
};

MUI.chalRow=function(dr,refresh){
var Ch=C();
if(!Ch|| !dr|| !Ch.list().length)return null;
var owned=Ch.canStart(),ch=picked(dr),on=dr.start==='chal';
var tag=ch?ch.title:owned?Ch.list().length+' SET STARTS':'MANAGER CAREER';
return K.tap('mg-startpick mch-row'+(on?' is-on':'')+(owned?'':' is-locked'),{role:'radio','aria-checked':on?'true':'false','data-fid':'start-chal',
'aria-label':'Challenges. '+(ch?'Picked: '+ch.title+'.':'Set starts with one goal and a deadline.')+(owned?'':' '+LOCK_LINE)},[
h('span','mg-startpick-t',null,[h('b',null,[icon(owned?'flag':'lock','mch-row-ic'),h('span',null,{text:'CHALLENGES'})]),h('small','mch-row-tag',{text:tag})]),
h('span','mg-startpick-l',{text:'A set start: a fallen giant, a side with no money, a small nation. One goal, one deadline.'})
],function(){MUI.chalOpen(dr,refresh);});
};
MUI.chalTeam=function(dr,J){
var ch=picked(dr),Ch=C();
if(!ch|| !Ch|| !Ch.canStart()|| !Ch.ok(ch,dr.nation).ok|| !J)return null;
var x=ch.start.pick==='nation'?(J.national||[])[0]:(J.domestic||[])[0];
return x?x.ref:null;
};
MUI.chalPicked=function(dr,refresh){
var ch=picked(dr);
if(!ch)return h('div','mch-none',null,[note('Pick a challenge from the list.'),
K.btn('btn-secondary btn-block',[icon('flag'),h('span',null,{text:'SEE THE CHALLENGES'})],function(){MUI.chalOpen(dr,refresh);},{fid:'mch-see'})]);
return h('div','mch-picked',null,[chCard(ch,dr,{on:true}),
K.btn('btn-secondary btn-sm mch-change',[h('span',null,{text:'CHANGE'})],function(){MUI.chalOpen(dr,refresh);},{fid:'mch-change'})]);
};
MUI.chalSum=function(dr){var ch=picked(dr);return ch?ch.title:null;};


MUI.chalLetter=function(m){
var Ch=C(),st=Ch&&m?safe(function(){return Ch.status(m);},null):null;
if(!st)return null;
var ch=Ch.get(st.id),story=ch?ch.story:'';

setTimeout(function(){var p=el.parentNode;if(p&&p.classList)p.classList.add('mch-has');},0);
var el=h('div','mch-letter',{role:'note','aria-label':'The challenge. '+st.title+'. '+st.goal+' Deadline: '+st.by.toLowerCase()+'.'},[
h('small','mch-letter-k',{text:'THE CHALLENGE'}),
h('b','mch-letter-t',{text:st.title}),
story?h('p','mch-letter-story',{text:story}):null,
h('p','mch-letter-goal',null,[h('b',null,{text:'GOAL '}),h('span',null,{text:st.goal})]),
h('p','mch-letter-goal',null,[h('b',null,{text:'DEADLINE '}),h('span',null,{text:'The end of '+st.by.toLowerCase()+'. Miss it and the career goes on.'})])
]);
return el;
};
function goalSheet(m){
var Ch=C(),st=Ch?safe(function(){return Ch.status(m);},null):null;
if(!st)return;
var ch=Ch.get(st.id);
X.sheet(h('div','mch mch-goal',null,[
X.sheetTitle('THE CHALLENGE',st.title),
ch?h('p','mch-story',{text:ch.story}):null,
h('p','mch-line',null,[h('b',null,{text:'GOAL'}),h('span',null,{text:st.goal})]),
h('p','mch-line',null,[h('b',null,{text:'DEADLINE'}),h('span',null,{text:'THE END OF '+st.by})]),
st.need>1?h('p','mch-line',null,[h('b',null,{text:'SO FAR'}),h('span','num',{text:st.have+' OF '+st.need})]):null,
note('Miss it and the career goes on. Nothing is taken away.','mch-fair')
]),{cls:'mch-sheet',label:'The challenge',key:'mch-goal'});
}
function endCard(m){
var Ch=C(),w=Ch?safe(function(){return Ch.endWords(m);},null):null;
if(!w)return false;
Ch.seen(m,'end');
X.dirty();
X.moment({id:'mch-end',cls:'mg-moment--mch mch-end--'+w.state,label:w.stamp,go:'CARRY ON',kids:[
h('div','mg-moment-stamp',{text:w.stamp}),
h('div','mg-moment-eyebrow',{text:w.title}),
X.crestOf(m.chal.ref,'mg-moment-badge'),
h('h3','mg-moment-t',{text:upper(w.team||'')}),
h('p','mg-moment-line',{text:w.line}),
h('p','mg-moment-sub',{text:w.sub})
]});
return true;
}

MUI.chalEnd=function(m){
var Ch=C();
if(!Ch|| !m|| !Ch.isChallenge(m)||Ch.pending(m)!=='end')return false;
return endCard(m);
};
MUI.chalLine=function(m,sm,next){
var Ch=C();
if(!Ch|| !m|| !Ch.isChallenge(m))return null;


if(safe(function(){return Ch.commit(m);},null))X.dirty();
if(Ch.pending(m)==='end')endCard(m);
var L=safe(function(){return Ch.hubLine(m);},null);
if(!L|| !next)return null;
var info=next.querySelector('.pui-next-info')||next;
info.appendChild(K.tap('mch-hub',{'data-fid':'hub-chal','aria-label':L.text+'. '+L.goal+' Open the challenge.'},[icon('flag','mch-hub-ic'),h('span','mch-hub-t',{text:marks(L.text)}),icon('next','mch-hub-go')],
function(){goalSheet(m);}));
return 1;
};
var STATE_WORD={won:'MET',lost:'MISSED',live:'UNDER WAY'};
MUI.chalRecord=function(m){
var Ch=C(),H=Ch&&m?safe(function(){return Ch.honours(m);},[]):[];
if(!H|| !H.length)return null;
return card('CHALLENGES',null,[h('ul','mgc-trophies mch-honours',null,H.map(function(x){
return h('li','mch-hon mch-hon--'+x.state,null,[icon(x.state==='won'?'trophy':'flag'),h('span',null,[h('b',null,{text:x.title}),
h('small',null,{text:marks(upper(x.team)+(x.s?' · SEASON '+x.s:' · BY THE END OF SEASON '+x.by))})]),h('b','mch-state mch-state--'+x.state,{text:STATE_WORD[x.state]||''})]);
}))],'mch-rec');
};


function wait(ms){return new Promise(function(r){setTimeout(r,ms);});}
function setupDraft(){var S=X.state();return S&&S.data&&S.data.__draft?S.data.__draft:null;}
function qa(state,id){
var F=TC.ManagerFlow,Ch=C(),M=TC.Manager;
if(!F||typeof F._qa!=='function'|| !Ch)return Promise.resolve('SKIP: no flow');
id=id||'giant';
if(state==='setup'||state==='list'||state==='picked'||state==='step3'){

var nat=id==='rsa'?'RSA':null;
if(id==='rsa')id='giant';
return F._qa('setup').then(function(r){
if(/^SKIP|^ERROR/.test(String(r)))return r;
var dr=setupDraft();
if(!dr)return'ERROR: no draft';
dr.step=state==='step3'?3:2;dr.start=state==='setup'?'climb':'chal';dr.chal=state==='picked'||state==='step3'?id:null;dr.team=null;
if(nat)dr.nation=nat;
else if(dr.nation&&Ch.get(id)&& !Ch.ok(Ch.get(id),dr.nation).ok)dr.nation='NAM';
if(state==='step3'){dr.team=MUI.chalTeam(dr,M.jobsFor(dr.nation,'m'));}
X.refresh();
return wait(600).then(function(){
if(state==='list'){MUI.chalOpen(dr,X.refresh);return wait(700).then(function(){return document.querySelector('.mch-list')?'the list':'ERROR: no list';});}
if(state==='setup')return document.querySelector('.mch-row')?'the row':'ERROR: no row';
if(state==='step3')return document.querySelector('.mg-setup-sum, .mg-contract')?'step 3':'ERROR: no summary';
return document.querySelector('.mch-picked')?'the picked card':'ERROR: no card';
});
});
}
return F._qa('hub').then(function(r){
if(/^SKIP|^ERROR/.test(String(r)))return r;
var m=F.mgr();
if(!m)return'ERROR: no career';
try{if(TC.ManagerTour)TC.ManagerTour.skipAll();}catch(e){}
var p=m.posts[0],ch=Ch.get(id);
if(!p|| !ch)return'ERROR: no post';

m.chal={v:1,id:ch.id,title:ch.title,goal:JSON.parse(JSON.stringify(ch.goal)),text:Ch._t.goalText(ch.goal),ref:p.ref,team:p.name,s0:m.season,n:0,won:null,lost:null,seen:{end:1}};
if(state==='met'){m.chal.won={s:m.season,w:9};m.chal.seen={};}
if(state==='missed'){m.chal.lost={s:m.season,w:9,why:'time'};m.chal.seen={};}
if(state==='record')m.chal.won={s:m.season,w:9};
MUI.dropToasts();
if(state==='letter'){MUI.show('letter',{});return wait(900).then(function(){return document.querySelector('.mch-letter')?'the letter':'ERROR: no block';});}
if(state==='record'){X.open('career',{tab:'record'});return wait(1200).then(function(){var el=document.querySelector('.mch-rec');if(!el)return'ERROR: no card';try{el.scrollIntoView({block:'center'});}catch(e){}return'the record';});}
F.home();
return wait(state==='hub'?900:1800).then(function(){
if(state==='hub')return document.querySelector('.mch-hub')?'the hub line':'ERROR: no line';
return document.querySelector('.mg-moment--mch')?'the end card':'ERROR: no card';
});
});
}
TC.ManagerChallengeUI={_qa:qa};
})(window.TC=window.TC||{});
