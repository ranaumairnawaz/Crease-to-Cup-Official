



















(function(TC){
'use strict';
var MU=TC.ModesUI;
if(!MU|| !MU.kit||typeof MU.addScreen!=='function')return;
var K=MU.kit,h=K.h,tap=K.tap,btn=K.btn,svg=K.svg,upper=K.upper;
var SUI=TC.SeriesUI={};
function SR(){return TC.Series||null;}
function M(){return TC.Modes||null;}
function PS(){return TC.PlaySides||null;}
function plural(n,a){return n+' '+a+(n===1?'':'s');}

function ab(x){return upper(x).replace(/-/g,'-\u2060');}
function flagOf(side,w){return side&&side.flag?K.flag(side.flag,w):null;}
function sideEl(side,w){
var f=flagOf(side,w);
return h('span','mk-side'+(f?'':' mk-side--nf'),null,[f||h('span','mk-side-xi',{'aria-hidden':'true',text:'XI'}),h('b','mk-abbr',{text:upper(side?side.abbr:'?')})]);
}


function tight(side){
if(!side)return h('span','mk-abbr',{text:'?'});
var g=PS()&&PS().isGreat&&PS().isGreat(side.id);
if(!g)return h('span','mk-abbr',{text:upper(side.abbr)});
return h('span','mk-abbr mk-abbr--2',null,[h('span',null,{text:side.flag||'WORLD'}),h('small','mk-abbr-g',{text:side.flag?'GREATS':'XI'})]);
}


function tileT(x,cls){
var g=x.set==='greats'&&x.flag;
if(!g)return h('span',cls,{text:upper(x.set==='intl'?x.abbr:x.abbr.replace(/ GREATS$/,''))});
return h('span',cls+' mk-abbr--2',null,[h('span',null,{text:upper(x.flag)}),h('small','mk-abbr-g',{text:'GREATS'})]);
}
function sets(){var P=PS();try{return P?P.sets():[];}catch(e){return[];}}

function lineOf(id){var P=PS();return P&&P.line?P.line(id):'m';}
function setsOn(line){return sets().filter(function(s){return(s.id==='women'?'f':'m')===line;});}
function sideById(id){var S=SR();return S?S.sideInfo(id):null;}



function sidePick(value,onChange,label,line){
var all=line?setsOn(line):sets(),cur=null,wrap=h('div','mk-pick',{role:'group','aria-label':label});
all.forEach(function(s){s.sides.forEach(function(x){if(x.id===value)cur=s.id;});});
cur=cur||(all[0]?all[0].id:null);
var row=h('div');
function draw(){
row.innerHTML='';
var s=null;
all.forEach(function(x){if(x.id===cur)s=x;});
if(!s)return;
row.appendChild(K.chips(s.sides.map(function(x){
return{id:x.id,aria:x.name,el:[flagOf(x,22)||h('span','mk-side-xi',{'aria-hidden':'true',text:'XI'}),tileT(x,'md-chip-t')]};
}),value,function(id){value=id;onChange(id);},label,'md-chips--teams mk-chips'));
}
if(all.length>1)wrap.appendChild(K.seg(all.map(function(s){return{id:s.id,label:s.label};}),cur,function(id){cur=id;draw();},label+': the sides','md-seg--sm mk-sets'));
wrap.appendChild(row);
draw();
wrap.setValue=function(id){value=id;all.forEach(function(s){s.sides.forEach(function(x){if(x.id===id)cur=s.id;});});draw();};
return wrap;
}

function fieldPick(st,n,onChange){
var all=setsOn(lineOf(st.team)),cur=all[0]?all[0].id:null,wrap=h('div','mk-field',{role:'group','aria-label':'The other sides'});
var grid=h('div','mk-grid'),said=h('p','sec-note mk-picked');
function picked(){return st.sides.filter(function(id){return id!==st.team;});}
function draw(){
grid.innerHTML='';
var s=null,have=picked();
all.forEach(function(x){if(x.id===cur)s=x;});
(s?s.sides:[]).forEach(function(x){
if(x.id===st.team)return;
var on=have.indexOf(x.id)>=0;
var b=h('button','mk-tog'+(on?' is-on':'')+(x.set==='greats'?' is-great':''),{type:'button',role:'checkbox','aria-checked':on?'true':'false','aria-label':x.name},[
flagOf(x,20)||h('span','mk-side-xi',{'aria-hidden':'true',text:'XI'}),tileT(x,'mk-tog-t')]);
tap(b,function(){
var l=picked(),i=l.indexOf(x.id);
if(i>=0)l.splice(i,1);
else if(l.length>=n-1){MU.toast('That is '+plural(n,'side')+' already. Take one out first.');return;}
else l.push(x.id);
st.sides=l;
draw();onChange();
});
grid.appendChild(b);
});


var have2=picked(),groups=[];
all.forEach(function(s2){
var ids=have2.filter(function(id){return s2.sides.some(function(x){return x.id===id;});});
if(ids.length)groups.push({s:s2,names:ids.map(function(id){var x=sideById(id);return x?(s2.id==='greats'?String(x.abbr).replace(/ GREATS$/,''):x.abbr):id;})});
});
var left=n-1-have2.length;
said.innerHTML='';
said.appendChild(h('span','mk-picked-k',{text:left<=0?'PLAYING':'PICK '+left+' MORE, OR THE STRONGEST LEFT PLAY.'+(groups.length?' SO FAR':'')}));
groups.forEach(function(g){
said.appendChild(h('span','mk-picked-g'+(g.s.id==='greats'?' is-great':''),null,[h('b',null,{text:upper(g.s.label)+': '}),g.names.join(', ')]));
});
}
if(all.length>1)wrap.appendChild(K.seg(all.map(function(s){return{id:s.id,label:s.label};}),cur,function(id){cur=id;draw();},'The other sides','md-seg--sm mk-sets'));

wrap.appendChild(said);
wrap.appendChild(grid);
wrap.redraw=draw;
draw();
return wrap;
}


var WOMEN_NOTE='A women\'s XI plays women\'s XIs.';
function builder(st,inf,m){
var S=SR(),cur=S.inProgress(),notice=S.notice();
if(notice)K.later(function(){MU.toast(notice);},300);
st=S.norm(st);
var summary=h('p','panel-summary num'),body=h('div');
function fmtItems(){
var l=[{id:'T10',label:'T10'},{id:'T20',label:'T20'},{id:'ODI',label:'ODI'}];
if(st.kind==='series')l.push({id:'TEST',label:'TEST'});
return l;
}
function lengthNote(){
if(st.format==='TEST')return'A Test is THE LAST DAY: the first three innings are played out, then you bat the last session to win it or save it.';

return(st.format==='ODI'?'An ':'A ')+st.format+' cut to '+st.overs+' overs a side, so a match is quick. Every other match in it is played to the same length.';
}
function sync(){
var me=sideById(st.team),op=sideById(st.opp);
var what=st.kind==='series'?{what:st.matches+'-MATCH '+st.format+' SERIES',who:ab(me?me.abbr:st.team)+' V '+ab(op?op.abbr:st.opp)}
:{what:st.size+' SIDES · '+(st.shape==='ko'?'KNOCKOUT':'GROUPS')+' · '+st.format,who:''};

var len=st.overs>0?(st.format==='TEST'?st.overs+' OVERS ON THE LAST DAY':st.overs+' OVERS A SIDE'):st.format;
summary.innerHTML='';
summary.appendChild(h('span','mk-sum-l',{text:K.glued(what.what+' · '+len)}));
if(what.who)summary.appendChild(h('span','mk-sum-l',{text:K.glued(what.who)}));
}
function draw(){
st=S.norm(st);
var sc=body.parentNode&&body.parentNode.classList&&body.parentNode.classList.contains('md-body')?body.parentNode:null,top=sc?sc.scrollTop:0;
if(sc)K.later(function(){sc.scrollTop=top;},0);
body.innerHTML='';
var secs=[];
secs.push(K.section('MAKE',[K.seg([{id:'series',label:'A SERIES'},{id:'tour',label:'A TOURNAMENT'}],st.kind,function(v){st.kind=v;draw();},'Series or tournament')]));
secs.push(K.section('FORMAT',[K.seg(fmtItems(),st.format,function(v){st.format=v;st.overs=S.oversFor(v,-1);draw();},'Format')]));
secs.push(K.section('YOUR SIDE',[sidePick(st.team,function(id){
if(id===st.opp)st.opp=st.team;
st.team=id;st.sides=st.sides.filter(function(x){return x!==id;});draw();
},'Your side')]));
if(st.kind==='series'){
secs.push(K.section('THE OPPONENT',[sidePick(st.opp,function(id){if(id===st.team)st.team=st.opp;st.opp=id;draw();},'The opponent',lineOf(st.team))],
null,lineOf(st.team)==='f'?WOMEN_NOTE:PS()&&PS().isGreat&&(PS().isGreat(st.team)||PS().isGreat(st.opp))?'THE GREATS v TODAY: the best side the game can pick against today\'s.':null));
secs.push(K.section('MATCHES',[K.seg(S.MATCHES.map(function(n){return{id:n,label:n+' MATCHES'};}),st.matches,function(v){st.matches=Number(v);sync();},'Matches')]));
}else{
var field=null;
secs.push(K.section('SIDES',[K.seg(S.SIZES.map(function(n){return{id:n,label:String(n)};}),st.size,function(v){st.size=Number(v);draw();},'Sides'),
K.seg([{id:'groups',label:'GROUPS'},{id:'ko',label:'KNOCKOUT'}],st.shape,function(v){st.shape=v;draw();},'Shape','md-seg--sm')],
null,shapeNote(st)));
field=fieldPick(st,st.size,function(){sync();});
secs.push(K.section('THE OTHER SIDES',[field],null,lineOf(st.team)==='f'?WOMEN_NOTE:null));
}
secs.push(K.section('THE HOST',[K.chips(S.hosts().map(function(c){return{id:c,aria:S.hostName(c),el:[K.flag(c,22),h('span','md-chip-t',{text:c})]};}),st.host,
function(c){st.host=c;sync();},'The host','md-chips--teams mk-chips')],null,st.kind==='tour'?'The tournament is played at its grounds and named after it.':'The series is played at its grounds.'));
var ov=S.OVERS[st.format]||S.OVERS.T20;
secs.push(K.section('LENGTH',[K.seg(ov.map(function(o){return{id:o,label:[h('b','num',{text:String(o)}),' OVERS']};}),st.overs,function(v){st.overs=Number(v);draw();},'Overs')],null,lengthNote()));
secs.push(K.diffSection(st,sync));
var hist=(m.store().make||{}).history||[];
if(hist.length)secs.push(K.section('ROLL OF HONOUR',[rollEl(hist.slice(0,10))]));
K.append(body,secs);
sync();
}
draw();
var warn=cur?h('div','md-warn',null,[h('b',null,{text:(cur.kind==='tour'?'A TOURNAMENT':'A SERIES')+' IS ON: '}),upper(cur.name)+'. Starting a new one ends it. ',
tap(h('button','md-link',{type:'button'},'CONTINUE IT INSTEAD'),function(){S.resume();})]):null;
return K.panel('MAKE A SERIES',K.goHub,[warn,body],[summary,K.startBtn(cur?'START A NEW ONE':'START',function(){S.startNew(st);})],{eyebrow:'PLAY NOW',cls:'mk-build'});
}
function shapeNote(st){
if(st.shape==='ko')return st.size===6?'Lose and you are out. The top two seeds wait in the semi-finals.':'Lose and you are out.';
return st.size>=8?'Two groups of four. The top two of each to the semi-finals.':st.size===6?'One table. The top four to the semi-finals.':'One table. The top two meet in the final.';
}
function rollEl(hist){
return h('div','md-rh',null,hist.map(function(x){
var nm={};
(x.names||[]).forEach(function(r){nm[r[0]]={abbr:r[1],flag:r[2]};});
var ch=x.champion?nm[x.champion]||{abbr:x.champion}:null,me=nm[x.team]||{abbr:x.team};
var won=x.finish==='Champions'||x.finish==='Series won';
var top=x.kind==='series'?ab(me.abbr)+': '+upper(x.finish)+(x.score?' '+x.score:''):(ch?ab(ch.abbr)+' WON IT':'FINISHED');
return h('div','md-rh-r'+(won?' is-won':''),null,[ch&&ch.flag?K.flag(ch.flag,22):me.flag?K.flag(me.flag,22):h('span','mk-side-xi',{text:'XI'}),
h('span','md-rh-t',null,[h('b',null,{text:top}),h('small',null,{text:upper(x.name)+' · '+x.format+(x.at?' · '+x.at:'')})]),
h('span','md-rh-f',{text:x.kind==='series'?'':upper(x.finish||'')})]);
}));
}


function tableEl(g){
var head=h('div','md-tr md-tr--h',null,[h('span','md-tc md-tc--n',{text:g.label}),h('span','md-tc',{text:'P'}),h('span','md-tc',{text:'W'}),h('span','md-tc',{text:'L'}),
h('span','md-tc',{text:'PTS'}),h('span','md-tc md-tc--nrr',{text:'NRR'})]);
return h('div','md-table mk-table'+(g.mine?' is-mine':''),{role:'table','aria-label':g.label},[head].concat(g.rows.map(function(r,i){
return h('div','md-tr'+(r.you?' is-you':'')+(i===g.cut-1?' is-cut':''),{role:'row'},[
h('span','md-tc md-tc--n',null,[h('b','num',{text:String(r.rank)}),r.flag?K.flag(r.flag,20):h('span','mk-side-xi mk-side-xi--sm',{text:'XI'}),tight(r),
r.mark?h('i','rc-mark rc-mark--'+(r.mark==='E'?'e':'q'),{text:r.mark,title:r.mark==='E'?'Out':'Through'}):null]),
h('span','md-tc num',{text:String(r.p)}),h('span','md-tc num',{text:String(r.w)}),h('span','md-tc num',{text:String(r.l)}),h('b','md-tc num',{text:String(r.pts)}),
h('span','md-tc md-tc--nrr num',{text:(r.nrr>=0?'+':'')+r.nrr.toFixed(2)})]);
})));
}
function seriesCard(v){
var s=v.series;
var score=h('div','mk-score',{role:'group','aria-label':s.us.name+' '+s.uw+', '+s.them.name+' '+s.tw},[
sideEl(s.us,40),h('b','mk-score-n num',{text:s.uw+'\u2013'+s.tw}),sideEl(s.them,40)]);
var list=h('div','md-results mk-matches',null,s.matches.map(function(x){
var mine=x.w===v.team.id,tone= !x.played?'':x.drawn|| !x.w?' is-drawn':mine?' is-won':' is-lost';
return h('div','md-result mk-match'+tone,null,[h('span','md-ko-k',{text:x.label}),
h('span','md-result-t',{text:x.played?x.text+(x.sa?' ('+x.sa+' v '+x.sb+')':''):'TO PLAY'})]);
}));
return h('div','mk-series',null,[score,s.d?h('p','sec-note mk-score-d',{text:plural(s.d,'draw').toUpperCase()}):null,list]);
}
function eyebrow(v){
var D=M()&&M().diffName?M().diffName(v.difficultyId):'';


return(v.kind==='series'?v.fmtWord+' SERIES':v.fmtWord+' · '+v.sides.length+' SIDES')+(D?' · DIFFICULTY:\u00a0'+D:'');
}
function stakesEl(line,status){
if(!line)return null;
var tone={decided:'is-good',clinch:'is-good',decider:'is-must',save:'is-must',level:'is-must',through:'is-good',out:'is-out',mustWin:'is-must'}[status]||'';
return h('p','md-race '+tone,{role:'note','data-fid':'mk-race'},[h('span',null,{text:line})]);
}
function nextLine(nx){
if(nx.test){
var t=nx.test.story;
return'THE LAST DAY. '+upper(nx.opp.short)+' '+t.i1.runs+' & '+t.i3.runs+'/'+t.i3.wk+'d, '+upper(nx.me.short)+' '+t.i2.runs+' & '+t.i4.runs+'/'+t.i4.wk+
'. Need '+t.need+' off '+plural(t.overs,'over')+', '+plural(t.inHand,'wicket')+' left. Win it, or bat the session out for a draw.';
}
if(nx.soDue&&MU.soDueLine)return MU.soDueLine(nx);
return nx.aiInnings?upper(nx.opp.name)+' batted first: '+nx.aiInnings.runs+'/'+nx.aiInnings.wickets+'. You need '+(nx.aiInnings.runs+1)+'.'
:'You bat first. Set a total '+upper(nx.opp.name)+' cannot get.';
}


MU.addScreen('mk_hub',function(d){
var v=d.view,nx=d.next,m=M();
var nm=nx?h('div','md-next mk-next',null,[
h('span','md-eyebrow',{text:nx.label}),
h('div','md-next-vs',null,[h('span','md-next-side',null,[flagOf(nx.me,44)||h('span','mk-side-xi mk-side-xi--big',{text:'XI'}),h('b','mk-next-n',{text:upper(nx.me.abbr)})]),
h('span','md-next-v',{text:'V'}),
h('span','md-next-side',null,[flagOf(nx.opp,44)||h('span','mk-side-xi mk-side-xi--big',{text:'XI'}),h('b','mk-next-n',{text:upper(nx.opp.abbr)})])]),
h('p','md-next-l',{text:nextLine(nx)}),
h('p','md-next-g',{text:'AT '+K.venueName(nx.venue)}),
v.series&&v.series.stakes?stakesEl(v.series.stakes.line,v.series.stakes.status):v.race?stakesEl(v.race.line,v.race.status):null
]):null;
var body=[nm];
if(v.series)body.push(K.section('THE SERIES',[seriesCard(v)]));
else{
var tables=v.groups.slice().sort(function(a,b){return(b.mine?1:0)-(a.mine?1:0);}).map(tableEl);
body.push(K.section(v.groupsLabel||v.stageLabel,tables));
var ko=v.knockouts.filter(function(k){return k.a||k.b||k.played;});
if(ko.length)body.push(K.section('KNOCKOUTS',[h('div','md-ko',null,ko.map(function(k){
return h('div','md-ko-r'+(k.mine?' is-mine':''),null,[h('span','md-ko-k',{text:k.label}),
h('span','md-ko-m',null,[flagOf(k.a,18),' '+(k.a?ab(k.a.abbr):'TO COME')+' v '+(k.b?ab(k.b.abbr):'TO COME')+' ',flagOf(k.b,18)]),
h('span','md-ko-t',{text:k.played?k.text:'TO PLAY'})]);
}))]));
if(v.results.length)body.push(K.section('LATEST',[h('div','md-results',null,v.results.slice(0,6).map(function(r){
return h('div','md-result'+(r.mine?' is-mine':''),null,[h('span','md-result-m',null,[flagOf(r.a,16),' '+ab(r.a.abbr)+' '+r.sa+' v '+ab(r.b.abbr)+' '+r.sb+' ',flagOf(r.b,16)]),
h('span','md-result-t',{text:r.text})]);
}))]));
}
body.push(tap(h('button','md-link mk-abandon',{type:'button'},v.kind==='series'?'ABANDON THE SERIES':'ABANDON THE TOURNAMENT'),function(){
K.confirmBox('ABANDON IT?','The '+(v.kind==='series'?'series':'tournament')+' goes, and no one wins it.','ABANDON',function(){var S=SR();if(S)S.clear();if(m)m.menu();});
}));
var sum=v.kind==='series'?ab(v.team.abbr)+' '+v.series.uw+'\u2013'+v.series.tw+' · '+v.stageLabel
:ab(v.team.abbr)+' · WON '+v.summary.won+' · LOST '+v.summary.lost+' · '+v.played+' OF '+v.total+' MATCHES PLAYED';
return K.panel(upper(v.name),function(){if(m)m.menu();},body,[h('p','panel-summary num',{text:K.glued(sum)}),
K.startBtn(nx&&nx.stage==='final'?'THE FINAL':'PLAY',function(){if(typeof d.play==='function')d.play();})],{eyebrow:eyebrow(v),cls:'md-panel--cup mk-panel'});
});


function innLine(label,side,x,note,flagSide){
return h('div','md-round',null,[h('span','md-round-k',null,[flagOf(flagSide,20),tight(flagSide)]),h('b','md-round-v num',{text:x}),h('span','md-round-l',{text:note||''})]);
}
MU.addScreen('mk_result',function(d){
var r=d.result,v=d.view,m=M(),me=v.team,op=sideById(r.opp)||{abbr:r.opp,short:r.opp};
var fo=function(b){return TC.Util&&TC.Util.formatOvers?TC.Util.formatOvers(b):String(b);};
var word=r.won?'WON':r.drawn?'DRAWN':r.tied&& !r.so?'TIED':'LOST';
var banner=h('div','md-res-banner md-res-banner--'+(r.won?'won':r.drawn||word==='TIED'?'tie':'lost'),null,[h('b',null,{text:word}),h('span',null,{text:r.text||''})]);
var rounds;
if(r.test){
var t=r.test;
rounds=h('div','md-rounds mk-test',null,[
innLine(op.abbr,op,String(t.i1.runs),'FIRST INNINGS',op),innLine(me.abbr,me,String(t.i2.runs),'FIRST INNINGS',me),
innLine(op.abbr,op,t.i3.runs+'/'+t.i3.wk+'d','SECOND INNINGS',op),innLine(me.abbr,me,t.i4.wk>=10?t.i4.runs+' ALL OUT':t.i4.runs+'/'+t.i4.wk,'CHASING '+t.target,me)]);
}else{
var mine=r.mine||d.innings||{runs:0,wickets:0,balls:0},th=r.theirs;
rounds=h('div','md-rounds',null,[innLine(me.abbr,me,mine.runs+'/'+mine.wickets,fo(mine.balls)+' OV',me),
innLine(op.abbr,op,th?th.runs+'/'+th.wickets:'\u2013',th?fo(th.balls)+' OV':'',op)]);
}
var body=[banner].concat(K.recEls(d.rec),[rounds]);
if(v.series)body.push(K.section('THE SERIES',[seriesCard(v)]));
else body.push(K.section(v.done?'THE TABLES':v.stageLabel,v.groups.filter(function(g){return g.mine;}).map(tableEl)));
var go=function(){if(d.__went)return;d.__went=true;d.go();};
var last=v.done||v.out;
var foot=[K.recShareBtn(d.rec),K.hlBtn(),K.startBtn(last?'CONTINUE':'NEXT MATCH',go)].filter(Boolean);
return K.panel(upper(v.name),go,body,foot,{eyebrow:d.match?d.match.label:'',footRow:true,cls:'md-panel--result mk-panel'});
});


MU.addScreen('mk_end',function(d){
var s=d.summary,v=d.view,m=M(),me=v.team;
var again=function(){K.setNav('fwd');MU.show('setup',{id:'make'});};
var path=h('div','md-path',null,(s.path||[]).map(function(p){
var o=sideById(p.opp)||{abbr:p.opp};
return h('div','md-path-r'+(p.won?' is-won':p.drawn?' is-drawn':' is-lost'),null,[h('span','md-path-k',{text:p.label}),
h('span','md-path-o',null,[flagOf(o,18),' '+ab(o.abbr)]),h('span','md-path-t',{text:p.text})]);
}));
var line=v.series?(v.series.result==='won'?'Won the series '+v.series.uw+'-'+v.series.tw+'.':''):'Won '+s.won+', lost '+s.lost+'. The trophy is yours.';
if(d.champion){
var card=h('div','md-champ-card',null,[
h('span','md-eyebrow',{text:d.title}),h('h1','md-champ-t',{text:v.series?'SERIES WON':'CHAMPIONS'}),
h('div','md-champ-n',null,[flagOf(me,40),h('b',null,{text:upper(me.name)})]),
h('p','md-champ-l',{text:line}),
d.frame&&d.frame.tags&&d.frame.tags.length?K.recEls({tags:d.frame.tags})[0]:null,
path,
h('div','md-champ-row',null,[K.recShareBtn(d.frame)]),
h('div','md-champ-row',null,[btn('btn-ghost','MENU',function(){m.menu();}),btn('btn-primary md-go',[h('span',null,{text:d.kind==='series'?'ANOTHER SERIES':'ANOTHER TOURNAMENT'})],again,{primary:true})])
]);
return h('div','md-screen--champ',{role:'dialog','aria-label':v.series?'Series won':'Champions'},[h('div','md-champ-scrim'),card]);
}
var head=v.series?(v.series.result==='drawn'?'SERIES DRAWN':'SERIES LOST'):upper(s.finish||'OUT');
var sub=v.series?ab(me.abbr)+' '+v.series.uw+'-'+v.series.tw+' '+ab(v.series.them.abbr)+(v.series.d?', '+plural(v.series.d,'draw'):'')+'.'
:(v.champion?upper(v.champion.name)+' won it.':'');
var body=[h('div','md-res-banner md-res-banner--'+(v.series&&v.series.result==='drawn'?'tie':'lost'),null,[h('b',null,{text:head}),h('span',null,{text:sub})])];
if(v.champion&& !v.series)body.push(h('div','md-champ-other',null,[h('span','md-eyebrow',{text:'CHAMPIONS'}),flagOf(v.champion,36),h('b',null,{text:upper(v.champion.name)})]));
body.push(K.section(v.series?'THE SERIES':'YOUR TOURNAMENT',[v.series?seriesCard(v):path]));
body=body.concat(K.recEls(d.frame));
var el=K.panel(upper(d.title),function(){m.menu();},body,[btn('btn-ghost','MENU',function(){m.menu();}),K.recShareBtn(d.frame),
btn('btn-primary',[h('span',null,{text:d.kind==='series'?'ANOTHER SERIES':'ANOTHER ONE'})],again,{primary:true})].filter(Boolean),
{eyebrow:d.kind==='series'?'THE SERIES':'THE TOURNAMENT',footRow:true,cls:'md-panel--result mk-panel'});
try{K.achInto(el,d);}catch(e){}
return el;
});


MU.addSetup('make',builder);
MU.addHubRow(function(){
var S=SR(),m=M();
if(!S|| !m)return null;
var cur=S.inProgress(),rec=m.store().make||{};
var l=cur?cur.line:(rec.titles?plural(rec.titles,'TITLE').toUpperCase()+' · ':'')+'Any two sides, 3 or 5 matches. Or a tournament of your own.';
return tap(h('button','md-row md-row--make'+(cur?' md-row--cont':''),{type:'button'},[
h('span','md-row-ic',null,svg('trophy')),
h('span','md-row-txt',null,[h('span','md-row-t',{text:'MAKE A SERIES'}),h('span','md-row-l',{text:K.marks(l)})]),
cur?h('span','md-row-badge',{text:'CONTINUE'}):svg('next','md-row-chev')
]),function(){if(cur)S.resume();else MU.show('setup',{id:'make'});});
});
SUI.tableEl=tableEl;
SUI.seriesCard=seriesCard;




var DBG={
series:{kind:'series',format:'T20',team:'ENG',opp:'GR-AUS',matches:5,overs:5},
test:{kind:'series',format:'TEST',team:'GR-IND',opp:'IND',matches:5,overs:10},
tour:{kind:'tour',format:'T20',team:'NZL',size:6,shape:'groups',sides:['GR-WLD','GR-ENG'],host:'NZL',overs:5},
tour8:{kind:'tour',format:'ODI',team:'GR-WLD',size:8,shape:'groups',host:'IND',overs:5},
ko:{kind:'tour',format:'T10',team:'NAM',size:8,shape:'ko',host:'NAM',overs:2}
};
SUI.debugShow=function(name){
var S=SR(),m=M(),parts=String(name||'').split(':'),what=parts[0],how=parts[1]||'';
if(!S|| !m)return false;
if(what==='setup'){
m.remember('make',S.norm(how==='tour'?DBG.tour:{kind:'series',format:'T20',team:'IND',opp:'AUS',matches:3}));
MU.show('setup',{id:'make'});
return true;
}
var key=what==='hub'?(how||'series'):what==='result'?(how==='test'?'test':how==='tour'?'tour':'series'):how==='series'?'series':'tour';
var n=what==='hub'?(key==='tour8'?4:key==='ko'?1:2):what==='result'?2: -1;
var r=S.debugMake({setup:DBG[key],seed:11,n:n,win:what==='end'&&how==='out'?0:what==='end'||key==='ko'||key==='tour8'?1:0.6}),mk=r.mk,v=S.view(mk);
if(what==='hub'){MU.show('mk_hub',{view:v,next:r.m,play:function(){}});return true;}
if(what==='result'){
MU.show('mk_result',{rec:{tags:r.last&&r.last.won?[{t:'WON',k:'lime'}]:[],hook:r.m?'Next: '+S.labelWords(r.m.label)+' against '+r.m.opp.name+'.':'',mission:'',share:{text:'MATCHDAY CRICKET',title:'Matchday Cricket'}},
result:r.last,match:{label:S.fixtureLabel(mk,mk.fixtures.filter(function(f){return f.id===r.last.fixture;})[0])},view:v,innings:r.last.mine,go:function(){}});
return true;
}
var sum=S.finish(mk,{dry:true});
MU.show('mk_end',{summary:sum,view:sum.view,champion:mk.champion===mk.team,title:upper(mk.name),kind:mk.kind,
frame:{tags:mk.champion===mk.team?[{t:mk.kind==='series'?'FIRST SERIES WON':'FIRST TITLE',k:'lime'}]:[],hook:'',mission:'',share:{text:'MATCHDAY CRICKET',title:'Matchday Cricket'}}});
return true;
};
})(window.TC=window.TC||{});
