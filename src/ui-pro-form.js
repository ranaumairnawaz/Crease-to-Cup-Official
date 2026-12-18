
























(function(TC){
'use strict';
var PUI=TC.ProUI;
if(!PUI|| !PUI.kit||typeof PUI.define!=='function')return;
var K=PUI.kit,h=K.h,icon=K.icon,btn=K.btn,tap=K.tap,upper=K.upper,str=K.str,num=K.num,isNum=K.isNum;

function pron(t,who){return TC.Pron?TC.Pron.fill(t,who):t;}

function ownT(t){return TC.Pron&&typeof t==='string'?TC.Pron.fill(t,null,{}):t;}

function ownP(t,p){return TC.Pron&&typeof t==='string'?TC.Pron.fill(t,null,{own:p||null}):t;}
var FUI={};

var SK=' fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"';
K.ICONS.medic=K.svg('<rect x="3.2" y="3.2" width="17.6" height="17.6" rx="4.2"'+SK+' stroke-width="2.2"/><path d="M12 7.4v9.2M7.4 12h9.2"'+SK+' stroke-width="3"/>');
K.ICONS.trendup=K.svg('<path d="M3.5 17.5l6-6 4 4 7-8"'+SK+' stroke-width="2.8"/><path d="M14.5 7.5h6v6"'+SK+' stroke-width="2.8"/>');
K.ICONS.trenddown=K.svg('<path d="M3.5 6.5l6 6 4-4 7 8"'+SK+' stroke-width="2.8"/><path d="M14.5 16.5h6v-6"'+SK+' stroke-width="2.8"/>');
K.ICONS.trendflat=K.svg('<path d="M3.5 12h15"'+SK+' stroke-width="2.8"/><path d="M15 8l4 4-4 4"'+SK+' stroke-width="2.8"/>');

function Fm(){var F=TC.ProForm;return F&&typeof F.state==='function'?F:null;}
function Pro(){return TC.Pro||null;}
function S(){return K.state();}
function st(p){var F=Fm();try{return F&&p?F.state(p):null;}catch(e){return null;}}
function plural(n,one,many){return n===1?one:(many||one+'S');}
var TREND_IC={up:'trendup',down:'trenddown',flat:'trendflat'};
var TREND_WORD={up:'RISING',down:'FALLING',flat:'HOLDING'};


function stamp(text,cls){return h('span','pf-stamp '+(cls||''),{text:text});}

function scoreText(p,e){
if(!e)return'';
var role=p&&p.role,bowler=role==='pace'||role==='spin';
if(bowler)return e.bowl||e.bat||'DNB';
if(/^allrounder/.test(role)&&e.bowl){
var w=parseInt(e.bowl,10);
if(!e.bat||w>=2)return e.bowl;
}
return e.bat||e.bowl||'DNB';
}


function figWords(t){
t=String(t||'').trim();
if(t.indexOf(' & ')>0){var parts=t.split(' & ').map(figWords);return parts.every(Boolean)?parts.join(' and '):'';}
var m= /^(\d+)\/(\d+)$/.exec(t);
if(m)return m[1]+(+m[1]===1?' wicket':' wickets')+' for '+m[2]+(+m[2]===1?' run':' runs');
m= /^(\d+)(\*?)$/.exec(t);
if(m)return m[2]?m[1]+' not out':m[1]+(+m[1]===1?' run':' runs');
return/^DNB$/i.test(t)?'did not bat':'';
}
function perfCls(perf){return!isNum(perf)?'':perf>=62?' is-good':perf<30?' is-poor':'';}


function dayCls(e){return!e?'':e.day==='good'?' is-good':e.day==='poor'?' is-poor':e.day==='usual'?'':perfCls(e.perf);}
function lastCells(p,s,n){
var list=(s&&s.last?s.last:[]).slice(0,n||5).reverse();
if(!list.length)return[h('span','pf-none',{text:'NO MATCHES YET'})];
return list.map(function(e,i){
return h('span','pf-sc num'+dayCls(e)+(i===list.length-1?' is-last':''),{title:(e.opp?'v '+e.opp+': ':'')+scoreText(p,e)},scoreText(p,e));
});
}
function injuryLine(j){
if(!j)return'';
if(j.phase==='out')return'OUT · '+j.matchesLeft+' '+plural(j.matchesLeft,'MATCH','MATCHES')+(j.penalty?' · \u2212'+j.penalty+' OVR':'');
var f=j.fade;
return'BACK · \u2212'+j.penalty+' OVR'+(f?', GONE IN '+f.left+' '+plural(f.left,'MATCH','MATCHES'):'');
}
function skillsLine(j,n,sep){
if(!j|| !j.skills|| !j.skills.length)return'';
return j.skills.slice(0,n||3).map(function(s){return s.name+' \u2212'+s.pts;}).join(sep||' · ');
}
function rehabAvail(p){
var F=Fm();
try{var o=F?F.rehabOptions(p):null;return o&&o.available?o:null;}catch(e){return null;}
}
function doRehab(p,plan,then){
var res=null;
if(K.hasHandler('onRehab'))res=K.call('onRehab',plan);
else{
var F=Fm();
try{res=F?F.rehab(p,plan):{error:'none'};}catch(e){res={error:'none'};}
if(res&&res.ok&&Pro()&&typeof Pro().save==='function'){try{Pro().save(p);}catch(e2){}}
}
if(res&&res.error){K.toast({text:typeof res.error==='string'&&res.error.length>12?res.error:'No rehab to do today.',kind:'info'});return null;}
if(then)then(res);
return res;
}





function fitLane(lane){
var go=function(){
if(!lane.isConnected|| !lane.clientWidth)return;
var over=lane.scrollWidth>lane.clientWidth+1;
lane.classList.toggle('is-over',over);
if(over)lane.scrollLeft=lane.scrollWidth;
lane.classList.toggle('is-start',!over||lane.scrollLeft<2);
};
lane.addEventListener('scroll',function(){lane.classList.toggle('is-start',lane.scrollLeft<2);},{passive:true});
try{
if(typeof ResizeObserver==='function'){
var ro=new ResizeObserver(function(){requestAnimationFrame(go);});
ro.observe(lane);
if(K.onGone)K.onGone(lane,function(){ro.disconnect();});
}
}catch(e){}
requestAnimationFrame(go);
return lane;
}
FUI.hubStrip=function(p){
var s=st(p);
if(!s|| !p||p.retired)return null;
var j=s.injury,out=j&&j.phase==='out';


var none= !(s.last&&s.last.length);
var formRow=tap('pf-row pf-formrow tx-press',{'data-fid':'pf-strip','aria-label':'Form: '+s.label+(none?', no matches yet':', '+TREND_WORD[s.trend].toLowerCase())+'. Open the form sheet'},[
h('small','pf-k',{text:'FORM'}),
stamp(s.label,'pf-stamp--'+s.band),

h('b','pf-num num',{text:none?'':String(s.form)}),
none?h('span','pf-trend'):h('span','pf-trend pf-trend--'+s.trend,{title:TREND_WORD[s.trend]},icon(TREND_IC[s.trend])),
fitLane(h('span','pf-last',{'aria-hidden':'true'},lastCells(p,s,5))),
icon('next','pf-go')
],function(){FUI.sheet(p,'form');});
var kids=[formRow];




var newest=none?'':scoreText(p,s.last[0]),nw=figWords(newest);
if(!(p.stats&&p.stats.matches>=10))kids.push(h('p','pf-formcap',{text:none?'Form is how well you are playing lately. It starts with your first match.':
'Form is how well you are playing lately. On the right, your last '+(s.last.length===1?'match':'matches')+(nw?(s.last.length===1?': ':'. The newest: ')+(/^\d+$/.test(newest)?'':newest+', ')+nw+'.':'.')}));
if(j){
var ro=out?rehabAvail(p):null;
var rb=out?btn(ro?'btn-primary btn-sm pf-rehabbtn':'btn-secondary btn-sm pf-rehabbtn is-done',[h('span',null,{text:ro?'REHAB':'DONE'})],
function(){FUI.sheet(p,'rehab');},{fid:'pf-rehab',label:ro?'Rehab: choose today\'s session':'Rehab: today\'s session is done'}):null;
kids.push(h('div','pf-row pf-injrow'+(out?' is-out':' is-back'),null,[
h('span','pf-inj-ic',null,icon('medic')),
h('span','pf-inj-t',null,[h('b',null,{text:upper(j.label)}),h('small',null,{text:injuryLine(j)})]),
rb
]));
}

var F1=Fm(),ng=null,ym=null;
try{ng= !j&&F1&&typeof F1.niggle==='function'?F1.niggle(p):null;}catch(eN){ng=null;}
try{ym=TC.ProSkills&&typeof TC.ProSkills.matchMods==='function'?TC.ProSkills.matchMods(p):null;}catch(eY){ym=null;}
if(ng)kids.push(h('div','pf-row pf-injrow is-niggle',null,[h('span','pf-inj-ic',null,icon('medic')),
h('span','pf-inj-t',null,[h('b',null,{text:'NIGGLE · '+ng.word}),h('small',null,{text:ng.choice==='rest'?'RESTING THE NEXT MATCH':ng.rested?'RESTED: THE RISK IS LOWER':'PLAYING ON: A REAL RISK FOR '+ng.left+' '+plural(ng.left,'MATCH','MATCHES')})])]));
if(ym&&ym.yips)kids.push(h('div','pf-row pf-injrow is-niggle',null,[h('span','pf-inj-ic',null,icon('medic')),
h('span','pf-inj-t',null,[h('b',null,{text:'THE YIPS'}),h('small',null,{text:'THE NEW ACTION: LESS CONTROL FOR '+ym.yips.left+' MORE '+plural(ym.yips.left,'MATCH','MATCHES')+' WITH THE BALL'})])]));
if(s.risk)kids.push(h('p','pf-risk pf-risk--'+s.risk.level,null,[icon(s.risk.level==='risk'?'down':'eye'),h('span',null,{text:s.risk.text})]));
return h('section','pf-strip pf-band--'+s.band+(j?' is-hurt':''),{'aria-label':'Form and fitness'},kids);
};


function bandTrack(s){
var F=Fm(),bands=F?F.BANDS:[];
var flex=function(b){return{flex:String(Math.min(100,b.hi)-b.lo)};};
var segs=bands.map(function(b){return h('span','pf-seg pf-seg--'+b.id+(b.id===s.band?' is-on':''),{style:flex(b)});});
var words=bands.map(function(b){return h('span','pf-segw'+(b.id===s.band?' is-on':''),{style:flex(b)},h('i',null,{text:b.label}));});
return h('div','pf-track',{role:'meter','aria-valuemin':'0','aria-valuemax':'100','aria-valuenow':String(s.form),'aria-label':'Form '+s.form+' of 100, '+s.label},[
h('div','pf-track-rail',null,[h('div','pf-track-segs',null,segs),h('span','pf-track-mark',{style:{left:Math.max(1,Math.min(99,s.form))+'%'}})]),
h('div','pf-track-words',{'aria-hidden':'true'},words)
]);
}
function spark(p){
var fs=p&&p.stats&&Array.isArray(p.stats.formSeries)?p.stats.formSeries.slice(-14):[];
if(fs.length<2)return null;
var W=280,H=64,n=fs.length,pts=fs.map(function(v,i){return[8+i*(W-16)/(n-1),6+(100-v)*(H-12)/100];});
var d=pts.map(function(q,i){return(i?'L':'M')+q[0].toFixed(1)+' '+q[1].toFixed(1);}).join(' ');
var guides=[25,40,60,75].map(function(v){var y=6+(100-v)*(H-12)/100;return'<path d="M4 '+y.toFixed(1)+'H'+(W-4)+'" class="pf-spark-g"/>';}).join('');
var last=pts[pts.length-1];
return h('div','pf-spark',{html:'<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Form over the last '+n+' matches">'+guides+
'<path d="'+d+'" class="pf-spark-l"/><circle cx="'+last[0].toFixed(1)+'" cy="'+last[1].toFixed(1)+'" r="4.5" class="pf-spark-d"/></svg>'});
}
function lastRows(p,s){
var list=s.last||[];
if(!list.length)return[h('p','pf-note',{text:'No matches yet. The form starts with the first one.'})];
return list.map(function(e){
var fig=[e.bat?e.bat:null,e.bowl?e.bowl:null].filter(Boolean).join(' · ')||'DNB';
return h('div','pf-lrow',null,[
h('span','pf-lrow-opp',null,[h('small',null,{text:'V'}),h('b',null,{text:upper(e.opp||'')})]),
h('span','pf-lrow-fig num',{text:fig}),

h('span','pf-pill num'+dayCls(e),{title:'Performance score'},isNum(e.fp)?String(e.fp):isNum(e.perf)?String(e.perf):'\u2014'),

h('span','pf-fd num'+(isNum(e.fd)?(e.fd>0?' is-up':e.fd<0?' is-down':''):''),{title:'Form change'},isNum(e.fd)?(e.fd>0?'+':e.fd<0?'\u2212':'')+Math.abs(e.fd):'')
]);
});
}
function injuryBlock(p,j,opts){
if(!j)return null;
opts=opts||{};
var out=j.phase==='out',ro=out?rehabAvail(p):null;
var rows=[
opts.physio?null:h('div','pf-irow',null,[h('small',null,{text:out?'OUT FOR':'MISSED'}),h('b',null,{text:(out?j.matchesLeft:j.missed)+' '+plural(out?j.matchesLeft:j.missed,'MATCH','MATCHES')})]),
h('div','pf-irow',null,[h('small',null,{text:out?ownT('COSTS {own.HIM}'):'STILL SORE'}),h('b',null,{text:'\u2212'+j.penalty+' OVR'+(!out&&j.fade?' · '+j.fade.left+' '+plural(j.fade.left,'MATCH','MATCHES')+' TO GO':'')})])
];
var sk=skillsLine(j,4);
if(sk)rows.push(h('div','pf-irow',null,[h('small',null,{text:'HURTS'}),h('b','pf-irow-sk',{text:sk})]));

var F0=Fm(),t0=F0&&F0.INJURIES?F0.INJURIES[j.kind]:null,cj=null;
try{cj= !out&&F0&&typeof F0.carrying==='function'?F0.carrying(p):null;}catch(e){cj=null;}
if(t0&&t0.says)rows.push(h('div','pf-irow',null,[h('small',null,{text:out?ownT('WHEN {own.HE} PLAYS'):'PLAYING WITH IT'}),h('b',null,{text:upper(ownT(t0.says))})]));
if(cj)rows.push(h('div','pf-irow',null,[h('small',null,{text:'PLAYING ON'}),h('b',cj.riskWord==='REAL'?'is-bad':null,{text:(cj.riskWord==='REAL'?'A REAL':cj.riskWord==='SOME'?'SOME':'A SMALL')+' RISK IT GOES AGAIN'})]));
if(out&&j.ret)rows.push(h('div','pf-irow',null,[h('small',null,{text:ownT('ON {own.HIS} RETURN')}),h('b',null,{text:'\u2212'+j.ret.pen+' OVR, GONE IN '+j.ret.fade+' '+plural(j.ret.fade,'MATCH','MATCHES')})]));
if(j.repl&&j.phase==='out'&& !opts.physio&& !opts.noRepl)rows.push(h('div','pf-irow',null,[h('small',null,{text:ownT('IN FOR {own.HIM}')}),h('span','pf-irow-who',null,[K.fitName('pf-who',upper(j.repl.short||j.repl.name)),j.repl.line?h('i','num',{text:j.repl.line}):null])]));
var foot=null;
if(out&&opts.rehab!==false){
foot=ro?btn('btn-primary pf-wide',[icon('medic'),h('span',null,{text:'TODAY\'S REHAB'})],function(){FUI.sheet(p,'rehab');},{fid:'pf-rehab-open'})
:h('p','pf-note',{text:j.rehab&&j.rehab.last?'TODAY\'S SESSION IS DONE: '+(j.rehab.last==='push'?'PUSH IT':'BY THE BOOK')+'. NEXT ONE AFTER THE MATCH.':'THE NEXT REHAB SESSION COMES WITH THE NEXT MATCH DAY.'});
}
return h('section','pf-card pf-card--inj'+(out?' is-out':' is-back'),{'aria-label':opts.physio?'The physio':j.label},[
opts.physio?h('div','pf-cap',null,[stamp('THE PHYSIO','pf-stamp--steady')])
:h('div','pf-cap',null,[stamp(out?'OUT INJURED':'FIT AGAIN',out?'pf-stamp--slump':'pf-stamp--peak'),h('b','pf-cap-t',{text:upper(j.label)})]),
h('div','pf-irows',null,rows.filter(Boolean)),
foot
]);
}
function riskEl(s){
if(!s|| !s.risk)return null;
return h('p','pf-risk pf-risk--'+s.risk.level,null,[icon(s.risk.level==='risk'?'down':'eye'),h('span',null,{text:s.risk.text})]);
}
function formSheet(p){
var s=st(p),F=Fm();
if(!s)return null;
var why=[];
try{why=F.why(p);}catch(e){why=[];}
var lines=why.filter(function(w){return w.k!=='band';}).map(function(w){return h('p','pf-why pf-why--'+w.k,{text:w.text});});
return h('div','pf-sheet pf-sheet--form',null,[
h('div','pf-sheet-head',null,[stamp(s.label,'pf-stamp--'+s.band),h('span','pf-sheet-ht',null,[h('b',null,{text:'FORM '+s.form+' / 100'}),
h('small',null,[icon(TREND_IC[s.trend]),' '+TREND_WORD[s.trend]+(s.delta?' · '+(s.delta>0?'+':'\u2212')+Math.abs(s.delta)+' IN 3 MATCHES':'')])])]),
bandTrack(s),
spark(p),
h('h3','pf-sub',{text:'LAST FIVE'}),
h('div','pf-lrows',null,lastRows(p,s)),
h('h3','pf-sub',{text:'WHAT IT DOES'}),
h('div','pf-whys',null,lines),
s.injury?injuryBlock(p,s.injury):null,
riskEl(s)
]);
}
function rehabSheet(p,done){
var F=Fm(),s=st(p),o=null;
try{o=F?F.rehabOptions(p):null;}catch(e){o=null;}
var j=s&&s.injury;
if(!j|| !o)return h('div','pf-sheet',null,[h('p','pf-note',{text:'Fit as a fiddle. Nothing to rehab.'})]);
var head=h('div','pf-sheet-head',null,[stamp('REHAB','pf-stamp--steady'),h('span','pf-sheet-ht',null,[h('b',null,{text:upper(j.label)}),h('small',null,{text:injuryLine(j)}),
j.ret?h('small',null,{text:ownT('ON {own.HIS} RETURN: \u2212')+j.ret.pen+' OVR, GONE IN '+j.ret.fade+' '+plural(j.ret.fade,'MATCH','MATCHES')}):null])]);
var body;
if(done){
body=[h('div','pf-rehab-done',null,[stamp(done.plan==='push'?'PUSHED IT':'BY THE BOOK',done.plan==='push'?'pf-stamp--hot':'pf-stamp--peak'),
h('p','pf-quote',{text:done.text}),h('p','pf-note',{text:injuryLine(done.injury)+(done.injury&&done.injury.ret?ownT('. ON {own.HIS} RETURN: \u2212')+done.injury.ret.pen+' OVR, GONE IN '+done.injury.ret.fade+' '+plural(done.injury.ret.fade,'MATCH','MATCHES')+'.':'')})]),
btn('btn-primary pf-wide',[h('span',null,{text:'DONE'})],function(){K.closeModal();K.refresh();},{fid:'pf-rehab-ok'})];
}else if(!o.available){
body=[h('p','pf-note',{text:o.why==='done'?'Today\'s session is done ('+(o.last==='push'?'PUSH IT':'BY THE BOOK')+'). The physio has gone home. The next one comes with the next match day.'
:o.why==='back'?ownT('{own.He} is playing again: the rest is match fitness.'):'No session today.'})];
}else{
body=[h('p','pf-note pf-note--lead',{text:'ONE SESSION PER MATCH DAY.'}),
h('div','pf-plans',null,o.plans.map(function(pl){
var dis=pl.ok===false;
return h('section','pf-plan pf-plan--'+pl.id,null,[
h('div','pf-plan-top',null,[stamp(pl.title,pl.id==='push'?'pf-stamp--hot':'pf-stamp--peak'),h('small',null,{text:pl.tag})]),
h('p','pf-plan-line',{text:pl.line}),
h('p','pf-plan-fx',{text:upper(pl.effect)}),
btn((pl.id==='book'?'btn-primary':'btn-secondary')+' pf-wide',[h('span',null,{text:pl.id==='push'?'PUSH IT':'BY THE BOOK'})],function(){
doRehab(p,pl.id,function(res){if(res&&res.ok)FUI.sheet(p,'rehab',res);});
},{fid:'pf-plan-'+pl.id,label:pl.title+': '+pl.effect,disabled:dis,
onDisabled:function(){K.sfx('ui_back');K.toast({text:ownT('{own.He} misses this one either way. Pushing now only makes it hurt longer.'),kind:'info'});}})
]);
})),
h('p','pf-note',{text:'Sessions so far: '+o.done.book+' by the book, '+o.done.push+' pushed.'})];
}
return h('div','pf-sheet pf-sheet--rehab',null,[head].concat(body));
}

FUI.sheet=function(p,which,done){
var el=which==='rehab'?rehabSheet(p,done):formSheet(p);
if(!el)return null;
return K.openModal(el,{cls:'pf-modal',label:which==='rehab'?'Rehab':'Form'});
};



var PART_AT={head:[60,24],shoulder:[41,54],hand:[24,118],side:[72,84],back:[60,92],groin:[60,122],leg:[49,150],knee:[48,168],calf:[49,186],ankle:[50,204]};
function chart(part){
var at=PART_AT[part]||PART_AT.side;
var body='<path d="M60 8c9 0 15 7 15 16s-6 16-15 16-15-7-15-16 6-16 15-16z"/>'+
'<path d="M41 46h38c6 0 10 4 11 10l7 44c1 5-3 8-7 6l-6-32-2 46 3 56c0 6-3 9-8 9s-8-3-8-9l-4-50-4 50c0 6-3 9-8 9s-8-3-8-9l3-56-2-46-6 32c-4 2-8-1-7-6l7-44c1-6 5-10 11-10z"/>';
var mark='<circle cx="'+at[0]+'" cy="'+at[1]+'" r="13" class="pf-chart-ring"/><path d="M'+(at[0]-6)+' '+(at[1]-6)+'l12 12M'+(at[0]+6)+' '+(at[1]-6)+'l-12 12" class="pf-chart-x"/>';
return h('div','pf-chart',{html:'<svg viewBox="0 0 120 224" aria-hidden="true" focusable="false"><g class="pf-chart-body">'+body+'</g>'+mark+'</svg>'});
}
var M={el:null,onDone:null,t:0};
function endMoment(){
var el=M.el,cb=M.onDone;
M.el=null;M.onDone=null;
clearTimeout(M.t);
if(el){el.classList.add('is-out');setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el);},K.reducedMotion()?0:260);}
if(typeof cb==='function'){try{cb();}catch(e){if(window.console)console.error(e);}}
}



var WAIT={t:0,done:null};
function storyUp(){try{return!!(TC.ProStoriesUI&&typeof TC.ProStoriesUI.isPlaying==='function'&&TC.ProStoriesUI.isPlaying());}catch(e){return false;}}
FUI.isPlaying=function(){return!!M.el;};

FUI.busy=function(){return!!M.el|| !!WAIT.t;};
FUI.skip=function(){
if(WAIT.t){clearTimeout(WAIT.t);WAIT.t=0;var d=WAIT.done;WAIT.done=null;if(typeof d==='function'){try{d();}catch(e){if(window.console)console.error(e);}}return true;}
if(M.el){endMoment();return true;}
return false;
};
function rowsOf(list){
return h('div','pf-mrows',null,list.filter(Boolean).map(function(r){
return h('div','pf-mrow',null,[h('small',null,{text:r[0]}),h('b',r[2]||null,{text:r[1]})]);
}));
}
function momentCard(m,p){
var F=Fm(),s=st(p)||{},j=s.injury,t=F&&F.INJURIES?F.INJURIES[m.type]||{}:{};
var card=null,cls='pf-moment--'+m.kind;
if(m.kind==='injury'){
var jv=j&&j.id===m.inj?j:null;
var ov=Pro()&&Pro().ovr?Pro().ovr(p):null;

card=h('div','pf-mcard',null,[
h('div','pf-mhead',null,[
h('span','pf-kicker',null,[icon('medic'),h('span',null,{text:'INJURY NEWS'})]),

stamp(m.setback?'SETBACK':'INJURED','pf-stamp--big pf-stamp--slump'),
h('h2','pf-mtitle',{text:upper(m.label||t.label||'Injury')})
]),
h('div','pf-mmain',null,[
h('div','pf-mbody',null,[chart(t.part),rowsOf([
[m.setback?'OUT AGAIN FOR':'OUT FOR',(m.out||(jv?jv.matchesOut:1))+' '+plural(m.out||1,'MATCH','MATCHES')],

t.tier==='season'?['HOW BIG','SEASON-CHANGING: HALF A SEASON AT MOST','is-bad']:t.tier==='major'?['HOW BIG','A MAJOR ONE','is-bad']:null,
jv&&jv.cause==='niggle'?['WHAT LED TO IT',ownP('{own.HE} PLAYED ON THROUGH THE NIGGLE')]:jv&&jv.cause==='rested'?['WHAT LED TO IT','THE NIGGLE CAME BACK. REST LOWERS THE RISK, IT NEVER REMOVES IT']:null,
jv&&jv.penalty?['OVERALL',(isNum(ov)?ov+' \u2192 '+(ov-jv.penalty):'')+' (\u2212'+jv.penalty+')','is-bad']:null,

jv&&jv.skills.length?['HURTS',skillsLine(jv,3,'\n'),'pf-mrow-sk']:null
])]),

(m.setback&&m.line)||t.line?h('p','pf-quote',{text:ownP(m.setback&&m.line?m.line:t.line,p)}):null,
h('p','pf-mnote',{text:(t.tier==='major'||t.tier==='season'?'IT HEALS FULLY: NOTHING LASTS PAST THE COMEBACK. ':'')+'REHAB ON THE HUB: BY THE BOOK (BACK STRONGER) OR PUSH IT (BACK SOONER).'})
])
]);
}else if(m.kind==='comeback'){
var jb=j&&j.id===m.inj?j:null,sel=m.sel||null;
card=h('div','pf-mcard',null,[
h('div','pf-mhead',null,[
h('span','pf-kicker',null,[icon('medic'),h('span',null,{text:'FITNESS NEWS'})]),
stamp('FIT AGAIN','pf-stamp--big pf-stamp--peak'),
h('h2','pf-mtitle',{text:'BACK FROM THE '+upper(m.label||'injury')})
]),
h('div','pf-mmain',null,[
rowsOf([

!m.missed?['MISSED',m.through?'NOTHING: PLAYED THROUGH IT':'NOTHING: HEALED IN TIME']:['MISSED',m.missed+' '+plural(m.missed,'MATCH','MATCHES')],
jb&&jb.penalty?['STILL SORE','\u2212'+jb.penalty+' OVR'+(jb.fade?', GONE IN '+jb.fade.left+' '+plural(jb.fade.left,'MATCH','MATCHES'):''),'is-bad']:['STILL SORE','NOT A BIT OF IT'],
sel?['THE SELECTORS',sel.kept?'STRAIGHT BACK IN':(sel.repl?upper(sel.repl.short||sel.repl.name)+' KEEPS THE PLACE':'NOT PICKED YET'),sel.kept?'is-good':'is-bad']:null
]),
h('p','pf-mnote',{text:sel&& !sel.kept?'THE WAY BACK: RUNS AND WICKETS IN THE DOMESTIC GAME, AND HOT FORM.':
!m.missed?'NO MATCHES MISSED, SO NO RUST. THE PHYSIO IS STILL WATCHING FROM THE BALCONY.':'A FEW MATCHES TO SHAKE OFF THE RUST. THE PHYSIO IS WATCHING FROM THE BALCONY.'})
])
]);
}else{
var peak=m.kind==='peak',lines=s.effect?s.effect.lines:[];
card=h('div','pf-mcard pf-mcard--card',null,[
h('span','pf-kicker',null,[icon(peak?'trendup':'trenddown'),h('span',null,{text:'FORM'})]),
stamp(peak?'PEAK FORM':'IN A SLUMP','pf-stamp--big '+(peak?'pf-stamp--peak':'pf-stamp--slump')),

h('h2','pf-mtitle pf-mtitle--sm',{text:peak?'RUNS AND WICKETS ARE COMING EASILY':'NOTHING IS GOING YOUR WAY'}),
h('div','pf-last pf-last--big',null,lastCells(p,s,5)),
lines.length?h('div','pf-mlines',null,lines.map(function(l){return h('p',null,{text:(l.k==='bowl'?'BOWLING: ':l.k==='bat'?'BATTING: ':'IN MATCHES: ')+l.text});})):null,
h('p','pf-mnote',{text:peak?'FORM LIKE THIS FADES. MAKE THE MOST OF IT.':'ONE GOOD MATCH CAN TURN IT ROUND.'})
]);
}
return{card:card,cls:cls};
}

FUI.moment=function(m,p,o){
o=o||{};
clearTimeout(WAIT.t);WAIT.t=0;WAIT.done=null;
if(storyUp()){WAIT.done=o.onDone||null;WAIT.t=setTimeout(function(){WAIT.t=0;WAIT.done=null;FUI.moment(m,p,o);},200);return null;}
if(M.el)endMoment();
var built=momentCard(m||{},p);
var root=(S()&&S().layer)||document.getElementById('ui-root')||document.body;
var next=btn('btn-primary pf-mnext',[h('span',null,{text:'CONTINUE'}),icon('next')],function(){endMoment();},{fid:'pf-moment-next'});
next.setAttribute('data-primary','');


var el=h('div','pf-moment '+built.cls,{role:'dialog','aria-modal':'true','aria-label':upper(m&&m.kind)+' moment'},[
h('div','pf-mbg',{'aria-hidden':'true'}),h('div','pf-mstage',null,built.card),h('div','pf-mctl',null,[next])
]);


if(TC.SkipTap)TC.SkipTap.bind(el,function(){if(M.el===el)endMoment();},{guard:250});
else el.addEventListener('click',function(ev){if(ev.target.closest&&ev.target.closest('button'))return;if(Date.now()-el.__t0>700)endMoment();});
root.appendChild(el);
el.__t0=Date.now();
M.el=el;M.onDone=o.onDone||null;
void el.offsetWidth;
el.classList.add('is-in');
try{K.sfx(m&&(m.kind==='injury'||m.kind==='slump')?'ui_back':'ui_tap');}catch(e){}
try{if(TC.Input&&TC.Input.enableBackTrap)TC.Input.enableBackTrap(true);}catch(e){}
return el;
};


var SIT={mode:null};
FUI.sitMode=function(){return S().screen==='sitout'?SIT.mode:null;};
function teamLine(ev){
if(!ev)return null;
var lvl=ev.level;
var side=function(t,you){
return h('span','pf-vs-side'+(you?' is-you':''),null,[K.crest(t,'pf-vs-badge',lvl),h('b','pf-vs-name',{text:upper(K.teamName(t))})]);
};
return h('div','pf-vs',null,[side(ev.team,true),h('span','pf-vs-v',{text:'V'}),side(ev.opponent,false)]);
}
function sitDay(d,p){
var ev=d.event||(Pro()?Pro().nextEvent(p):null),s=st(p),ab=ev&&ev.absent;
if(!ev|| !ab)return K.panelScreen({title:'MATCH DAY',body:[K.empty('No match day today. Take it easy.','calendar')]});
var j=s&&s.injury,repl=null;
try{repl=Pro()&&Pro().replacementFor?Pro().replacementFor(p):null;}catch(e){repl=null;}
var injured=ab.reason==='injury',rested=ab.reason==='rested';
var body=[
h('div','pf-pm-top',null,[K.lowerThird(ev.level,ev.competition?ev.competition.name:''),ev.stage?h('span','pf-stage',{text:upper(ev.stage)}):null]),
teamLine(ev),
h('div','pf-meta',null,[K.pill(h('b',null,{text:ev.formatLabel||ev.format}),'pui-pill--fmt'),ev.venue?K.pill([icon('pin'),h('span',null,{text:upper(ev.venue.name||'')})],'pui-pill--venue'):null]),
h('section','pf-card pf-card--stand',{'aria-label':injured?'Out injured':rested?'Rested':'Not picked'},[
h('div','pf-cap',null,[stamp(injured?'OUT INJURED':rested?'RESTED':'NOT PICKED',rested?'pf-stamp--steady':'pf-stamp--slump'),
h('b','pf-cap-t',{text:injured&&j?upper(j.label):rested?(ab.why==='break'?'TIME AWAY':ab.why==='rotation'?'THE SELECTORS':'THE PHYSIO'):'THE SELECTORS'})]),
h('p','pf-stand-line',{text:injured?(ab.left>1?ownT('{own.He} watches this one from the stands, and ')+(ab.left-1)+' more after it.':ownT('{own.He} watches this one from the stands. Fit for the next.'))
:ab.reason==='rotated'||rested?str(ab.text)
:pron('The selectors kept the {man} who replaced {own.him} for the rest of the series. {own.He} carries the drinks. {own.He} carries them well.',repl)}),
repl?h('div','pf-irow',null,[h('small',null,{text:ownT('IN FOR {own.HIM}')}),h('span','pf-irow-who',null,[K.fitName('pf-who',upper(repl.name))])]):null
]),
injured&&j?injuryBlock(p,j,{physio:true}):null,
riskEl(s)
];
var foot=[
btn('btn-secondary pf-sit-back',[icon('back'),h('span',null,{text:'HUB'})],function(){K.goBack();},{fid:'pf-sit-hub',back:true,label:'Back to the hub'}),
btn('btn-primary pf-sit-sim',[h('span',null,{text:'SIM THE MATCH'}),icon('sim')],function(e,el){
if(el.classList.contains('is-busy'))return;
el.classList.add('is-busy');
K.act('onSitOutSim',[],function(){});
},{fid:'pf-sit-sim',label:ownT('Sim the match without {own.him}')})
];
foot[1].setAttribute('data-primary','');
SIT.mode='day';
return K.panelScreen({title:'MATCH DAY',cls:'pf-panel',bodyCls:'pf-sit-body',body:body,foot:foot,footCls:'pf-sit-foot',scrollKey:'sitout'});
}


var INJ_TOLD={};
function injTold(p,j){
var k=String(p&&p.id)+':'+String(j.id||j.label)+':'+j.matchesLeft;
var any=String(p&&p.id)+':'+String(j.id||j.label);
if(INJ_TOLD[any]&&INJ_TOLD[any]!==k)return true;
INJ_TOLD[any]=k;
return false;
}
function sitResult(d,p){
var rep=d.report||{},ab=rep.absent||{},s=st(p),ev=rep.event||{};
var resWord=rep.won?'WON':rep.tied?'TIED':rep.drawn?'DRAWN':'LOST';
var r=ab.repl,sel=ab.sel,j=s&&s.injury;
var body=[
h('div','pf-res-head',null,[stamp(resWord,rep.won?'pf-stamp--peak':rep.tied||rep.drawn?'pf-stamp--steady':'pf-stamp--slump'),
h('p','pf-res-text',{text:upper(rep.result||'')})]),

K.progressLine?K.progressLine(rep.progress):null,
teamLine({team:ev.team,opponent:ev.opponent,level:ev.level}),
r?h('section','pf-card',{'aria-label':ownT('In for {own.him}')},[
h('div','pf-cap',null,[stamp(ownT('IN FOR {own.HIM}'),'pf-stamp--steady')]),
h('div','pf-repl',null,[K.fitName('pf-who pf-who--big',upper(r.name)),h('b','pf-repl-fig num',{text:r.line||'DID NOT BAT'}),
h('span','pf-pill num'+perfCls(r.perf),{title:'Performance score'},isNum(r.perf)?String(r.perf):'\u2014')]),
h('p','pf-note',{text:pron(isNum(r.perf)&&r.perf>=58?'{He} took {his} chance. The selectors noticed.':isNum(r.perf)&&r.perf<40?'A quiet day for {him}.':'A steady day. Nothing to keep you awake.',r)})
]):null,
ab.back?h('section','pf-card pf-card--fit',{'aria-label':'Fit again'},[
h('div','pf-cap',null,[stamp('FIT AGAIN','pf-stamp--peak'),h('b','pf-cap-t',{text:ab.injury?upper(ab.injury.label):''})]),
h('p','pf-stand-line',{text:'Fit for the next one.'+(ab.injury&&ab.injury.penalty?' Still a bit sore: \u2212'+ab.injury.penalty+' OVR for a few matches.':'')}),
sel?h('div','pf-irow',null,[h('small',null,{text:'THE SELECTORS'}),h('b',sel.kept?'is-good':'is-bad',{text:sel.kept?'STRAIGHT BACK IN':(sel.repl?upper(sel.repl.short||sel.repl.name)+' KEEPS THE PLACE':'NOT PICKED YET')})]):null
]):(j&&j.phase==='out'?(injTold(p,j)?h('p','pf-stand-line pf-inj-short',{text:upper(j.label)+': OUT FOR '+j.matchesLeft+' MORE '+plural(j.matchesLeft,'MATCH','MATCHES')+' · \u2212'+j.penalty+' OVR'}):injuryBlock(p,j,{noRepl:true})):null),
riskEl(s)
];
var go=btn('btn-primary pf-wide',[h('span',null,{text:'CONTINUE'}),icon('next')],function(){K.act('onContinue',['sitout'],function(){K.open('hub',{});});},{fid:'pf-sit-continue'});
go.setAttribute('data-primary','');
SIT.mode='result';
return K.panelScreen({title:'FROM THE STANDS',cls:'pf-panel',bodyCls:'pf-sit-body',body:body,foot:[go],footCls:'pf-sit-foot',scrollKey:'sitres',noBack:true});
}
PUI.define('sitout',function(d){
d=d||{};
var p=K.player(d);
return d.report?sitResult(d,p):sitDay(d,p);
},'MATCH DAY');

FUI.figWords=figWords;
TC.ProFormUI=FUI;
})(window.TC=window.TC||{});
