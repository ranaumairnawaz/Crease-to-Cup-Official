














(function(TC){
'use strict';
var MUI=TC.ManagerUI,X=MUI&&MUI.kit;
if(!X)return;
var h=X.h,upper=X.upper,str=X.str,num=X.num,isNum=X.isNum,arr=X.arr,marks=X.marks,pill=X.pill,icon=X.icon,K=X.K;
var act=X.act,safe=X.safe,M=X.M,MD=X.MD,mgr=X.mgr;

var PITCH={green:'GREEN: A SEAMERS\' DAY',flat:'FLAT: BRING A CUSHION',dry:'DRY: THE SPINNERS ARE SMILING',cracked:'CRACKED: IT WILL MISBEHAVE'};
function pct(v){v=Math.round(num(v,0));return(v>0?'+':v<0?'\u2212':'')+Math.abs(v)+'%';}








function xiCard(md,m){
var roles=md.roles||{},xi=arr(md.xi),p=X.curPost(m,{post:md.fixture&&md.fixture.team?md.fixture.team.ref:null});
var tac=md.tactics||{},bat=tac.bat||{def:0,ids:{}};
var rows=xi.map(function(r,i){
var own=Object.prototype.hasOwnProperty.call(bat.ids||{},r.id),lv=own?bat.ids[r.id]:num(bat.def,0);
var tags=[X.roleAb(r)];
if(r.id===roles.keeper&& !r.keeper)tags.push('KEEPS');
return h('li','mg-xirow mg-xirow--2l',null,[
K.tap('mg-row mg-xiplayer',{'data-fid':'md-xi-'+r.id,'aria-label':(i+1)+'. '+r.name},[
h('span','mg-prow-txt',null,[X.rowName(r,r.id===roles.captain?' (c)':''),
h('small','mg-prow-m',null,[h('b','mg-xi-n num',{text:String(i+1)}),r.id===roles.keeper?icon('gloves','mg-gl'):null,
h('span','mg-xi-role',{text:marks(tags.join(' · '))}),r.injury&&X.injTag?X.injTag(r):X.formChip(r.form,'mg-xi-form')])]),
X.ovrBox(r.ovr,'mg-xi-ovr')
],function(){X.playerCard(r.id);}),
K.tap('mg-aggbtn',{'data-fid':'md-agg-'+r.id,'aria-label':r.name+': batting '+X.aggLabel(lv).toLowerCase()+'. Change.'},[X.aggChip(lv,own)],function(){if(p)X.aggSheet(m,p,'bat',r.id,r.name);})
]);
});
var tw=roles.twelfthRow||null;
return X.card('OUR XI · '+(X.FK_WORD[md.fixture.formatKey]||md.fixture.formatKey||''),K.btn('btn-secondary btn-sm mg-cap-btn',[icon('swap'),h('span',null,{text:'EDIT'})],function(){
X.open('selection',{fk:md.fixture.formatKey,post:md.fixture.team.ref});
},{fid:'md-edit'}),[X.fitNames(h('ol','mg-rows mg-xi',null,rows)),
tw?h('p','mg-twelfth',null,[icon('drinks'),h('small',null,{text:'12TH MAN '}),X.nameEl('b',null,upper(tw.name))]):null,

md.impact&&arr(md.impact.bench).length?h('div','mg-bench',{'data-fid':'md-bench'},[h('small','mg-bench-h',{text:'THE BENCH · FIVE NAMED'}),
h('p','mg-bench-n',null,md.impact.bench.map(function(r,k){return[k?' · ':'',X.nameEl('b',null,upper(r.short||r.name)),r.overseas?h('small',null,{text:' (OS)'}):null];}))]):null]);
}
function conditionsCard(md){
var w=md.weather,v=md.fixture.venue||{},g=v.ground||{},pt=g.pitch||null,kids=[];
if(w){
kids.push(h('div','mg-wx-top',null,[icon(w.sky?'sky_'+w.sky:'sky_sunny','mg-wx-ic'),h('span',null,[h('b',null,{text:upper(w.title||'')}),h('small',null,{text:w.line||''})])]));
if(arr(w.effects).length)kids.push(h('div','mg-wx-fx',null,w.effects.map(function(e){return h('span','mg-wx-chip'+(e.pct>0?' is-up':e.pct<0?' is-down':''),null,[h('small',null,{text:e.label}),h('b','num',{text:pct(e.pct)})]);})));
if(w.dewLater)kids.push(X.note('Dew later: the ball will be wet and slippery by the evening.'));
}
if(pt)kids.push(h('p','mg-pitch',null,[h('small',null,{text:'THE PITCH '}),h('b',null,{text:PITCH[pt.kind]||upper(pt.kind||'')})]));
if(!kids.length)kids.push(X.note('No forecast for this match.'));
return X.card('THE CONDITIONS',null,kids);
}







function FE(){return TC.ManagerFeel||null;}
function reportOf(md){
var F=FE(),fx=md.fixture||{};
if(!F|| !md.conditions)return null;
return safe(function(){return F.pitchReport(md.conditions,{format:fx.format,days:fx.days,toss:md.tossRead||null,xi:md.xi,key:fx.key});},null);
}
function pitchCard(md,R,pre,toss){
if(!R)return conditionsCard(md);
var w=md.weather||null,fx=md.fixture||{},kids=[];


var PR=null;
try{PR=md.conditions&&md.conditions.prof&&TC.Pitch&&TC.PitchUI?TC.Pitch.report(md.conditions):null;}catch(eP){PR=null;}
if(PR&&md.prep&&md.prep.can&&pre){
var bf=TC.PitchUI.brief(md.prep,function(k){act('pitchPrep',k);});
if(bf)kids.push(h('div','mg-pr-brief',null,[h('small','mg-pr-brief-t',{text:'THE GROUNDSMAN\'S BRIEF'}),bf]));
}
if(PR)kids.push(TC.PitchUI.block(PR,{compact:true}));
else{

kids.push(h('div','mg-pr-top',null,[h('span','mg-pr-kind is-'+R.kind,{text:R.name}),
h('span','mg-pr-meta',null,[R.tag?h('b',null,{text:marks(R.tag)}):null,h('small',null,{text:R.spin.text})])]));
kids.push(h('p','mg-pr-line',{text:R.line}));
}

kids.push(h('div','mg-pr-fc',{role:'list','aria-label':'The forecast'},R.forecast.map(function(f){
return h('span','mg-pr-day'+(f.sky==='dew'?' is-dew':''),{role:'listitem'},[icon(f.sky==='dew'?'sky_damp':'sky_'+f.sky,'mg-pr-ic'),
h('span',null,[h('small',null,{text:f.label}),h('b',null,{text:f.word})])]);
})));
if(R.means[1])kids.push(h('p','mg-pr-line mg-pr-line--sky',{text:R.means[1]+(R.temp!==undefined&&R.temp!==null?' '+R.temp+'°C.':'')}));
if(w&&arr(w.effects).length)kids.push(h('div','mg-wx-fx',null,w.effects.map(function(e){return h('span','mg-wx-chip'+(e.pct>0?' is-up':e.pct<0?' is-down':''),null,[h('small',null,{text:e.label}),h('b','num',{text:pct(e.pct)})]);})));



var tossDone= !!(toss&& !(toss.won&&toss.choose)&&(toss.decision==='bat'||toss.decision==='bowl'));
if(R.toss&&tossDone){
var first=toss.won?toss.decision:toss.decision==='bat'?'bowl':'bat';
kids.push(h('div','mg-pr-toss is-done',{'data-fid':'md-toss-done'},[icon('toss'),h('span',null,[h('small',null,{text:'THE TOSS '}),
h('b',null,{text:first==='bat'?'YOU BAT FIRST':'YOU BOWL FIRST'}),
h('em',null,{text:' '+(toss.won?'You won it and chose to ':'They won it and chose to ')+toss.decision+'.'})])]));
}else if(R.toss){
var tac=md.tactics||{},book=tac.plan&&tac.plan.toss?tac.plan.toss[fx.format==='TEST'||fx.formatKey==='FC'||fx.formatKey==='TEST'?'TEST':fx.format==='ODI'?'ODI':fx.format==='T10'?'T10':'T20']:'auto';
var said=book==='bat'||book==='bowl'?(book===R.toss.call?'Your plan says the same.':'Your plan says '+book+'. Change it in TACTICS, or call it on the day.'):'Your plan is on AUTO, so that is the call.';
kids.push(h('div','mg-pr-toss',null,[icon('toss'),h('span',null,[h('small',null,{text:'THE TOSS '}),h('b',null,{text:R.toss.word}),h('em',null,{text:' '+R.toss.line+' '+said})])]));
}

kids.push(h('figure','mg-pr-pundit',null,[h('blockquote',null,{text:'\u201c'+R.pundit.line+'\u201d'}),
h('figcaption',null,[h('b',null,{text:R.pundit.name}),h('small',null,{text:marks(' · '+R.pundit.who)})])]));
return X.card('PITCH REPORT',null,kids,'mg-card--pitch');
}

function oppCapLine(md){
var F=FE(),oc=md.oppCaptain;
if(!F|| !oc)return null;
var v=safe(function(){return F.captainView({captain:oc.captain,coach:oc.coach,team:md.fixture?md.fixture.opponent:null});},null);
if(!v)return null;
return h('div','mg-oppcap',null,[md.fixture&&md.fixture.opponent?X.crestOf(md.fixture.opponent,'mg-oppcap-crest'):null,
h('span','mg-oppcap-t',null,[h('small',null,{text:'THEIR CAPTAIN'}),v.name?X.nameEl('b',null,upper(v.name)):h('b',null,{text:v.teamShort}),
h('span','mg-oppcap-s',null,[h('b',null,{text:v.style}),h('em',null,{text:' '+v.line})])])]);
}
function threatsCard(md){
var t=arr(md.threats);
if(!t.length)return null;
return X.card('THEIR DANGER MEN',null,[h('ol','mg-rows',null,t.map(function(r){
return h('li',null,K.tap('mg-row mg-prow',{'data-fid':'md-th-'+r.id,'aria-label':r.name},[X.ovrBox(r.ovr),h('span','mg-prow-txt',null,[h('b','tc-fit mg-prow-n',null,X.nameEl('span',null,upper(r.name))),h('small','mg-prow-m',{text:X.roleAb(r)})])],function(){X.playerCard(r.id);}));
}))]);
}

function oddsCard(md){
var o=md.odds,fx=md.fixture||{};
if(!o)return null;
var row=function(label,a,b){
return h('li','mg-odds-r',null,[h('span',null,{text:label}),h('b','num'+(a>b+1?' is-up':''),{text:String(a)}),h('b','num'+(b>a+1?' is-up':''),{text:String(b)})]);
};
var LEAN={SPIN:'The pitch turns: the spinners get the best of it.',SEAM:'The pitch seams: the seamers get the best of it.',PACE:'The pitch is quick: the fast bowlers get the best of it.',BAT:'The pitch is a good one to bat on.'};
var lw=o.lean==='BAT'?LEAN.BAT:LEAN[o.lean]+(o.leanEdge<0?' Yours are better.':o.leanEdge>0?' Theirs are better.':' Both sides are level there.');
var vw=o.verdict>0?'THEY ARE THE STRONGER SIDE':o.verdict<0?'YOU ARE THE STRONGER SIDE':'EVENLY MATCHED';
return X.card('THE ODDS',null,[
h('ul','mg-odds',{'aria-label':'Both sides compared'},[
h('li','mg-odds-h',null,[h('span',null,{text:''}),h('span',null,{text:'YOU'}),h('span',null,{text:'THEM'})]),
row('BATTING',o.you.bat,o.opp.bat),row('BOWLING',o.you.bowl,o.opp.bowl),row('FORM',o.you.form,o.opp.form)]),
h('p','mg-odds-v '+(o.verdict>0?'is-them':o.verdict<0?'is-you':''),null,[h('span',null,{text:vw}),h('small',null,{text:lw})])
],'mg-card--odds');
}
function theirXI(md){
var xi=arr(md.opponentXI);
if(!xi.length)return null;

var seen={};
xi.forEach(function(r){var s=upper(r.short||r.name||'');seen[s]=(seen[s]||0)+1;});

return X.card('THEIR XI',null,[oppCapLine(md),h('ol','mg-oppxi',null,xi.map(function(r,i){
var s=upper(r.short||r.name||''),nm=seen[s]>1?upper(X.initialName(r)):s;

var nmEl=h('span','tc-fit',null,X.nameEl('span',null,nm+(r.captain?' (c)':'')));
return h('li',null,[h('b','num',{text:String(i+1)}),r.id!==undefined&&r.id!==null&&TC.NameCard?TC.NameCard.btn({id:r.id,name:r.name||nm},nmEl,'tc-nbtn--block',{kind:'manager'}):nmEl,h('small',null,{text:r.keeper?'WK':X.roleAb(r)})]);
}))]);
}




function DW(){return MD().DERBY||{};}
function recW(r){return r?'W'+num(r.w,0)+' L'+num(r.l,0)+(num(r.d,0)?' D'+r.d:'')+(num(r.t,0)?' T'+r.t:''):'\u2014';}
function derbyCard(md){
var dv=md.fixture&&md.fixture.derby;
if(!dv)return null;
var W=DW(),A=W.answer||{},R=W.rights||{},u=dv.under||{},pr=dv.press;
var kids=[
arr(dv.facts).length?h('div','mg-dby-facts',null,dv.facts.map(function(f){return h('p','mg-dby-line',{text:f.line});})):null,
h('div','mg-sumstrip mg-sumstrip--3',null,[X.kv('UNDER YOU',num(u.p,0)?recW(u):'\u2014'),X.kv('ALL TIME',recW(dv.all)),X.kv('BRAGGING RIGHTS',dv.rights?R[dv.rights.who]||upper(dv.rights.who):'\u2014')]),
dv.coach?h('p','mg-dby-coach',null,[h('small',null,{text:'THEIR COACH '}),X.nameEl('b',null,upper(dv.coach.name)),h('span',null,{text:' · '+dv.coach.personaName})]):null,
pr?h('p','mg-dby-quote',{text:pr.quote}):null,
pr&&pr.barb?h('p','mg-dby-barb',{text:str(W.barb||'{player} has read it.').replace('{player}',pr.barb)}):null,
pr?(pr.answer?h('p','mg-dby-said',null,[icon('mic'),h('b',null,{text:pr.said||''})])
:K.btn('btn-secondary btn-sm mg-dby-ans',[icon('mic'),h('span',null,{text:A.title||'ANSWER THE PRESS'})],function(){pressSheet(md);},{fid:'md-press'})):null
];
return X.card(upper(dv.name),null,kids,'mg-card--derby');
}

function pressSheet(md){
var dv=md.fixture&&md.fixture.derby,pr=dv&&dv.press,A=DW().answer||{};
if(!pr||pr.answer)return;
var opt=function(k){
var o=A[k]||{};
return K.btn('btn-secondary btn-block mg-press-b'+(k==='fire'?' is-fire':''),[h('span','btn-2l-t',null,[h('span',null,{text:o.label||upper(k)}),h('small',null,{text:o.sub||''})])],
function(){X.closeSheet(true);act('pressAnswer',md.fixture.key,k);},{fid:'press-'+k});
};
X.sheet(h('div','mg-presssheet',null,[X.sheetTitle(A.kicker||'THE PRESS',A.sub||''),h('p','mg-dby-quote',{text:pr.quote}),
h('div','mg-press-opts',null,[opt('quiet'),opt('fire'),opt('praise')])]),{label:'Answer the press',key:'press',cls:'mg-sheet--narrow'});
}
MUI.pressSheet=pressSheet;






var COIN={MS:1100,HOLD:750,RISE:46,HALVES:8};

function coinAt(e,n){
var a=e*n*Math.PI;
return{tails:Math.floor(a/Math.PI+0.5)%2===1,k:Math.abs(Math.cos(a))};
}
MUI.coinAt=coinAt;
MUI.COIN=COIN;
function tossSheet(){
var coin=h('span','mg-coin',{'aria-hidden':'true'},[h('i','mg-coin-h',{text:'H'}),h('i','mg-coin-t',{text:'T'})]);
var called=false;
var call=function(c){
if(called)return;
called=true;
X.sfx('ui_tap');
var res=act('tossCoin'),done=function(){X.closeSheet(true);act('toss',c);};
if(res!=='heads'&&res!=='tails'){done();return;}
var n=COIN.HALVES+(res==='tails'?1:0),t0=0;
var land=function(){coin.style.transform='';coin.classList.toggle('is-t',res==='tails');coin.classList.add('is-landed');X.later(done,COIN.HOLD);};
if(K.reducedMotion()){land();return;}
var step=function(){
var now=Date.now();
if(!t0)t0=now;
var u=Math.min(1,(now-t0)/COIN.MS),f=coinAt(1-(1-u)*(1-u),n);
if(u>=1){land();return;}
coin.classList.toggle('is-t',f.tails);
coin.style.transform='translateY('+(-4*COIN.RISE*u*(1-u)).toFixed(1)+'px) scaleY('+Math.max(0.06,f.k).toFixed(3)+')';
X.raf(step);
};
step();
};
X.sheet(h('div','mg-tosssheet',null,[X.sheetTitle('CALL IT','The umpire has the coin. The other captain is pretending not to care.'),coin,
h('div','mg-toss-acts',null,[K.btn('btn-primary','HEADS',function(){call('heads');},{fid:'toss-heads'}),K.btn('btn-primary','TAILS',function(){call('tails');},{fid:'toss-tails'})])]),
{label:'The toss',key:'toss',cls:'mg-sheet--narrow'});
}






var HINT_KEY='tonk.mgr.hint.play';
function hintSeen(){try{return root().localStorage.getItem(HINT_KEY)==='1';}catch(e){return true;}}
function hintDone(){try{root().localStorage.setItem(HINT_KEY,'1');}catch(e){}}
function root(){return typeof window!=='undefined'?window:{};}

function choiceBtn(cls,ic,label,sub,fn,fid){
return K.btn(cls+' mg-md-choice',[h('span','mg-md-l',null,[ic?icon(ic,ic==='play'?'btn-play-ic':''):null,h('span',null,{text:label})]),
h('small','mg-md-sub',{text:sub})],fn,{fid:fid,label:label.charAt(0)+label.slice(1).toLowerCase()+'. '+sub});
}

MUI.mdHint=function(fresh){try{if(fresh)root().localStorage.removeItem(HINT_KEY);else hintDone();}catch(e){}};


function tossWords(toss){
var coin=toss.coin?upper(toss.coin):'',dec=toss.decision==='bowl'?'BOWL':toss.decision==='bat'?'BAT':'';
if(toss.won&&toss.choose)return{t:'YOU WON THE TOSS',s:[coin,'BAT OR BOWL?'].filter(Boolean).join(' · ')};
if(toss.won)return{t:'YOU WON THE TOSS'+(dec?' AND '+dec:''),s:coin};
return{t:'THEY WON THE TOSS'+(dec?' AND '+dec:''),s:[coin,dec?'YOU '+(dec==='BAT'?'BOWL':'BAT')+' FIRST':''].filter(Boolean).join(' · ')};
}

function tossVerdict(toss,cls){
var w=tossWords(toss);
return h('div','mg-md-verdict '+(toss.won?'is-won ':'is-lost ')+cls,null,[icon('toss'),h('span',null,[h('b',null,{text:w.t}),w.s?h('small',null,{text:w.s}):null])]);
}

function simSmall(label,fid){
return X.holdBtn('btn-ghost mg-md-simres',[icon('sim'),h('span',null,{text:label})],function(el){hintDone();X.busyBtn(el,true);act('simMatch');},
{fid:fid||'md-sim',label:label.charAt(0)+label.slice(1).toLowerCase(),hint:'HOLD: THE RESULT'});
}
MUI.define('matchday',function(d){
var m=mgr();
var md=d.md||safe(function(){return M().matchDay(m);},null);
if(!md|| !md.fixture){
if(md&&md.auction){act('auctionEnter');return X.panel({title:'MATCH DAY',body:[K.empty('It\u2019s auction day first.','gavel')]});}
return X.panel({title:'MATCH DAY',body:[K.empty('No match today.','calendar')]});
}
var fx=md.fixture,live=d.live||null,toss=d.toss||null,centre= !!d.centre;

var lv=fx.level==='international'?'international':fx.level==='franchise'?'franchise':fx.level==='club'?'club':'domestic';
var st=X.stakes(m,fx,{noDerby:true});
var head=h('section','pui-next mg-next mg-md-fx',{'aria-label':'The fixture'},[
h('div','pui-next-top',null,[K.lowerThird(lv,upper(fx.competition||'')),fx.stage?h('span','pui-next-stage',{text:upper(fx.stage)}):null]),
X.vsBlock(fx.team,fx.opponent),
h('div','pui-next-meta',null,[pill(h('b',null,{text:X.fmtWord(fx)+(fx.days?' · '+fx.days+' DAYS':'')}),'pui-pill--fmt'),pill(h('b',null,{text:fx.neutral?'NEUTRAL':fx.home?'HOME':'AWAY'})),
fx.derby&&X.derbyPill?X.derbyPill():null,
fx.venue?pill([icon('pin'),h('span',null,{text:upper(fx.venue.name)})],'pui-pill--venue'):null,
md.table?pill([h('small',null,{text:'TABLE '}),h('b','num',{text:X.ordinalUp(md.table.pos)+' OF '+md.table.of})]):null]),
st?h('p','mg-next-stakes',{text:marks(st)}):null,

TC.SmallRules&&typeof TC.SmallRules.homeWords==='function'&&TC.SmallRules.homeWords(fx.level,fx.home,fx.neutral)?h('p','mg-md-crowd',{text:TC.SmallRules.homeWords(fx.level,fx.home,fx.neutral)}):null,

md.impact?h('p','mg-md-crowd mg-md-imp',{text:md.impact.rule}):null
]);
var notes=md.check?md.check.warnings:[];


var PR=reportOf(md);
if(PR&&PR.notes.length)notes=notes.concat(PR.notes);

var body=[live?h('p','mg-md-live num',null,[h('small',null,{text:'IN PROGRESS '}),h('b',null,{text:upper(live.line||'')})]):null,
toss?tossVerdict(toss,'mg-md-verdict--body'):null,head];
body.push(derbyCard(md));
if(typeof MUI.rivalCard==='function')body.push(safe(function(){return MUI.rivalCard(md);},null));
body.push(pitchCard(md,PR,!live&& !toss,toss));
body.push(xiCard(md,m));
body.push(X.card('THE ASSISTANT\'S NOTES',null,[notes.length?h('ul','mg-notes',null,notes.map(function(n){return h('li',null,{text:n.text});})):X.note((MD().ASSISTANT||{}).ok||'No notes.','mg-note--ok')],'mg-card--notes'));
body.push(threatsCard(md));
body.push(oddsCard(md));
body.push(theirXI(md));
var foot=[],footCls=null;
if(live){

if(centre)foot.push(X.primary(K.btn('btn-primary',[h('span',null,{text:'RESUME'}),icon('play','btn-play-ic')],function(){act('toCentre');},{fid:'md-resume'})));
foot.push(simSmall('SIM TO THE END'));
footCls='mg-md-foot';
}else if(toss&&toss.choose){

var adv=PR&&PR.toss?PR.toss.call:null,tb=function(c,label){
return K.btn('btn-primary mg-md-tb'+(adv===c?' is-adv':''),adv===c?[h('span','btn-2l-t',null,[h('span',null,{text:label}),h('small',null,{text:'THE PITCH SAYS SO'})])]:label,
function(){act('tossChoose',c);},{fid:'md-'+c,label:label.charAt(0)+label.slice(1).toLowerCase()+(adv===c?'. The pitch report says so.':'')});
};
foot.push(tb('bat','BAT FIRST'));
foot.push(tb('bowl','BOWL FIRST'));
}else if(toss&&centre){

foot.push(X.primary(choiceBtn('btn-primary','play','PLAY THE MATCH','You bat and bowl every ball.',function(){hintDone();act('toCentre',{play:true});},'md-play')));
foot.push(choiceBtn('btn-secondary',null,'MANAGE IT','Sim overs, watch the highlights, make the calls.',function(){hintDone();act('toCentre');},'md-manage'));
foot.push(simSmall('SIM RESULT'));
if(!hintSeen())foot.push(h('p','mg-md-hint',{text:'Play it, or manage from the dugout. Switch any time.'}));
footCls='mg-md-foot mg-md-foot--choice';
}else if(toss){
foot.push(simSmall('SIM RESULT'));
footCls='mg-md-foot';
}else{

foot.push(X.primary(K.btn('btn-primary',[h('span',null,{text:'THE TOSS'}),icon('toss')],function(){tossSheet();},{fid:'md-toss'})));
foot.push(simSmall('SIM RESULT'));
footCls='mg-md-foot';
}
if(!centre&&(toss||live))body.push(X.note('The match centre is being painted. Sim it for now: every ball is still played on the real engine.','mg-note--warn'));
var scr=X.panel({title:'MATCH DAY',cls:'mg-panel--md panel--wide',body:body,foot:foot,footCls:footCls,scrollKey:'md-'+fx.key,
right:toss?tossVerdict(toss,'mg-md-verdict--head'):null});
scr.__back=function(){if(toss&&toss.choose)return true;act('home');return true;};

var ui=X.state().ui,sig=toss?fx.key+(toss.won?':w':':l')+(toss.choose?':c':'')+(toss.decision||''):'';
if(sig&&ui.mdToss!==sig)scr.__mounted=function(){var b=scr.querySelector('.panel-body');if(b)b.scrollTop=0;};
ui.mdToss=sig;
return scr;
},'Match day');



function impTag(r){var t=r&&r.sub?'IMPACT':r&&r.desig==='bat'?'DESIGNATED':'';return t?h('small','mg-imp-tag',{text:t}):null;}
function batTable(inn,key){
var rows=arr(inn.batting);
return K.table([
{t:'BATTER',v:function(r){return h('span','mg-sc-bat',null,[X.nameEl('b',null,upper(r.short||r.name)),impTag(r),h('small',null,{text:r.notOut?'NOT OUT':str(r.how)})]);}},
{t:'R',v:function(r){return r.runs+(r.notOut?'*':'');},cls:'is-key'},{t:'B',k:'balls'},{t:'4s',k:'fours'},{t:'6s',k:'sixes'},
{t:'SR',v:function(r){return r.balls?num(r.sr,0).toFixed(0):'\u2014';}}
],rows,{key:'bat-'+key,compact:true,label:'Batting'});
}
function bowlTable(inn,key){
return K.table([
{t:'BOWLER',v:function(r){return h('span','mg-sc-bat',null,[X.nameEl('b',null,upper(r.short||r.name)),impTag(r)]);}},
{t:'O',k:'overs'},{t:'M',k:'maidens'},{t:'R',k:'runs'},{t:'W',k:'wickets',cls:'is-key'},{t:'ECON',v:function(r){return num(r.econ,0).toFixed(1);}}
],arr(inn.bowling),{key:'bowl-'+key,compact:true,label:'Bowling'});
}
function scorecardEl(sc,opts){
opts=opts||{};
var S=X.state(),ui=S.ui.sc||(S.ui.sc={}),inns=arr(sc&&sc.innings);
if(!inns.length)return X.note('No scorecard for this match.');
if(ui.key!==opts.key){ui.key=opts.key;ui.open={};ui.open[inns.length-1]=true;}
return h('div','mg-sc',null,inns.map(function(inn,i){
var t=inn.total||{runs:inn.runs,wickets:inn.wickets,overs:''},open= !!ui.open[i],ex=inn.extras||{};
var title=upper((inn.team&&(inn.team.short||inn.team.name))||'')+(inns.length>2?' · '+(inn.sideInnings===2?'2ND':'1ST')+' INNINGS':'');
var line=t.runs+(t.wickets>=10?'':'/'+t.wickets)+(t.declared?' DEC':'')+(t.overs?' ('+t.overs+')':'');
return h('section','mg-sc-inn'+(open?' is-open':''),null,[
K.tap('mg-sc-head',{'aria-expanded':open?'true':'false','data-fid':'sc-'+i},[h('b',null,{text:title}),h('span','num',{text:line}),icon(open?'up':'down','mg-sc-arr')],function(){ui.open[i]= !open;X.refresh();}),
open?h('div','mg-sc-body',null,[batTable(inn,i),
h('p','mg-sc-extras num',{text:marks('EXTRAS '+num(ex.total,0)+' (B '+num(ex.byes,0)+', LB '+num(ex.legbyes,0)+', W '+num(ex.wides,0)+', NB '+num(ex.noballs,0)+(num(ex.pen,0)?', PEN '+num(ex.pen,0):'')+')')}),
arr(inn.didNotBat).length?h('p','mg-sc-dnb',null,[h('small',null,{text:'DID NOT BAT '})].concat(inn.didNotBat.map(function(p,j){return[j?', ':'',X.nameEl('span',null,upper(p.short||p.name))];}))):null,
arr(inn.fow).length?h('p','mg-sc-fow num',{text:'FALL: '+inn.fow.map(function(f){return f.wicket+'-'+f.runs;}).join(', ')}):null,

arr(sc.impact).concat(arr(sc.desig)).filter(function(e){return e.side===inn.battingSide;}).map(function(e){return h('p','mg-sc-fow mg-sc-imp',{text:e.text});}),
bowlTable(inn,i)]):null
]);
}));
}
MUI.scorecardEl=scorecardEl;


var LV=[-2,-1,0,1,2];



function verdictEl(r){
var V=(MD().VERDICT||{}).words||{},v=r.verdict||'even';
if(v==='base')return h('small','mg-use-v mg-use-v--base',{text:V.base||'THE BASE'});
var w=Math.round(num(r.worth,0));
return h('span','mg-use-v mg-use-v--'+v,null,[h('b',null,{text:V[v]||upper(v)}),h('small','num',{text:(w>0?'+':w<0?'\u2212':'±')+Math.abs(w)+' RUNS'})]);
}




function SW(){return(TC.ManagerStory&&TC.ManagerStory.WORDS)||{};}
function phaseRows(st){
return h('ul','mg-ph',null,arr(st.rows).map(function(r){
return h('li','mg-ph-row'+(r.diff&& !r.even?(r.good?' is-good':' is-bad'):''),null,[
h('small','mg-ph-k',{text:marks(r.label)}),
h('span','mg-ph-l',null,[h('b',null,{text:r.call}),h('span','num mg-ph-n',{text:' · '+r.text})]),
r.diff?h('small','mg-ph-d',{text:r.diff}):null
]);
}));
}
function usageCard(u,tac,st){
if(!u&& !st)return null;
var rows=[],vmap={},W=SW();
arr(tac&&tac.sliders).forEach(function(s){vmap[s.kind+':'+s.l]=s;});
['bat','bowl'].forEach(function(kind){
LV.forEach(function(l){var x=u&&u[kind]&&u[kind][String(l)];if(x&&x.balls)rows.push({kind:kind,l:l,x:x,v:vmap[kind+':'+l]||null});});
});
if(st&&arr(st.rows).length){
var off=rows.some(function(r){return r.l!==0;})||arr(tac&&tac.plans).length>0;
var kids=[st.head?h('p','mg-ph-head',null,[icon('pin','mg-ph-head-ic'),h('b',null,{text:st.head})])
:st.first?X.note(str(W.first||'').replace('{fmt}',((W.fmtName||{})[st.fmt]||st.fmt||'')),'mg-note--quiet'):null,phaseRows(st)];
if(off)return X.card('WHAT THE TACTICS DID',null,kids.concat([sliderBits(rows,tac)]),'mg-rep-tac');
return X.card('WHAT THE TACTICS DID',null,kids.concat([X.note(W.allNormal||'','mg-note--quiet')]),'mg-rep-tac');
}
if(!rows.length)return null;
return X.card('WHAT THE SLIDERS DID',null,[sliderBits(rows,tac)]);
}

function sliderBits(rows,tac){
var cols=[
{t:'SLIDER',v:function(r){return h('span','mg-use-k',null,[h('small',null,{text:r.kind==='bat'?'BAT':'BOWL'}),X.aggChip(r.l)]);}},
{t:'RUNS',v:function(r){return r.x.runs;}},{t:'WKTS',v:function(r){return r.x.wkts;},cls:'is-key'}
];
if(!tac)cols.splice(1,0,{t:'BALLS',v:function(r){return r.x.balls;}});
if(tac)cols.push({t:'VERDICT',v:function(r){return r.v?verdictEl(r.v):h('small',null,{text:'\u2014'});}});
else cols.push({t:'RPO',v:function(r){return(r.x.runs*6/Math.max(1,r.x.balls)).toFixed(1);}});
var tbl=K.table(cols,rows,{key:'usage',compact:true,label:'What the sliders did'});
var plans=arr(tac&&tac.plans).map(function(p){
return h('p','mg-rev-line mg-use-plan',null,[icon('ball'),h('b',null,{text:upper(p.name)}),h('span','num',{text:' · '+p.overs+' OV · '+p.wkts+'/'+p.runs+' · '}),verdictEl(p)]);
});
var V=MD().VERDICT||{};
return h('div','mg-use',null,[rows.length?tbl:null].concat(plans).concat([
X.note(tac?(V.note||'Each setting against your NORMAL balls in this match.'):'Batting rows are your batters at each setting; bowling rows, your bowlers. Runs and wickets as they fell.')]));
}


function turningCard(tac,st){
var tn=st&&st.turn&&st.turn.text?st.turn:null,txt=tn?tn.text+(tn.end?' '+tn.end:''):tac&&tac.turning&&tac.turning.text?tac.turning.text:'';
if(!txt&& !(tac&&tac.line))return null;
return X.card('THE TURNING POINT',null,[
txt?h('p','mg-rep-turn'+(tn?' is-'+(tn.ours?'ours':'theirs'):''),null,[icon('flame','mg-rep-turn-ic'),h('span',null,{text:txt})]):null,
tac&&tac.line?h('p','mg-rep-call',null,[icon('pin'),h('b',null,{text:tac.line})]):null
],'mg-rep-turncard');
}

function decisionCard(dv){
if(!dv)return null;
var D=SW().dec||{},f=function(t,v){return str(t).replace(/\{(\w+)\}/g,function(m0,k){return v[k]!==undefined&&v[k]!==null?String(v[k]):'';});};
var T=TC.ManagerStory?TC.ManagerStory.title:function(s){return str(s);};
var out=T(dv.out),inn=T(dv['in']),who=T(dv.name);
var first=dv.silent?f(D.silent,{out:out}):f(dv.st==='drop'?D.dropped:D.backed,{out:out,'in':inn});
var did= !dv.inXI?f(D.benched,{who:who}): !dv.batted?f(D.missed,{who:who}):f(dv.notOut?D.madeNo:D.made,{who:who,r:dv.runs,b:dv.balls});
var V={worked:D.worked,failed:D.failed,even:D.even},vcls={worked:'extend',failed:'sacked',even:'keep'};
return X.card(D.title||'THE OPENER',dv.verdict?h('b','mg-verdict mg-verdict--'+vcls[dv.verdict],{text:V[dv.verdict]||''}):null,[
h('p','mg-rep-dec',null,[icon('pin','mg-rep-dec-ic'),h('span',null,{text:first+' '+did})]),
h('small','mg-rep-dec-n num',{text:f(D.so,{n:dv.n,r:dv.total,runs:dv.total===1?'RUN':'RUNS'})})
],'mg-rep-deccard');
}


var BOOK_LIST={winR:'BIGGEST WIN',winW:'BIGGEST WIN',lossR:'HEAVIEST DEFEAT',lossW:'HEAVIEST DEFEAT',close:'THE CLOSEST FINISH',hi:'HIGHEST TOTAL',
lo:'LOWEST TOTAL',chase:'THE BIGGEST CHASE',def:'THE SMALLEST DEFENCE',hs:'HIGHEST SCORE',bb:'BEST BOWLING',ps:'BEST PARTNERSHIP'};
function bookLine(r){
var bk=r&&r.book,recs=bk&&arr(bk.records),fx=r.fixture||{};
if(!recs|| !recs.length)return null;
var nat=fx.level==='international';
var words=recs.slice(0,3).map(function(x){
return(x.scope==='career'?'CAREER BEST':nat?'TEAM RECORD':'CLUB RECORD')+' · '+(BOOK_LIST[x.list]||upper(x.list||''))+(x.format?' ('+(x.format==='TEST'?'MULTI-DAY':x.format)+')':'');
});
var tab= /^(hs|bb|ps)$/.test(recs[0].list)?'players':'matches';
return h('div','mg-rep-book',null,[icon('star','mg-rep-book-ic'),h('span',null,words.map(function(w){return h('b',null,{text:w});})),
MUI.has('mybook')?K.btn('btn-secondary btn-sm',[h('span',null,{text:'MY BOOK'}),icon('next')],function(){X.show('mybook',{tab:tab});},{fid:'rep-book'}):null]);
}


function derbyReport(r){
var dv=r&&r.derby;
if(!dv)return null;
var W=DW(),R=W.rights||{},rt=dv.rights,f=dv.fans,bd=num(dv.board,0),sign=function(v){return(v>0?'+':v<0?'\u2212':'')+Math.abs(v);};
var said=dv.press&&dv.press!=='quiet'?((W.answer||{}).said||{})[dv.press]:null;
return X.card(upper(dv.name),null,[
dv.line?h('p','mg-dby-line',{text:dv.line}):null,
rt?h('p','mg-dby-rights',null,[h('small',null,{text:'BRAGGING RIGHTS '}),h('b','mg-verdict mg-verdict--'+(rt.who==='yours'?'extend':rt.who==='theirs'?'sacked':'keep'),{text:R[rt.who]||upper(rt.who)})]):null,
h('div','mg-sumstrip mg-sumstrip--3',null,[
f?X.kv('THE FANS',f.word,f.d>0?'is-up':f.d<0?'is-down':''):X.kv('THE XI',dv.mood?sign(dv.mood)+' MOOD':'\u2014',dv.mood>0?'is-up':dv.mood<0?'is-down':''),
X.kv('THE BOARD',bd?sign(bd):'\u2014',bd>0?'is-up':bd<0?'is-down':''),
X.kv('THIS SEASON',recW(dv.season))]),
said?h('p','mg-dby-said',null,[icon('mic'),h('b',null,{text:said+(dv.press==='fire'?': IT COUNTED FOR MORE.':': IT COUNTED FOR LESS.')})]):null
],'mg-card--derby mg-rep-dby');
}



function achLine(d,m,r){
var Ac=TC.Achievements,U0=TC.UI;
if(!d|| !U0||typeof U0.achLine!=='function')return null;
if(!d.event&&Ac&&typeof Ac.mgKey==='function'){try{d.event={key:Ac.mgKey(m,r)};}catch(e){}}
return safe(function(){return U0.achLine(d);},null);
}


var DEBUT_TAILS=[' gets {his} first game. {He} shook everyone\'s hand twice.',' gets {his} first game. {His} family filled a whole row of the stand.',
' gets {his} first game. {He} was in the dressing room two hours early.',' gets {his} first game. {He} has kept the team sheet.',
' gets {his} first game. {He} wore the cap all through lunch.',' gets {his} first game. {He} ironed {his} whites the night before.'];
function debutTail(key,i){
var k=str(key),hs=0;
for(var j=0;j<k.length;j++)hs=(hs*31+k.charCodeAt(j))%1000003;
return i<DEBUT_TAILS.length?DEBUT_TAILS[(hs+i)%DEBUT_TAILS.length]:' gets {his} first game.';
}
MUI.debutTail=debutTail;
MUI.define('report',function(d){
var m=mgr(),r=d.report;
if(!r)return X.panel({title:'MATCH REPORT',body:[K.empty('No report for this match.','news')]});
var fx=r.fixture||{},word=r.won?'WON':r.lost?'LOST':r.drawn?'DRAWN':r.tied?'TIED':'NO RESULT',cls=r.won?'won':r.lost?'lost':'drawn';
var B=r.board||{},delta=num(B.delta,0);
var body=[
h('section','mg-rep-head mg-rep-head--'+cls,null,[
h('div','mg-rep-stamp',{text:word}),
h('div','mg-rep-txt',null,[h('b',null,{text:upper(r.result||'')}),h('small',null,{text:marks(upper(fx.competition||'')+(fx.stage?' · '+upper(fx.stage):''))})]),
X.vsBlock(fx.team,fx.opponent,'mg-rep-vs')
]),
h('div','mg-sumstrip',null,[
X.kv('THE BOARD',Math.round(num(B.before,0))+' \u2192 '+Math.round(num(B.after,0)),delta>0?'is-up':delta<0?'is-down':''),
r.table?X.kv('TABLE',X.ordinalUp(r.table.pos)+' OF '+r.table.of):null,
r.humanBalls?X.kv('YOUR BALLS',String(r.humanBalls)):null,
r.money&&r.money.gate?X.kv('THE GATE','+'+X.money(r.money.gate),'is-up'):null
]),
B.statement?h('p','mg-board-line',{text:B.statement}):null,
achLine(d,m,r),
bookLine(r),
derbyReport(r),
typeof MUI.rivalReport==='function'?safe(function(){return MUI.rivalReport(r);},null):null
];
var best=[];
if(r.potm)best.push(h('div','mg-best mg-best--potm',null,[icon('star'),h('span',null,[h('small',null,{text:'PLAYER OF THE MATCH'}),X.fitName('mg-best-n',upper(r.potm.name)),h('small','num',{text:r.potm.line||''})])]));
if(r.top&&r.top.bat)best.push(h('div','mg-best',null,[icon('bat'),h('span',null,[h('small',null,{text:'OUR TOP SCORER'}),X.fitName('mg-best-n',upper(r.top.bat.name)),h('small','num',{text:r.top.bat.runs+(r.top.bat.notOut?'*':'')+' ('+r.top.bat.balls+')'})])]));
if(r.top&&r.top.bowl)best.push(h('div','mg-best',null,[icon('ball'),h('span',null,[h('small',null,{text:'OUR BEST BOWLER'}),X.fitName('mg-best-n',upper(r.top.bowl.name)),h('small','num',{text:r.top.bowl.wickets+'-'+r.top.bowl.runs+' ('+r.top.bowl.overs+')'})])]));
if(best.length)body.push(h('div','mg-bests',null,best));
body.push(turningCard(r.tactics,r.story));
if(r.story&&r.story.dec)body.push(decisionCard(r.story.dec));
body.push(usageCard(r.usage,r.tactics,r.story&&r.story.tac));

if(arr(r.debuts).length)body.push(X.card('DEBUTS',null,r.debuts.map(function(id,i){
var v=safe(function(){return TC.World.player(id);},null),tail=debutTail(r.key,i);
return h('p','mg-rev-line',null,[icon('cap'),X.nameEl('b',null,upper(v?v.name:id)),h('span',null,{text:TC.Pron?TC.Pron.fill(tail,v||id):tail.replace(/\{(his|He|His)\}/g,'$1')})]);
})));

var hurt=arr(r.injuries).filter(function(x){return!x.fit;}),back=arr(r.injuries).filter(function(x){return x.fit;});
if(hurt.length||back.length)body.push(X.card('THE PHYSIO',null,hurt.map(function(x){
return h('p','mg-rev-line mg-rep-inj',null,[icon('plus','mg-inj-ic'),X.nameEl('b',null,upper(x.name||'')),
h('span',null,{text:' · '+str(x.word||'')+(x.worse?', worse':'')+' · '+(x.bat?'can bat, not bowl, for ':'out for ')+x.n+(x.n===1?' match':' matches')+'.'})]);
}).concat(back.map(function(x){return h('p','mg-rev-line mg-rep-inj is-fit',null,[icon('check','mg-inj-ic'),X.nameEl('b',null,upper(x.name||'')),h('span',null,{text:' · fit again'+(x.back?', back in the XI.':'.')})]);}))));

var gains=arr(r.training);
if(gains.length){
var KW=((((MD().DYN||{}).train)||{}).keys)||{};
body.push(X.card('TRAINING',h('span','num',{text:'+'+gains.length}),gains.map(function(x){
return h('p','mg-rev-line mg-rep-train',null,[icon('train','mg-train-ic'),h('b',null,{text:'+1 '+(KW[x.key]||upper(x.key))}),h('span',null,{text:' for '}),X.nameEl('b',null,upper(x.name||''))]);
})));
}

var room=arr(r.morale).filter(function(x){return x&&x.text;});
if(room.length)body.push(X.card((((MD().PROG||{}).mor)||{}).room||'THE DRESSING ROOM',null,room.map(function(x){
return h('p','mg-rev-line mg-rep-mood'+(x.k==='kept'?' is-kept':''),null,[icon(x.k==='kept'?'mood3':'mood0','mg-mood-ic'),h('span',null,{text:x.text})]);
})));
body.push(X.card('THE SCORECARD',null,[scorecardEl(r.scorecard,{key:r.key})]));
if(arr(r.feed).length){
var V=(TC.ProFeed&&TC.ProFeed.VOICES)||MD().VOICES||{};
body.push(X.card('THE FEED',null,[h('ol','mg-posts',null,r.feed.map(function(p){
var v=V[p.h]||{name:p.h,handle:'@'+p.h,color:'#3FD0E8'};
return h('li','mg-post',{style:{'--vc':v.color||'#3FD0E8'}},[h('span','mg-post-av',{text:str(v.name||'?').charAt(0).toUpperCase()}),
h('div','mg-post-body',null,[h('span','mg-post-who',null,[h('b',null,{text:v.name||''}),h('small',null,{text:v.handle||''})]),h('p','mg-post-t',{text:p.t})])]);
}))]));
}
var foot=[X.primary(K.btn('btn-primary btn-block',[h('span',null,{text:'CONTINUE'}),icon('next')],function(){act('afterReport');},{fid:'rep-go'}))];
var scr=X.panel({title:'MATCH REPORT',cls:'mg-panel--report panel--wide',body:body,foot:foot,scrollKey:'rep-'+r.key,noBack:true});
scr.__back=function(){act('afterReport');return true;};
return scr;
},'Match report',true);





MUI.trophyMoment=function(r,onDone){
var fx=r&&r.fixture||{},team=X.teamOf(fx.team?fx.team.ref:null),Cm=TC.Ceremony;
var tier=Cm&&typeof Cm.tier==='function'?Cm.tier({event:fx.event||null,compId:fx.compId||null,level:fx.level||null,ref:fx.team?fx.team.ref:null,title:fx.competition})||'stage':'big';
var spec=Cm&&typeof Cm.spec==='function'?Cm.spec(tier):{flashes:true,chime:true,ovation:0.8,line:'The captain lifts it. The coach stands at the back, as is traditional, and claps the exact right amount.'};
var shape=tier==='club'?'plate': /four|first-class|test/i.test(fx.competition||'')?'urn':fx.level==='franchise'?'bats':'bowl';


var evT=null;
try{evT=fx.compId&&TC.Tourney&&typeof TC.Tourney.trophy==='function'?TC.Tourney.trophy(fx.compId):null;}catch(eT){evT=null;}
var cup=TC.ProWorldUI&&typeof TC.ProWorldUI.trophyEl==='function'?TC.ProWorldUI.trophyEl(evT?{shape:evT.shape,metal:evT.metal,name:evT.name}:{shape:shape,metal:tier==='club'?'silver':'gold',name:fx.competition},'mg-cup'):icon('trophy','mg-cup');
var words=MUI.trophyWords(r);
try{
if(TC.Audio){
if(spec.chime)TC.Audio.play('pa_chime');
X.later(function(){try{TC.Audio.play('ovation',{intensity:tier==='big'?0.8:spec.ovation});}catch(e){}},spec.chime?600:250);
}
}catch(e){}
MUI.moment({id:'trophy',cls:'mg-moment--trophy mg-moment--'+tier,label:'Champions',go:'DRESSING ROOM',onDone:onDone,flash: !!spec.flashes,kids:[
cup,
h('div','mg-moment-eyebrow',{text:upper(fx.competition||'THE FINAL')}),
h('h3','mg-moment-t',{text:'CHAMPIONS'}),
h('p','mg-moment-team',{text:upper(team.name||'')}),
h('p','mg-moment-line',{text:words?words.line:spec.line||''}),
h('p','mg-moment-sub',{text:upper([r.result||'',words&&words.record?words.record:''].filter(Boolean).join(' · '))})
]});
};



MUI.trophyWords=function(r){
var Mg=M(),f=null;
try{f=Mg&&typeof Mg.titleFacts==='function'?Mg.titleFacts(mgr(),r):null;}catch(e){f=null;}
if(!f)return null;
var team=f.team||'the side';
var lead=f.first?'Your first title as a manager.':f.run===3?'Three in a row with '+team+'.':f.run===2?'Two in a row with '+team+'.'
:f.drought?'Your first title in '+f.drought+' seasons.':'Title number '+f.n+' of your career.';
var board=f.chairman?' '+f.chairman.replace(/ /g,'\u00a0')+' rings from the board to say well done.':'';
var rec=f.w+f.l+f.d>0?'W'+f.w+' L'+f.l+(f.d?' D'+f.d:'')+' THIS SEASON':'';
return{line:lead+board,record:rec};
};
})(window.TC=window.TC||{});
