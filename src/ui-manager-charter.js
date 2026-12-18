















(function(TC){
'use strict';
var MUI=TC.ManagerUI,X=MUI&&MUI.kit;
if(!X)return;
var h=X.h,upper=X.upper,str=X.str,num=X.num,arr=X.arr,K=X.K,icon=X.icon,safe=X.safe,mgr=X.mgr,marks=X.marks,plural=X.plural;
function CH(){return TC.ManagerCharter||null;}
var STATUS={on:['IN FORCE','on'],met:['MET','met'],broken:['BROKEN','broken'],waits:['SIGNED','waits'],left:['LEFT BEHIND','left']};
var END={broken:'BROKEN',set:'SET ASIDE',left:'LEFT BEHIND'};
var S={pick:null};

function span(a,b){return a===b?'S'+a:'S'+a+'-'+b;}
function cap(t){t=str(t);return t.charAt(0).toUpperCase()+t.slice(1);}
function save(){try{var f=X.FL();if(f&&typeof f.save==='function')f.save();else X.dirty();}catch(e){X.dirty();}}
function chip(st){var s=STATUS[st]||STATUS.on;return h('b','mgk-chip mgk-chip--'+s[1],{text:s[0]});}

function voices(m,V){
var out=[],n=null,f=null;


var C=CH(),inv=C&&C.BOARD?arr(C.BOARD.invite):[],signed= !!(V&&(V.cur||arr(V.log).length));
arr(m&&m.news).forEach(function(x){if(!n&&x&&x.k==='charter'&& !(signed&&inv.indexOf(x.t)>=0))n=x;});
arr(m&&m.feed&&m.feed.posts).forEach(function(x){if(!f&&x&& /^charter_/.test(String(x.k)))f=x;});
if(n)out.push(h('li','mgk-say mgk-say--board',null,[h('small',null,{text:'THE BOARD'}),h('p',null,{text:n.t})]));
if(f){
var V=(TC.ProFeed&&TC.ProFeed.VOICES)||(TC.ManagerData&&TC.ManagerData.VOICES)||{},v=V[f.h]||{};
out.push(h('li','mgk-say mgk-say--fans',{style:{'--vc':v.color||'#3FD0E8'}},[h('small',null,{text:upper(v.name||'THE FANS')}),h('p',null,{text:f.t})]));
}
return out.length?X.card('WHAT THEY SAY',null,[h('ul','mgk-says',null,out)],'mgk-card'):null;
}
function signBtn(m,V,cls){
if(!V|| !V.post)return null;
var c=V.cur,fresh= !c||c.status==='left',word=fresh?'SIGN A CHARTER':c.status==='broken'?'SIGN A NEW ONE':'CHANGE IT';
if(!V.can)return X.note('A charter is signed or changed only at a season\'s end.','mgk-shut '+(cls||''));

var b=K.btn((fresh||c.status==='broken'?'btn-primary':'btn-secondary')+' btn-block mgk-go '+(cls||''),[h('span',null,{text:word})],function(){sheet(V.ref);},{fid:'charter-sign',label:word==='CHANGE IT'?'Change the charter':word});
return fresh||c.status==='broken'?X.primary(b):b;
}

function curCard(m,V){
var c=V.cur;
if(!c){
return X.card('THE CHARTER',null,[h('b','mgk-name mgk-name--none',{text:'NONE SIGNED'}),
X.note('One rule for your club. Scored, never enforced.'),signBtn(m,V)],'mgk-card mgk-cur');
}
var kids=[h('b','mgk-name',{text:c.name}),h('p','mgk-rule',{text:c.rule})];
if(!c.here)kids.push(h('small','mgk-at',{text:upper(c.team)}));
if(c.status==='waits')kids.push(h('p','mgk-line mgk-line--waits',null,[icon('calendar'),h('b',null,{text:'COUNTS FROM SEASON '+c.s0})]));
kids.push(h('ul','mgk-tally',null,c.lines.map(function(l){
return h('li',l.ok===null?'is-plain':l.ok?'is-ok':'is-short',null,[h('small',null,{text:l.k}),h('b','num',{text:l.v})]);
})));
if(c.status==='met'||(c.met&&c.status!=='left'))kids.push(h('p','mgk-line mgk-line--met',null,[icon('trophy'),h('b',null,{text:'MET IN SEASON '+c.met+' · ON THE HONOURS BOARD'})]));
if(c.broke)kids.push(h('p','mgk-line mgk-line--broken',null,[icon('close'),h('span',null,[h('b',null,{text:'BROKEN '+(c.broke.after?'AFTER':'IN')+' SEASON '+c.broke.s}),h('small',null,{text:cap(c.broke.why)})])]));
if(c.status==='left')kids.push(h('p','mgk-line mgk-line--left',null,[icon('close'),h('b',null,{text:'YOU LEFT THE CLUB'})]));
kids.push(signBtn(m,V));
return X.card('THE CHARTER',chip(c.status),kids,'mgk-card mgk-cur mgk-cur--'+c.status);
}
function logCard(V){
if(!arr(V.log).length)return null;
return X.card('THE RECORD',h('span','num',{text:String(V.log.length)}),[h('ol','mgk-log',null,V.log.slice(0,12).map(function(e){
var kept=e.kept+' '+plural(e.kept,'SEASON')+' KEPT';
return h('li','mgk-logrow'+(e.met?' is-met':''),null,[e.met?icon('trophy','mgk-log-ic'):icon(e.end==='broken'?'close':'pen','mgk-log-ic'),
h('span','mgk-log-t',null,[h('b',null,{text:e.name}),h('small',null,{text:marks(span(e.s0,Math.max(e.s0,e.s1))+' · '+kept+(e.met?' · MET':'')+' · '+END[e.end])})])]);
}))],'mgk-card');
}


MUI.charterBody=function(m,p){
var C=CH(),V=C?safe(function(){return C.view(m,p&&p.ref);},null):null;
if(!V)return[K.empty('Something went wrong opening this screen. Go back and try again.','pen')];
return[curCard(m,V),voices(m,V),logCard(V)].filter(Boolean);
};
MUI.charterIn=function(){return!!CH();};


function sheet(ref){
var C=CH(),m=mgr();
if(!C|| !m)return;
var V=safe(function(){return C.view(m,ref);},null);
if(!V|| !V.post)return;
var cur=V.cur&&V.cur.status!=='broken'&&V.cur.status!=='left'?V.cur.id:null;
if(!S.pick||S.pick===cur)S.pick=null;
var foot=h('div','mgk-sheet-foot');
var draw=function(){
while(foot.firstChild)foot.removeChild(foot.firstChild);
var id=S.pick,D=id?C.CHARTERS[id]:null;
foot.appendChild(D?X.holdBtn('btn-primary btn-block mgk-sign',[h('span',null,{text:'SIGN · '+D.name})],function(el){
var r=safe(function(){return C.sign(m,id,V.ref);},null);
if(r&&r.ok){
S.pick=null;save();X.sfx&&X.sfx('ui_confirm');X.closeSheet(true);
X.toast({title:'CHARTER SIGNED',icon:'pen',text:D.name+'. '+D.rule+(r.s0>m.season?' It counts from season '+r.s0+'.':'')});
X.refresh();
}else{X.busyBtn(el,false);X.toast({text:r&&r.error==='window'?'A charter is signed only at a season\'s end.':'Couldn\u2019t sign that. Try again.'});}
},{fid:'charter-confirm',hint:'HOLD TO SIGN',busy:'SIGNING\u2026',label:'Sign '+D.name}):X.note('Pick one. The one in force is marked.','mgk-pickhint'));
};
var opts=C.IDS.map(function(id){
var D=C.CHARTERS[id],on=id===cur,sel=id===S.pick;
var el=K.tap('mgk-opt'+(on?' is-on':'')+(sel?' is-sel':''),{'data-fid':'charter-opt-'+id,'aria-pressed':sel?'true':'false','aria-label':D.name+'. '+D.rule+(on?' Signed.':'')},
[h('span','mgk-opt-t',null,[h('b',null,{text:D.name}),h('small',null,{text:D.rule})]),on?h('small','mgk-opt-on',{text:'SIGNED'}):icon(sel?'check':'next','mgk-opt-ic')],
function(){
if(on)return;
S.pick=id;
var all=el.parentNode?el.parentNode.children:[];
for(var i=0;i<all.length;i++){all[i].classList.toggle('is-sel',all[i]===el);all[i].setAttribute('aria-pressed',all[i]===el?'true':'false');}
draw();
});
return el;
});
draw();
var sub=V.next>V.season?'One at a time. Counts from season '+V.next+'.':'One at a time. Scored, never enforced.';
X.sheet(h('div','mgk-sheet',null,[X.sheetTitle('SIGN A CHARTER',sub),h('div','mgk-opts',{'data-scroll':'mgk-opts',role:'list'},opts),foot]),
{label:'Sign a charter',key:'charter',cls:'mgk-sheet-card'});
}


var VERDICT={kept:['KEPT','on'],met:['MET','met'],broken:['BROKEN','broken'],left:['LEFT BEHIND','left'],waits:['SIGNED','waits']};

MUI.charterReviewCard=function(m,r){
var C=CH();
if(!C|| !m)return null;
var V=safe(function(){return C.view(m);},null);
if(!V|| !V.post)return null;
var res=r&&r.charter,kids=[],vd=res?VERDICT[res.verdict]:null;
var c=V.cur;
if(res&&res.verdict!=='waits'&&(!c||c.id===res.id)){
kids.push(h('div','mgk-rev-top',null,[h('b','mgk-name',{text:res.name}),vd?h('b','mgk-chip mgk-chip--'+vd[1],{text:vd[0]}):null]));
if(res.verdict==='broken'&&res.why)kids.push(h('p','mgk-line mgk-line--broken',null,[icon('close'),h('small',null,{text:cap(res.why)})]));
else if(res.verdict==='met')kids.push(h('p','mgk-line mgk-line--met',null,[icon('trophy'),h('b',null,{text:'ON THE HONOURS BOARD'})]));
else if(res.verdict==='kept')kids.push(h('p','mgk-line',null,[icon('check'),h('b',null,{text:res.kept+' '+plural(res.kept,'SEASON')+' KEPT'+(res.met?'':' OF '+C.TERM)})]));
}else if(c){
kids.push(h('div','mgk-rev-top',null,[h('b','mgk-name',{text:c.name}),chip(c.status)]));
kids.push(h('p','mgk-rule',{text:c.rule}));
if(c.status==='waits')kids.push(h('p','mgk-line mgk-line--waits',null,[icon('calendar'),h('b',null,{text:'COUNTS FROM SEASON '+c.s0})]));
}else kids.push(h('b','mgk-name mgk-name--none',{text:'NONE SIGNED'}));
kids.push(signBtn(m,V));
return X.card('THE CHARTER',null,kids,'mgk-card mgk-rev');
};

MUI.charterBanners=function(m,ref){
var C=CH(),B=C&&m?safe(function(){return C.banners(m,ref);},[]):[];
if(!B.length)return null;
return h('div','mgk-banners',null,B.map(function(b){
return h('div','mgk-banner',{'data-fid':'charter-banner-'+b.id},[h('small',null,{text:'CHARTER KEPT'}),h('b',null,{text:b.name}),h('small','mgk-banner-s num',{text:'SEASONS '+b.from+'-'+b.to})]);
}));
};

MUI.charterSignNote=function(m){
var C=CH(),n=C&&m?safe(function(){return C.note(m,'signings');},null):null;
if(!n)return null;
return h('p','mg-note mgk-signnote',null,[icon('pen'),h('span',null,[h('b',null,{text:'YOUR CHARTER · '+n.name}),h('span',null,{text:n.rule})])]);
};


function wait(ms){return new Promise(function(r){setTimeout(r,ms);});}

function qa(state){
var F=TC.ManagerFlow,C=CH();
if(!F||typeof F._qa!=='function'|| !C)return Promise.resolve('SKIP: no manager flow');
var pre=state==='review'?F._qa('review'):state==='honours'?F._qa('hub'):F._qa('hub');
return Promise.resolve(pre).then(function(r0){
if(/^SKIP/.test(String(r0)))return r0;
var m=mgr(),p=m?C.postOf(m):null;
if(!m|| !p)return'SKIP: no club';
var cc=C.of(m);
var put=function(o){cc.c=o;cc.t={s:m.season,ref:p.ref,m:9,sp:9,hg:4,si:1,old:0,lo:0,out:0};};
if(state==='club-charter-none'){cc.c=null;cc.t=null;cc.log=[];}
else if(state==='club-charter'||state==='sheet'||state==='signings')put({id:state==='signings'?'long':'home',ref:p.ref,at:m.season,s0:m.season,kept:1,met:0,broke:null,last:null});
else if(state==='club-charter-broken'){
put({id:'spin',ref:p.ref,at:m.season,s0:m.season,kept:0,met:0,broke:{s:m.season,why:'one spinner or none in the XI against Kwazulu-Natal Hammerheads Of The Indian Ocean.'},last:null});
cc.log=[{id:'family',ref:p.ref,s0:1,s1:1,kept:0,met:0,end:'set',why:''}];
cc.t.sp=8;
}else if(state==='club-charter-met'||state==='honours'||state==='review'){
put({id:'home',ref:p.ref,at:1,s0:1,kept:4,met:3,broke:null,last:null});
cc.t.hg=7;
cc.log=[{id:'build',ref:p.ref,s0:1,s1:3,kept:3,met:2,end:'set',why:''},{id:'under',ref:p.ref,s0:4,s1:4,kept:0,met:0,end:'broken',why:'no side the pundits rated higher finished below you.'}];
}
if(state==='club-charter-broken'||state==='club-charter-met'){
try{
var X0=TC.Manager._x,met=state==='club-charter-met';
X0.news(m,'charter',met?C.BOARD.met[0].replace('{name}','HOME-GROWN'):C.BOARD.broken[0].replace('{name}','SPIN CLUB').replace('{why}','One spinner or none in the XI.'));
X0.feedPost(m,met?'charter_met':'charter_broken',{name:met?'HOME-GROWN':'SPIN CLUB',team:p.name||'the club',n:met?4:1});
}catch(e){}
}
save();
if(/^club-charter/.test(state)){X.show('club',{tab:'charter'});return wait(400).then(function(){return'charter '+state;});}
if(state==='sheet'){X.show('club',{tab:'charter'});return wait(300).then(function(){S.pick='spin';sheet(p.ref);return wait(400);}).then(function(){return'charter sheet';});}
if(state==='signings'){X.show('signings',{});return wait(400).then(function(){return'charter signings';});}
if(state==='review'){

try{MUI.stage.clear();}catch(e){}
if(m.review)m.review.charter={id:'home',name:'HOME-GROWN',verdict:'met',kept:4,met:3};
X.show('review',{review:m.review});return wait(400).then(function(){var c=document.querySelector('.mgk-rev');if(c)c.scrollIntoView({block:'center'});return wait(300);}).then(function(){return'charter review';});}
if(state==='honours'){if(MUI.historyOpen)MUI.historyOpen(p.ref,'board');return wait(500).then(function(){return'charter honours';});}
return'SKIP: unknown state '+state;
});
}
TC.ManagerCharterUI={sheet:sheet,_qa:qa,_state:S};
})(window.TC=window.TC||{});
