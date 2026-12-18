
























(function(TC){
'use strict';
var UI=TC.LeaderboardsUI=TC.LeaderboardsUI||{};


UI.stateOf=function(res){
if(res===undefined||res===null)return'loading';
if(res.error){
var e=String(res.error);
if(e==='web'||e==='off'||e==='signed_out'||e==='no_ids'||e==='old_app'||e==='offline'||e==='friends_consent')return e;
return'failed';
}
return res.entries&&res.entries.length?'list':'empty';
};

var PUI=TC.ProUI;
if(!PUI|| !PUI.kit||typeof PUI.define!=='function')return;
var K=PUI.kit,h=K.h,icon=K.icon,btn=K.btn,upper=K.upper,fmtInt=K.fmtInt;
var DOT=' · ';



var DIFFS=TC.Diff.items(),RANKED=DIFFS.filter(function(d){return TC.Diff.ranked(d.id);});
var GENTLE_LINE='GENTLE is for fun, so it has no leaderboard: a hundred a game would make the boards meaningless. Your GENTLE bests live in the Record Book.';
var SPANS=[{id:'today',label:'TODAY'},{id:'week',label:'THIS WEEK'},{id:'all',label:'ALL TIME'}];
var COLLS=[{id:'everyone',label:'EVERYONE'},{id:'friends',label:'FRIENDS'}];
var HINT={
six_smash:'Play a Six Smash round on {D}.',
high_score:'Bat an innings yourself on {D}: a Pro Career match or a Play Now match.',
best_bowling:'Take a wicket bowling yourself in a Pro Career match on {D}.',
career_runs:'A Pro Career on {D}: its runs from 25 Oct on.',
career_wickets:'A Pro Career on {D}: its wickets from 25 Oct on.',
daily:'Play today\u2019s Daily Challenge.'
};
var St={open:false,from:null,kind:'career_runs',dif:null,span:'all',coll:'everyone',res:{},wait:{},vis:false,oddFk:'T20I',oddG:'bat'};

function PG(){return TC.PlayGames||null;}


function dev(){try{return TC.Native&&typeof TC.Native.deviceWord==='function'?TC.Native.deviceWord():'phone';}catch(e){return'phone';}}
function onApple(){return!!(TC.Native&&TC.Native.platform==='ios');}
function KS(){return K.state();}
function onScreen(){var s=KS();return!!(s&&s.screen==='leaderboards');}
function kinds(){var P=PG();return P&&P.KINDS?P.KINDS:[];}
function kindInfo(id){var l=kinds();for(var i=0;i<l.length;i++)if(l[i].id===id)return l[i];return null;}
function difLabel(d){return d==='all'?'ALL':TC.Diff.name(d);}
function spanLabel(s){return s==='today'?'TODAY':s==='week'?'THIS WEEK':'ALL TIME';}
function defaultDif(){
try{var s=TC.Game&&typeof TC.Game.getSettings==='function'?TC.Game.getSettings():null;var d=s&&s.difficulty;if(d==='rookie'||d==='easy'||d==='normal'||d==='hard')return d;}catch(e){}
return'easy';
}

function board(){
var P=PG(),k=kindInfo(St.kind);
if(!P|| !k)return'';
if(!k.diff)return k.id;
if(St.dif==='all'&& !k.all)St.dif=defaultDif();
return P.boardKey(k.id,St.dif==='all'?'all':St.dif);
}
function resKey(b){return b+'|'+St.span+'|'+St.coll;}


function load(force){
var P=PG(),b=board();
if(!P|| !b)return;
var key=resKey(b);
if(St.wait[key]||(!force&&St.res[key]!==undefined))return;

St.wait[key]=true;
var done=function(v){
St.wait[key]=false;
St.res[key]=v&&typeof v==='object'?v:{error:'failed'};
if(St.open&&onScreen()&&resKey(board())===key)K.refresh();
};
try{P.loadBoard(b,St.span,St.coll,!!force).then(done,function(){done({error:'failed'});});}catch(e){done({error:'failed'});}
}
function again(){St.res={};St.wait={};load(true);K.refresh();}


function stamp(text){return h('span','bk-stamp',{text:text});}
function cardEl(title,rows,o){
o=o||{};
return h('section','bk-card tx-item rb-card lb-card '+(o.cls||''),{'aria-label':o.label||title,style:{'--i':String(o.i||0)}},[
h('div','bk-cap',null,[stamp(title),o.right?h('span','bk-cap-r',null,o.right):null]),
rows&&rows.length?h('div','bk-rows',null,rows):null,
o.foot?h('p','bk-foot',null,o.foot):null
]);
}
function rankEl(rank,me){
var n=typeof rank==='number'&&rank>0?rank:null;
return h('span','lb-rank num'+(n===1?' is-1':n===2?' is-2':n===3?' is-3':'')+(me?' is-me':''),{'aria-hidden':'true'},n===null?'\u2014':n>9999?fmtInt(Math.round(n/1000))+'K':fmtInt(n));
}
function entryRow(e,unit){
var name=e.me?'YOU':String(e.name||'PLAYER');
return h('div','bk-row lb-row'+(e.me?' is-me':'')+(e.rank<=3?' is-top':''),{role:'listitem','aria-label':'#'+e.rank+' '+name+' '+e.text+' '+unit},[
rankEl(e.rank,e.me),
h('span','lb-who',null,K.fitName?K.fitName('lb-name',name):h('b','lb-name tc-name',{text:name})),
h('span','bk-val',null,[h('b','bk-v num',{text:e.text}),h('small','bk-u',{text:unit})])
]);
}
function meRow(me,unit){
return h('div','bk-row lb-row lb-row--you is-me',{'aria-label':'You: '+(me.rank?'#'+me.rank:'no rank yet')+', '+me.text+' '+unit},[
rankEl(me.rank,true),
h('span','lb-who',null,[h('b','lb-name',{text:'YOU'}),h('small','lb-sub num',{text:me.rank?'RANK '+fmtInt(me.rank):'NOT RANKED YET'})]),
h('span','bk-val',null,[h('b','bk-v num',{text:me.text}),h('small','bk-u',{text:unit})])
]);
}
function note(text,cls){return h('p','bk-sub rb-quiet lb-note '+(cls||''),{text:text});}
function actBtn(label,ic,fn,fid,kind){
return btn((kind||'btn-secondary')+' btn-block lb-act',[ic?icon(ic):null,h('span',null,{text:label})],fn,{fid:fid});
}
function hintFor(kind,dif){return String(HINT[kind]||'').replace('{D}',difLabel(dif));}


function stateLine(stt){
if(stt==='no_ids')return'Leaderboards open at launch. Every best you set before then is kept, and goes up the moment they open.';
if(stt==='web')return onApple()?'Your bests are kept on this '+dev()+'.':'The leaderboards live in Google Play Games, in the Android app. Your bests are kept here.';
if(stt==='off')return'Leaderboards aren\u2019t in this version of the game. Your bests are kept here.';
if(stt==='old_app')return'Update the game from Google Play to see the boards here. Google Play Games\u2019 own boards still open.';
if(stt==='offline')return'You\u2019re offline. The boards need a connection; your bests are safe on this '+dev()+'.';
return'Google Play Games didn\u2019t answer. Try again in a moment.';
}



function signInRows(shown){
var P=PG(),refused=P.refusedText?P.refusedText():null,signing= !!(P.signingIn&&P.signingIn());
var sb=actBtn(signing?'SIGNING IN\u2026':'SIGN IN','play',function(){
if(P.signingIn&&P.signingIn())return;
var pr=P.signIn();
if(shown())K.refresh();
pr.then(function(ok){
if(ok|| !shown())K.toast({text:ok?'Signed in to Google Play Games.':(P.refusedText&&P.refusedText())||'Not signed in. Your bests stay on this '+dev()+'.'});
St.res={};Top.res={};if(shown())K.refresh();
});
},'lb-signin','btn-primary');
if(signing)sb.setAttribute('aria-busy','true');
return[note(refused||'Sign in to Google Play Games to see the boards and put your scores on them. Your bests below are kept on this '+dev()+' until you do.',refused?'lb-note--refused':''),sb];
}




var TOP_KINDS=['career_runs','career_wickets','high_score','best_bowling','six_smash'];
var Top={res:{},busy:false};

function topList(){
var P=PG(),d=defaultDif();
if(!TC.Diff.ranked(d))d='easy';
return!P?[]:TOP_KINDS.map(function(id){
var k=kindInfo(id);
return k?{k:k,dif:k.all?'all':d,b:P.boardKey(id,k.all?'all':d)}:null;
}).filter(function(x){return x&&x.b;});
}

function topLoad(list,done){
if(Top.busy)return;
Top.busy=true;
var P=PG(),i=0;
var end=function(){Top.busy=false;done();};
var next=function(){
while(i<list.length&&Top.res[list[i].b])i++;
if(i>=list.length){end();return;}
var b=list[i].b;
var got=function(v){
Top.res[b]=v&&typeof v==='object'?v:{error:'failed'};
if(Top.res[b].error){list.forEach(function(x){if(!Top.res[x.b])Top.res[x.b]=Top.res[b];});end();}else next();
};
try{P.loadBoard(b,'all','everyone',false).then(got,function(){got(null);});}catch(e){got(null);}
};
next();
}
function topRow(x,stt){
var P=PG(),r=Top.res[x.b],e=stt==='list'&&r&&r.entries?r.entries[0]:null,mine=r&&r.me?r.me:P.best(x.b),unit=x.k.unit;
var kind=x.k.name+(x.dif==='all'?'':' · '+difLabel(x.dif)),open=stt==='list';
var name=e?(e.me?'YOU':String(e.name||'PLAYER')):open?'NO SCORE YET':'YOUR BEST';
var sub= !open?null:e&&e.me?'THE BEST OF ANYONE':mine?'YOU: '+mine.text+(mine.rank?' · RANK '+fmtInt(mine.rank):''):'YOU: NONE YET';
var fig=e?e.text: !open&&mine?mine.text:'\u2014';
return K.tap('bk-row is-card tx-press lb-row lb-top'+(e&&e.me?' is-me':''),{'aria-label':kind+': '+name+' '+fig+' '+unit+(sub?'. '+sub:'')+'. Open the leaderboard','data-fid':'lb-top-'+x.k.id},[
h('span','lb-who',null,[h('small','lb-sub lb-top-k',{text:kind}),e&& !e.me&&K.fitName?K.fitName('lb-name',name):h('b','lb-name tc-name',{text:name}),sub?h('small','lb-sub num',{text:sub}):null]),
h('span','bk-val',null,[h('b','bk-v num',{text:fig}),h('small','bk-u',{text:unit})]),
icon('next','bk-go')
],function(){UI.open(null,{kind:x.k.id,dif:x.dif});});
}

UI.topReady=function(){var P=PG();try{return!!(P&&P.signedIn()&&topList().length);}catch(e){return false;}};

UI.topCards=function(shown){
var P=PG(),list=topList(),rows=[];
if(!P|| !list.length)return[K.empty('Something went wrong opening the leaderboards. Go back and try again.','rank')];
var missing=list.some(function(x){return!Top.res[x.b];});
if(missing)topLoad(list,function(){if(shown())K.refresh();});
var stt=missing?'loading':list.some(function(x){return!Top.res[x.b].error;})?'list':UI.stateOf(Top.res[list[0].b]);
if(stt==='loading'){
rows.push(note('Fetching the board from Google Play Games\u2026','lb-note--load'));
list.forEach(function(){rows.push(h('div','bk-row lb-row lb-top lb-skel',{'aria-hidden':'true'},[h('span','lb-bar'),h('span','lb-bar lb-bar--s')]));});
}else{
if(stt==='list')rows.push(note('The best any player has managed. Tap one to see its top ten.'));
else if(stt==='signed_out')rows=signInRows(shown);
else rows.push(note(stateLine(stt),stt==='no_ids'?'lb-note--soon':''));
if(stt==='offline'||stt==='failed')rows.push(actBtn('TRY AGAIN',null,function(){Top.res={};K.refresh();},'lb-retry'));
list.forEach(function(x){rows.push(topRow(x,stt));});
}
rows.push(actBtn('ALL THE LEADERBOARDS','rank',function(){K.sfx('page_flip');UI.open();},'lb-top-all'));
return[cardEl(stt==='list'||stt==='loading'?'THE BEST SO FAR':'YOUR BESTS',rows,{i:1,cls:'lb-card--top rb-wide is-'+stt})];
};

UI.topFresh=function(){if(!Top.busy)Top.res={};};


function boardCard(k,b,stt,res){
var P=PG(),unit=k.unit,rows=[],foot=null;
var title=k.name+(k.diff?' · '+difLabel(St.dif):'');

var live=stt==='list'||stt==='empty'||stt==='loading'||stt==='friends_consent'||stt==='failed'||stt==='offline';
var right=live?h('small','num',{text:spanLabel(St.span)+(St.coll==='friends'?' · FRIENDS':'')}):null;
if(stt==='gentle'){
rows.push(note(GENTLE_LINE,'lb-note--gentle'));
}else if(stt==='loading'){
for(var i=0;i<5;i++)rows.push(h('div','bk-row lb-row lb-skel',{'aria-hidden':'true'},[h('span','lb-rank num',null,String(i+1)),h('span','lb-bar'),h('span','lb-bar lb-bar--s')]));
rows.unshift(note('Fetching the board from Google Play Games\u2026','lb-note--load'));
}else if(stt==='list'||stt==='empty'){
if(stt==='empty')rows.push(note(St.span==='today'?'No scores on this board today. The first one takes the top spot.':St.span==='week'?'No scores on this board this week. The first one takes the top spot.':'No scores on this board yet. The first one takes the top spot.'));
var list=h('div','lb-list',{role:'list'},res.entries.map(function(e){return entryRow(e,unit);}));
if(res.entries.length)rows.push(list);
var inTop=res.entries.some(function(e){return e.me;});
if(res.me&& !inTop)rows.push(meRow(res.me,unit));
else if(!res.me)rows.push(note('You are not on this board yet. '+hintFor(k.id,St.dif)));
if(res.total>0)foot='Of '+fmtInt(res.total)+' '+(res.total===1?'player':'players')+(St.coll==='friends'?' you are friends with':'')+' on this board.';
}else if(stt==='signed_out'){
rows=rows.concat(signInRows(function(){return St.open&&onScreen();}));
}else if(stt==='no_ids'){
rows.push(note(stateLine(stt),'lb-note--soon'));
}else if(stt==='web'){
rows.push(note(stateLine(stt)));
}else if(stt==='off'){
rows.push(note(stateLine(stt)));
}else if(stt==='old_app'){
rows.push(note(stateLine(stt)));
}else if(stt==='offline'){
rows.push(note(stateLine(stt)));
rows.push(actBtn('TRY AGAIN',null,again,'lb-retry'));
}else if(stt==='friends_consent'){
rows.push(note('Google Play Games keeps your friends list to itself until you say games can see it.'));
rows.push(actBtn('ALLOW FRIENDS','check',function(){
P.allowFriends().then(function(v){if(v&&v.ok){St.res={};load(true);}else K.toast({text:'Google Play Games didn\u2019t open its friends sheet. Try again in a moment.'});if(St.open&&onScreen())K.refresh();});
},'lb-friends','btn-primary'));
}else{
rows.push(note(stateLine(stt)));
rows.push(actBtn('TRY AGAIN',null,again,'lb-retry'));
}

if(P&&P.signedIn()&&P.boardReady(b)&&stt!=='loading'){
rows.push(btn('btn-ghost btn-block lb-play',[h('span',null,{text:'OPEN IN PLAY GAMES'}),icon('next')],function(){
P.showLeaderboards(b).then(function(v){if(!v|| !v.ok)K.toast({text:'Google Play Games didn\u2019t open. Try again in a moment.'});});
},{fid:'lb-playgames'}));
}
return cardEl(title,rows,{i:1,cls:'lb-card--board is-'+stt,right:right,foot:foot});
}

function bestsCard(k,stt){
var P=PG(),rows=[],any=false;
var list= !k.diff?[{id:'',label:k.id==='daily'?'TODAY':'BEST'}]:RANKED.concat(k.all?[{id:'all',label:'ALL'}]:[]);
list.forEach(function(d){
var b=k.diff?P.boardKey(k.id,d.id):k.id,x=b?P.best(b):null,on=k.diff&&(d.id===St.dif);
if(x)any=true;
rows.push(h('div','bk-row rb-row lb-best'+(on?' is-on':'')+(x?'':' is-none'),{'aria-label':d.label+': '+(x?x.text:'none yet')},[
h('span','bk-main',null,[h('b','bk-k',{text:d.label}),h('span','bk-meta num',{text:x?(x.sent?'ON THE BOARD':'KEPT ON THIS '+dev().toUpperCase()):'NONE YET'})]),
h('span','bk-val',null,[h('b','bk-v num',{text:x?x.text:'\u2014'}),h('small','bk-u',{text:k.unit})])
]));
});
var foot=stt==='no_ids'?'Your bests go up when the boards open.': !any?hintFor(k.id,St.dif==='all'||St.dif==='rookie'?'easy':St.dif):k.all?'ALL: every Pro Career\u2019s totals, every difficulty but GENTLE, and every match before 25 Oct.':'Your best at each difficulty, from this '+dev()+'.';

if(customNote(k))rows.push(note('Custom careers don\u2019t post to the leaderboards. Their runs and wickets stay in their own books.','lb-note--custom'));
return cardEl('YOUR BESTS',rows,{i:2,cls:'lb-card--bests',foot:foot});
}
var PRO_KINDS={career_runs:1,career_wickets:1,high_score:1,best_bowling:1};
function customNote(k){
var C=TC.ProCustom;
if(!C|| !k|| !PRO_KINDS[k.id])return false;
try{
if(C.canStart())return true;
var P=TC.Pro,sl=P&&typeof P.slots==='function'?P.slots():[];
return sl.some(function(s){return s&&s.card&&s.card.custom;});
}catch(e){return false;}
}


function achCard(){
var A=TC.Achievements,P=PG();
if(!A||typeof A.summary!=='function'|| !P||typeof P.showAchievements!=='function')return null;
var sum=null;
try{sum=A.summary();}catch(e){sum=null;}
if(!sum)return null;
var row=h('div','bk-row rb-row lb-ach',{'aria-label':'Achievements: '+sum.unlocked+' of '+sum.total},[
h('span','bk-main',null,[h('b','bk-k',{text:sum.unlocked+' OF '+sum.total}),h('span','bk-meta num',{text:fmtInt(sum.points)+' OF '+fmtInt(sum.maxPoints)+' POINTS'})]),
btn('btn-secondary btn-sm lb-ach-go',[h('span',null,{text:'VIEW'}),icon('next')],function(){
try{P.showAchievements();}catch(e){K.toast({text:'The achievements did not open. Try again in a moment.'});}
},{fid:'lb-ach',label:'View the achievements'})
]);
return cardEl('ACHIEVEMENTS',[row],{i:3,cls:'lb-card--ach',foot:'A six, a hundred, a hat-trick, a World Cup: '+sum.total+' to collect.'});
}
function filters(k,live){
var kids=[];
if(k.diff){
var items=DIFFS.concat(k.all?[{id:'all',label:'ALL'}]:[]);
kids.push(K.segmented(items,St.dif,function(v){St.dif=v;load(false);K.refresh();},'Difficulty','lb-seg lb-seg--dif'));
}
if(live){
kids.push(K.segmented(SPANS,St.span,function(v){St.span=v;load(false);K.refresh();},'When','lb-seg lb-seg--span'));
kids.push(K.segmented(COLLS,St.coll,function(v){St.coll=v;load(false);K.refresh();},'Who','lb-seg lb-seg--coll'));
}
return kids.length?h('div','lb-filters rb-wide',null,kids):null;
}



var ODD={id:'oddballs',short:'ODDBALLS',name:'THE ODDBALLS'};
var ODD_FK=[{id:'T20I',label:'T20I'},{id:'ODI',label:'ODI'},{id:'Test',label:'TEST'},{id:'T20',label:'ALL T20'},{id:'FC',label:'FIRST-CLASS'}];
function oddOn(){return!!(TC.Oddballs&&TC.OddballsUI&&TC.OddballsUI.ready());}
function oddBody(){
var OU=TC.OddballsUI,Wd=TC.World,out=[];
var w=Wd&&typeof Wd.current==='function'&&Wd.current()&&typeof Wd.oddBook==='function'?Wd.oddBook(St.oddFk||'T20I'):null;
out.push(note('Odd records, the kind real record books keep. Each comes with a line, and none of them go to Google Play Games.','lb-note--odd'));
if(w&&w.groups.length){
if(!w.groups.some(function(g){return g.g===St.oddG;}))St.oddG=w.groups[0].g;
out.push(h('div','lb-filters rb-wide',null,[K.chipRow(ODD_FK,St.oddFk||'T20I',function(v){St.oddFk=v;K.refresh();},'Oddballs book'),
K.segmented(w.groups.map(function(g){return{id:g.g,label:g.title};}),St.oddG,function(v){St.oddG=v;K.refresh();},'Oddballs group','lb-seg lb-seg--oddg')]));
out=out.concat(OU.cards(w.groups.filter(function(g){return g.g===St.oddG;}),{d:null,fid:'lb-odd-',i:1,title:function(g){return'THE WORLD · '+g.title;}}));
}else out.push(cardEl('THE WORLD',[note('Your Pro Career\u2019s world keeps its odd records: open the career and they show here, every book\u2019s top three.')],{i:1,cls:'lb-card--odd'}));
var rec=null;
try{rec=TC.Game&&typeof TC.Game.getRecords==='function'?TC.Game.getRecords():null;}catch(e){rec=null;}
var q=rec?TC.Oddballs.quickView(rec):[];
var mine=OU.cards(q,{fid:'lb-oddq-',i:2,empty:false,title:function(g){return'PLAY NOW · '+g.title;}});
out=out.concat(mine.length?mine:[cardEl('PLAY NOW',[note('Play Now\u2019s odd records come with its matches: the longest duck, the most runs without a boundary and more.')],{i:2,cls:'lb-card--odd'})]);
return out;
}

function oddCard(){
if(!oddOn())return null;
return cardEl('THE ODDBALLS',[note('Odd records, the kind real record books keep: the slowest fifty, the longest duck, the most expensive five-for and more. The world\u2019s top three of each, and Play Now\u2019s own.'),
actBtn('SEE THE ODDBALLS','next',function(){K.sfx('page_flip');St.kind=ODD.id;K.refresh();},'lb-odd-open')],{i:4,cls:'lb-card--odd'});
}
function tabsEl(){
var bar=h('div','bk-tabs rb-tabs lb-tabs',{role:'tablist','aria-label':'Leaderboards'});
kinds().forEach(function(k){
var on=k.id===St.kind;
var b=h('button','bk-tab'+(on?' is-on':''),{type:'button',role:'tab','aria-selected':on?'true':'false','aria-label':k.name,'data-fid':'lb-tab-'+k.id},k.short);
b.addEventListener('click',function(ev){
ev.stopPropagation();
if(St.kind===k.id)return;
K.sfx('page_flip');
St.kind=k.id;
if(k.id==='daily')St.span='today';
if(k.id!==ODD.id)load(false);
K.refresh();
});
bar.appendChild(b);
});
return bar;
}
function backBtn(){return btn('btn-icon panel-back',icon('back'),function(){UI.exit();},{label:'Back',back:true});}

PUI.define('leaderboards',function(){
if(St.kind===ODD.id&&oddOn()){
var og=h('div','bk-grid rb-grid lb-grid lb-grid--odd',null,oddBody());
var oel=K.panelScreen({title:'LEADERBOARDS',noBack:true,cls:'pui-panel--book pui-panel--rbook pui-panel--lb panel--wide',scrollKey:'lb-odd-'+(St.oddFk||'T20I')+'-'+(St.oddG||''),sub:tabsEl(),subCls:'bk-sub',body:og});
attachBack(oel);
return oel;
}
var P=PG(),k=kindInfo(St.kind)||kinds()[0];
if(!P|| !k){
var bad=K.panelScreen({title:'LEADERBOARDS',noBack:true,cls:'pui-panel--book pui-panel--rbook pui-panel--lb panel--wide',scrollKey:'lb-none',body:[K.empty('Something went wrong opening the leaderboards. Go back and try again.','rank')]});
attachBack(bad);
return bad;
}
St.kind=k.id;
if(!St.dif)St.dif=defaultDif();
var b=board();
load(false);
var res=St.res[resKey(b)],stt=k.diff&&St.dif==='rookie'?'gentle':UI.stateOf(res);

var live=stt==='list'||stt==='empty'||stt==='loading'||stt==='friends_consent'||stt==='failed'||stt==='offline';
var grid=h('div','bk-grid rb-grid lb-grid',null,[filters(k,live),boardCard(k,b,stt,res),bestsCard(k,stt),achCard(),oddCard()].filter(Boolean));
var el=K.panelScreen({title:'LEADERBOARDS',noBack:true,cls:'pui-panel--book pui-panel--rbook pui-panel--lb panel--wide',scrollKey:'lb-'+St.kind,sub:tabsEl(),subCls:'bk-sub',body:grid});
attachBack(el);
return el;
},'Leaderboards',false);
function attachBack(el){var head=el.querySelector('.pui-head');if(head)head.insertBefore(backBtn(),head.firstChild);}


function inMatchNow(){
try{return!!(TC.Game&&typeof TC.Game.inMatch==='function'&&TC.Game.inMatch()&&TC.UI&&TC.UI.currentScreen&&TC.UI.currentScreen()==='none');}catch(e){return false;}
}

UI.open=function(from,o){
if(!PG()||inMatchNow())return false;
o=o||{};
St.from=from||null;

var last= !o.kind&&PG()&&typeof PG().lastPosted==='function'?PG().lastPosted():null;
if(o.kind&&(kindInfo(o.kind)||(o.kind===ODD.id&&oddOn())))St.kind=o.kind;
else if(last&&kindInfo(last.kind))St.kind=last.kind;
var ld=last&& !o.kind?last.dif:null;
St.dif=o.dif==='easy'||o.dif==='normal'||o.dif==='hard'||o.dif==='all'||o.dif==='rookie'?o.dif:(ld==='rookie'||ld==='easy'||ld==='normal'||ld==='hard'?ld:(St.dif||defaultDif()));
St.span=St.kind==='daily'?'today':'all';
St.coll='everyone';
St.res={};St.wait={};
St.open=true;
if(!St.vis&&typeof document!=='undefined'&&document.addEventListener){
St.vis=true;

document.addEventListener('visibilitychange',function(){if(!document.hidden&&St.open&&onScreen())load(true);},false);
}
try{
if(from==='title'||from==='settings'){if(TC.UI&&TC.UI.showScreen)TC.UI.showScreen('none');}
else if(from==='modes'&&TC.ModesUI&&typeof TC.ModesUI.hideAll==='function')TC.ModesUI.hideAll();
}catch(e){}
if(from)PUI.show('leaderboards',{});else K.open('leaderboards',{});
return true;
};
UI.isOpen=function(){return St.open&&onScreen();};
UI.close=function(){
var from=St.from;
St.open=false;St.res={};St.wait={};
try{PUI.hide();}catch(e){}
try{
if(from==='settings'&&TC.UI&&TC.UI.showScreen)TC.UI.showScreen('settings',TC.Game&&TC.Game.getSettings?TC.Game.getSettings():undefined);
else if(from==='title'&&TC.UI&&TC.UI.showScreen)TC.UI.showScreen('title',{records:TC.Game&&TC.Game.getRecords?TC.Game.getRecords():undefined});
else if(from==='modes'&&TC.ModesUI&&typeof TC.ModesUI.openHub==='function')TC.ModesUI.openHub('back');
}catch(e2){try{if(TC.Game&&TC.Game.quitToMenu)TC.Game.quitToMenu();}catch(e3){}}
};
UI.exit=function(){
if(!St.from){St.open=false;K.goBack();return;}
UI.close();
};

UI.backFirst=function(){
if(!St.open|| !onScreen())return false;
K.sfx('ui_back');
UI.exit();
return true;
};
UI.debugState=function(){var b=board();return{open:St.open,kind:St.kind,dif:St.dif,span:St.span,coll:St.coll,board:b,state:UI.stateOf(St.res[resKey(b)])};};
})(window.TC=window.TC||{});
