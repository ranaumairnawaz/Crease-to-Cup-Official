
















(function(TC){
'use strict';
var MUI=TC.ManagerUI,X=MUI&&MUI.kit;
if(!X)return;
var h=X.h,upper=X.upper,str=X.str,num=X.num,isNum=X.isNum,arr=X.arr,clamp=X.clamp,K=X.K,icon=X.icon,
act=X.act,safe=X.safe,M=X.M,mgr=X.mgr,money=X.money,plural=X.plural,marks=X.marks;
var KIND_WORD={club:'CLUB',domestic:'PROVINCE',franchise:'FRANCHISE',national:'NATIONAL'};
var REASON={sacked:'THE COACH WAS SACKED',retired:'THE COACH RETIRED',poached:'THE COACH WAS POACHED',resigned:'THE COACH RESIGNED'};
var CHANCE={GOOD:'good',OUTSIDE:'outside','LONG SHOT':'long'};
var PROMISE={title:'A TITLE',academy:'AN ACADEMY DEBUT',finance:'THE FUND KEPT'};
var VERDICT={keep:'KEPT ON',extend:'EXTENDED',warning:'WARNED',sacked:'SACKED'};
function has(name){var m=M();return!!(m&&typeof m[name]==='function');}
function L(){var m=M();return m&&m.legacy?m.legacy:null;}
function boardOf(m,ref){return safe(function(){return M().board(m,ref);},null);}
function chanceChip(c){return h('span','mgc-chance mgc-chance--'+(CHANCE[c]||'long'),{text:c||'LONG SHOT'});}

function kindChip(k,div,divFc){return h('span','mgc-kind',{text:div?(divFc&&divFc!==div?'T20 DIV '+div+' · 4-DAY DIV '+divFc:'DIVISION '+div):KIND_WORD[k]||upper(k||'')});}
function err(map,e,fall){X.toast({text:(map||{})[e]||fall||'Couldn\u2019t complete that. Try again.'});}


var TABS=[{id:'jobs',label:'JOBS'},{id:'market',label:'MARKET'},{id:'record',label:'RECORD'},{id:'history',label:'HISTORY'}];
MUI.define('career',function(d){
var m=mgr(),S=X.state(),ui=S.ui.career||(S.ui.career={tab:'jobs'});
if(d.tab){ui.tab=d.tab;d.tab=null;}
if(!m)return X.panel({title:'MY CAREER',body:[K.empty('No career is loaded.','board')]});
var tabs=K.segmented(TABS,ui.tab,function(t){ui.tab=t;X.refresh();},'Career','pui-tabs');
var body=ui.tab==='market'?marketBody(m,ui):ui.tab==='record'?recordBody(m):ui.tab==='history'?historyBody(m,d,ui):jobsBody(m);

var n=ui.tab==='market'?(ui.msub==='coaches'||ui.msub==='wire'?2:3):ui.tab==='record'?3:ui.tab==='history'?4:0;
return X.panel({title:'MY CAREER',cls:'mgc-panel panel--wide',sub:[tabs],body:n?null:body,cols:n?{a:body.slice(0,n),b:body.slice(n)}:null,scrollKey:'career-'+ui.tab});
},'My career');


function jobsBody(m){
var ps=X.postsOf(m);
if(!ps.length)return[K.empty('Between jobs. THE MARKET has the vacancies.','board'),
X.primary(K.btn('btn-primary btn-block',[h('span',null,{text:'THE MARKET'}),icon('next')],function(){X.state().ui.career.tab='market';X.refresh();},{fid:'jobs-market'}))];
var cards=ps.map(function(p){
var b=boardOf(m,p.ref)||{},t=X.teamOf(p.ref),auto=b.auto!==undefined? !!b.auto: !!p.auto,conf=num(b.confidence,50),att=b.attention||null;
var autoB=K.tap('mgc-auto'+(auto?' is-on':''),{role:'switch','aria-checked':auto?'true':'false','data-fid':'auto-'+String(p.ref).replace(/[^a-z0-9]/gi,'-')},[
h('span','mgc-auto-t',null,[h('b',null,{text:'AUTO'}),h('small',null,{text:auto?'THE ASSISTANT RUNS IT':'YOU RUN IT'})]),h('i','mgc-auto-k')
],function(){act('setAuto',p.ref,!auto);});
var resignB=K.confirmBtn('btn-ghost btn-sm mgc-resign','RESIGN','TAP AGAIN: RESIGN',function(){act('resign',p.ref);},{fid:'resign-'+String(p.ref).replace(/[^a-z0-9]/gi,'-')});
return h('section','mg-card mgc-job',{style:{'--kit':(t.kit&&t.kit.shirt)||'#1E3563'}},[
h('div','mgc-job-top',null,[X.crestOf(p.ref,'mgc-job-badge'),h('span','mgc-job-id',null,[h('b',null,{text:upper(t.name||p.name||'')}),
h('small',null,{text:marks((X.POST_JOB[p.kind]||'COACH')+' · UNTIL SEASON '+num(b.until||p.until,0)+(p.record&&num(p.record.m,0)?' · W'+num(p.record.w,0)+' L'+num(p.record.l,0):''))})])]),
h('div','mg-tc-board',null,[h('small',null,{text:'BOARD'}),X.meter(conf/100,'mg-conf mg-conf--'+(conf<35?'low':conf>=70?'high':'mid'),'Board confidence '+Math.round(conf)),
h('b','num',{text:String(Math.round(conf))})]),
b.vote&&b.vote.season===m.season&& !b.vote.done?X.note('THE VOTE OF CONFIDENCE: two wins in the next '+num(b.vote.left,0)+'. So far: '+num(b.vote.pts,0)+'.','mg-note--warn'):null,
att&&num(att.cost,0)?X.note('Your other '+(num(att.jobs,1)===1?'job costs':'jobs cost')+' this board '+(Math.round(num(att.cost,0)*10)/10)+' confidence at the season\'s end.','mg-note--quiet'):null,
autoB,
auto?X.note('The assistant picks the XI, the plans and the academy; its matches are simmed as they come. Half the attention cost.'):null,
resignB
]);
});

return[X.note(ps.length>1?'Three jobs at most: your own side, a franchise and your country. Every board at the season\'s end marks you down for the others; a job on AUTO costs half.':'Your job. THE MARKET has the others: three at most, your own side, a franchise and your country.')].concat(cards);
}


function marketBody(m,ui){
var J=has('jobs')?safe(function(){return M().jobs(m);},null):null;
if(!J)return[K.empty('The market is closed today.','board')];
var sub=ui.msub||'vac';
var tier={LOCAL:'local',NATIONAL:'national',GLOBAL:'global'}[J.repTier]||'local';
var head=h('div','mgc-rep mgc-rep--'+tier,null,[h('span','mgc-rep-t',null,[h('small',null,{text:'YOUR REPUTATION'}),h('b',null,{text:J.repTier})]),
X.meter(num(J.rep,0)/100,'mgc-rep-m','Reputation '+Math.round(num(J.rep,0))),h('b','num mgc-rep-n',{text:String(Math.round(num(J.rep,0)))})]);
var seg=K.segmented([{id:'vac',label:'VACANCIES'},{id:'coaches',label:'COACHES'},{id:'wire',label:'THE WIRE'}],sub,function(v){ui.msub=v;X.refresh();},'Market','mgc-subseg');
var out=[head,seg];
if(sub==='coaches'){
out.push(X.card('EVERY SIDE\'S COACH',h('span','num',{text:String(arr(J.coaches).length)}),[h('ol','mg-rows',null,arr(J.coaches).map(function(c){
return h('li','mgc-coach',null,[h('span','mg-prow-txt',null,[h('b','tc-fit mg-prow-n',null,X.nameEl('span',null,upper(c.name))),
h('small','mg-prow-m',{text:marks(upper(c.team||'')+' · '+(KIND_WORD[c.kind]||'')+(isNum(c.age)?' · AGE '+c.age:''))})]),
h('span','mgc-coach-r',null,[h('b','num',{text:'W'+num(c.w,0)+' L'+num(c.l,0)}),h('small',null,{text:upper(c.style||'')+' · '+num(c.seasons,0)+' '+plural(num(c.seasons,0),'SEASON')})])]);
}))]));
return out;
}
if(sub==='wire'){
var WORD={sacked:'SACKED',retired:'RETIRED',poached:'POACHED',resigned:'RESIGNED',hired:'HIRED',appointed:'APPOINTED'};
out.push(arr(J.log).length?X.card('THE WIRE',null,[h('ol','mg-rows',null,arr(J.log).map(function(x){
return h('li','mgc-wire',null,[h('small','num',{text:num(x.week,0)>0?'S'+x.season+' · WK '+num(x.week,0):'PRE-SEASON '+x.season}),h('span',null,[h('b',null,{text:WORD[x.kind]||upper(x.kind||'')}),h('span',null,{text:' '+upper(x.name||'')+' · '+upper(x.team||'')})])]);
}))]):X.note('Nothing on the wire yet.'));
return out;
}
var vac=arr(J.vacancies);
out.push(X.note(vac.length?'The bar is the board\'s. Your reputation is yours. Over the bar, a shortlist is likely. Under it, a long shot. You can hold three jobs at once: your own side (a club or a province), a franchise and your country.':'No vacancies. Every chair is sat in. Give it a week.'));
out.push(h('ol','mgc-vacs',null,vac.map(function(v){return vacancyRow(m,v);})));
return out;
}
function vacancyRow(m,v){
var st=v.status,refId=String(v.ref).replace(/[^a-z0-9]/gi,'-');
var b=st==='interview'?K.btn('btn-primary btn-sm',[h('span',null,{text:'THE INTERVIEW'}),icon('next')],function(){X.show('interview',{ref:v.ref});},{fid:'vac-iv-'+refId})
:st==='offered'?K.btn('btn-primary btn-sm',[h('span',null,{text:'THE OFFER'}),icon('next')],function(){act('openOffer',v.ref);},{fid:'vac-of-'+refId})
:st==='rejected'?h('b','mgc-tag is-no',{text:'NOT THIS TIME'})
:v.held?h('b','mgc-tag',{text:'YOU HOLD ONE'})
:X.holdBtn('btn-secondary btn-sm',[h('span',null,{text:'APPLY'})],function(el){X.busyBtn(el,false);act('applyJob',v.ref);},{fid:'vac-apply-'+refId,hint:'HOLD TO APPLY',busy:'APPLYING\u2026',label:'Apply for '+v.team});
return h('li','mgc-vac',{style:{'--kit':(v.kit&&v.kit.shirt)||'#1E3563'}},[
h('div','mgc-vac-top',null,[X.crestOf(v.ref,'mgc-vac-badge'),h('span','mgc-vac-id',null,[h('b',null,{text:upper(v.team||'')}),h('small',null,[kindChip(v.kind,v.div,v.divFc),h('span',null,{text:' '+(REASON[v.reason]||'A VACANCY')+(v.was?' · '+upper(v.was):'')})])])]),
h('div','mgc-vac-mid',null,[chanceChip(v.chance),h('small',null,{text:marks((v.expect?upper(v.expect)+' · ':'')+'FUND '+money(v.fund)+(num(v.bar,0)>0?' · BAR '+num(v.bar,0):''))})]),
h('div','mgc-vac-act',null,[b])
]);
}


function recordBody(m){
var R=L()?safe(function(){return L().record(m);},null):null;
if(!R)return[K.empty('Something went wrong opening this screen. Go back and try again.','trophy')];
var dev=R.developed||{},hof=R.hallOfFame||{};
var prods=safe(function(){return M().dynasty.products(m);},[]);
var out=[
h('div','mg-rev-head mgc-rec-head',null,[X.fitName('mgc-rec-name',upper(R.name||'')),h('small',null,{text:marks(R.repTier+' · '+(num(R.seasons,0)>0?num(R.seasons,0)+' '+plural(num(R.seasons,0),'SEASON'):'THE FIRST SEASON'))})]),

h('div','mg-sumstrip mg-sumstrip--3',null,[X.kv('MATCHES',String(num(R.matches,0))),X.kv('RECORD','W'+num(R.w,0)+' L'+num(R.l,0)+(num(R.d,0)?' D'+num(R.d,0):'')+(num(R.t,0)?' T'+num(R.t,0):'')),
X.kv('WIN %',isNum(R.winPct)?String(R.winPct):'\u2013')]),
hofCard(hof),
typeof MUI.chalRecord==='function'?safe(function(){return MUI.chalRecord(m);},null):null,
X.card('TROPHIES',h('span','num',{text:String(arr(R.trophies).length)}),[arr(R.trophies).length?h('ul','mgc-trophies',null,arr(R.trophies).map(function(t){
return h('li',null,[icon('trophy'),h('span',null,[h('b',null,{text:upper(t.name||'')}),h('small',null,{text:marks('SEASON '+t.season+' · '+upper(t.teamName||''))})])]);
})):X.note('No trophies yet.')]),
X.card('PLAYERS DEVELOPED',h('span','num',{text:String(num(dev.n,0))}),[
h('div','mg-sumstrip mg-sumstrip--3',null,[X.kv('ACADEMY',String(num(dev.n,0))),X.kv('FIRST TEAM',String(num(dev.firstTeam,0))),X.kv('CAPPED',String(num(dev.internationals,0)))]),
arr(prods).length?h('ol','mg-rows',null,arr(prods).slice(0,12).map(function(p){
var tag=p.cap?'CAPPED':p.debut?'DEBUT':p.promoted?'PROMOTED':'ACADEMY';
return h('li','mgc-prod',null,[h('span','mg-prow-txt',null,[h('b','tc-fit mg-prow-n',null,X.nameEl('span',null,upper(p.name))),
h('small','mg-prow-m',{text:marks(upper(p.fromName||'')+' · JOINED S'+p.joined+(p.team?' · NOW '+upper(p.team):'')+(p.retired?' · RETIRED':''))})]),
h('b','mgc-tag'+(p.cap?' is-cap':''),{text:tag})]);
})):X.note('No academy products yet. THE ACADEMY is where they start.')
]),
seasonsCard(R),
arr(R.milestones).length?X.card('MILESTONES',null,[h('ol','mgc-miles',null,arr(R.milestones).slice(0,12).map(function(x){return h('li',null,[h('small','num',{text:'S'+x.s}),h('span',null,{text:x.t||''})]);}))]):null
];
return out;
}
function hofCard(hof){
if(hof.inducted){
return X.card('THE MANAGER HALL OF FAME',h('b','mg-verdict mg-verdict--extend',{text:'INDUCTED'}),[X.note('Inducted in season '+hof.season+'.')],'mgc-hof is-in');
}
var crit=arr(hof.criteria);
return X.card('THE MANAGER HALL OF FAME',null,[X.note('Any one of these gets you in.'),
h('ul','mgc-crit',null,crit.map(function(c){
var frac=num(c.need,0)?clamp(num(c.have,0)/num(c.need,1),0,1):0;
return h('li',null,[h('span','mgc-crit-t',null,[h('b',null,{text:upper(c.text||c.id)}),h('small','num',{text:num(c.have,0)+' / '+num(c.need,0)})]),X.meter(frac,'mgc-crit-m',c.text)]);
}))],'mgc-hof');
}
function seasonsCard(R){
var rows=arr(R.timeline).slice().reverse();
if(!rows.length)return X.card('THE SEASONS',null,[X.note('The first season isn\u2019t over yet.')]);
return X.card('THE SEASONS',h('span','num',{text:String(rows.length)}),[h('ol','mgc-seasons',null,rows.slice(0,15).map(function(s){
return h('li',null,[h('b','mgc-season-n num',{text:'S'+s.s}),
h('span','mgc-season-t',null,arr(s.jobs).map(function(j){return h('small',null,{text:marks(upper(j.team||'')+' · '+(VERDICT[j.verdict]||upper(j.verdict||''))+(arr(j.finishes).length?' · '+upper(j.finishes[0]):''))});})
.concat(arr(s.trophies).map(function(t){return h('small','mgc-season-cup',null,[icon('trophy'),h('span',null,{text:upper(t)})]);})))]);
}))]);
}



function bestRow(label,fig,x,ref){
var f=x.f?X.fmtWord({format:x.f,level:X.teamOf(ref).level}):'';
return h('li','mgc-best',null,[h('span','mg-prow-txt',null,[h('b','tc-fit mg-prow-n',null,X.nameEl('span',null,upper(x.name||''))),
h('small','mg-prow-m',{text:marks('SEASON '+num(x.s,1)+(x.vs?' · v '+upper(x.vs):'')+(f?' · '+f:''))})]),
h('span','mgc-best-r',null,[h('b','num',{text:fig}),h('small',null,{text:label})])]);
}


function derbyBook(D){
if(!D|| !D.name)return null;
var W=X.MD().DERBY||{},R=W.rights||{},rt=D.rights,fam=arr(D.famous),n=arr(D.seasons).length,run=num(D.run,0);
var rec=function(r){return'W'+num(r.w,0)+' L'+num(r.l,0)+(num(r.d,0)?' D'+r.d:'')+(num(r.t,0)?' T'+r.t:'');};
var runText=run>=2?run+' DERBY WINS IN A ROW':run<= -2?(-run)+' DERBY DEFEATS IN A ROW':null;
var KW={final:'THE FINAL',big:'THE THRASHING',close:'THE CLOSE ONE'};
return X.card(upper(D.name),rt?h('b','mg-verdict mg-verdict--'+(rt.who==='yours'?'extend':rt.who==='theirs'?'sacked':'keep'),{text:R[rt.who]||upper(rt.who)}):null,[
h('p','mgc-dby-opp',null,[h('small',null,{text:'THE RIVAL '}),h('b',null,{text:upper(D.team||'')})]),
h('div','mg-sumstrip mg-sumstrip--3',null,[X.kv('UNDER YOU',num(D.played,0)?rec(D):'\u2014'),X.kv('ALL TIME',rec(D.all||{})),X.kv('SEASONS OWNED',String(n))]),
runText?h('p','mgc-dby-run'+(run<0?' is-down':''),{text:runText+(D.best>=3&&run>0&&run<D.best?' · THE BEST: '+D.best:'')}):null,
fam.length?h('ol','mg-rows mgc-dby-fam',null,fam.map(function(f){
return h('li','mgc-best',null,[h('span','mg-prow-txt',null,[h('b','mg-prow-n',{text:KW[f.k]||'A FAMOUS WIN'}),h('small','mg-prow-m num',{text:marks('SEASON '+num(f.s,1)+(f.sc?' · '+f.sc:''))})]),
h('span','mgc-best-r',null,[h('small',null,{text:'WON BY'}),h('b',null,{text:upper(f.m||'')})])]);
})):X.note(num(D.played,0)?'No famous days yet.':'No derby under you yet.','mg-note--quiet'),
D.coach?h('p','mgc-dby-coach',null,[h('small',null,{text:'THEIR COACH '}),X.nameEl('b',null,upper(D.coach.name)),h('span',null,{text:' · '+D.coach.personaName})]):null
],'mg-card--derby mgc-dby');
}
function historyBody(m,d,ui){
var refs=[],seen={};
X.postsOf(m).forEach(function(p){if(!seen[p.ref]){seen[p.ref]=1;refs.push({ref:p.ref,name:p.name});}});
var R=L()?safe(function(){return L().record(m);},null):null;
if(R)arr(R.jobs).forEach(function(j){if(j.ref&& !seen[j.ref]){seen[j.ref]=1;refs.push({ref:j.ref,name:j.team});}});
if(!refs.length)return[K.empty('No sides yet. History starts with a first match.','trophy')];
if(!ui.hist|| !seen[ui.hist])ui.hist=refs[0].ref;
var chips=refs.length>1?K.chipRow(refs.map(function(r){return{id:r.ref,label:upper(X.teamOf(r.ref).shortName||r.name||'')};}),ui.hist,function(v){ui.hist=v;X.refresh();},'Side'):null;
var H=L()?safe(function(){return L().history(m,ui.hist);},null):null;
if(!H)return[chips,K.empty('No matches with this side yet.','trophy')];
var rec=H.records||{},hn=arr(H.seasons).length,hm=num(H.m,0);
var hpct=hm?Math.round((num(H.w,0)+0.5*(num(H.d,0)+num(H.t,0)))*1000/hm)/10:null;
var nm=function(r){return X.nameEl('b',null,upper(r.short||r.name||''));};


var namer=function(rows){
var by={},first=function(r){return str(r.name).trim().split(/\s+/)[0]||'';};
arr(rows).forEach(function(r){var s=upper(r.short||r.name||'');(by[s]=by[s]||[]).push(r);});
return function(r){
var s=upper(r.short||r.name||''),g=by[s]||[],f=first(r);
if(g.length<2|| !r.short|| !f||upper(f)===s)return X.nameEl('b',null,s);
var ini=upper(f.charAt(0)),clash=g.some(function(o){return o.id!==r.id&&upper(first(o).charAt(0))===ini;});
return X.nameEl('b',null,(clash?upper(f):ini+'.')+' '+s);
};
};
var nmR=namer(rec.runs),nmW=namer(rec.wkts),nmC=namer(H.captains);
return[chips,
h('div','mg-rev-head',null,[h('b',null,{text:upper(H.team||'')}),h('small',null,{text:marks('UNDER YOU · '+(hn>0?hn+' '+plural(hn,'SEASON'):'THE FIRST SEASON'))}),

H.stand?h('small','mgc-hist-stand',null,[icon('star'),h('span',null,{text:upper(H.stand.name)+' · SINCE SEASON '+num(H.stand.s,1)})]):null,
H.fansWord||num(H.ups,0)||num(H.downs,0)?h('small','mgc-hist-fans',{text:marks((H.fansWord?'THE FANS: '+H.fansWord:'')+(num(H.ups,0)?' · PROMOTED '+H.ups+(H.ups===1?' TIME':' TIMES'):'')+(num(H.downs,0)?' · RELEGATED '+H.downs+(H.downs===1?' TIME':' TIMES'):'')).replace(/^ · /,'')}):null]),
h('div','mg-sumstrip mg-sumstrip--3',null,[X.kv('MATCHES',String(hm)),X.kv('RECORD','W'+num(H.w,0)+' L'+num(H.l,0)+(num(H.d,0)?' D'+num(H.d,0):'')+(num(H.t,0)?' T'+num(H.t,0):'')),
X.kv('WIN %',hpct===null?'\u2013':String(hpct))]),
X.card('THE HONOURS BOARD',null,[arr(H.honours).length?h('ul','mgc-trophies',null,arr(H.honours).map(function(x){return h('li',null,[icon('trophy'),h('span',null,[h('b',null,{text:upper(x.name||'')}),h('small',null,{text:'SEASON '+x.season})])]);})):X.note('No names on the board yet.'),

MUI.historyOpen?h('div','mgh-links',null,[K.btn('btn-secondary btn-sm',[icon('timeline'),h('span',null,{text:'THE CLUB\'S HISTORY'})],function(){MUI.historyOpen(ui.hist,'history');},{fid:'hist-full'}),
K.btn('btn-secondary btn-sm',[icon('trophy'),h('span',null,{text:'HUNDREDS & FIVE-FORS'})],function(){MUI.historyOpen(ui.hist,'board');},{fid:'hist-board'})]):null]),
arr(rec.runs).length?X.card('MOST RUNS',null,[K.table([{t:'BATTER',v:nmR},{t:'RUNS',v:function(r){return String(r.runs);}},{t:'AVG',v:function(r){return isNum(r.avg)?String(r.avg):'\u2013';}},{t:'HS',v:function(r){return String(r.hs);}}],arr(rec.runs),{compact:true,key:'h-runs',label:'Most runs'})]):null,
arr(rec.wkts).length?X.card('MOST WICKETS',null,[K.table([{t:'BOWLER',v:nmW},{t:'W',v:function(r){return String(r.wkts);}},{t:'AVG',v:function(r){return isNum(r.avg)?String(r.avg):'\u2013';}},{t:'BEST',v:function(r){return String(r.best);}}],arr(rec.wkts),{compact:true,key:'h-wkts',label:'Most wickets'})]):null,

rec.hs||rec.best?X.card('BEST IN A MATCH',null,[h('ol','mg-rows',null,[
rec.hs?bestRow('HIGHEST SCORE',num(rec.hs.runs,0)+(rec.hs.no?'*':''),rec.hs,ui.hist):null,
rec.best?bestRow('BEST FIGURES',num(rec.best.w,0)+'/'+num(rec.best.r,0),rec.best,ui.hist):null])]):null,
arr(H.legends).length?X.card('LEGENDS',null,[h('ol','mg-rows',null,arr(H.legends).map(function(x){return h('li','mgc-legend',null,[nm(x),h('small','num',{text:(x.runs?x.runs+' '+plural(x.runs,'RUN'):'')+(x.runs&&x.wkts?' · ':'')+(x.wkts?x.wkts+' WKTS':'')})]);}))]):null,
arr(H.captains).length?X.card('CAPTAINS',null,[h('ol','mg-rows',null,arr(H.captains).map(function(x){return h('li','mgc-legend',null,[nmC(x),h('small','num',{text:x.matches+' MATCHES'})]);}))]):null,
derbyBook(H.derby),
typeof MUI.rivalCareer==='function'?safe(function(){return MUI.rivalCareer(m);},null):null,
arr(H.rivalries).length?X.card('THE RIVALS',H.derby&& !H.derby.name?h('small',null,{text:'THE DERBY: '+upper(H.derby.team||'')}):null,[h('ol','mg-rows',null,arr(H.rivalries).slice(0,8).map(function(r){
return h('li','mgc-rival',null,[h('b',null,{text:upper(r.team||'')}),h('small','num',{text:'W'+r.w+' L'+r.l+(r.d?' D'+r.d:'')+(r.t?' T'+r.t:'')})]);
}))],'mgc-card--rivals'):null
];
}


MUI.define('interview',function(d){
var m=mgr(),I=m&&has('interview')?safe(function(){return M().interview(m,d.ref);},null):null;
if(!I)return X.panel({title:'THE INTERVIEW',body:[K.empty('Something went wrong opening this screen. Go back and try again.','board')]});
var qs=arr(I.questions),next=null;
qs.forEach(function(q){if(next===null&&q.answered===null)next=q;});
var body=[h('div','mgc-iv-head',null,[X.crestOf(d.ref,'mgc-iv-badge'),h('span',null,[h('b',null,{text:upper(I.team||'')}),h('small',null,[h('span',null,{text:'CHAIRMAN '}),X.nameEl('span',null,upper(I.chairman||''))])])])];

qs.forEach(function(q){if(q.answered!==null)body.push(h('div','mgc-iv-done',null,[h('small',null,{text:'Q'+(q.i+1)+' · '+q.q}),h('p',null,{text:'"'+(q.answers[q.answered]||'')+'"'})]));});
var foot=null;
if(I.state==='interview'&&next){
body.push(h('section','mg-card mgc-iv-q',null,[h('small','mgc-iv-n',{text:'QUESTION '+(next.i+1)+' OF '+qs.length}),h('p','mgc-iv-qt',{text:next.q}),
h('ol','mgc-iv-as',null,next.answers.map(function(a,k){
return h('li',null,K.tap('mgc-iv-a',{'data-fid':'iv-a-'+k,'aria-label':a},[h('span',null,{text:'"'+a+'"'})],function(){act('answerJob',d.ref,next.i,k);}));
}))]));
}else if(I.state==='offered'){
body.push(X.note('They would like you. The terms are on the table.'));
foot=[X.primary(K.btn('btn-primary btn-block',[h('span',null,{text:'THE OFFER'}),icon('next')],function(){act('openOffer',d.ref);},{fid:'iv-offer'}))];
}else{
body.push(h('p','mgc-iv-verdict',{text:I.verdict||'They went another way.'}));
foot=[X.primary(K.btn('btn-primary btn-block',[h('span',null,{text:'BACK TO THE MARKET'}),icon('next')],function(){X.show('career',{tab:'market'},{root:true});},{fid:'iv-back'}))];
}

var nIv=body.length-1;
var scr=X.panel({title:'THE INTERVIEW',cls:'mgc-panel mgc-panel--iv panel--wide',cols:{a:body.slice(0,nIv),b:body.slice(nIv)},foot:foot,scrollKey:'iv-'+d.ref});
scr.__back=function(){X.show('career',{tab:'market'},{root:true});return true;};
return scr;
},'The interview');


MUI.define('offer',function(d){
var m=mgr(),o=null;
arr(m&&m.offers).forEach(function(x){if(x.id===d.id||(d.ref&&x.ref===d.ref))o=x;});
if(!o)return X.panel({title:'THE OFFER',body:[K.empty('The offer is off the table.','contract')],foot:[K.btn('btn-primary btn-block','THE MARKET',function(){X.show('career',{tab:'market'},{root:true});},{fid:'of-none'})]});
var t=X.teamOf(o.ref),asks=num(o.asks,0),along=X.offerAlong?X.offerAlong(m,o):null;


var wants=has('offerWants')?safe(function(){return M().offerWants(m,o);},null):null;
var wantCard= !wants?null:X.card('WHAT THEY WANT',null,[
wants.objectives.length?h('ul','mgc-proms mgc-wants',null,wants.objectives.map(function(t){return h('li',null,[icon('pin'),h('span',null,{text:t})]);})):null,
wants.rank?h('p','mgc-want-row num',null,[h('small',null,{text:'ON PAPER'}),h('b',null,{text:(X.ordinalUp?X.ordinalUp(wants.rank):String(wants.rank))+' OF '+wants.of}),
wants.comp?h('span',null,{text:upper(wants.comp)}):null]):null,
wants.reason?h('p','mgc-want-row',null,[h('small',null,{text:'THE JOB IS FREE'}),h('b',null,{text:(REASON[wants.reason]||'A VACANCY')+(wants.was?' · '+upper(wants.was):'')})]):null,
wants.objectives.length?X.note('The board will judge you on these. They are set from today\'s squads.','mg-note--quiet'):null,

wants.books?h('p','mgc-want-row num',null,[h('small',null,{text:'THE BOOKS'}),h('b',null,{text:'WAGES '+wants.books.wagesText+' · SPONSOR '+wants.books.sponsorText+' A SEASON'})]):null,
wants.books&&wants.books.red?X.note('The wage bill is more than the sponsor and the fund can pay. The bank would start in the red, and the board loses patience while it is.','mg-note--warn'):null,
wants.others?X.note('You would keep '+wants.others.names.join(' and ')+'. Every other job you hold costs this board '+wants.others.costEach+' confidence at the season\'s end ('+wants.others.cost+' in all). A job on AUTO costs half.','mg-note--warn'):null
]);
var askB=function(id,label){return K.btn('btn-secondary btn-sm mgc-ask',label,function(){act('negotiate',o.id,id);},{fid:'ask-'+id,disabled: !o.market,onDisabled:function(){X.toast({text:'These terms are the board\'s last word.'});}});};

var body=[
h('div','mgc-iv-head',null,[X.crestOf(o.ref,'mgc-iv-badge'),h('span',null,[h('b',null,{text:upper(o.team||t.name||'')}),h('small',null,{text:(X.POST_JOB[o.kind]||'COACH')+(along?' · '+along:'')})])]),
h('div','mg-sumstrip mg-sumstrip--3',null,[X.kv('SEASONS',String(num(o.length,1))),X.kv('SALARY',o.salaryText||money(o.salary)),X.kv('THE FUND',o.fundText||money(o.fund))]),
o.text&&o.text!=='QA'?h('p','mgc-offer-t',{text:'"'+o.text+'"'}):null,
wantCard,
arr(o.promises).length?X.card('WHAT YOU PROMISED',null,[h('ul','mgc-proms',null,arr(o.promises).map(function(p){return h('li',null,[icon('pin'),h('span',null,{text:(PROMISE[p]||upper(p))+': a first-season objective'})]);}))]):null,
d.line?h('p','mgc-neg-line',{text:d.line}):null,
o.market?X.card('ASK FOR MORE',h('small',null,{text:asks?asks+' '+plural(asks,'ASK')+' SO FAR':''}),[
X.note(asks?'Another ask can cool the board, or lose the offer altogether.':'Each ask is a chance: the board may agree, or cool on you.',asks?'mg-note--warn':''),
h('div','mgc-asks',null,[askB('length','A SEASON MORE'),askB('fund','A BIGGER FUND'),askB('salary','MORE SALARY')])]):null
];
var foot=[K.confirmBtn('btn-ghost','DECLINE','TAP AGAIN',function(){act('declineMarketOffer',o.id);},{fid:'of-no'}),
X.primary(K.btn('btn-primary',[h('span',null,{text:'ACCEPT'}),icon('contract')],function(){act('takeOffer',o.id);},{fid:'of-yes'}))];

var scr=X.panel({title:'THE OFFER',cls:'mgc-panel mgc-panel--offer panel--wide',cols:{a:body.slice(0,3),b:body.slice(3)},foot:foot,scrollKey:'of-'+o.id});
scr.__back=function(){X.show('career',{tab:'market'},{root:true});return true;};
return scr;
},'The offer');







var BTABS=[{id:'matches',label:'MATCHES'},{id:'players',label:'PLAYERS'},{id:'seasons',label:'SEASONS'},{id:'cards',label:'SCORECARDS'}];
var MLISTS=[['winsByRuns','BIGGEST WINS · RUNS'],['winsByWickets','BIGGEST WINS · WICKETS'],['closest','THE CLOSEST'],['highest','HIGHEST TOTALS'],
['lowest','LOWEST TOTALS'],['chases','THE BIGGEST CHASES'],['defences','THE SMALLEST DEFENCES'],['defeatsByRuns','HEAVIEST DEFEATS · RUNS'],
['defeatsByWickets','HEAVIEST DEFEATS · WICKETS']];
var WHY={record:'RECORD',final:'FINAL',first:'FIRST',milestone:'MILESTONE',academy:'ACADEMY'};
var LIST_WORD={winR:'BIGGEST WIN',winW:'BIGGEST WIN',lossR:'HEAVIEST DEFEAT',lossW:'HEAVIEST DEFEAT',close:'THE CLOSEST',hi:'HIGHEST TOTAL',lo:'LOWEST TOTAL',
chase:'BIGGEST CHASE',def:'SMALLEST DEFENCE',hs:'HIGHEST SCORE',bb:'BEST BOWLING',ps:'BEST PARTNERSHIP'};
function book(){var m=M();return m&&typeof m.book==='function'?m.book:null;}
function recText(r){return r?'W'+num(r.w,0)+' L'+num(r.l,0)+(num(r.d,0)?' D'+num(r.d,0):'')+(num(r.t,0)?' T'+num(r.t,0):''):'';}
function shortOf(p){return p?upper(p.short||p.name||''):'';}

function whereOf(r){return marks(['S'+num(r.season,1),upper(r.comp||'')+(r.stage?' '+upper(r.stage):'')].filter(Boolean).join(' · '));}

function recRow(m,r,fig,who){
return K.tap('mgb-row',{'data-fid':'bk-'+r.list+'-'+r.id,'aria-label':fig+(who?', '+who:'')+', v '+(r.opp||'')+'. Open the match'},[
h('span','mgb-what',null,[h('span','mgb-l1',null,[h('b','mgb-fig num',{text:marks(fig)}),who?h('b','tc-fit mgb-who',null,X.nameEl('span',null,who)):null]),
h('small','mgb-meta',{text:marks('v '+upper(r.opp||'')+' · '+whereOf(r))})]),
icon('next','mgb-go')],function(){openMatch(m,r.id);});
}

function totRow(id,name,fig,sub){
return K.tap('mgb-row mgb-row--tot',{'data-fid':'bk-p-'+id,'aria-label':name+', '+fig},[
h('span','mgb-what',null,[h('b','tc-fit mgb-who',null,X.nameEl('span',null,upper(name))),sub?h('small','mgb-meta',{text:marks(sub)}):null]),
h('b','mgb-fig mgb-fig--r num',{text:fig})],function(){X.playerCard(id);});
}
function bkCard(title,rows,right){return rows&&rows.length?X.card(marks(title),right||null,[h('div','mgb-rows',null,rows)],'mgb-card'):null;}

function openMatch(m,id){
var B=book(),ui=X.state().ui.book||{};
if(!B||typeof B.match!=='function'||ui.busy)return;
ui.busy=true;
B.match(m,id).then(function(x){
ui.busy=false;
if(!x){X.toast({text:'No record of that match.'});return;}
X.show('bookmatch',{x:x});
},function(){ui.busy=false;X.toast({text:'Couldn\u2019t open that match. Try again.'});});
}
MUI.define('mybook',function(d){
var m=mgr(),S=X.state(),ui=S.ui.book||(S.ui.book={tab:'matches',side:null,fmt:null});
if(d.tab){ui.tab=d.tab;d.tab=null;}
var B=m&&book()?safe(function(){return book()(m,{side:ui.side||undefined,fmt:ui.fmt||undefined});},null):null;
if(!B)return X.panel({title:'MY BOOK',body:[K.empty('Something went wrong opening this screen. Go back and try again.','list')]});
var tabs=K.segmented(BTABS,ui.tab,function(t){ui.tab=t;X.refresh();},'My book','pui-tabs pui-tabs--4 mgb-tabs');
var sides=arr(B.sides),fmts=arr(B.fmts),shown=B.scope?B.scope.fmt:null;
var filters=h('div','mgb-filters',null,[
sides.length>1?K.chipRow([{id:'all',label:'EVERY SIDE'}].concat(sides.map(function(s){return{id:s.ref,label:upper(s.short||s.team||'')};})),ui.side||'all',
function(v){ui.side=v==='all'?null:v;X.refresh();},'Side'):null,
fmts.length>1&&ui.tab!=='seasons'?K.chipRow(fmts.map(function(f){return{id:f.fmt,label:f.fmt==='TEST'?'MULTI-DAY':f.fmt};}),shown,
function(v){ui.fmt=v;X.refresh();},'Format'):null]);
var body=[filters];

if(MUI.historyOpen)body.push(h('div','mgh-links',null,[
K.btn('btn-secondary btn-sm',[icon('timeline'),h('span',null,{text:'HISTORY'})],function(){MUI.historyOpen(ui.side||null,'history');},{fid:'bk-history'}),
K.btn('btn-secondary btn-sm',[icon('trophy'),h('span',null,{text:'HONOURS BOARD'})],function(){MUI.historyOpen(ui.side||null,'board');},{fid:'bk-honours'})]));
if(B.from&&num(B.from.season,1)>1)body.push(X.note('The book opened in season '+B.from.season+'. Before that, only the totals made it in.','mg-note--quiet'));

var nHead=body.length;
if(!num(B.matchesInBook,0))body.push(K.empty(TC.Pron?TC.Pron.fill('Nothing in the book yet. Its first page is {boss.his} next match.',null,{}):'Nothing in the book yet. Its first page is his next match.','list'));
else body=body.concat(ui.tab==='players'?bookPlayers(m,B):ui.tab==='seasons'?bookSeasons(B):ui.tab==='cards'?bookCards(m,B,ui):bookMatches(m,B));
return X.panel({title:'MY BOOK',cls:'mgc-panel mgb-panel panel--wide',sub:[tabs],cols:{a:body.slice(0,nHead),b:body.slice(nHead)},scrollKey:'book-'+ui.tab});
},'My book');

function bookMatches(m,B){
var M0=B.matches||{},out=[],run=M0.run||null;
if(run&&(num(run.best,0)||num(run.current,0))){
out.push(h('div','mg-sumstrip mg-sumstrip--3',null,[X.kv('BEST RUN',num(run.best,0)+' '+plural(num(run.best,0),'WIN')),X.kv('NOW',num(run.current,0)+' '+plural(num(run.current,0),'WIN')),
X.kv('IN THE BOOK',String(num(B.matchesInBook,0)))]));
}
MLISTS.forEach(function(l){out.push(bkCard(l[1],arr(M0[l[0]]).map(function(r){return recRow(m,r,upper(r.text||''),null);})));});
return out;
}

function bookPlayers(m,B){
var P=B.players||{},f=B.scope&&B.scope.fmt?(B.scope.fmt==='TEST'?'MULTI-DAY':B.scope.fmt):'';
var out=[
bkCard('MOST RUNS',arr(P.runs).map(function(r){return totRow(r.id,r.name,String(r.runs),r.inns+' INNS · AVG '+(isNum(r.avg)?r.avg:'\u2013')+' · BEST '+(r.hs||'\u2013'));})),
bkCard('MOST WICKETS',arr(P.wkts).map(function(r){return totRow(r.id,r.name,String(r.wkts),'AVG '+(isNum(r.avg)?r.avg:'\u2013')+' · ECON '+(isNum(r.econ)?r.econ:'\u2013')+' · BEST '+(r.best||'\u2013'));})),
bkCard('MOST SIXES',arr(P.sixes).map(function(r){return totRow(r.id,r.name,String(r.sixes),num(r.runs,0)+' '+plural(num(r.runs,0),'RUN'));})),
bkCard('HUNDREDS',arr(P.hundreds).filter(function(r){return num(r.hundreds,0)>0;}).map(function(r){return totRow(r.id,r.name,String(r.hundreds),num(r.fifties,0)+' '+plural(num(r.fifties,0),'FIFTY','FIFTIES'));})),
bkCard('FIVE-FORS',arr(P.fiveFors).filter(function(r){return num(r.fiveFors,0)>0;}).map(function(r){return totRow(r.id,r.name,String(r.fiveFors),r.wkts+' WICKETS');})),
bkCard('HIGHEST SCORES · '+f,arr(P.highest).map(function(r){return recRow(m,r,upper(r.text||String(r.runs)),shortOf(r.player));})),
bkCard('BEST BOWLING · '+f,arr(P.bowling).map(function(r){return recRow(m,r,upper(r.text||''),shortOf(r.player));})),
bkCard('PARTNERSHIPS · '+f,arr(P.partnerships).map(function(r){return recRow(m,r,upper(r.text||String(r.runs)),arr(r.players).map(shortOf).join(' & '));})),
bkCard('BEST SEASONS · BAT',arr(P.seasonBat).map(function(r){return totRow(r.id,r.name,String(r.runs),'SEASON '+r.season+' · '+upper(r.team||'')+' · AVG '+(isNum(r.avg)?r.avg:'\u2013'));})),
bkCard('BEST SEASONS · BALL',arr(P.seasonBowl).map(function(r){return totRow(r.id,r.name,String(r.wkts),'SEASON '+r.season+' · '+upper(r.team||'')+' · AVG '+(isNum(r.avg)?r.avg:'\u2013'));})),
bkCard('THE ACADEMY\'S OWN',arr(P.products).map(function(r){
var bits=[r.debut?'DEBUT S'+r.debut.season:null,r.cap?'CAPPED S'+r.cap.season:null,r.hundred?'FIRST 100 S'+r.hundred.season:null,r.fiveFor?'FIRST 5-FOR S'+r.fiveFor.season:null].filter(Boolean);
return totRow(r.id,r.name,r.cap?'CAP':r.debut?'XI':'',bits.join(' · ')||upper(r.team||''));
}))
].filter(Boolean);
return out.length?out:[K.empty('No figures yet.','list')];
}

function bookSeasons(B){
var out=[];
arr(B.seasons).forEach(function(s){
var kids=[];
arr(s.trophies).forEach(function(t){kids.push(h('p','mgb-cup',null,[icon('trophy'),h('span',null,{text:upper(t.name||'')+(t.team?' · '+upper(t.team):'')})]));});
arr(s.jobs).forEach(function(j){
var tops=[j.topBat?shortOf(j.topBat)+' '+num(j.topBat.runs,0)+' '+plural(num(j.topBat.runs,0),'RUN'):null,j.topBowl?shortOf(j.topBowl)+' '+num(j.topBowl.wkts,0)+' WKTS':null].filter(Boolean);
kids.push(h('div','mgb-job',null,[h('b',null,{text:upper(j.team||'')}),
h('small','mgb-meta',{text:marks([VERDICT[j.verdict]||upper(j.verdict||''),arr(j.finishes)[0]?upper(j.finishes[0]):null,j.results?recText(j.results):null].filter(Boolean).join(' · '))}),
tops.length?h('small','mgb-meta',{text:marks(tops.join(' · '))}):null]));
});
var bu=s.buys;
if(bu)kids.push(h('div','mgb-job',null,[h('b',null,{text:'THE AUCTION · '+upper(bu.team||'')}),
h('small','mgb-meta',{text:marks(num(bu.n,0)+' BOUGHT · '+(bu.spendText||''))}),
bu.record?h('small','mgb-meta',{text:marks('RECORD BUY: '+upper(bu.record.name||'')+' '+(bu.record.priceText||''))}):null,
bu.bargain?h('small','mgb-meta',{text:marks('THE BARGAIN: '+upper(bu.bargain.name||'')+' '+(bu.bargain.priceText||''))}):null]));
out.push(X.card('SEASON '+s.season,h('span','num',{text:recText(s.results)}),kids.length?kids:[X.note('A quiet one.')],'mgb-card'));
});
if(!out.length)out.push(K.empty('The first season isn\u2019t over yet.','calendar'));
var A=B.auction||{};
out.push(bkCard('THE DEAREST BUYS',arr(A.records).map(function(r){return totRow(r.id,r.name,r.priceText||'','SEASON '+r.season+' · '+upper(r.team||'')+' · '+num(r.runs,0)+' '+plural(num(r.runs,0),'RUN')+' · '+num(r.wkts,0)+' WKTS');})));
out.push(bkCard('THE BARGAINS',arr(A.bargains).map(function(r){return totRow(r.id,r.name,r.priceText||'','SEASON '+r.season+' · '+upper(r.team||'')+' · '+num(r.runs,0)+' '+plural(num(r.runs,0),'RUN')+' · '+num(r.wkts,0)+' WKTS');})));
return out.filter(Boolean);
}

function bookCards(m,B,ui){
var kept=arr(B.kept),out=[];
out.push(kept.length?bkCard('KEPT SCORECARDS',kept.map(function(r){
var why=arr(r.why).map(function(w){return WHY[w]||upper(w);}).join(' · ');

var held=arr(r.lists).map(function(l){var k=typeof l==='string'?l:l&&l.list;return LIST_WORD[k]||null;}).filter(Boolean);
return recRow(m,r,upper(r.text||held.slice(0,2).join(' · ')||why||'THE SCORECARD'),why||null);
}),h('span','num',{text:String(kept.length)})):X.card('KEPT SCORECARDS',null,[X.note('A full scorecard is kept for a record, a final, a first and a milestone. None yet.')],'mgb-card'));

var Bk=book(),s=m.season;
if(Bk&&typeof Bk.lines==='function'){
if(!ui.lines||ui.lines.s!==s||ui.lines.n!==num(B.matchesInBook,0)){
ui.lines={s:s,n:num(B.matchesInBook,0),rows:null};
Bk.lines(m,s).then(function(rows){if(ui.lines&&ui.lines.s===s){ui.lines.rows=arr(rows);if(X.state().screen==='mybook')X.refresh();}},function(){});
}
var L=ui.lines.rows;
if(L&&L.length)out.push(bkCard('SEASON '+s+' · EVERY MATCH',L.slice().reverse().map(function(x){
return K.tap('mgb-row',{'data-fid':'bk-line-'+x.id,'aria-label':(x.margin||'')+' v '+(x.opp||'')+'. Open the match'},[
h('b','mgb-res mgb-res--'+String(x.result||'').toLowerCase(),{text:x.result||'\u2013'}),
h('span','mgb-what',null,[h('span','mgb-opp',{text:'v '+upper(x.opp||'')}),h('small','mgb-meta',{text:marks([upper(x.margin||''),x.score||''].filter(Boolean).join(' · '))})]),
icon('next','mgb-go')],function(){openMatch(m,x.id);});
}),h('span','num',{text:String(L.length)})));
}
return out.filter(Boolean);
}

MUI.define('bookmatch',function(d){
var x=d.x||{},L=x.line||{},c=x.card,potm=typeof L.potm==='string'?L.potm:L.potm&&L.potm.name;
var body=[
h('div','mg-rev-head',null,[h('b',null,{text:upper((L.team||'')+' v '+(L.opp||''))}),
h('small',null,{text:marks(['SEASON '+num(L.season,1),L.compName?upper(L.compName):null,L.stage?upper(L.stage):null].filter(Boolean).join(' · '))})]),
h('div','mg-sumstrip',null,[X.kv('RESULT',upper(L.margin||'\u2013')),L.score?X.kv('SCORES',L.score):null,potm?X.kv('PLAYER OF THE MATCH',upper(potm)):null])
];
if(c&&c.scorecard&&MUI.scorecardEl)body.push(MUI.scorecardEl(c.scorecard,{key:'bk-'+x.id}));
else body.push(X.note('Only the line is kept for this one. A full scorecard is kept for a record, a final, a first and a milestone.'));
return X.panel({title:'THE MATCH',cls:'mgc-panel panel--wide',cols:{a:body.slice(0,2),b:body.slice(2)},scrollKey:'bkm-'+x.id});
},'A match from the book');
})(window.TC=window.TC||{});
