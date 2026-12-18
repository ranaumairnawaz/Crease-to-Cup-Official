




















(function(TC){
'use strict';
var PUI=TC.ProUI;
if(!PUI|| !PUI.kit||typeof PUI.define!=='function')return;
var K=PUI.kit,h=K.h,icon=K.icon,btn=K.btn,tap=K.tap,upper=K.upper,str=K.str,num=K.num,isNum=K.isNum,
fmtInt=K.fmtInt,plural=K.plural;
var BUI={};

var SK=' fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"';
K.ICONS.book=K.svg('<path d="M3.5 5.6c3-1.2 5.8-1 8.5 1 2.7-2 5.5-2.2 8.5-1v13c-3-1.2-5.8-1-8.5 1-2.7-2-5.5-2.2-8.5-1z"'+SK+' stroke-width="2.2"/><path d="M12 6.6v13"'+SK+' stroke-width="2"/>');

var TABS=[{id:'bests',label:'BESTS'},{id:'stands',label:'PARTNERSHIPS'},{id:'miles',label:'MILESTONES'},
{id:'matches',label:'MATCHES'},{id:'splits',label:'SPLITS'},{id:'odd',label:'ODDBALLS'},
{id:'boards',label:'HONOURS'}];
var LEVELS_ON={bests:1,stands:1,matches:1};
var NOT_YET={hs:'NO INNINGS YET',f50:'NO FIFTY YET',f100:'NO HUNDRED YET',six:'NO SIX YET',sr:'NO THIRTY YET',
lg:'NOT YET',ps:'NO STAND YET',bb:'NO WICKET YET',bm:'NO MULTI-DAY MATCH YET',ec:'NO FULL SPELL YET',ct:'NO CATCH YET'};
var BADGE={'50':'50','100':'100','150':'150','200':'200','250':'250','300':'300','3w':'3W','5w':'5W','10w':'10W'};
var BADGE_IC={hat:'star',final:'trophy',title:'trophy',record:'star',farewell:'flag',cap:'cap',debut:'cap',first:'medal',career:'medal'};
var NB={'100':'100','150':'150','200':'200','250':'250','300':'300','50':'50','5w':'5W','10w':'10W','3w':'3W',hat:'HAT-TRICK',title:'TITLE',
final:'FINAL',debut:'DEBUT',cap:'CAP',record:'RECORD',farewell:'FAREWELL',pb:'BEST'};
var NB_ORDER=['title','final','record','hat','300','250','200','150','100','10w','5w','cap','debut','pb','farewell','50','3w'];

var BIG_BANDS=['1000','900','800','700','600','500','400'];
BIG_BANDS.forEach(function(b){BADGE[b]=b;NB[b]=b;});
NB_ORDER=NB_ORDER.slice(0,4).concat(BIG_BANDS,NB_ORDER.slice(4));

function Bk(){var B=TC.ProBook;return B&&typeof B.view==='function'?B:null;}

function ownT(t){return TC.Pron&&typeof t==='string'?TC.Pron.fill(t,null,{}):t;}
function S(){return K.state();}
function st(){
var s=S();
return s.ui.book||(s.ui.book={tab:'bests',fmt:'all',lvl:'all',scroll:{},open:{},n:40,restore:false,busy:false});
}
function scroller(){
var el=S().screenEl;
if(!el||S().screen!=='book')return null;

var m=el.querySelector('.bk-split > .bk-main');
return m&&m.scrollHeight>m.clientHeight+1&&getComputedStyle(m).overflowY!=='visible'?m:el.querySelector('.pui-body');
}
function saveScroll(){var u=st(),sc=scroller();if(sc)u.scroll[u.tab]=sc.scrollTop;}



function warm(p){
var B=Bk(),u=st();
if(!B|| !p|| !p.id||B.warmed(p)||u.warming===p.id)return;
u.warming=p.id;
B.warm(p).then(function(){if(S().screen==='book')K.refresh();});
}

function loadSeason(p,s){
var B=Bk(),u=st(),key=p.id+'/'+s;
if(!B||(u.tried||(u.tried={}))[key])return;
u.tried[key]=1;
B.loadSeason(p,s).then(function(c){u.tried[key]=2;if(S().screen==='book')K.refresh();},function(){u.tried[key]=2;});
}
function contextOf(m){
if(!m)return'';
var bits=['SEASON '+m.season];
if(m.comp)bits.push(upper(m.comp)+(m.stage?' · '+upper(m.stage):''));
if(m.ground)bits.push(upper(m.ground));

return bits.map(function(x,i){return i<2?x.replace(/ /g,'\u00a0'):x;}).join('\u00a0· ');
}
function openCard(p,id,inn){
var u=st(),B=Bk();
if(!B||u.busy|| !id)return;
u.busy=true;
saveScroll();
u.restore=true;
B.card(p,id).then(function(c){
u.busy=false;
if(S().screen!=='book')return;
var x=c?B.expand(c):null;
if(!x){
K.toast({text:'No record of that match.'});
K.refresh();
return;
}
var inns=x.scorecard.innings.length;
var dd={scorecard:x.scorecard,teams:x.teams,result:x.result,level:x.level,context:contextOf(x.meta),
innings:Math.max(0,Math.min(inns-1,num(inn,0)))};

var pane=S().screenEl?S().screenEl.querySelector('.bk-pane'):null;
if(pane&&pane.offsetParent!==null){u.detail={id:id,d:dd};K.refresh();return;}
K.open('scorecard',dd);
},function(){u.busy=false;});
}


function stamp(text,cls){return h('span','bk-stamp '+(cls||''),{text:text});}
function cardEl(title,rows,opts){
opts=opts||{};
return h('section','bk-card tx-item '+(opts.cls||''),{'aria-label':opts.label||title,style:{'--i':String(opts.i||0)}},[
h('div','bk-cap',null,[stamp(title),opts.right?h('span','bk-cap-r',null,opts.right):null]),
rows&&rows.length?h('div','bk-rows',null,rows):null,
opts.foot?h('p','bk-foot',null,opts.foot):null
]);
}

function rowEl(p,cls,kids,cardId,inn,aria,fid){
var B=Bk(),has=cardId&&B?B.hasCard(p,cardId):false;
if(has===true){
var sel=st().detail&&st().detail.id===cardId;
return tap('bk-row is-card tx-press '+(cls||'')+(sel?' is-sel':''),{'aria-label':(aria||'Row')+'. Open the scorecard','data-fid':fid||('bk-'+cardId)},
kids.concat([icon('next','bk-go')]),function(){openCard(p,cardId,inn);});
}
return h('div','bk-row '+(cls||'')+(has===null&&cardId?' is-wait':''),null,kids);
}
function nameLine(prefix,name,cls){
return h('span','bk-who '+(cls||''),null,[prefix?h('small',null,{text:prefix+' '}):null,K.fitName('bk-who-n',K.shortName(upper(name)))]);
}
function filterBar(p,u){
var B=Bk(),F=B.filters(p),kids=[];
var fmt={items:F.fmts.map(function(x){return{id:x.id,label:x.label,disabled:x.empty};}),value:u.fmt,onChange:function(id){u.fmt=id;u.n=40;K.refresh();},label:'Book format'};
var lvl=LEVELS_ON[u.tab]?{items:F.lvls.map(function(x){return{id:x.id,label:x.label,disabled:x.empty};}),value:u.lvl,onChange:function(id){u.lvl=id;K.refresh();},label:'Book level'}:null;


if(K.chipGroups)kids.push(K.chipGroups(lvl?[fmt,lvl]:[fmt],'Book filters'));
else{
kids.push(K.chipRow(fmt.items,fmt.value,fmt.onChange,fmt.label));
if(lvl)kids.push(K.chipRow(lvl.items,lvl.value,lvl.onChange,lvl.label));
}
return h('div','bk-filters',null,kids);
}

function sinceNote(since,what){
return null;
return h('p','bk-since',null,[h('b',null,{text:'THE BOOK OPENED IN SEASON '+since.season+'. '}),
what||'Before that, only what the stats kept made it in, and the scorer\u2019s notebook from back then is unavailable. Everything since is in here, scorecards included.']);
}
function tabsEl(u){
var bar=h('div','bk-tabs',{role:'tablist','aria-label':'My Book'});
TABS.forEach(function(t){
var on=t.id===u.tab;
var b=h('button','bk-tab'+(on?' is-on':''),{type:'button',role:'tab','aria-selected':on?'true':'false','data-fid':'bk-tab-'+t.id},t.label);
b.addEventListener('click',function(ev){
ev.stopPropagation();
if(u.tab===t.id)return;
K.sfx('page_flip');
saveScroll();
u.tab=t.id;u.n=40;u.restore=true;
K.refresh();
});
bar.appendChild(b);
});
return bar;
}




var DOT='\u00a0· ';
function glue(list){return list.filter(function(x){return x!==null&&x!==undefined&&x!=='';}).join(DOT);}
function whereEl(opp,meta,old){
var out=[];
if(opp)out.push(h('span','bk-opp-l',{text:opp}));
if(meta||old)out.push(h('span','bk-meta num',null,[meta?meta+(old?DOT:''):null,old?h('i','bk-old',{text:'BEFORE THE BOOK'}):null]));
return out;
}


function bestRowEl(p,r,since){
var kids=[h('b','bk-k',{text:r.label})];

if(r.none)kids.push(h('span','bk-meta is-none',{text:since?'NONE SINCE THE BOOK OPENED (S'+since.season+')':NOT_YET[r.kind]||'NOT YET'}));
else{
if(r.who)kids.push(nameLine('WITH',r.who));
kids=kids.concat(whereEl(r.opp,r.old?glue([r.s?'S'+r.s:'',r.sub]):glue([r.meta,r.sub]),r.old));
}
var main=h('span','bk-main',null,kids);
var val=h('span','bk-val',null,[h('b','bk-v num',{text:r.value}),r.unit&& !r.none?h('small','bk-u',{text:r.unit}):null]);
return rowEl(p,'bk-row--best'+(r.none?' is-none':'')+(r.old?' is-old':''),[main,val],r.none||r.old?null:r.card,r.inn,
r.label+' '+r.value+(r.unit?' '+r.unit:''),'bk-best-'+r.kind);
}
function viewBests(p,u,V){
var body=[];
if(!V.any)body.push(K.empty('Nothing in the book yet. Play a match.','book'));
V.groups.forEach(function(g,i){
body.push(cardEl(g.title,g.rows.map(function(r){return bestRowEl(p,r,V.since);}),{cls:'bk-card--'+g.id,i:i}));
});
var old=V.groups.some(function(g){return g.rows.some(function(r){return r.old;});});
if(V.since)body.push(sinceNote(V.since,old?'Before that, only the stats\u2019 own highs made it in (the highest scores, the best figures, the fastest fifties and hundreds), marked BEFORE THE BOOK: the scorer\u2019s notebook from back then is unavailable. Everything since is in here, scorecards included.':null));
return body;
}


function standRowEl(p,r,i){
var lead=h('span','bk-lead',null,[h('b','bk-v num',{text:r.value}),h('small','bk-u',{text:r.wkt||''})]);
var main=h('span','bk-main',null,[r.who?nameLine('WITH',r.who):null].concat(whereEl(r.opp,glue([r.meta,r.balls,r.approx?'ABOUT':'']),false)));
return rowEl(p,'bk-row--stand',[lead,main],r.card,r.inn,'Stand of '+r.value+' with '+str(r.who),'bk-stand-'+i);
}


function groups(t){return String(t||'').replace(/(\d+) × (\d+\+)/g,'$1\u00a0×\u00a0$2');}
function partnerRowEl(p,x,i){
var main=h('span','bk-main',null,[
nameLine(null,x.who,'bk-who--lead'),
h('span','bk-meta num',{text:groups(x.line)}),
x.bestLine?h('span','bk-opp-l num',{text:x.bestLine}):null
]);
var val=h('span','bk-val',null,[h('b','bk-v num',{text:fmtInt(x.runs)}),h('small','bk-u',{text:'RUNS'})]);
return rowEl(p,'bk-row--partner',[main,val],x.card,x.inn,x.who+', '+x.runs+' runs together','bk-partner-'+i);
}
function tallyEl(items){
return h('div','bk-tally num',null,items.map(function(t){
return h('span','bk-tally-c'+(t.dim?' is-dim':''),null,[h('b',null,{text:t.value}),h('small',null,{text:t.label})]);
}));
}
function viewStands(p,u,V){
var body=[],T=V.totals;
if(!T.stands){
body.push(K.empty(u.fmt!=='all'||u.lvl!=='all'?'No partnerships for these filters.':'No partnerships yet.','bat'));
}else{
body.push(tallyEl([{value:fmtInt(T.stands),label:plural(T.stands,'STAND')},{value:String(T.s50),label:'50+'},{value:String(T.s100),label:'100+'},
{value:(T.runs/T.stands).toFixed(1),label:'AVG STAND'}]));
body.push(cardEl('THE BIG STANDS',V.top.map(function(r,i){return standRowEl(p,r,i);}),{i:1,right:h('small','num',{text:'TOP '+V.top.length})}));
}
if(V.partners.length){
body.push(cardEl(ownT('{own.HIS} PARTNERS'),V.partners.map(function(x,i){return partnerRowEl(p,x,i);}),{i:2,
foot:u.lvl!=='all'?'Partners are counted by format, across every level.':null}));
}
if(V.since)body.push(sinceNote(V.since,'Partnerships are counted from then on: before that, the scorer only wrote down who was out.'));
return body;
}


function mileRowEl(p,r,i){
var badge=BADGE[r.type]?h('span','bk-badge num',{text:BADGE[r.type]}):h('span','bk-badge bk-badge--ic',null,icon(BADGE_IC[r.type]||'medal'));
var main=h('span','bk-main',null,[
h('b','bk-k',{text:glue([r.title,r.first])}),
h('span','bk-sub',{text:r.text})
].concat(whereEl(r.opp,r.meta,r.old)));
return rowEl(p,'bk-row--mile bk-row--'+r.type+(r.old?' is-old':''),[badge,main],r.old?null:r.card,r.inn,r.title+': '+r.text,'bk-mile-'+i);
}
function viewMiles(p,u,V){
var body=[tallyEl(V.tally.map(function(t){return{value:String(t.value),label:t.label,dim: !t.value};}))];

var dreamRow=null;
try{dreamRow=TC.ProGoalsUI&&typeof TC.ProGoalsUI.bookRow==='function'?TC.ProGoalsUI.bookRow(p):null;}catch(eG){dreamRow=null;}
if(dreamRow)body.push(dreamRow);
if(!V.list.length){
body.push(K.empty('No milestones yet.','medal'));
return body;
}
var rows=[],last=null;
V.list.forEach(function(r,i){
if(r.s!==last){last=r.s;rows.push(h('div','bk-season',null,[h('b',null,{text:'SEASON '+r.s})]));}
rows.push(mileRowEl(p,r,i));
});
body.push(cardEl('THE LANDMARKS',rows,{i:1,right:h('small','num',{text:V.total+' IN ALL'})}));
if(V.total>V.list.length){
body.push(btn('btn-secondary btn-block bk-more',[h('span',null,{text:'OLDER'})],function(){u.n+=40;K.refresh();},{fid:'bk-more'}));
}
if(!V.complete)body.push(h('p','bk-wait',{text:'Fetching the older pages from the cupboard\u2026'}));
if(V.since)body.push(sinceNote(V.since,'The fifties, hundreds and five-fors before that are in the tallies above; the debuts, caps and titles are listed with a BEFORE THE BOOK mark. The scorer\u2019s notebook from back then is unavailable.'));
return body;
}


function nbOf(row){
var list=Array.isArray(row.nb)?row.nb.slice():[];
if(row.pm)list.push('potm');
list.sort(function(a,b){var x=NB_ORDER.indexOf(a),y=NB_ORDER.indexOf(b);return(x<0?99:x)-(y<0?99:y);});
return list.filter(function(k){return NB[k]||k==='potm';}).slice(0,2);
}
function matchRowEl(p,r,i){
var res=h('span','bk-res bk-res--'+r.r,{text:r.r,'aria-label':{W:'Won',L:'Lost',D:'Drawn',T:'Tied',N:'No result'}[r.r]||''});
var figs=glue([r.bt?r.bt:'DNB',r.bw?r.bw:null]);
var marks=nbOf(r);
var main=h('span','bk-main',null,[
h('b','bk-k bk-opp',{text:'v '+upper(r.o)}),
h('span','bk-meta',null,[glue([upper(Bk()&&Bk().shownLabel?Bk().shownLabel(r.c):r.c),upper(r.st)])+(r.old?DOT:''),r.old?h('i','bk-old',{text:'BEFORE THE BOOK'}):null]),
h('span','bk-sub num',null,[h('span',null,{text:figs}),
marks.map(function(k){return h('i','bk-nb bk-nb--'+k,{text:k==='potm'?'POTM':NB[k]});})])
]);
return rowEl(p,'bk-row--match'+(r.old?' is-old':'')+(marks.length?' is-notable':''),[res,main],r.old?null:'m'+r.m,0,
'Match '+r.m+' v '+r.o+', '+figs,'bk-match-'+r.m);
}
function seasonHead(x,open,onToggle){
var sum=x.sum||{},bits=[];
bits.push(fmtInt(sum.m||0)+' '+plural(sum.m||0,'MATCH','MATCHES'));
if(sum.runs)bits.push(fmtInt(sum.runs)+' '+plural(sum.runs,'RUN'));
if(sum.wkts)bits.push(sum.wkts+' '+plural(sum.wkts,'WKT'));
return tap('bk-shead'+(open?' is-open':'')+(x.current?' is-cur':''),{'aria-expanded':open?'true':'false','data-fid':'bk-season-'+x.season},[
h('span','bk-shead-t',null,[h('b',null,{text:'SEASON '+x.season+(x.current?' · NOW':'')}),isNum(x.age)?h('small',null,{text:'AGE '+x.age}):null]),
h('span','bk-shead-s num',{text:glue(bits)}),
icon(open?'close':'next','bk-shead-go')
],onToggle);
}
function viewMatches(p,u,V){
var body=[],dflt=null;

V.seasons.forEach(function(x){if(dflt===null&&x.sum&&x.sum.m)dflt=x.season;});
V.seasons.forEach(function(x,i){
if(!(x.sum&&x.sum.m)&& !x.current)return;
var key=String(x.season),open=has(u.open,key)? !!u.open[key]:x.season===dflt;
var kids=[seasonHead(x,open,function(){saveScroll();u.open[key]= !open;K.refresh();})];
if(open){
if(x.rows&&x.rows.length){
kids.push(h('div','bk-rows',null,x.rows.map(function(r,j){return matchRowEl(p,r,j);})));
if(x.state!=='book'&&x.rows.length<(x.sum?x.sum.m:0))kids.push(h('p','bk-foot',{text:x.state==='before'?'Only the matches the stats kept made it in. The scorer\u2019s notebook from back then is unavailable.':'The earlier matches this season came before the book: the scorer\u2019s notebook from back then is unavailable.'}));
}else if(x.rows){
kids.push(h('p','bk-foot',{text:x.current?'No matches yet this season.':'Nothing in this filter that season.'}));
}else if(x.state==='before'){
kids.push(h('p','bk-foot',{text:'Before the book: the scorer\u2019s notebook from back then is unavailable. The season\u2019s numbers above survive.'}));
}else if(x.known===false||(st().tried||{})[p.id+'/'+x.season]===2){
kids.push(h('p','bk-foot',{text:'The scorer\u2019s notebook for that season is unavailable. The season\u2019s numbers above survive.'}));
}else{
kids.push(h('p','bk-wait',{text:'Fetching the scorebook\u2026'}));
loadSeason(p,x.season);
}
}
body.push(h('section','bk-card bk-card--season tx-item'+(open?' is-open':''),{style:{'--i':String(Math.min(i,8))}},kids));
});
if(!body.length)body.push(K.empty('No matches yet.','calendar'));
else body.push(h('p','bk-since',{text:'The scorecards are kept for the big days and the last 30 matches. The rest went to the recycling, folded neatly.'}));
return body;
}
function has(o,k){return!!o&&Object.prototype.hasOwnProperty.call(o,k);}


function viewSplits(p,u,V){
var body=[];
if(V.outs||V.notouts){
var rows=V.how.map(function(x){
return h('div','bk-row bk-row--how',null,[h('b','bk-k',{text:x.label}),h('span','bk-bar',{'aria-hidden':'true'},h('i',null,{style:{width:Math.max(2,x.pct)+'%'}})),
h('span','bk-how-n num',null,[h('b',null,{text:String(x.n)}),h('small',null,{text:x.pct+'%'})])]);
});
body.push(cardEl(ownT('HOW {own.HE} GETS OUT'),rows,{i:0,right:h('small','num',{text:V.notouts+' NOT OUT'})}));
}
function foeCard(title,list,word,i){
if(!list.length)return null;
return cardEl(title,list.map(function(x){
return h('div','bk-row bk-row--foe',null,[nameLine(null,x.who),h('span','bk-foe-n num',null,[h('b',null,{text:'×'+x.n}),h('small',null,{text:word})])]);
}),{i:i});
}
body.push(foeCard('THE BOGEYMEN',V.bogeymen,ownT('GOT {own.HIM}'),1));
if(V.bowls)body.push(foeCard(ownT('{own.HIS} BUNNIES'),V.bunnies,'GOT',2));
var R=V.runs;
if(R.total){
var pct=function(v){return Math.round(v*100/R.total)+'%';};
body.push(cardEl('WHERE THE RUNS COME FROM',[h('div','bk-tally bk-tally--3 num',null,[
h('span','bk-tally-c',null,[h('b',null,{text:pct(R.fours)}),h('small',null,{text:'IN FOURS ('+fmtInt(R.n4)+')'})]),
h('span','bk-tally-c',null,[h('b',null,{text:pct(R.sixes)}),h('small',null,{text:'IN SIXES ('+fmtInt(R.n6)+')'})]),
h('span','bk-tally-c',null,[h('b',null,{text:pct(R.rest)}),h('small',null,{text:'RUN'})])])],{i:3,right:h('small','num',{text:fmtInt(R.total)+' RUNS'})}));
}
function tableCard(title,list,i){
if(!list.length)return null;
var head=h('div','bk-row bk-row--tr bk-tr-head',null,[h('span','bk-tr-n',{text:''}),h('small',null,{text:'M'}),h('small',null,{text:'RUNS'}),h('small',null,{text:'AVG'}),h('small',null,{text:'WKTS'})]);
return cardEl(title,[head].concat(list.map(function(x){
return h('div','bk-row bk-row--tr',null,[h('b','bk-tr-n',{text:upper(x.name)}),h('span','num',{text:String(x.m)}),h('span','num',{text:fmtInt(x.runs)}),
h('span','num',{text:isNum(x.avg)?x.avg.toFixed(1):'\u2014'}),h('span','num',{text:String(x.wkts)})]);
})),{i:i,foot:'Every format. Kept by the career itself.'});
}
body.push(tableCard('AGAINST EACH SIDE',V.sides,4));
body.push(tableCard('AT EACH GROUND',V.grounds,5));


var SU=TC.ProStatsUI,PM=null;
try{PM=TC.ProStats&&typeof TC.ProStats.view==='function'?TC.ProStats.view(p):null;}catch(eS){PM=null;}
if(SU&&PM&&PM.m>0){
var secs=SU.SECTIONS.filter(function(s){return s.id!=='career';}).map(function(s){return{id:s.id,label:s.label,disabled: !SU.has(PM,s.id)};});
if(!secs.some(function(s){return s.id===u.sec;}))u.sec='bat';
body.push(h('div','bk-filters rb-wide',null,K.chipRow(secs,u.sec,function(id){saveScroll();u.sec=id;K.refresh();},'More stats')));
body=body.concat(SU.cards(PM,u.sec,{start:6}));
}
body=body.filter(Boolean);
if(!body.length)body.push(K.empty('Nothing to split yet. Play a match first.','stats'));
if(V.since)body.push(sinceNote(V.since,ownT('How {own.he} gets out, the bogeymen and the bunnies are counted from then on; by side, by ground and where the runs come from cover the whole career.')));
return body;
}



function detailPane(u){
var dd=u.detail&&u.detail.d;
if(!dd||typeof K.scorecardBody!=='function'){
return h('aside','bk-pane is-empty',{'aria-label':'Scorecard'},K.empty('Tap a row with an arrow: its scorecard opens here.','stats'));
}
var close=K.iconBtn('close','Close the scorecard',function(){u.detail=null;K.refresh();},'bk-pane-x');
return h('aside','bk-pane',{'aria-label':'Scorecard','data-scroll':'book-pane'},
[h('div','bk-pane-head',null,[K.label('SCORECARD'),close])].concat(K.scorecardBody(dd)));
}




function viewOdd(p,u){
var O=TC.Oddballs,OU=TC.OddballsUI;
if(!O|| !OU|| !OU.ready())return[K.empty('Something went wrong opening this tab. Go back and try again.','book')];
var groups=O.proView(p),c=OU.count(groups);
var body=[h('p','bk-sub ob-lede',{text:'Odd records, the kind real record books keep. '+c.set+' of '+c.all+' set so far, every format together.'})];
return body.concat(OU.cards(groups,{
fid:'bk-odd-',i:1,
wrap:function(r,kids,cls,aria,fid){return r.m?rowEl(p,cls,kids,'m'+r.m,0,aria,fid):null;},
foot:'A record with an arrow opens its scorecard. The book keeps the scorecards of the recent matches and the big ones.'
}));
}





var HB_FMT={T10:'T10',T20:'T20',ODI:'ODI',TEST:'TEST'};
function boardRowEl(p,r,j,gi){
var meta=glue(['S'+r.season,HB_FMT[r.fmt]||r.fmt]);
var kids=[h('b','hon-v num',{text:r.v}),h('span','hon-main',null,[r.opp?h('span','hon-opp',{text:'v '+r.opp}):null,h('span','hon-when num',{text:meta})])];
return rowEl(p,'hon-row hon-row--'+r.t,kids,r.m?'m'+r.m:null,r.i,(r.t==='b'?'Hundred, ':'Five-for, ')+r.v+(r.opp?' against '+r.opp:'')+', season '+r.season,'hon-'+gi+'-'+j);
}
function boardEl(p,b,gi){
var bat=b.rows.filter(function(r){return r.t==='b';}),bowl=b.rows.filter(function(r){return r.t==='w';});
var part=function(title,list){
return list.length?h('div','hon-part',null,[h('div','hon-part-t',{text:title}),h('div','bk-rows',null,list.map(function(r,j){return boardRowEl(p,r,j+(title==='FIVE-FORS'?100:0),gi);}))]):null;
};
return h('section','hon-board tx-item',{'aria-label':'Honours board, '+b.ground,style:{'--i':String(gi+1)}},[
h('div','hon-head',null,[h('small',null,{text:'HONOURS BOARD'}),h('b','hon-ground',{text:upper(b.ground)})]),
part('HUNDREDS',bat),part('FIVE-FORS',bowl)
]);
}
function viewBoards(p){
var B=Bk(),V=B&&typeof B.boards==='function'?B.boards(p):{boards:[],total:0};
var nb=0,nw=0;
V.boards.forEach(function(b){nb+=b.bat;nw+=b.bowl;});
var body=[h('p','bk-sub hon-lede',{text:ownT('A hundred, or five wickets in an innings, puts {own.his} name on that ground\u2019s honours board.')})];
body.push(tallyEl([{value:String(V.boards.length),label:V.boards.length===1?'BOARD':'BOARDS',dim: !V.boards.length},
{value:String(nb),label:nb===1?'HUNDRED':'HUNDREDS',dim: !nb},{value:String(nw),label:nw===1?'FIVE-FOR':'FIVE-FORS',dim: !nw}]));
if(!V.boards.length)body.push(K.empty(ownT('No names on a board yet. The signwriter is waiting.'),'book'));
V.boards.forEach(function(b,i){body.push(boardEl(p,b,i));});
if(V.since)body.push(h('p','bk-foot hon-since',{text:'The boards are kept from season '+V.since+' on.'}));
return body;
}


PUI.define('book',function(d){
var p=K.player(d),u=st(),B=Bk();
if(!B|| !p|| !p.stats)return K.panelScreen({title:'MY BOOK',body:[K.empty('Something went wrong opening this screen. Go back and try again.','book')]});
warm(p);
var bare=u.tab==='odd'||u.tab==='boards';
var V=bare?{}:B.view(p,{tab:u.tab,fmt:u.fmt,lvl:u.lvl,n:u.n})||{};
var body=bare?[]:[filterBar(p,u)];
if(u.tab==='odd')body=body.concat(viewOdd(p,u));
else if(u.tab==='boards')body=body.concat(viewBoards(p));
else if(u.tab==='stands')body=body.concat(viewStands(p,u,V));
else if(u.tab==='miles')body=body.concat(viewMiles(p,u,V));
else if(u.tab==='matches')body=body.concat(viewMatches(p,u,V));
else if(u.tab==='splits')body=body.concat(viewSplits(p,u,V));
else body=body.concat(viewBests(p,u,V));

if(TC.RecordBookUI&&typeof TC.RecordBookUI.open==='function')body.push(K.btn('btn-ghost btn-block bk-lifetime',[K.icon('book'),
h('span','bk-lifetime-t',null,[h('span',null,{text:'LIFETIME RECORD BOOK'}),h('small',null,{text:'EVERY CAREER, KEPT FOR GOOD'})]),K.icon('next')],
function(){TC.RecordBookUI.open();},{fid:'book-lifetime',label:'The lifetime record book: every career and every mode, kept for good'}));

var split=typeof K.bigScreen==='function'&&K.bigScreen();
var grid=h('div','bk-grid bk-grid--'+u.tab,null,body);
var content=split?h('div','bk-split',null,[h('div','bk-main',{'data-scroll':'book-main-'+u.tab},grid),detailPane(u)]):grid;
var el=K.panelScreen({title:'MY BOOK',cls:'pui-panel--book panel--wide'+(split?' has-split':''),scrollKey:'book-'+u.tab,sub:tabsEl(u),subCls:'bk-sub',
body:content,right:K.nameEl('span','pui-head-name',upper(K.surname(K.playerName(p))))});
el.__mounted=function(){
if(!u.restore)return;
u.restore=false;
var sc=scroller();
if(sc&&isNum(u.scroll[u.tab]))sc.scrollTop=u.scroll[u.tab];
};
return el;
},'My Book');


BUI.tileSub=function(p){
var B=Bk();
if(!B|| !p)return'BESTS · SPLITS';
try{B.ensure(p);warm(p);return B.tileSub(p);}catch(e){return'BESTS · SPLITS';}
};

BUI.open=function(tab){
var u=st();
if(tab&&TABS.some(function(t){return t.id===tab;})){u.tab=tab;u.scroll[tab]=0;}
K.open('book',{});
};







var NBSP='\u00a0';
function natNm(code){var n=code&&TC.ProData&&typeof TC.ProData.nation==='function'?TC.ProData.nation(code):null;return n?n.name:str(code);}
function honoursEl(c){
var list=c.honours,seen={};

list=list.filter(function(x){var k=x.title+'|'+x.comp;if(seen[k])return false;seen[k]=1;return true;});
if(!list.length)return null;
var gold=list.filter(function(x){return x.gold;}).slice(0,4),rest=list.filter(function(x){return gold.indexOf(x)<0;});
var more=Math.max(0,rest.length-5);
return h('section','se-hons',{'aria-label':'Your honours'},[
K.label('YOUR HONOURS',h('span','pui-label-note num',{text:'SEASON '+c.season})),
gold.map(function(x,i){
return h('div','se-hon tx-item',{style:{'--i':String(i)}},[icon(x.k==='team'?'trophy':'star','se-hon-ic'),h('div','se-hon-t',null,[
h('small',null,{text:x.title}),x.comp?h('b',null,{text:x.comp}):null,x.line?h('span',null,{text:x.line}):null])]);
}),
rest.length?h('ul','se-hl',null,rest.slice(0,5).map(function(x){
return h('li',null,[icon('medal','se-hl-ic'),h('span','se-hl-t',null,[h('b',null,{text:x.title}),x.comp?h('span',null,{text:' · '+x.comp}):null,
x.line?h('small',null,{text:x.line}):null])]);
})):null,
more?h('p','pui-fine',{text:'And '+more+' more in the cabinet.'}):null
]);
}
function numCell(v,label,sub){
return h('div','se-num',null,[h('b','num',{text:String(v)}),h('small',null,{text:label}),sub?h('span','num',{text:sub}):null]);
}
function seasonEl(c,p){
var N=c.numbers,body=[K.label('YOUR SEASON',h('span','pui-label-note num',{text:'AGE '+c.age}))];
if(N){
var rt=null;
try{rt=TC.ProStories&&typeof TC.ProStories.ratings==='function'?TC.ProStories.ratings(p):null;}catch(e){rt=null;}
var rated=rt&&rt.season&&rt.season.n?Number(rt.season.avg):null,bowls=N.wkts>0||(p.role&&p.role!=='batter');
var cells=[numCell(N.m,plural(N.m,'MATCH','MATCHES'),N.won?N.won+NBSP+'WON':''),
numCell(fmtInt(N.runs),'RUNS',isNum(N.avg)?'AVG'+NBSP+N.avg.toFixed(2):N.inns?'NEVER OUT':''),
bowls?numCell(N.wkts,plural(N.wkts,'WICKET','WICKETS'),isNum(N.bAvg)?'AVG'+NBSP+N.bAvg.toFixed(2):'')
:numCell(N.ct,plural(N.ct,'CATCH','CATCHES'),''),
isNum(rated)?numCell(rated.toFixed(1),'RATED',N.potm?N.potm+NBSP+'×'+NBSP+'POTM':''):numCell(N.potm,'POTM','')];
body.push(h('div','se-nums',null,cells));
var tally=[N.h100?N.h100+NBSP+plural(N.h100,'HUNDRED','HUNDREDS'):'',N.h50?N.h50+NBSP+plural(N.h50,'FIFTY','FIFTIES'):'',
N.w5?N.w5+NBSP+plural(N.w5,'FIVE-FOR','FIVE-FORS'):'',bowls&&N.ct?N.ct+NBSP+plural(N.ct,'CATCH','CATCHES'):''].filter(Boolean);
if(tally.length)body.push(h('p','se-tally num',{text:tally.join(NBSP+'· ')}));
}else body.push(h('p','pui-fine',{text:'No matches this season. The kit bag stayed packed.'}));
var bests=[['BEST INNINGS',c.bests.bat],['BEST BOWLING',c.bests.bowl]].filter(function(x){return x[1];});
if(bests.length)body.push(h('div','se-bests',null,bests.map(function(x){
return h('div','se-best',null,[h('small',null,{text:x[0]}),h('b','num',{text:x[1].text}),x[1].ctx?h('span',null,{text:x[1].ctx}):null]);
})));
if(c.finishes.length)body.push(h('ul','se-fin',{'aria-label':'How it ended'},c.finishes.map(function(f){
return h('li','se-fin-row'+(f.gold?' is-gold':''),null,[h('span','se-fin-n',null,[h('b',null,{text:f.name}),f.side?h('small',null,{text:upper(f.side)}):null]),
h('b','se-fin-r',{text:f.text||'\u2014'})]);
})));
var MK_IC={record:'star',rank1:'rank',rank10:'rank',world:'rank',hat:'ball','200':'bat','250':'bat','300':'bat',cap:'cap',debut:'cap'};
BIG_BANDS.forEach(function(b){MK_IC[b]='bat';});
if(c.marks.length)body.push(h('ul','se-marks',{'aria-label':'Records and milestones'},c.marks.map(function(m){
return h('li','se-mark'+(m.k==='record'||m.k==='rank1'?' is-big':''),null,[icon(MK_IC[m.k]||'medal','se-mark-ic'),h('span',null,{text:m.text})]);
})));
return h('section','se-season',{'aria-label':'Your season'},body);
}
var SLOT_NAME={central:'central contract',franchise:'franchise',domestic:'domestic',club:'club'};
var FMT_SERIES={TEST:'Tests',ODI:'ODIs',T20:'T20Is'},THE_NAT={WIN:1,NED:1,USA:1};
function nextEl(c,p){
var nx=c.next;
if(!nx)return null;
var rows=[],mine=natNm(p.nation);

function row(ic,title,text,sub){text=text?String(text).replace(/ · /g,DOT):text;sub=sub?String(sub).replace(/ · /g,DOT):sub;rows.push(h('li','se-nx-row',null,[icon(ic,'se-nx-ic'),h('div','se-nx-t',null,[h('b',null,{text:title}),text?h('span',null,{text:text}):null,sub?h('small',null,{text:sub}):null])]));}
nx.events.forEach(function(e){
if(e.id==='tcfinal'){
var t=nx.tc;
row('trophy',upper(e.name),t&&t.rank?mine+' '+ordinalOf(t.rank)+' in the table at the halfway mark'+(t.finalist?': in the final as it stands.':'. The top two meet in it.'):'The top two of the table meet in it, at a neutral ground.');
return;
}
var host=e.host?(e.host===p.nation?'At home: '+mine+' host it.':'Hosts: '+natNm(e.host)+'.'):'';
row('trophy',upper(e.name),[e.teams+' nations.',host,e.in===true?(e.host===p.nation?'':mine+' are in.'):e.in===false?mine+' are not: the top '+e.teams+' in the rankings go.':''].filter(Boolean).join(' '));
});
if(nx.series.length)row('globe',upper(mine)+'\u2019S SERIES',nx.series.map(function(x){return(FMT_SERIES[x.format]||x.format)+(x.home?' v '+x.oppName+' at home':' in '+(THE_NAT[x.opp]?'the ':'')+x.oppName);}).join(' · '));
var paid=nx.contracts.filter(function(x){return x.slot!=='club';}),list=(paid.length?paid:nx.contracts).map(function(x){
return x.name+' ('+SLOT_NAME[x.slot]+')'+(isNum(x.until)&&x.until>=nx.season?' to season '+x.until:'');
});
var ending=nx.ending.map(function(x){return x.slot==='central'?'the '+x.name+' central contract':x.name;});
if(list.length||ending.length)row('contract','CONTRACTS',list.length?list.join(' · ')+'.':'',
ending.length?'ENDING NOW: '+upper(ending.join(', '))+(nx.offers?' · '+nx.offers+' '+plural(nx.offers,'OFFER','OFFERS')+' ON THE TABLE':' · THE PHONE IS QUIET'):'');
if(nx.rival)row('flame','THE RIVAL',nx.rival.name+(nx.rival.nation?' ('+nx.rival.nation+')':'')+(nx.rival.team?', '+nx.rival.team:'')+'. Still about.',nx.rival.line||'');
if(!rows.length)return null;
return h('section','se-next',{'aria-label':'Next season'},[K.label('NEXT SEASON',h('span','pui-label-note num',{text:'SEASON '+nx.season+' · AGE '+nx.age})),h('ul','se-nx',null,rows)]);
}
function ordinalOf(n){var s=['th','st','nd','rd'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0]);}


var closeMemo={key:null,c:null};
BUI.seasonClose=function(p,o){
o=o||{};
var B=TC.ProBook,c=null;
if(!p|| !p.cur|| !p.cur.ended||(o.season&&p.cur.season!==o.season))return null;

var key=[p.id,p.cur.season,Array.isArray(p.awards)?p.awards.length:0,p.stats?p.stats.matches:0,Array.isArray(p.offers)?p.offers.length:0,o.night!==false].join(':');
if(closeMemo.key===key)c=closeMemo.c;
else{
try{c=B&&typeof B.seasonClose==='function'?B.seasonClose(p,{night:o.night!==false}):null;}catch(e){c=null;}
closeMemo.key=key;closeMemo.c=c;
}
if(!c)return null;
var top=null,rest=[];
try{top=honoursEl(c);rest=[seasonEl(c,p),nextEl(c,p)].filter(Boolean);}catch(e){return null;}
return{top:top,rest:rest};
};
TC.ProBookUI=BUI;
})(window.TC=window.TC||{});
