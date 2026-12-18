










(function(TC){
'use strict';
var PUI=TC.ProUI;
if(!PUI|| !PUI.kit)return;
var K=PUI.kit,h=K.h,upper=K.upper,isNum=K.isNum,fmtInt=K.fmtInt,plural=K.plural;
var UI={};

function ownT(t){return TC.Pron&&typeof t==='string'?TC.Pron.fill(t,null,{}):t;}
var SECTIONS=UI.SECTIONS=[{id:'bat',label:'BATTING'},{id:'bowl',label:'BOWLING'},{id:'timing',label:'TIMING'},{id:'field',label:'FIELDING'},{id:'career',label:'CAREER'}];
var HOW={caught:'CAUGHT',caught_behind:'CAUGHT BEHIND',bowled:'BOWLED',lbw:'LBW',run_out:'RUN OUT',stumped:'STUMPED',played_on:'PLAYED ON',hit_wicket:'HIT WICKET',retired_out:'RETIRED OUT',out:'OUT'};


function nn(v){return isNum(v)?fmtInt(v):'\u2014';}
function d1(v){return isNum(v)?v.toFixed(1):'\u2014';}
function d2(v){return isNum(v)?v.toFixed(2):'\u2014';}
function pc(v){return isNum(v)?(v%1===0?String(v):v.toFixed(1))+'%':'\u2014';}

function meta(parts,cls){
var list=parts.filter(function(x){return x!==null&&x!==undefined&&x!=='';});
var kids=[];
list.forEach(function(x,i){


var isLong=String(x).length>18;
var last=i===list.length-1,txt=(isLong?String(x).replace(/^v /,'v\u00a0'):String(x).replace(/ /g,'\u00a0'))+(last?'':'\u00a0\u00b7');
if(!isLong){var s=document.createElement('span');s.className='rb-nw';s.textContent=txt;kids.push(s);}
else kids.push(document.createTextNode(txt));
if(!last)kids.push(document.createTextNode(' '));
});
return h('span',cls||'bk-meta num',null,kids);
}


function card(title,rows,o){
o=o||{};
return h('section','bk-card tx-item rb-card '+(o.cls||''),{'aria-label':o.label||title,style:{'--i':String(o.i||0)}},[
h('div','bk-cap',null,[h('span','bk-stamp',{text:title}),o.right?h('span','bk-cap-r',null,o.right):null]),
rows&&rows.length?h('div','bk-rows',null,rows):null,
o.foot?h('p','bk-foot',{text:o.foot}):null
]);
}
function tally(items,cls){
return h('div','bk-tally rb-tally num '+(cls||'rb-tally--3'),null,items.filter(Boolean).map(function(t){
var dim=t.dim===undefined?t.v==='\u2014':t.dim;
return h('span','bk-tally-c'+(dim?' is-dim':''),null,[h('b',null,{text:String(t.v)}),h('small',null,{text:t.l})]);
}));
}
function t(v,l,dim){return{v:v,l:l,dim:dim};}

function row(name,lines,val,unit,cls){
return h('div','bk-row rb-row rb-row--split '+(cls||''),null,[
h('span','bk-main',null,[h('b','bk-k',{text:name})].concat(lines.filter(function(l){return l&&l.length;}).map(function(l){return meta(l);}))),
h('span','bk-val',null,[h('b','bk-v num',{text:val}),unit?h('small','bk-u',{text:unit}):null])]);
}
function none(name,text){return h('div','bk-row rb-row is-none',null,[h('span','bk-main',null,[h('b','bk-k',{text:name}),h('span','bk-meta is-none',{text:text})]),h('span','bk-val',null,[h('b','bk-v num',{text:'\u2014'})])]);}
function bars(list,label,value,pctOf,tail){
return list.map(function(x){
var pc2=pctOf(x);
return h('div','bk-row bk-row--how',null,[h('b','bk-k',{text:label(x)}),h('span','bk-bar',{'aria-hidden':'true'},h('i',null,{style:{width:Math.max(2,pc2)+'%'}})),
h('span','bk-how-n num',null,[h('b',null,{text:String(value(x))}),h('small',null,{text:tail(x)})])]);
});
}
function when(e){return e?[e.vs?'v '+upper(e.vs):null,e.season?'SEASON '+e.season:null,e.date||null]:[];}
function fig(name,e,val,unit,extra){
if(!e)return none(name,'NOT YET');
return row(name,[when(e).concat([]),extra||[]],val,unit);
}

function since(m,led){
return null;
return led?'Counted from the first match after the update, every career together.':'Counted from season '+m.since.s+(m.since.d?' ('+m.since.d+')':'')+', the first match after the update.';
}
function sinceFoot(m,extra,led){var s=since(m,led);return[s,extra].filter(Boolean).join(' ')||null;}


function phaseRow(r){
return row(r.fmtLabel+'\u00a0\u00b7 '+r.label,[['RUNS '+nn(r.runs),'BALLS '+nn(r.balls),r.outs?r.outs+' '+plural(r.outs,'OUT'):'NOT OUT'],['DOT '+pc(r.dotPct),'BOUNDARY '+pc(r.bdyPct)]],
d1(r.sr),'STRIKE RATE');
}
function typeRow(r){
return row(r.label,[['RUNS '+nn(r.runs),'BALLS '+nn(r.balls),r.outs?r.outs+' '+plural(r.outs,'OUT'):'NOT OUT'],['AVG '+d2(r.avg),'DOT '+pc(r.dotPct),'BOUNDARY '+pc(r.bdyPct)]],d1(r.sr),'STRIKE RATE');
}
function batCards(m,o,i){
var B=m.bat,A=B.all,out=[];
out.push(card('BATTING, EVERY BALL',[
tally([t(nn(A.balls),'BALLS FACED'),t(pc(A.dotPct),'DOT BALLS'),t(pc(A.bdyPct),'BOUNDARIES'),t(d1(A.sr),'STRIKE RATE'),t(d2(A.avg),'AVERAGE'),t(nn(A.outs),plural(A.outs,'DISMISSAL'))]),
meta([A.fours?A.fours+' '+plural(A.fours,'FOUR'):null,A.sixes?A.sixes+' '+plural(A.sixes,'SIX','SIXES'):null,A.inns?A.inns+' '+plural(A.inns,'INNINGS','INNINGS'):null],'bk-sub rb-quiet num')
],{i:i++,right:h('small','num',{text:nn(A.runs)+' '+plural(A.runs,'RUN')}),foot:sinceFoot(m,ownT('Dot % and boundary % are of the balls {own.he} faced.'),o.ledger)}));
out.push(B.phases.length?card('BY PHASE',B.phases.map(phaseRow),{i:i++,foot:'White-ball cricket: the powerplay, the middle overs and the death (the last overs). A Test has no phases.'}):
card('BY PHASE',[none('POWERPLAY · MIDDLE · DEATH','NO WHITE-BALL INNINGS YET')],{i:i++}));
out.push(card('AGAINST PACE, SPIN AND LEFT-ARM',B.vs.length?B.vs.map(typeRow):[none('PACE · SPIN · LEFT-ARM','NO BALLS FACED YET')],{i:i++,foot:ownT('Left-arm is any left-arm bowler, pace or spin: {own.his} balls count in both lines.')}));

var fav=B.fav;
out.push(card(ownT('{own.HIS} SHOTS'),B.shots.length?bars(B.shots,function(x){return x.name;},function(x){return x.n;},function(x){return x.pct;},function(x){return Math.round(x.pct)+'%';}):
[none('FAVOURITE SHOT','NO SHOT PLAYED BY HAND YET')],{i:i++,right:fav?h('small','num',{text:fav.name}):null,
foot:ownT('Played balls only: a simmed ball has no shot. The figure is how many times {own.he} played it; the bar is its share of {own.his} shots.')}));
out.push(card('THE BIG MOMENTS',[
fig('LONGEST SIX',B.six,B.six?B.six.m:'\u2014','METRES',[B.six&&B.six.format?B.six.format:null]),
fig('MOST RUNS IN AN OVER',B.over,B.over?B.over.runs:'\u2014','RUNS',[B.over&&B.over.format?B.over.format:null,B.over&&B.over.bowler?'OFF '+String(B.over.bowler).toUpperCase():null]),
fig('FASTEST FIFTY',B.fast50,B.fast50?B.fast50.balls:'\u2014','BALLS',[B.fast50?B.fast50.fmt:null]),
fig('FASTEST HUNDRED',B.fast100,B.fast100?B.fast100.balls:'\u2014','BALLS',[B.fast100?B.fast100.fmt:null])
],{i:i++,foot:ownT('The longest six is measured from the bat to where it landed; only the balls {own.he} plays count. An over counts every match.')}));
if(B.out.length){
out.push(card(ownT('HOW {own.HE} GETS OUT'),bars(B.out,function(x){return HOW[x.id]||x.label;},function(x){return x.n;},function(x){return x.pct;},function(x){return x.pct+'%';}),
{i:i++,right:h('small','num',{text:nn(A.inns-A.outs)+' NOT OUT'}),foot:'Every dismissal since these pages began.'}));
}
return out;
}


function overs(balls){balls=Math.max(0,Math.floor(balls));return Math.floor(balls/6)+(balls%6?'.'+(balls%6):'');}
function bowlCards(m,o,i){
var W=m.bowl,A=W.all,out=[];
if(!A.balls&& !A.wkts)return[card('BOWLING',[h('p','bk-sub rb-quiet',{text:'Not a ball bowled yet. The captain has not noticed. Yet.'})],{i:i})];
out.push(card('BOWLING, EVERY BALL',[
tally([t(d2(A.econ),'ECONOMY'),t(pc(A.dotPct),'DOT BALLS'),t(nn(A.wkts),plural(A.wkts,'WICKET')),t(nn(A.wides),plural(A.wides,'WIDE'),!A.wides),t(nn(A.noballs),plural(A.noballs,'NO-BALL'),!A.noballs),t(nn(A.maidens),plural(A.maidens,'MAIDEN'),!A.maidens)]),
meta([overs(A.balls)+' OVERS',nn(A.runs)+' '+plural(A.runs,'RUN'),A.inns?A.inns+' '+plural(A.inns,'SPELL'):null],'bk-sub rb-quiet num')
],{i:i++,right:h('small','num',{text:nn(A.wkts)+' '+plural(A.wkts,'WICKET')}),foot:sinceFoot(m,'The wides and no-balls cost runs and a ball to bowl again.',o.ledger)}));
out.push(W.phases.length?card('ECONOMY BY PHASE',W.phases.map(function(r){
return row(r.fmtLabel+'\u00a0\u00b7 '+r.label,[['OVERS '+overs(r.balls),'RUNS '+nn(r.runs),'WKTS '+nn(r.wkts)],['DOT '+pc(r.dotPct),r.avg!==null?'AVG '+d1(r.avg):null]],d2(r.econ),'ECONOMY');
}),{i:i++,foot:'Runs an over in the powerplay, the middle overs and the death. A Test has no phases.'}):card('ECONOMY BY PHASE',[none('POWERPLAY · MIDDLE · DEATH','NO WHITE-BALL OVER YET')],{i:i++}));
out.push(card('WICKETS BY DELIVERY',W.wv.length?bars(W.wv,function(x){return x.label;},function(x){return x.wkts;},function(x){return W.wvWkts?Math.round(x.wkts*100/W.wvWkts):0;},
function(x){return x.balls+' B';}):[none('YORKER · BOUNCER · SLOWER BALL','NO WICKET WITH THE WHEEL YET')],{i:i++,foot:'Played balls only: the delivery chosen on the bowling wheel, the wickets it took and the balls bowled with it.'}));
var b=W.best;
out.push(card('THE BEST SPELL',[b?row('BEST SPELL',[when(b),[b.format||null,'IN '+overs(b.balls)+' OVERS']],b.w+'/'+b.r,'WKTS/RUNS'):none('BEST SPELL','NO SPELL YET'),

fig('FASTEST BALL',W.fast,W.fast?W.fast.kmh:'\u2014','KM/H',[W.fast&&W.fast.format?W.fast.format:null]),
fig('MOST EXPENSIVE OVER',W.over,W.over?W.over.runs:'\u2014','RUNS',[W.over&&W.over.format?W.over.format:null])
],{i:i++,foot:ownT('The best spell is the most wickets, then the fewest runs, in one innings. The fastest ball counts the balls {own.he} bowls by hand.')}));
return out;
}


function segBar(r){
var tot=Math.max(1,r.total);
return h('span','ps-seg',{'aria-hidden':'true'},[['p',r.perfect],['g',r.good],['e',r.early],['l',r.late]].map(function(s){return h('i','ps-'+s[0],{style:{width:(s[1]*100/tot)+'%'}});}));
}
function timingCards(m,o,i){
var T=m.timing,tt=T.total,out=[];
out.push(card('TIMING, EVERY SHOT',[
tally([t(pc(tt.perfectPct),'PERFECT'),t(pc(tt.goodPct),'GOOD'),t(pc(tt.earlyPct),'EARLY'),t(pc(tt.latePct),'LATE')],'rb-tally--4'),
meta([nn(tt.n)+' '+plural(tt.n,'SHOT')+' TIMED'],'bk-sub rb-quiet num')
],{i:i++,right:T.trend?h('small','num',{text:T.trend==='UP'?'CLEANER':T.trend==='DOWN'?'SCRUFFIER':'STEADY'}):null,
foot:'Played balls only: a simmed ball has no timing. PERFECT and GOOD are the clean ones; EARLY and LATE the mistimed.'}));
out.push(card('SEASON BY SEASON',T.seasons.length?T.seasons.slice().reverse().map(function(r){
return h('div','bk-row rb-row rb-row--split ps-trow',null,[
h('span','bk-main',null,[h('b','bk-k',{text:'SEASON '+r.season}),segBar(r),meta(['PERFECT '+pc(r.perfectPct),'GOOD '+pc(r.goodPct)]),meta(['EARLY '+pc(r.earlyPct),'LATE '+pc(r.latePct)])]),
h('span','bk-val',null,[h('b','bk-v num',{text:pc(r.cleanPct)}),h('small','bk-u',{text:'CLEAN'})])]);
}):[none('EVERY SEASON','NO SHOT PLAYED BY HAND YET')],{i:i++,foot:'The bar runs PERFECT, GOOD, EARLY, LATE. CLEAN is PERFECT plus GOOD; the trend compares the last two seasons.'}));
return out;
}


function fieldCards(m,o,i){
var F=m.fld;
return[card('CATCHES AND STUMPINGS',[tally([t(nn(F.ct),plural(F.ct,'CATCH','CATCHES')),t(nn(F.dr),'DROPPED',!F.dr),t(pc(F.catchPct),'CATCH %'),t(nn(F.st),plural(F.st,'STUMPING'),!F.st),t(nn(F.ro),'RUN-OUTS',!F.ro)])],
{i:i++,foot:sinceFoot(m,ownT('Stumpings count when {own.he} keeps wicket.'),o.ledger)}),
card('DRS REVIEWS',[tally([t(nn(F.rw),'WON',!F.rw),t(nn(F.rl),'LOST',!F.rl),t(pc(F.reviewPct),'SUCCESS')]),
meta([F.reviews?nn(F.reviews)+' '+plural(F.reviews,'REVIEW')+' MADE':'NO REVIEW MADE YET'],'bk-sub rb-quiet num')],
{i:i++,foot:ownT('{own.His} side\u2019s reviews in matches {own.he} plays by hand. WON is a decision overturned; LOST is a review used up.')})];
}


function foeRows(list,word){
return list.map(function(x){
var nm=K.fitName?K.fitName('bk-who-n',K.shortName?K.shortName(upper(x.who)):upper(x.who)):h('b','bk-k',{text:upper(x.who)});
return h('div','bk-row bk-row--foe',null,[h('span','bk-who',null,nm),h('span','bk-foe-n num',null,[h('b',null,{text:'×'+x.n}),h('small',null,{text:word})])]);
});
}
function careerCards(m,o,i){
var out=[],C=m.cap;
var items=[t(nn(m.m),plural(m.m,'MATCH','MATCHES')),t(nn(m.won),'WON'),t(pc(m.winPct),'WIN %'),t(nn(m.potm),'PLAYER OF THE MATCH',!m.potm),t(C?nn(C.m):'\u2014','AS CAPTAIN'),t(C?pc(C.winPct):'\u2014','CAPTAIN WIN %')];
out.push(card(o.ledger?'THE LEDGER':'THE CAREER',[tally(items),o.ledger&&isNum(m.careers)?meta([m.careers+' '+plural(m.careers,'CAREER')+' EVER PLAYED'],'bk-sub rb-quiet num'):null].filter(Boolean),
{i:i++,foot:o.ledger?(o.foot||'Every career since these pages began, the deleted ones too.')+' The captain\u2019s win % counts a draw or a tie as half a win.':null}));
if(m.grounds){
var gl=m.grounds.slice(0,o.grounds||8);
out.push(card('AT EACH GROUND',gl.length?gl.map(function(g){return row(upper(g.name),[['RUNS '+nn(g.runs),g.avg!==null?'AVG '+d1(g.avg):null,g.wkts?'WKTS '+g.wkts:null]],nn(g.m),plural(g.m,'MATCH','MATCHES'));}):[none('GROUNDS','NO MATCH YET')],{i:i++}));
}
if(m.bunnies&&m.nemeses){
out.push(card(ownT('{own.HIS} BUNNIES'),m.bunnies.length?foeRows(m.bunnies,'GOT'):[none('BUNNIES',ownT('NO ONE {own.HE} HAS DISMISSED TWICE YET'))],{i:i++,foot:ownT('The batters {own.he} has dismissed most.')}));
out.push(card('THE BOGEYMEN',m.nemeses.length?foeRows(m.nemeses,ownT('GOT {own.HIM}')):[none('BOGEYMEN',ownT('NO ONE HAS DISMISSED {own.HIM} TWICE YET'))],{i:i++,foot:ownT('The bowlers who have dismissed {own.him} most.')}));
}
return out;
}


UI.has=function(m,section){
if(!m)return false;
switch(section){
case'bat':return m.bat.all.balls>0||m.bat.all.outs>0;
case'bowl':return m.bowl.all.balls>0||m.bowl.all.wkts>0;
case'timing':return m.timing.total.n>0;
case'field':return m.fld.ct+m.fld.dr+m.fld.st+m.fld.ro+m.fld.reviews>0;
case'career':return m.m>0;
}
return false;
};
UI.cards=function(m,section,o){
if(!m)return[];
o=o||{};
var i=o.start||1;
switch(section){
case'bat':return batCards(m,o,i);
case'bowl':return bowlCards(m,o,i);
case'timing':return timingCards(m,o,i);
case'field':return fieldCards(m,o,i);
case'career':return careerCards(m,o,i);
}
return[];
};
TC.ProStatsUI=UI;
})(window.TC=window.TC||{});
