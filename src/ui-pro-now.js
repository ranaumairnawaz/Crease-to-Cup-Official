
























(function(TC){
'use strict';
var PUI=TC.ProUI;
if(!PUI|| !PUI.kit||typeof PUI.define!=='function')return;
var K=PUI.kit,h=K.h,icon=K.icon,btn=K.btn,tap=K.tap,upper=K.upper,str=K.str,num=K.num,arr=K.arr,label=K.label;
var UI={};

function M(){return TC.ProNow||null;}
function call(o,fn,args,def){try{return o&&typeof o[fn]==='function'?o[fn].apply(o,args||[]):def;}catch(e){if(window.console)console.warn('[TC.ProNowUI] '+fn,e);return def;}}
function ord(n){return K.ordinal(n);}
function sideEl(ref,cls){var W=TC.ProWorldUI;return W&&typeof W.sideEl==='function'&&ref?W.sideEl(ref,cls):null;}
function surname(name){return upper(K.surname?K.surname(name):str(name).split(' ').pop());}
function dot(t){return K.marks(t);}
function avgT(v){return typeof v==='number'?v.toFixed(1):'\u2014';}

function sentence(t){
t=str(t);
if(t!==upper(t))return t;
var s=t.toLowerCase().replace(/(^|[.!?]\s+)([a-z])/g,function(m,a,b){return a+b.toUpperCase();});
return s.replace(/\b(cold|hot)\b/g,function(w){return w.toUpperCase();})+(/[.!?]$/.test(s)?'':'.');
}
function state(key,def){var U=K.state().ui;return U[key]||(U[key]=def);}

function openTable(key,kind,leaders){
if(kind==='event'){
var st=state('event:'+key,{tab:'groups'});
st.tab=leaders?'stats':'groups';
K.open('event',{key:key});
return;
}
K.open(leaders?'leaders':'table',{key:key});
}
function openStats(compId){
var U=K.state().ui,s=U.stats||(U.stats={tab:'batting',format:'all',level:'all',comp:'all',all:false});
s.comp=compId||'all';s.format='all';s.level='all';
K.open('stats',{});
}
function youText(y){
if(!y|| !y.m)return'NO MATCHES YET';
var bits=[];
if(y.inns|| !y.wkts)bits.push(y.runs+' R'+(typeof y.avg==='number'?' @ '+Math.round(y.avg):''));
if(y.wkts||y.bAvg!==null)bits.push(y.wkts+' W');
return bits.join(' · ');
}


function leadCell(kind,row,m){
var what=kind==='runs'?'MOST RUNS':'MOST WICKETS';
var kids=[h('small','pnw-k',{text:what})];
if(row)kids.push(h('span','pnw-lead',null,[K.fitName('pnw-n',row.you?'YOU':surname(row.name)),h('b','pnw-v num',{text:String(row.value)})]));
else kids.push(h('span','pnw-lead',null,[h('span','pnw-none',{text:'NONE YET'})]));
return tap('pnw-cell pnw-cell--'+kind,{'data-fid':'now-'+kind,'aria-label':what+(row?': '+row.name+', '+row.value:', none yet')+'. Open the leaders'},kids,function(){openTable(m.key,m.kind,true);});
}
UI.hubStrip=function(p){
var m=call(M(),'now',[p],null);
if(!m)return null;
var place=m.pos?ord(m.pos):'',sub;

var rd=m.rounds?m.played+'/'+m.rounds+' PLAYED':'';
if(m.kind==='event')sub=m.pos?'OF '+m.of+(m.group?' · '+m.group:''):m.stage||'THE TABLES';
else sub=m.pos?'OF '+m.of+(rd?' · '+rd:m.group?' · '+m.group:''):(m.of?m.of+' TEAMS':'')+(rd?' · '+rd:'');
var cells=[

tap('pnw-cell pnw-cell--table',{'data-fid':'hub-table','aria-label':(place?m.short+' table: ':m.short+': ')+m.name+(place?', '+place+' of '+m.of:'')+'. Open the table'},[
h('small','pnw-k',{text:dot(place?m.short+' · TABLE':m.short)}),
h('span','pnw-lead',null,[h('b','pnw-v pnw-v--big num',{text:place||'TABLE'}),h('small','pnw-s num',{text:dot(sub)})])],function(){openTable(m.key,m.kind,false);}),
leadCell('runs',m.runs,m),leadCell('wkts',m.wkts,m),
tap('pnw-cell pnw-cell--you',{'data-fid':'now-you','aria-label':'You in the '+m.name+': '+youText(m.you)+'. Open your stats'},[
h('small','pnw-k',{text:'YOU'}),h('span','pnw-lead',null,[h('b','pnw-v num',{text:dot(youText(m.you))})])],function(){openStats(m.compId);})
];
return h('div','pnw-strip',{role:'group','aria-label':'Where we are now: '+m.name},cells);
};


var WORD_CLS={safe:'is-safe',watch:'is-watch',risk:'is-risk',dropped:'is-risk',uncapped:'',retired:'',school:''};
UI.selLine=function(p){
var s=call(M(),'selectors',[p],null);
if(!s||s.stage==='school'||s.stage==='retired'||s.stage==='pathway')return null;
return tap('pnw-selline '+(WORD_CLS[s.standing.id]||''),{'data-fid':'hub-selectors','aria-label':'The selectors: '+s.standing.word.toLowerCase()+'. Open the selectors page'},[
icon('eye','pnw-selline-ic'),h('b',null,{text:'THE SELECTORS'}),h('span','pnw-word',{'data-tl':'sel',text:s.standing.word}),icon('next','pnw-go')],function(){K.open('selectors',{});});
};


function selNear(s){
var rows=s&&(s.stage==='pathway'||s.stage==='dropped')&&s.watch&&s.watch.rows?s.watch.rows:[];
var pick=function(f){return rows.filter(f)[0]||null;};
if(!rows.length)return null;
if(s.stage==='dropped')return pick(function(r){return r.id==='national';});
return pick(function(r){return!r.far&&r.id!=='franchise';})||pick(function(r){return!r.far;})||pick(function(r){return r.id!=='franchise';})||rows[0];
}
UI.selNear=function(p){return selNear(call(M(),'selectors',[p],null));};

UI.selAria=function(p){
var s=call(M(),'selectors',[p],null),r=selNear(s);
return'The selectors: '+(r?r.label+' · '+r.short:s?s.standing.word:'THEIR THINKING')+'. Open the selectors page';
};
UI.tileSub=function(p,id){
if(id==='selectors'){


var s=call(M(),'selectors',[p],null),r=selNear(s);
if(r)return[h('b',null,{text:r.label}),' · ',h('span',null,{text:r.short})];
return s?s.standing.word:'THEIR THINKING';
}
if(id==='country'){
var n=p?call(TC.ProData,'nation',[p.nation],null):null,r=0;
try{arr(TC.World&&TC.World.isActive&&TC.World.isActive(p.id)?TC.World.teamRankings('T20'):[]).forEach(function(x){if(x.code===p.nation)r=x.rank;});}catch(e){r=0;}
return dot(upper(n?n.short||n.name:p.nation)+(r?' · '+ord(r)+' T20I':' · ITS HISTORY'));
}
return'';
};



function reportKey(p,d){
var rep=d&&d.report||{},k=rep.event&&rep.event.key?String(rep.event.key):'',parts=k.split(':');
if(parts.length>=2&&p&&p.cur&&p.cur.comps&&p.cur.comps[parts[1]])return parts[1];
var t=call(M(),'current',[p],null);
return t?t.key:null;
}

function longWord(t){var n=4;String(t||'').split(/\s+/).forEach(function(w){if(w.length>n)n=w.length;});return n;}
function miniTable(t,p){
var rows=arr(t.rows),me= -1;
rows.forEach(function(r,i){if(r.you)me=i;});

var pick=me>3?rows.slice(0,3).concat([rows[me]]):rows.slice(0,4);
return h('ol','pnw-mini',null,pick.map(function(r){
var TU=TC.ProTablesUI,mk=r.mark&&TU&&typeof TU.markEl==='function'?TU.markEl(r.mark):null;
return h('li',(r.you?'is-you':'')+(r.you&&me>3?' is-gap':''),null,[h('b','pnw-mini-n num',{text:String(r.rank)}),h('span','pnw-mini-t',null,[h('span',null,{text:upper(r.short||r.name),style:{'--w':String(longWord(r.short||r.name))}}),mk]),
h('span','pnw-mini-p num',{text:'P'+r.p}),h('b','pnw-mini-pts num',{text:r.pts+' PTS'})]);
}));
}


function elsewhereEl(list,t){
return h('div','rc-else',{'data-fid':'rep-elsewhere',role:'group','aria-label':'Results elsewhere'},[h('small','rc-else-h',{text:'RESULTS ELSEWHERE'}),
h('ol','rc-else-list',null,list.slice(0,6).map(function(x,i){
var sh=function(ref,nm){var r=null;arr(t&&t.rows).forEach(function(y){if(y.ref===ref)r=y;});return upper(r&&r.short||nm||'');};
var side=function(ref,nm){return h('b','rc-else-s'+(x.w===ref?' is-won':x.w?' is-lost':''),{text:sh(ref,nm)});};
return h('li','rc-else-r',{style:{'--i':String(i)}},[side(x.a,x.aName),h('i',null,{text:'v'}),side(x.b,x.bName),
h('span','rc-else-t',{text:x.w?sh(x.w,x.wName)+' WON':x.nr?'NO RESULT':x.drawn?'DRAWN':'TIED'})]);
}))]);
}
UI.reportBlock=function(p,d){
if(!p|| !M())return null;
call(M(),'sync',[p],false);
var key=reportKey(p,d);
if(!key)return null;
var list=arr(call(TC.Pro,'tables',[p],[])),t=null;
list.forEach(function(x){if(x.key===key)t=x;});
if(!t)return null;
var L=call(M(),'leaders',[p,key,1],null)||{runs:[],wkts:[]},kids=[];
var place='',of=0;
if(t.kind==='event'){var ep=call(M(),'eventPlace',[p,key],null);if(ep&&ep.pos){place=ord(ep.pos)+' IN '+ep.label;}else if(ep&&ep.stage)place=ep.stage;}
else if(t.pos&&arr(t.rows).some(function(r){return r.p>0;})){place=ord(t.pos);of=t.of;}
kids.push(h('div','pnw-rep-h',null,[K.lowerThird(t.level,t.name),place?h('b','pnw-rep-pos num',{text:dot(place+(of?' OF '+of:''))}):null]));
if(t.kind!=='event'&&arr(t.rows).length)kids.push(miniTable(t,p));

var els=d&&d.report&&Array.isArray(d.report.elsewhere)?d.report.elsewhere:null;
if(els&&els.length)kids.push(elsewhereEl(els,t));
var lead=function(k,what){
var r=L[k][0];
if(!r)return null;
return K.nameBtn({id:r.id,name:r.name,world:true},d,[h('small','pnw-rep-k',{text:what}),K.fitName('pnw-rep-n',r.you?'YOU':K.shortName(upper(r.name))),h('b','pnw-rep-v num',{text:String(r.value)})],'pnw-rep-lead');
};
var ld=[lead('runs','MOST RUNS'),lead('wkts','MOST WICKETS')].filter(Boolean);
if(ld.length)kids.push(h('div','pnw-rep-leads',null,ld));
kids.push(h('div','pnw-rep-foot',null,[
btn('btn-secondary pnw-rep-b',[icon('rank'),h('span',null,{text:t.kind==='event'?'TABLES':'TABLE'})],function(){openTable(key,t.kind,false);},{fid:'rep-table'}),
btn('btn-secondary pnw-rep-b',[icon('stats'),h('span',null,{text:'LEADERS'})],function(){openTable(key,t.kind,true);},{fid:'rep-leaders'})]));
return h('section','pnw-rep',{'aria-label':'Where we are now'},[label('WHERE WE ARE NOW')].concat(kids));
};


function sfx(name){try{if(TC.Audio&&TC.Audio.play)TC.Audio.play(name);}catch(e){}}
function el(tag,cls,text,kids){
var e=document.createElement(tag);
if(cls)e.className=cls;
if(text!==null&&text!==undefined)e.textContent=text;
(kids||[]).forEach(function(k){if(k)e.appendChild(k);});
return e;
}
function pbtn(fid,text,fn){
var b=el('button','btn btn-secondary pnw-pb',null,[el('span','pnw-pb-t',text)]);
b.type='button';
b.setAttribute('data-fid',fid);
b.addEventListener('click',function(ev){sfx('ui_tap');fn(ev);});
return b;
}
function proPlayer(){var F=TC.ProFlow;return F&&typeof F.player==='function'?F.player():null;}
var SHEET=null;
function closeSheet(quiet){
var s=SHEET;
if(!s)return;
SHEET=null;
if(s.release)s.release();
if(!quiet)sfx('ui_back');
if(s.el&&s.el.parentNode)s.el.parentNode.removeChild(s.el);
try{var b=document.querySelector('.tc-screen--pause [data-fid='+s.from+']');if(b)b.focus({preventScroll:true});}catch(e){}
}

function pauseSheet(kind){
var host=document.querySelector('.tc-screen--pause');
if(!host)return null;
closeSheet(true);
var p=proPlayer(),body=kind==='table'?sheetTable(p):sheetMine(p);
var x=el('button','btn btn-primary btn-block pnw-psheet-x',null,[el('span',null,'BACK')]);
x.type='button';
x.setAttribute('data-fid','pause-sheet-back');
x.addEventListener('click',function(){closeSheet(false);});
var card=el('div','pnw-psheet-card',null,[el('div','pnw-psheet-h',null,[el('h2','pnw-psheet-t',kind==='table'?'THE TABLE':'MY NUMBERS')]),el('div','pnw-psheet-b',null,body),x]);
card.setAttribute('role','dialog');
card.setAttribute('aria-modal','true');
card.setAttribute('aria-label',kind==='table'?'The table':'My numbers');
var wrap=el('div','pnw-psheet',null,[card]);
wrap.addEventListener('click',function(ev){if(ev.target===wrap)closeSheet(false);});
host.appendChild(wrap);
SHEET={el:wrap,from:kind==='table'?'pause-table':'pause-mine',release:TC.UI&&typeof TC.UI.holdBack==='function'?TC.UI.holdBack(function(){closeSheet(false);}):null};
try{x.focus({preventScroll:true});}catch(e){}
return wrap;
}
function line(k,v,cls){return el('div','pnw-pl '+(cls||''),null,[el('span','pnw-pl-k',k),el('b','pnw-pl-v num',v)]);}
function sheetTable(p){
var t=call(M(),'current',[p],null),out=[];
if(!t)return[el('p','pnw-pnote','No table for this match.')];
out.push(el('p','pnw-pcomp',upper(t.name)));
if(t.kind==='event'){
var ep=call(M(),'eventPlace',[p,t.key],null);
out.push(line(ep&&ep.label?ep.label:'THE TABLE',ep&&ep.pos?ord(ep.pos)+' OF '+ep.of:ep&&ep.stage?ep.stage:'\u2014'));
}else{
var rows=arr(t.rows),go=rows.some(function(r){return r.p>0;});
var tb=el('ol','pnw-ptable');
rows.forEach(function(r){
tb.appendChild(el('li',r.you?'is-you':'',null,[el('b','num',String(r.rank)),el('span','pnw-ptable-t',upper(r.short||r.name)),el('span','num','P'+r.p),el('b','num',(go?r.pts:0)+' PTS')]));
});
out.push(tb);
}
var L=call(M(),'leaders',[p,t.key,3],null);
['runs','wkts'].forEach(function(k){
var list=L?L[k]:[];
out.push(el('p','pnw-pkick',k==='runs'?'MOST RUNS':'MOST WICKETS'));
if(!list.length){out.push(el('p','pnw-pnote','Nothing yet.'));return;}
list.forEach(function(r){
var n=el('span','pnw-pl-k tc-name',r.rank+'. '+(r.you?'YOU':K.nameText(K.shortName(upper(r.name)))));
out.push(el('div','pnw-pl'+(r.you?' is-you':''),null,[n,el('b','pnw-pl-v num',String(r.value))]));
});
});
return out;
}
function sheetMine(p){
var out=[],fm=TC.Game&&typeof TC.Game.fullMatch==='function'?TC.Game.fullMatch():null,td=call(M(),'today',[fm,fm?fm.playerId:p&&p.id],{bat:null,bowl:null});
var t=call(M(),'current',[p],null);
out.push(el('p','pnw-pkick','TODAY'));
out.push(line('BATTING',td.bat?td.bat.runs+(td.bat.out?'':'*')+' ('+td.bat.balls+')':'NOT YET'));
out.push(line('BOWLING',td.bowl?td.bowl.wkts+'/'+td.bowl.runs+' ('+Math.floor(td.bowl.balls/6)+'.'+td.bowl.balls%6+' OV)':'NOT YET'));
var block=function(title,s){
out.push(el('p','pnw-pkick',title));
if(!s|| !s.m){out.push(el('p','pnw-pnote','No matches yet.'));return;}
out.push(line('MATCHES',String(s.m)));
out.push(line('RUNS',s.runs+(s.inns?' @ '+avgT(s.avg):'')));
out.push(line('WICKETS',s.wkts+(s.wkts?' @ '+avgT(s.bAvg):'')));
};
if(t)block(upper(t.short||t.name)+' THIS SEASON',call(M(),'mine',[p,t.compId],null));
var all=p?call(TC.Pro,'stats',[p,{season:p.season}],null):null;
block('SEASON '+(p?p.season:''),all?{m:all.matches,inns:num(all.batting&&all.batting.inns,0),runs:num(all.batting&&all.batting.runs,0),avg:all.batting?all.batting.avg:null,
wkts:num(all.bowling&&all.bowling.wkts,0),bAvg:all.bowling?all.bowling.avg:null}:null);
return out;
}

UI.pauseRow=function(o){
o=o||{};
var p=proPlayer();
if(!p||p.retired|| !M())return null;
var t=call(M(),'current',[p],null);
var kids=[t?pbtn('pause-table','THE TABLE',function(){pauseSheet('table');}):null,pbtn('pause-mine','MY NUMBERS',function(){pauseSheet('mine');}),
typeof o.board==='function'?pbtn('pause-card','SCORECARD',function(){o.board();}):null].filter(Boolean);
var row=el('div','pnw-prow pnw-prow--'+kids.length,null,kids);
row.setAttribute('role','group');
row.setAttribute('aria-label','This match and this competition');
return row;
};
UI.pauseSheet=pauseSheet;
UI.closePauseSheet=function(){closeSheet(true);};



function figEl(text){
var parts=str(text).split(' · ');
return h('span','pnw-ll-v num',null,[h('b',null,{text:upper(parts[0])}),parts[1]?h('small',null,{text:upper(parts[1])}):null]);
}
function leadList(title,rows,d,youRank,youV){
var items=rows.map(function(r){
return h('li',r.you?'is-you':'',null,K.nameBtn({id:r.id,name:r.name,world:true},d,[h('b','pnw-ll-r num',{text:String(r.rank)}),sideEl(r.side,'pw-flag--sm pnw-ll-side'),
h('span','pnw-ll-who',null,[K.fitName('pnw-ll-n',r.you?'YOU':K.shortName(upper(r.name))),h('small',null,{text:r.sideShort})]),figEl(r.text)],'pnw-ll-btn'));
});

if(youRank>rows.length){var me=K.player(d)||{};items.push(h('li','is-you pnw-ll-me',null,K.nameBtn({id:me.id,name:K.playerName(me),you:true},d,[h('b','pnw-ll-r num',{text:String(youRank)}),h('span','pnw-ll-who',null,[K.fitName('pnw-ll-n','YOU')]),figEl(youV)],'pnw-ll-btn')));}
return h('div','pnw-ll',null,[label(title),items.length?h('ol','pnw-ll-list',null,items):K.empty('Nothing yet: the first round is still to come.','stats')]);
}
PUI.define('leaders',function(d){
var p=K.player(d),list=arr(call(TC.Pro,'tables',[p],[])),st=state('leaders',{key:null});
if(d.key&& !d.__keyApplied){st.key=d.key;d.__keyApplied=true;}
var cur=null;
list.forEach(function(t){if(t.key===st.key)cur=t;});
if(!cur)list.forEach(function(t){if(!cur&&t.next)cur=t;});
if(!cur)cur=list[0]||null;
if(!cur)return K.panelScreen({title:'LEADERS',cls:'pnw-panel',scrollKey:'leaders',body:[K.empty('No competition this season.','stats')]});
st.key=cur.key;
var sub=list.length>1?K.chipRow(list.map(function(t){return{id:t.key,label:t.compId==='fc'?'FIRST-CLASS':t.compId==='sch'?'SHIELD':upper(t.short||t.name)};}),cur.key,function(id){st.key=id;K.refresh();},'Leaders'):null;
var L=call(M(),'leaders',[p,cur.key,10],null)||{runs:[],wkts:[],you:null},y=L.you;
var body=[h('div','pnw-lh',null,[K.lowerThird(cur.level,cur.name)])];
body.push(h('div','pnw-lls',null,[
leadList('MOST RUNS',L.runs,d,y&&y.runs?y.rankRuns:0,y?y.runs+(y.runs===1?' run':' runs'):''),
leadList('MOST WICKETS',L.wkts,d,y&&y.wkts?y.rankWkts:0,y?y.wkts+(y.wkts===1?' wkt':' wkts'):'')]));
if(L.kept)body.push(h('p','pui-fine',{text:'The league is over: the scorer kept the top five.'}));
body.push(h('div','pnw-lfoot',null,[btn('btn-secondary',[icon('rank'),h('span',null,{text:cur.kind==='event'?'GROUP TABLES':'THE TABLE'})],function(){openTable(cur.key,cur.kind,false);},{fid:'leaders-table'})]));
return K.panelScreen({title:'LEADERS',cls:'pnw-panel pnw-panel--leaders',scrollKey:'leaders',sub:sub,body:body});
},'Leaders');


function keepRow(q){
return h('li','pnw-keep'+(q.ok?' is-ok':' is-short'),null,[h('span','pnw-keep-k',{text:q.label}),h('b','pnw-keep-v num',{text:q.have+' / '+q.need}),
q.ok?icon('check','pnw-keep-ic'):icon('down','pnw-keep-ic'),h('small','pnw-keep-t',{text:q.text})]);
}
PUI.define('selectors',function(d){
var p=K.player(d),s=call(M(),'selectors',[p],null),body=[];
if(!s)return K.panelScreen({title:'THE SELECTORS',cls:'pnw-panel',scrollKey:'selectors',body:[K.empty('Nothing to show yet.','eye')]});
body.push(h('div','pnw-stand '+(WORD_CLS[s.standing.id]||''),{'data-standing':s.standing.id},[
h('div','pnw-stand-h',null,[K.flag(s.nation.code,'pnw-stand-flag'),h('small',null,{text:upper(s.nation.name)+' · YOUR STANDING'})]),
h('b','pnw-stand-w',{'data-tl':'sel',text:s.standing.word}),h('p','pnw-stand-t',{text:sentence(s.standing.text)})]));
if(s.caps.length)body.push(h('div','pnw-caps',null,s.caps.map(function(c){return h('span','pnw-cap num',null,[icon('cap'),h('b',null,{text:c.fmt+' #'+c.number}),h('small',null,{text:c.matches+(c.matches===1?' MATCH':' MATCHES')})]);})));
if(s.keep.length){
body.push(label('WHAT KEEPS THE PLACE'));
body.push(h('ul','pnw-keeps',null,s.keep.map(keepRow)));
}
if(s.recent.length){

var cut=0;
s.keep.forEach(function(q){if(q.k==='last')cut=q.need;});
body.push(label('MATCH SCORES',h('span','pui-label-note num',{text:dot('OUT OF 100'+(cut?' · BAR '+cut:''))})));
body.push(h('div','pnw-bars'+(cut?' has-cut':''),{role:'img',style:{'--cut':cut+'%'},'aria-label':'Your last match scores: '+s.recent.join(', ')+(cut?'. The selectors\' bar: '+cut:'')},s.recent.map(function(v){
return h('span','pnw-bar'+(v>=60?' is-hot':cut&&v<cut?' is-cold':''),null,[h('span','pnw-bar-col',null,h('i',null,{style:{height:Math.max(4,Math.round(num(v,0)))+'%'}})),h('small','num',{text:String(v)})]);
})));
}

if(s.sel&&TC.ProStoriesUI&&typeof TC.ProStoriesUI.selBody==='function'){try{TC.ProStoriesUI.selBody(p,s.sel,body);}catch(eS){}}


var bd=s.board;
if(bd&&(bd.c||bd.t)){
body.push(label('THE RANKINGS RACE',h('span','pui-label-note',{text:s.stage==='dropped'?'WHILE YOU ARE OUT':'THE WORLD RANKINGS'})));
body.push(h('ul','pnw-rv3',null,[['t','THE THRONE'],['c','THE CONTENDER']].map(function(k){
var Y=bd[k[0]];
if(!Y)return null;
var rk=function(n){return n?ord(n):'\u2014';};
return h('li',null,tap('pnw-rv3-row',{'data-fid':'sel-rv3-'+Y.kind,'aria-label':k[1]+': '+Y.name+'. Open the rivals page'},[
h('small',null,{text:k[1]+' · '+upper(Y.fmt||'')}),h('b','tc-fit',null,K.nameEl?K.nameEl('span',null,upper(Y.name)):h('span',null,{text:upper(Y.name)})),
h('span','num',{text:dot('YOU '+rk(Y.mine)+' · '+surname(Y.name)+' '+rk(Y.his))}),icon('next','pnw-rv3-go')],function(){K.open('rival',{tab:Y.kind});}));
})));
}

var w=s.watch;
if(w&&w.rows&&w.rows.length&&TC.ProPathwayUI&&typeof TC.ProPathwayUI.sheetBody==='function'){

body.push(label(s.stage==='dropped'?'WHAT WINS THE PLACE BACK':s.stage==='squad'?'THE LEVELS STILL TO REACH':'SELECTORS ARE WATCHING'));
try{body.push(TC.ProPathwayUI.sheetBody(p,true));}catch(eW){}
}else if(s.stage==='squad')body.push(h('p','pui-fine',{text:'Every level reached. The only call left to wait for is the next squad.'}));
if(s.drops)body.push(h('p','pui-fine',{text:'Dropped '+(s.drops===1?'once':s.drops+' times')+' in your career.'}));
body.push(h('div','pnw-lfoot',null,[btn('btn-secondary',[icon('flag'),h('span',null,{text:'YOUR COUNTRY'})],function(){K.open('country',{});},{fid:'sel-country'})]));
return K.panelScreen({title:'THE SELECTORS',cls:'pnw-panel pnw-panel--sel',scrollKey:'selectors',body:body});
},'The selectors');



var C_TABS=[{id:'seasons',label:'SEASONS'},{id:'h2h',label:'VERSUS'},{id:'records',label:'RECORDS'},{id:'players',label:'PLAYERS'}];
var FMTS=[{id:'T20',label:'T20I'},{id:'ODI',label:'ODI'},{id:'TEST',label:'TEST'}];




function rankPlan(pts,cur){
var n=pts.length,last=pts[n-1],best=last,lo=last.r,hi=last.r,i,s0=pts[0].s,span=Math.max(1,last.s-s0);
pts.forEach(function(x){lo=Math.min(lo,x.r);hi=Math.max(hi,x.r);if(x.r<best.r)best=x;});
var flat=lo===hi,top=Math.max(1,lo-1),foot=hi+1;
while(foot-top<4){if(top>1)top--;if(foot-top<4)foot++;}
var X=function(x){return n===1?50:7+(x.s-s0)*86/span;},Y=function(x){return 22+(x.r-top)*52/(foot-top);};
var said=[],say=function(x){
if(said.indexOf(x)<0&&said.every(function(o){return Math.abs(X(o)-X(x))>=15;}))said.push(x);
};
say(last);say(best);say(pts[0]);
for(i=1;i<n-1;i++)if(pts[i].r!==pts[i-1].r||pts[i].r!==pts[i+1].r||n<7)say(pts[i]);
var now=last.s===cur,was=n>1?pts[n-2]:null,d=was?was.r-last.r:0,k=Math.abs(d);
return{
top:top,foot:foot,flat:flat,best:best,last:last,
pts:pts.map(function(x,at){
var a=pts[at-1],b=pts[at+1],up=(a?Y(a)<Y(x):false),up2=(b?Y(b)<Y(x):false);

return{s:x.s,r:x.r,est: !!x.est,x:X(x),y:Y(x),said:said.indexOf(x)>=0,under:(up|| !a)&&(up2|| !b)&&n>1&&(up||up2),
rise: !!a&& !up&&up2};
}),
now:(now?'NOW ':'SEASON '+last.s+': ')+ord(last.r),
high:flat?'':'BEST '+ord(best.r)+' (SEASON '+best.s+')',
move:n===1?'':flat?'NO CHANGE SINCE SEASON '+s0:was.s!==last.s-1?'': !d?'SAME AS SEASON '+was.s
:(d>0?'UP ':'DOWN ')+k+(k===1?' PLACE':' PLACES')+' ON SEASON '+was.s,
tone:flat|| !d?'same':d>0?'up':'down'
};
}
UI.rankPlan=rankPlan;

function rankChart(pts,fmt,cur){
if(!pts.length)return h('p','pui-fine',{text:'No ranking yet in this format.'});
var P=rankPlan(pts,cur),path='',grid='',r;
var pct=function(v){return v.toFixed(1)+'%';};
P.pts.forEach(function(x,i){path+=(i?'L':'M')+x.x.toFixed(1)+' '+x.y.toFixed(1);});
if(P.foot-P.top<=8)for(r=P.top;r<=P.foot;r++)grid+='<line x1="0" x2="100" y1="'+(22+(r-P.top)*52/(P.foot-P.top)).toFixed(1)+'" y2="'+(22+(r-P.top)*52/(P.foot-P.top)).toFixed(1)+'" class="pnw-ch-grid"/>';
var desc=fmt+' ranking by season: '+pts.map(function(x){return'season '+x.s+' '+ord(x.r).toLowerCase();}).join(', ');

var marks=[];
P.pts.forEach(function(x,i){
var last=i===P.pts.length-1;
if(x.said||P.pts.length<=10)marks.push(h('i','pnw-ch-dot'+(x.est?' is-est':'')+(last?' is-last':''),{style:{left:pct(x.x),top:pct(x.y)}}));
if(!x.said)return;
marks.push(h('b','pnw-ch-r'+(x.under?' is-under':'')+(x.rise?' is-rise':'')+(last?' is-last':''),{style:{left:pct(x.x),top:pct(x.y)},text:ord(x.r)}));
marks.push(h('span','pnw-ch-s',{style:{left:pct(x.x)},text:'S'+x.s}));
});
return h('figure','pnw-chart',null,[
h('div','pnw-ch-plot num',{role:'img','aria-label':desc},[
h('div','pnw-ch-svg',{'aria-hidden':'true',html:'<svg viewBox="0 0 100 100" preserveAspectRatio="none">'+grid+'<path d="'+path+'" class="pnw-ch-line"/></svg>'})].concat(marks)),
h('p','pnw-ch-note num',null,[h('span',null,{text:P.now}),P.high?h('span',null,{text:P.high}):null,P.move?h('b','is-'+P.tone,{text:P.move}):null]),
h('p','pnw-ch-fine',{text:'The ranking counts the side\'s internationals over four seasons. The newest two count double.'})]);
}
function rowEl(p,r){
var kids=[h('span','pnw-cr-ic',null,r.kind==='event'?icon('trophy'):r.opp?K.flag(r.opp,'pnw-cr-flag'):icon('flag')),
h('span','pnw-cr-main',null,[h('b','pnw-cr-t',{text:r.label+(r.oppName?' v '+upper(r.oppName):'')+(r.home===true?' (H)':r.home===false?' (A)':'')}),
h('span','pnw-cr-res '+'is-'+r.tone,{text:dot(r.text)}),
r.pots?h('small','pnw-cr-pot',{text:'PLAYER OF THE SERIES: YOU'}):r.pot?h('small','pnw-cr-pot',null,['PLAYER OF THE TOURNAMENT: ',K.nameEl('span',null,r.pot.you?'YOU':upper(r.pot.name))]):null])];
if(r.open&&TC.ProWorldUI&&typeof TC.ProWorldUI.openTourney==='function'){
return tap('pnw-cr is-tap tx-press',{'data-fid':'cty-'+r.season+'-'+str(r.open.k||r.open.key),'aria-label':'Season '+r.season+', '+r.label+'. Open it'},kids.concat([icon('next','pnw-go')]),function(){TC.ProWorldUI.openTourney(p,r.open);});
}
if(r.liveKey)return tap('pnw-cr is-tap tx-press',{'data-fid':'cty-live-'+r.liveKey,'aria-label':r.label+': '+r.text+'. Open it'},kids.concat([icon('next','pnw-go')]),function(){K.open('event',{key:r.liveKey});});
return h('div','pnw-cr',null,kids);
}
function seasonsBody(p,N,st,body){
body.push(label('THE RANKINGS',h('span','pui-label-note',{text:'BY SEASON'})));
var fm=FMTS.filter(function(f){return f.id!=='TEST'||N.tests||N.chart.TEST.length;});
if(!fm.some(function(f){return f.id===st.fmt;}))st.fmt='T20';
body.push(K.chipRow(fm,st.fmt,function(id){st.fmt=id;K.refresh();},'Ranking format'));
body.push(rankChart(N.chart[st.fmt]||[],st.fmt==='T20'?'T20I':st.fmt,num(p.cur&&p.cur.season,num(p.season,0))));
if((N.chart[st.fmt]||[]).some(function(x){return x.est;}))body.push(h('p','pui-fine',{text:'Hollow points: the seasons before the rankings were kept, ranked on the side\'s strength.'}));
var any=false;
N.seasons.forEach(function(x){
if(!x.rows.length)return;
any=true;
body.push(label('SEASON '+x.season+(x.current?' · NOW':''),x.rank&&x.rank[0]?h('span','pui-label-note num',{text:ord(x.rank[0])+' T20I'+(x.rank[1]?' · '+ord(x.rank[1])+' ODI':'')}):null));
body.push(h('div','pnw-crs',null,x.rows.map(function(r){return rowEl(p,r);})));
});
if(!any)body.push(K.empty('No series or tournaments yet. The national side plays its first this season.','flag'));
if(N.from&&N.from>1)body.push(h('p','bk-since',null,[h('b',null,{text:'EVERY SERIES FROM SEASON '+N.from+'. '}),'Before that the scorer kept the tournaments and your own internationals.']));
else if(!N.from&&N.seasons.length>1)body.push(h('p','bk-since',null,[h('b',null,{text:'EVERY SERIES FROM NOW ON. '}),'Before this season the scorer kept the tournaments and your own internationals.']));
if(!N.warmed)body.push(h('p','bk-wait',{text:'Fetching the old scorebooks\u2026'}));
}
function h2hBody(N,body){
if(!N.h2h.length){body.push(K.empty('No internationals on the books yet.','flag'));return;}
body.push(K.table([
{t:'OPPONENT',cls:'is-name',v:function(r){return h('span','pnw-h2h-t',null,[K.flag(r.code,'pnw-cr-flag'),h('b',null,{text:upper(r.name)})]);}},
{t:'P',v:function(r){return r.p;}},{t:'W',cls:'is-key',v:function(r){return r.w;}},{t:'L',v:function(r){return r.l;}},
{t:'D/T',title:'Drawn, tied or no result',v:function(r){return r.d;}},
{t:'WIN %',v:function(r){return r.p?Math.round(r.w*100/r.p)+'%':'\u2014';}}
],N.h2h,{key:'cty-h2h',label:'Head to head',compact:true}));
body.push(h('p','pui-fine',{text:'Every series and tournament match on the books'+(N.from&&N.from>1?' (series from season '+N.from+'; before that, your own internationals)':'')+'.'}));
}
function recBody(N,body){
var R=N.records,rows=[
['HIGHEST TOTAL',R.high,function(x){return x.v+(x.x<10?'/'+x.x:'');}],
['LOWEST ALL-OUT TOTAL',R.low,function(x){return String(x.v);}],
['BIGGEST WIN BY RUNS',R.runs,function(x){return x.v+(x.v===1?' RUN':' RUNS');}],
['BIGGEST WIN BY WICKETS',R.wkts,function(x){return x.v+(x.v===1?' WICKET':' WICKETS');}]
].filter(function(x){return x[1];});
if(!rows.length){body.push(K.empty('No tournament scorecards kept yet.','trophy'));return;}
body.push(h('ul','pnw-recs',null,rows.map(function(x){
var e=x[1];
return h('li','pnw-rec',null,[h('small',null,{text:x[0]}),h('b','num',{text:x[2](e)}),h('span',null,{text:dot('v '+upper(e.vs)+' · '+upper(e.what)+' · S'+e.season)})]);
})));
body.push(h('p','pui-fine',{text:'From the tournament scorecards the scorer keeps.'}));
}
function playersBody(p,d,st,body){
var fm=[{id:'T20I',label:'T20I'},{id:'ODI',label:'ODI'},{id:'Test',label:'TEST'}];
if(!fm.some(function(f){return f.id===st.pfmt;}))st.pfmt='T20I';
body.push(K.chipRow(fm,st.pfmt,function(id){st.pfmt=id;K.refresh();},'Players format'));
var B=call(M(),'best',[p,st.pfmt],{runs:[],wkts:[]});
if(!B.runs.length&& !B.wkts.length){body.push(K.empty('No international records in this format yet.','stats'));return;}
var list=function(title,rows,unit){
return h('div','pnw-ll',null,[label(title),h('ol','pnw-ll-list',null,rows.map(function(r){
return h('li',r.you?'is-you':'',null,K.nameBtn({id:r.id,name:r.name,world:true},d,[h('b','pnw-ll-r num',{text:String(r.rank)}),
h('span','pnw-ll-who',null,[K.fitName('pnw-ll-n',r.you?'YOU':K.shortName(upper(r.name))),h('small',null,{text:r.matches+' MATCHES'+(r.retired?' · RETIRED':'')})]),
figEl(r.value+' '+unit)],'pnw-ll-btn'));
}))]);
};
body.push(h('div','pnw-lls',null,[list('MOST RUNS',B.runs,'RUNS'),list('MOST WICKETS',B.wkts,'WKTS')]));
body.push(h('p','pui-fine',{text:'All time, the real careers before this world began included. Tap a name for the player card.'}));
}
PUI.define('country',function(d){
var p=K.player(d),st=state('country',{tab:'seasons',fmt:'T20',pfmt:'T20I'});
if(d.tab&& !d.__tabApplied){st.tab=d.tab;d.__tabApplied=true;}
var N=call(M(),'nation',[p],null);
if(!N)return K.panelScreen({title:'YOUR COUNTRY',cls:'pnw-panel',scrollKey:'country',body:[K.empty('Something went wrong opening this screen. Go back and try again.','flag')]});
if(!N.warmed&& !st.warming&&TC.ProBook&&typeof TC.ProBook.warmTours==='function'){
st.warming=true;
TC.ProBook.warmTours(p).then(function(){st.warming=false;if(K.state().screen==='country')K.refresh();},function(){st.warming=false;});
}
var head=h('div','pnw-cty',null,[K.flag(N.code,'pnw-cty-flag'),h('div','pnw-cty-t',null,[h('small',null,{text:'THE NATIONAL SIDE'}),h('b',null,{text:upper(N.name)}),
h('span','pnw-cty-r num',{text:dot(['T20','ODI','TEST'].filter(function(f){return N.ranks[f];}).map(function(f){return ord(N.ranks[f])+' '+(f==='T20'?'T20I':f);}).join(' · ')||(N.tests?'A TEST NATION':'AN ASSOCIATE NATION'))})])]);
var sub=K.segmented(C_TABS,st.tab,function(id){st.tab=id;K.refresh();},'Your country','pui-tabs pw-evtabs--5 pnw-ctabs');
var body=[head];
if(st.tab==='h2h')h2hBody(N,body);
else if(st.tab==='records')recBody(N,body);
else if(st.tab==='players')playersBody(p,d,st,body);
else seasonsBody(p,N,st,body);
return K.panelScreen({title:upper(N.name),cls:'pnw-panel pnw-panel--country panel--wide',scrollKey:'country-'+st.tab,sub:sub,body:body});
},'Your country');

TC.ProNowUI=UI;
})(window.TC=window.TC||{});
