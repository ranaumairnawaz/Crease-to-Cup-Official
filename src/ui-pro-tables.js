
























(function(TC){
'use strict';
var PUI=TC.ProUI;
if(!PUI|| !PUI.kit||typeof PUI.define!=='function')return;
var K=PUI.kit,h=K.h,icon=K.icon,btn=K.btn,upper=K.upper,str=K.str,arr=K.arr,ordinal=K.ordinal;
var UI={};

function Pro(){return TC.Pro||null;}
function call(fn,args,def){var R=Pro();try{return R&&typeof R[fn]==='function'?R[fn].apply(R,args||[]):def;}catch(e){if(window.console)console.warn('[TC.ProTablesUI] '+fn,e);return def;}}
function tablesOf(p){return arr(call('tables',[p],[]));}

function started(t){return arr(t.rows).some(function(r){return r.p>0;});}

function chipLabel(t){
if(t.kind==='event')return upper(t.short||t.name);
var s=upper(t.short||t.name);
return t.compId==='fc'?(t.short&&t.short!=='FC'?upper(t.short):'FIRST-CLASS'):t.compId==='sch'?'SHIELD':s;
}
var KO_WORD={qf:'QUARTER-FINALS',semi:'SEMI-FINALS',final:'FINAL'};
function crestOf(ref,p,level){
var info=call('teamInfo',[ref,p],null);
return info?K.crest(info,'ptb-crest tc-crest-sm',level):null;
}
function nrrText(v){var n=Number(v)||0;return(n>0?'+':n<0?'\u2212':'')+Math.abs(n).toFixed(2);}


PUI.define('table',function(d){
var p=K.player(d),list=tablesOf(p),st=K.state().ui.table||(K.state().ui.table={key:null});
if(d.key&& !d.__keyApplied){st.key=d.key;d.__keyApplied=true;}
var cur=null;
list.forEach(function(t){if(t.key===st.key)cur=t;});
if(!cur)list.forEach(function(t){if(!cur&&t.next)cur=t;});
if(!cur)list.forEach(function(t){if(!cur&&t.status==='current')cur=t;});
if(!cur)cur=list[0]||null;
var season=K.num(p&&p.season,1);
var right=K.pill([h('small',null,{text:'SEASON'}),h('b','num',{text:String(season)})],'pui-season');

var lgBtn=TC.LeagueTablesUI&&typeof TC.LeagueTablesUI.button==='function'?TC.LeagueTablesUI.button(p):null;
if(!cur)return K.panelScreen({title:'TABLE',cls:'pui-panel--table',scrollKey:'table',right:right,body:[K.empty('No table this season.','rank'),lgBtn]});
st.key=cur.key;
var sub=list.length>1?K.chipRow(list.map(function(t){return{id:t.key,label:chipLabel(t)};}),cur.key,function(id){
st.key=id;
K.refresh();
},'Table'):null;
var body=[];
var lt=K.lowerThird(cur.level,cur.name,cur.status==='current'?'is-current':'');
if(cur.kind==='event'){
body.push(h('div','ptb-head',null,[lt]));
body.push(btn('btn-primary btn-block ptb-ev',[icon('rank'),h('span',null,{text:'GROUP TABLES'}),icon('next')],function(){K.open('event',{key:cur.key});},{fid:'table-event'}));
}else{
var go=started(cur);



var placed=go&&cur.pos,rnd=cur.rounds?'ROUND '+cur.played+' OF '+cur.rounds:'';
body.push(h('div','ptb-head',null,[lt,h('div','ptb-pos',null,[
placed?h('b','ptb-pos-n num',{text:ordinal(cur.pos)}):null,
h('small','num',{text:K.marks((placed?'OF '+cur.of:cur.of+' TEAMS')+(rnd?' · '+rnd:''))})])]));
var draws=cur.format==='TEST';
var cut=cur.adv&&cur.adv<arr(cur.rows).length?cur.adv:0;
var rows=arr(cur.rows).map(function(r,i){r.__cls=(cut&&i===cut-1?'is-cut ':'')+(r.you?'ptb-you':'');return r;});


if(cur.qual&&cur.qual.line)body.push(raceLine(cur.qual));
var anyMark=arr(cur.rows).some(function(r){return!!r.mark;});
body.push(K.table([
{t:'TEAM',cls:'is-name',v:function(r){return h('span','pw-tname ptb-tname',null,[h('span','pw-rank ptb-rank num'+(r.mark==='E'?' is-out':go&&cut&&r.rank<=cut?' is-q':''),{text:String(r.rank)}),
crestOf(r.ref,p,cur.level),h('b',null,{text:upper(r.short||r.name)}),markEl(r.mark)]);}},
{t:'P',v:function(r){return r.p;}},{t:'W',v:function(r){return r.w;}},{t:'L',v:function(r){return r.l;}},
{t:draws?'D':'T/NR',title:draws?'Drawn':'Tied or no result',v:function(r){return draws?r.t:r.t+(r.nr|0);}},
{t:'PTS',cls:'is-key',v:function(r){return r.pts;}},
{t:'NRR',title:'Net run rate',v:function(r){return nrrText(r.nrr);}}
],rows,{key:'table-'+cur.key,hi:function(r){return r.you;},label:cur.name+' table',compact:true}));
var tw=body[body.length-1];
if(tw&&tw.classList)tw.classList.add('ptb-tablewrap');

var rule=[cut?'TOP '+cut+' \u2192 '+(cur.playoff?(cur.playoff.fmt==='final'?'THE FINAL':'THE PLAYOFFS'):KO_WORD[cur.ko[0]]||'THE KNOCKOUTS'):cur.kind==='league'?'TOP OF THE TABLE WINS IT':'',
cur.fcp?'WIN 6, OR 7 BY AN INNINGS OR TEN WICKETS':'WIN 2',
cur.fcp?'DRAW 3 IF AHEAD ON FIRST INNINGS, ELSE 1':draws?'DRAW 1':'TIE/NR 1'].filter(Boolean).join(' · ');
body.push(h('p','ptb-rule num',{text:K.marks(rule)}));
if(cur.fcLine)body.push(h('p','pui-fine ptb-fcline',{text:cur.fcLine}));
if(anyMark)body.push(h('p','rc-key',null,[markEl('Q'),h('span',null,{text:'THROUGH'}),cur.playoff&&(cur.playoff.fmt==='page'||cur.playoff.fmt==='top3')?markEl('T'):null,
cur.playoff&&cur.playoff.fmt==='page'?h('span',null,{text:'IN THE TOP TWO'}):cur.playoff&&cur.playoff.fmt==='top3'?h('span',null,{text:'STRAIGHT TO THE FINAL'}):null,
markEl('E'),h('span',null,{text:'OUT'})]));
if(cur.playoff)body.push(playoffCard(cur));
if(cur.done&&cur.champion)body.push(h('p','ptb-champ',null,[icon('trophy'),h('span',null,{text:'CHAMPIONS: '+upper(cur.champion)})]));

if(PUI.has&&PUI.has('leaders'))body.push(btn('btn-secondary btn-block ptb-leaders',[icon('stats'),h('span',null,{text:'LEADERS'}),icon('next')],function(){K.open('leaders',{key:cur.key});},{fid:'table-leaders'}));
}
if(lgBtn)body.push(lgBtn);
return K.panelScreen({title:list.length>1?'TABLES':'TABLE',cls:'pui-panel--table',scrollKey:'table',sub:sub,right:right,body:body});
},'Tables');


function markEl(m){
if(!m)return null;
return h('i','rc-mark rc-mark--'+(m==='E'?'e':m==='T'?'t':'q'),{text:m==='T'?'Q':m,title:m==='E'?'Out':m==='T'?'Through, in the top places':'Through'});
}


function raceLine(q,onTap,fid){
var tone=RACE_TONE[q.status]||'',cls='rc-line'+(tone?' '+tone:'')+(q.dead?' is-dead':'');
var kids=[h('span','rc-line-t',null,[h('small',null,{text:q.dead?'DEAD RUBBER':q.kind==='series'?'THE SERIES':'THE RACE'}),h('b',null,{text:q.line})])];
if(!onTap)return h('div',cls,{'data-fid':fid||'race-line',role:'note'},kids);
return K.tap(cls+' is-tap',{'data-fid':fid||'race-line','aria-label':q.line+'. Open the table'},kids.concat([icon('next','rc-line-go')]),onTap);
}
var RACE_TONE={through:'is-good',top:'is-good',topIn:'is-good',clinch:'is-good',decided:'',out:'is-out',
decider:'is-must',mustWin:'is-must',winAndHelp:'is-must',nrr:'is-must',save:'is-must',level:'is-must',winIn:'is-good',tieIn:'is-good'};
UI.raceLine=raceLine;
UI.markEl=markEl;




function playoffCard(t){
var P=t.playoff,rows=arr(P.matches).map(function(m){
var won=function(ref){return m.w&&m.w===ref;};
var side=function(ref,name){return h('b','ptb-po-side'+(won(ref)?' is-won':m.w?' is-lost':''),{text:upper(name)});};
var res=m.w?(m.so?'SUPER OVER':m.fi?'DRAWN · 1ST-INNINGS LEAD '+m.fi[0]+'\u2013'+m.fi[1]:m.dr?'DRAWN · TOP SIDE':''):m.note?upper(m.note):'';
return h('li','ptb-po-row'+(m.you?' is-you':'')+(m.st==='final'?' is-final':''),null,[
h('span','ptb-po-st num',{text:upper(m.name)}),
h('span','ptb-po-tie',null,[side(m.a,m.aName),h('i',null,{text:'v'}),side(m.b,m.bName)]),
res?h('small','ptb-po-note',{text:K.marks(res)}):null]);
});
return h('section','ptb-po',{'aria-label':'Playoffs'},[
h('h3','ptb-po-h',null,[icon('trophy'),h('span',null,{text:P.fmt==='final'?'THE FINAL':'THE PLAYOFFS'})]),
P.rule?h('p','ptb-po-rule',{text:P.rule}):null,
h('ol','ptb-po-list',null,rows)]);
}

function tableChip(t,fid,cls){
var pos=t.kind!=='event'&&started(t)&&t.pos?ordinal(t.pos):'';
return btn('btn-ghost ptb-chip '+(cls||''),[icon('rank'),h('span',null,{text:'TABLE'}),pos?h('b','ptb-chip-n num',{text:pos}):null,icon('next','ptb-chip-go')],function(){


if(t.kind==='event'){K.open('event',{key:t.key});return;}
K.open('table',{key:t.key});
},{fid:fid,label:'The table'+(pos?': '+pos+' of '+t.of:'')});
}

UI.hubButton=function(p){
if(!p||p.retired)return null;
var t=null;
tablesOf(p).forEach(function(x){if(!t&&x.next)t=x;});
return t?tableChip(t,'hub-table','pui-next-table'):null;
};

UI.blockButton=function(p,comp){
if(!p|| !comp)return null;
var t=null;
tablesOf(p).forEach(function(x){if(!t&&x.key===comp)t=x;});
return t?tableChip(t,'cal-table-'+comp,'pui-cal-table'):null;
};


function pips(id){
var D=TC.Diff,n=D&&typeof D.level==='function'?D.level(id):1,el=h('span','ptb-pips',{'aria-hidden':'true'});
for(var i=1;i<=4;i++)el.appendChild(h('i',i<=n?'is-on':''));
return el;
}
function diffName(id){var D=TC.Diff;return D&&typeof D.name==='function'?D.name(id):upper(id);}




function noteHead(icn,o,fallback){
var from=o&&o.from?'NOTE FROM '+upper(o.from):fallback;
return h('div','pst-kicker pst-tale-kick',null,[icon(icn),h('span',null,{text:from})]);
}
function noteSign(o){return o&&o.from?h('p','ptb-step-sign',{text:'- '+o.from}):null;}
function laterFoot(){
return h('div','pst-tale-foot pst-tale-later',null,btn('btn-ghost btn-block pst-tale-later-b',[h('span',null,{text:'LATER'})],function(){K.closeModal(true);},{fid:'step-later',back:true}));
}


UI.stepUpCard=function(s,p,o){
o=o||{};
var done=false,answered=false;
var finish=function(){if(done)return;done=true;if(!answered&&o.onClose)o.onClose();if(o.onDone)o.onDone();};
if(!s){finish();return null;}
var from=diffName(s.from),to=diffName(s.to);
var tryB=btn('btn-primary btn-block',[h('span',null,{text:'TRY IT'}),icon('up')],function(){
answered=true;
if(o.onTry)o.onTry();
K.closeModal(true);
},{fid:'stepup-try',label:'Try '+to});
tryB.setAttribute('data-primary','');
var laterB=btn('btn-secondary btn-block',[h('span',null,{text:'NOT NOW'})],function(){
answered=true;
if(o.onLater)o.onLater();
K.closeModal(true);
},{fid:'stepup-later'});
var box=h('div','pst-tale ptb-step ptb-note',null,[
noteHead('whistle',o,'STEP UP?'),
h('b','pst-tale-t',{text:'AVERAGING '+s.avg+' ON '+from+'. TRY '+to+'?'}),
o.from?h('p','pst-tale-x ptb-step-say',{text:'The bowling isn\'t troubling you. '+to+' would make you work for your runs.'}):null,
noteSign(o),
h('div','ptb-step-tiers',null,[
h('span','ptb-step-tier',null,[pips(s.from),h('b',null,{text:from})]),
icon('next','ptb-step-arrow'),
h('span','ptb-step-tier is-to',null,[pips(s.to),h('b',null,{text:to})])]),
h('p','ptb-step-fine',{text:'Change it any time in DIFFICULTY & STORIES.'}),
h('div','ptb-step-foot ptb-step-ch',null,[tryB,laterB]),
laterFoot()
]);
var el=K.openModal(box,{cls:'pui-modal-card--tale ptb-step-card',label:'Step up?',arm:K.ARM_MS||600,onClose:finish});

if(el)el.addEventListener('click',function(ev){if(ev.target===el){ev.stopImmediatePropagation();ev.preventDefault();}},true);
K.sfx('card_sweep',{intensity:0.4});
if(!el)finish();
return el;
};



UI.stepDownCard=function(s,p,o){
o=o||{};
var done=false,answered=false;
var finish=function(){if(done)return;done=true;if(!answered&&o.onClose)o.onClose();if(o.onDone)o.onDone();};
if(!s){finish();return null;}
var from=diffName(s.from),to=diffName(s.to);
var tryB=btn('btn-primary btn-block',[h('span',null,{text:'TRY '+to})],function(){
answered=true;
if(o.onTry)o.onTry();
K.closeModal(true);
},{fid:'stepdown-try',label:'Try '+to});
tryB.setAttribute('data-primary','');
var keepB=btn('btn-secondary btn-block',[h('span',null,{text:'KEEP '+from})],function(){
answered=true;
if(o.onKeep)o.onKeep();
K.closeModal(true);
},{fid:'stepdown-keep',label:'Keep '+from});
var box=h('div','pst-tale ptb-step ptb-step--down ptb-note',null,[
noteHead('whistle',o,'TAKE IT EASIER?'),
h('b','pst-tale-t',{text:'THE BOWLING HAS BEEN ON TOP. TRY '+to+'?'}),
o.from?h('p','pst-tale-x ptb-step-say',{text:'Try a level down for a few matches and see how it feels.'}):null,
noteSign(o),
h('div','ptb-step-tiers',null,[
h('span','ptb-step-tier',null,[pips(s.from),h('b',null,{text:from})]),
icon('next','ptb-step-arrow'),
h('span','ptb-step-tier is-to',null,[pips(s.to),h('b',null,{text:to})])]),
h('p','ptb-step-fine',{text:'Everything else stays as it is. Change it any time in DIFFICULTY & STORIES.'}),
h('div','ptb-step-foot ptb-step-ch',null,[tryB,keepB]),
laterFoot()
]);
var el=K.openModal(box,{cls:'pui-modal-card--tale ptb-step-card',label:'Take it easier?',arm:K.ARM_MS||600,onClose:finish});

if(el)el.addEventListener('click',function(ev){if(ev.target===el){ev.stopImmediatePropagation();ev.preventDefault();}},true);
K.sfx('card_sweep',{intensity:0.4});
if(!el)finish();
return el;
};

TC.ProTablesUI=UI;
})(window.TC=window.TC||{});
