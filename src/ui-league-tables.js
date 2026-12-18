














(function(TC){
'use strict';
var PUI=TC.ProUI;
if(!PUI|| !PUI.kit||typeof PUI.define!=='function')return;
var K=PUI.kit,h=K.h,icon=K.icon,btn=K.btn,upper=K.upper,str=K.str,arr=K.arr,ordinal=K.ordinal;
var UI={};
UI.TITLE='WORLD LEAGUES';
function LW(){var L=TC.LeagueWorld;return L&&typeof L.edition==='function'?L:null;}
function call(fn,args,def){var L=LW();try{return L&&typeof L[fn]==='function'?L[fn].apply(L,args||[]):def;}catch(e){if(window.console)console.warn('[TC.LeagueTablesUI] '+fn,e);return def;}}
function info(ref,p){var P=TC.Pro;try{return P&&P.teamInfo?P.teamInfo(ref,p):null;}catch(e){return null;}}
function crestOf(ref,p){var i=ref?info(ref,p):null;return i?K.crest(i,'ptb-crest tc-crest-sm','franchise'):null;}
function nrrText(v){var n=Number(v)||0;return(n>0?'+':n<0?'\u2212':'')+Math.abs(n).toFixed(2);}
function markEl(m){
var T=TC.ProTablesUI;
return m&&T&&typeof T.markEl==='function'?T.markEl(m):null;
}
var PO_WORD={page:'TOP 4 \u2192 THE PLAYOFFS',top3:'TOP 3 \u2192 THE PLAYOFFS',final:'TOP 2 \u2192 THE FINAL'};
var PO_RULE={page:'The top two get two chances: Qualifier 1\'s winner goes to the final, its loser plays the Eliminator\'s winner.',
top3:'First place goes straight to the final; second plays third for the other place.',final:'The top two meet in the final.'};

function statusLine(V){
if(V.kept)return'FINISHED';
if(V.status==='upcoming')return'STARTS '+V.startsText;
if(V.status==='current')return'ROUND '+V.played+' OF '+V.rounds;
if(V.status==='playoffs')return'THE PLAYOFFS';
return'FINISHED';
}
function headOf(V,p){
var pos=0;
arr(V.rows).forEach(function(r){if(r.you)pos=r.rank;});
var placed=pos&&V.played>0;


return h('div','ptb-head lgt-head',null,[h('div','pui-lt lgt-lt'+(V.status==='current'||V.status==='playoffs'?' is-current':''),null,h('span','pui-lt-t',{text:K.marks(upper(V.name))})),
h('div','ptb-pos',null,[placed?h('b','ptb-pos-n num',{text:ordinal(pos)}):null,
h('small','num',{text:K.marks((placed?'OF '+V.rows.length+' · ':'')+statusLine(V))})])]);
}
function metaOf(V,p){
var mine=V.mine?info(V.mine,p):null;
return h('p','lgt-meta',null,[K.flag(V.host,'lgt-flag'),h('span',null,{text:K.marks(upper(V.hostName)+' · '+V.weeksText+' · SEASON '+V.season)}),
mine?h('b','lgt-mine',{text:K.marks('YOUR SIDE · '+upper(mine.name))}):null]);
}
function tableOf(V,p){
var go=V.played>0,cut=V.adv&&V.adv<V.rows.length?V.adv:0;
var rows=V.rows.map(function(r,i){r.__cls=(cut&&i===cut-1?'is-cut ':'')+(r.you?'ptb-you':'');return r;});
var t=K.table([
{t:'TEAM',cls:'is-name',v:function(r){return h('span','pw-tname ptb-tname',null,[h('span','pw-rank ptb-rank num'+(r.mark==='E'?' is-out':go&&cut&&r.rank<=cut&&V.status!=='current'?' is-q':''),{text:String(r.rank)}),
crestOf(r.ref,p),h('b',null,{text:upper(r.short||r.name)}),markEl(r.mark)]);}},
{t:'P',v:function(r){return r.p;}},{t:'W',v:function(r){return r.w;}},{t:'L',v:function(r){return r.l;}},
{t:'T/NR',title:'Tied or no result',v:function(r){return(r.t|0)+(r.nr|0);}},
{t:'PTS',cls:'is-key',v:function(r){return r.pts;}},
{t:'NRR',title:'Net run rate',v:function(r){return nrrText(r.nrr);}}
],rows,{key:'lgt-'+V.lg+'-'+V.season,hi:function(r){return r.you;},label:V.name+' table',compact:true});
if(t&&t.classList)t.classList.add('ptb-tablewrap');
return t;
}
function keyOf(V){
var any=arr(V.rows).some(function(r){return!!r.mark;});
if(!any)return null;
return h('p','rc-key',null,[markEl('Q'),h('span',null,{text:'THROUGH'}),V.fmt==='page'||V.fmt==='top3'?markEl('T'):null,
V.fmt==='page'?h('span',null,{text:'IN THE TOP TWO'}):V.fmt==='top3'?h('span',null,{text:'STRAIGHT TO THE FINAL'}):null,
markEl('E'),h('span',null,{text:'OUT'})]);
}
function playoffOf(V){
if(!arr(V.playoff).length)return null;
var rows=V.playoff.map(function(m){
var side=function(ref,name){return h('b','ptb-po-side'+(m.w&&m.w===ref?' is-won':m.w?' is-lost':''),{text:upper(name)});};
return h('li','ptb-po-row'+(m.you?' is-you':'')+(m.st==='final'?' is-final':''),null,[
h('span','ptb-po-st num',{text:upper(m.name)}),
h('span','ptb-po-tie',null,[side(m.a,m.aName),h('i',null,{text:'v'}),side(m.b,m.bName)])]);
});
return h('section','ptb-po lgt-po',{'aria-label':'Playoffs'},[
h('h3','ptb-po-h',null,[icon('trophy'),h('span',null,{text:V.fmt==='final'?'THE FINAL':'THE PLAYOFFS'})]),
PO_RULE[V.fmt]?h('p','ptb-po-rule',{text:PO_RULE[V.fmt]}):null,
h('ol','ptb-po-list',null,rows)]);
}
function champOf(V,p){
if(!V.ch)return null;
var you= !!V.mine&&V.ch===V.mine;
return h('section','lgt-champ'+(you?' is-you':''),{'aria-label':'Champions'},[
h('div','lgt-champ-top',null,[crestOf(V.ch,p),h('span','lgt-champ-id',null,[h('small',null,{text:you?'CHAMPIONS · YOUR SIDE':'CHAMPIONS'}),h('b',null,{text:upper(V.chName)})])]),
V.ruName?h('p','lgt-champ-l',{text:'Beat '+V.ruName+' in the final.'}):null,
V.trophy?h('p','lgt-champ-t',null,[icon('trophy'),h('span',null,{text:V.trophy})]):null]);
}
function awardsOf(V){
var A=V.aw;
if(!A)return null;
var row=function(lab,a,v){
return a?h('li','lgt-aw-row',null,[h('small',null,{text:lab}),h('b',null,{text:K.shortName?upper(a.name):upper(a.name)}),
h('span','num',{text:K.marks(upper(a.sideName)+(v?' · '+v:''))})]):null;
};
return h('section','lgt-aw',{'aria-label':'The awards'},[K.label('THE AWARDS'),h('ul','lgt-aw-list',null,[
row('PLAYER OF THE TOURNAMENT',A.pot,upper(A.pot&&A.pot.line)),
row('MOST RUNS',A.bat,A.bat?A.bat.v+' RUNS':''),
row('MOST WICKETS',A.bowl,A.bowl?A.bowl.v+' WICKETS':'')])]);
}
function stepperOf(V,cur,st){
var prev=V.season>Math.max(1,K.num(V.first,1)),next=V.season<cur;
var go=function(s){return function(){st.s=s;K.refresh();};};
return h('div','lgt-steps',{role:'group','aria-label':'Season'},[
prev?btn('btn-ghost btn-sm lgt-step',[icon('back'),h('span','num',{text:'SEASON '+(V.season-1)})],go(V.season-1),{fid:'lgt-prev',label:'Season '+(V.season-1)}):h('span','lgt-step is-none'),
next?btn('btn-ghost btn-sm lgt-step is-next',[h('span','num',{text:V.season+1===cur?'THIS SEASON':'SEASON '+(V.season+1)}),icon('next')],go(V.season+1),{fid:'lgt-next',label:'Season '+(V.season+1)}):h('span','lgt-step is-none')]);
}
function rollOf(p,id,st){
var R=arr(call('roll',[p,id],[]));
if(!R.length)return null;
return h('section','lgt-roll',{'aria-label':'Roll of champions'},[K.label('ROLL OF CHAMPIONS'),h('ol','lgt-roll-list',null,R.map(function(r){
return K.tap('lgt-roll-row is-tap'+(r.you?' is-you':'')+(st.s===r.s?' is-on':''),{'data-fid':'lgt-roll-'+r.s,'aria-label':'Season '+r.s+': '+r.chName+'. Open that season'},[
h('span','lgt-roll-s num',{text:'S'+r.s}),crestOf(r.ch,p),
h('span','lgt-roll-w',null,[h('b',null,{text:upper(r.chName)}),r.ruName?h('small',null,{text:'Beat '+r.ruName}):null]),
r.finText?h('span','lgt-roll-fin'+(r.fin==='W'?' is-gold':''),{text:K.marks('YOU · '+r.finText)}):null],function(){st.s=r.s;K.refresh();});
}))]);
}
function recordOf(p,id){
var r=call('record',[p,id],null);
if(!r)return null;
var cell=function(lab,v){return h('div','lgt-rec-c',null,[h('b','num',{text:String(v)}),h('small',null,{text:lab})]);};
return h('section','lgt-rec',{'aria-label':'Your record'},[K.label('YOUR RECORD'),h('div','lgt-rec-grid',null,[
cell('SEASONS',r.seasons),cell('MATCHES',r.m),cell('RUNS',r.runs),cell('WICKETS',r.wkts),cell('TITLES',r.titles),cell('FINALS',r.finals),
r.pots?cell('PLAYER OF THE TOURNAMENT',r.pots):null]),
r.bestRuns||r.bestWkts?h('p','lgt-rec-best num',{text:K.marks(['BEST SEASON',r.bestRuns?r.bestRuns[0]+' RUNS (S'+r.bestRuns[1]+')':'',r.bestWkts?r.bestWkts[0]+' WICKETS (S'+r.bestWkts[1]+')':''].filter(Boolean).join(' · '))}):null]);
}
function recordsOf(p,id){
var R=call('records',[p,id],null);
if(!R)return null;
var row=function(lab,x,unit){
return x?h('li','lgt-aw-row'+(x.you?' is-you':''),null,[h('small',null,{text:lab}),h('b',null,{text:x.you?'YOU':upper(x.name)}),
h('span','num',{text:K.marks(x.v+' '+unit+(x.sideName?' · '+upper(x.sideName):'')+' · SEASON '+x.s)})]):null;
};
return h('section','lgt-recs',{'aria-label':'League records'},[K.label('LEAGUE RECORDS',h('span','pui-label-note',{text:K.num(p&&p.season,1)>((LW()&&LW().RECS)||10)?'LAST '+((LW()&&LW().RECS)||10)+' SEASONS':'EVERY SEASON'})),
h('ul','lgt-aw-list',null,[row('MOST RUNS IN A SEASON',R.runs,'RUNS'),row('MOST WICKETS IN A SEASON',R.wkts,'WICKETS')])]);
}
function honoursLink(p){
return btn('btn-secondary btn-block lgt-hon',[icon('trophy'),h('span',null,{text:'THE FULL TABLE'}),icon('next')],function(){
var S=K.state();
S.ui.events=S.ui.events||{tab:'now',open:{}};
S.ui.events.tab='honours';
K.open('events',{player:p});
},{fid:'lgt-honours'});
}

PUI.define('lgtables',function(d){
var p=K.player(d),S=K.state(),st=S.ui.lgt||(S.ui.lgt={lg:null,s:null,pid:null});
if(st.pid!==(p&&p.id)){st.lg=null;st.s=null;st.pid=p&&p.id;}
if(d.lg&& !d.__lgApplied){st.lg=d.lg;d.__lgApplied=true;st.s=null;}
if(d.season&& !d.__sApplied){st.s=d.season;d.__sApplied=true;}
var list=arr(call('order',[p],[])),cur=K.num(p&&p.season,1);
var right=K.pill([h('small',null,{text:'SEASON'}),h('b','num',{text:String(cur)})],'pui-season');
if(!LW()|| !list.length)return K.panelScreen({title:UI.TITLE,cls:'pui-panel--table pui-panel--lgt',scrollKey:'lgt',right:right,body:[K.empty('No franchise leagues to show.','rank')]});
var ids=list.map(function(L){return L.id;});
if(!st.lg||ids.indexOf(st.lg)<0)st.lg=ids[0];
if(!st.s||st.s>cur||st.s<1)st.s=cur;
var mine=arr(call('mine',[p],[]));
var chips=K.chipRow(list.map(function(L){var c=TC.ProData.COMPETITIONS[L.id];return{id:L.id,label:upper(c&&c.short?c.short:L.short)+(mine.indexOf(L.id)>=0?' · YOURS':'')};}),st.lg,function(id){
st.lg=id;st.s=cur;K.refresh();
},'Leagues');


var sub=h('div','lgt-tabs',null,[h('span','lgt-tabs-a lgt-tabs-a--l',{'aria-hidden':'true'},icon('back')),chips,h('span','lgt-tabs-a lgt-tabs-a--r',{'aria-hidden':'true'},icon('next'))]);
var V=st.s===cur&&d.week?call('now',[p,st.lg,{week:d.week}],null):call('edition',[p,st.lg,st.s],null);
if(!V)return K.panelScreen({title:UI.TITLE,cls:'pui-panel--table pui-panel--lgt',scrollKey:'lgt',sub:sub,right:right,body:[K.empty('Something went wrong opening this league. Go back and try again.','rank')]});
var body=[headOf(V,p),metaOf(V,p)];
if(V.defending&&V.status!=='done')body.push(h('p','lgt-def',null,[icon('trophy'),h('span',null,{text:K.marks('DEFENDING CHAMPIONS · '+upper(V.defending.name))})]));
if(V.kept){
body.push(h('p','lgt-note',{text:'You played in this one. Its full table and playoffs are kept in TOURNAMENTS, under HONOURS.'}));
body.push(honoursLink(p));
}else if(V.rows.length){
body.push(tableOf(V,p));
body.push(h('p','ptb-rule num',{text:K.marks([PO_WORD[V.fmt]||'','WIN 2','TIE/NR 1'].filter(Boolean).join(' · '))}));
var k=keyOf(V);
if(k)body.push(k);
}
var po=playoffOf(V);
if(po)body.push(po);
var ch=champOf(V,p);
if(ch)body.push(ch);
var aw=awardsOf(V);
if(aw)body.push(aw);
body.push(stepperOf(V,cur,st));
var roll=rollOf(p,st.lg,st);
if(roll)body.push(roll);
var rec=recordOf(p,st.lg);
if(rec)body.push(rec);
var recs=recordsOf(p,st.lg);
if(recs)body.push(recs);
return K.panelScreen({title:UI.TITLE,cls:'pui-panel--table pui-panel--lgt',scrollKey:'lgt-'+st.lg+'-'+st.s,sub:sub,right:right,body:[h('div','lgt',null,body)]});
},'World leagues');




UI.button=function(p,cls){
if(!LW()|| !p|| !arr(call('order',[p],[])).length)return null;
return btn('btn-secondary btn-block lgt-open '+(cls||''),[icon('rank'),h('span','lgt-open-t',null,[h('b',null,{text:UI.TITLE}),h('small',null,{text:'TABLES, CHAMPIONS, AWARDS'})]),icon('next')],
function(){K.open('lgtables',{player:p});},{fid:'lgt-open',label:'World leagues: tables, champions and awards'});
};
TC.LeagueTablesUI=UI;
})(window.TC=window.TC||{});
