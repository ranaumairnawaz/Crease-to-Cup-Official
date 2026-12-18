




























(function(TC){
'use strict';
var PUI=TC.ProUI;
if(!PUI|| !PUI.kit||typeof PUI.define!=='function')return;
var K=PUI.kit,h=K.h,icon=K.icon,btn=K.btn,tap=K.tap,upper=K.upper,isNum=K.isNum,fmtInt=K.fmtInt,plural=K.plural;

function inOvers(balls){var o=TC.RecordBook.fmt.overs(balls);return'IN '+o+(o==='1'?' OVER':' OVERS');}
var UI={};

function ownT(t){return TC.Pron&&typeof t==='string'?TC.Pron.fill(t,null,{}):t;}

function bossT(t){return TC.Pron&&typeof t==='string'?TC.Pron.fill(t,null,{}):t;}
var DOT='\u00a0· ';
var TABS=[{id:'boards',label:'BOARDS'},{id:'player',label:'PLAYER'},{id:'splits',label:'SPLITS'},{id:'ledger',label:'LEDGER'},{id:'manager',label:'MANAGER'},{id:'quick',label:'PLAY NOW'},{id:'firsts',label:'FIRSTS'},
{id:'odd',label:'ODDBALLS'}];
var SPLITS=[{id:'format',label:'FORMAT'},{id:'level',label:'LEVEL'},{id:'season',label:'SEASON'},{id:'ground',label:'GROUND'},{id:'side',label:'SIDE'}];
var HOW={caught:'CAUGHT',caught_behind:'CAUGHT BEHIND',bowled:'BOWLED',lbw:'LBW',run_out:'RUN OUT',stumped:'STUMPED',played_on:'PLAYED ON',hit_wicket:'HIT WICKET',
retired_out:'RETIRED OUT',out:'OUT'};
var RB=function(){return TC.RecordBook&&typeof TC.RecordBook.build==='function'?TC.RecordBook:null;};
var St={open:false,from:null,tab:null,split:'format',sec:'bat',model:null,src:null,more:{},busy:false,warming:{},diff:'all'};

var DIFF_TABS={player:1,ledger:1,quick:1};


var DIFFS=TC.Diff.items().concat([{id:'all',label:'ALL'}]);
function diffName(k){return TC.Diff.name(k);}

function KS(){return K.state();}
function onScreen(){var s=KS();return!!(s&&s.screen==='recordbook');}


function storage(){
try{if(TC.Saves&&typeof TC.Saves.getItem==='function')return TC.Saves;}catch(e){}
try{if(window.localStorage)return window.localStorage;}catch(e2){}
return null;
}
function teamName(ref){
try{var t=TC.Manager&&typeof TC.Manager.teamInfo==='function'?TC.Manager.teamInfo(ref):null;if(t&&t.name)return t.name;}catch(e){}
return String(ref||'');
}
function slotOf(mod){try{return mod&&typeof mod.slot==='function'?mod.slot():0;}catch(e){return 0;}}
function build(){
var R=RB();
if(!R)return null;
try{
St.src=R.load(storage());
St.model=R.build(St.src,{now:Date.now(),teamName:teamName,activeProSlot:slotOf(TC.Pro),activeMgrSlot:slotOf(TC.Manager)});
}catch(e){St.model=null;if(window.console)console.warn('[TC.RecordBookUI]',e);}
return St.model;
}
function firstTab(m){
if(!m)return'player';
if(m.pro&&m.pro.matches>0)return'player';
if(m.mgr&&m.mgr.m>0)return'manager';
if(m.quick||m.tour)return'quick';
return'player';
}


function nn(v){return isNum(v)?fmtInt(v):'\u2014';}
function d2(v){return isNum(v)?v.toFixed(2):'\u2014';}
function d1(v){return isNum(v)?v.toFixed(1):'\u2014';}
function pc(v){return isNum(v)?(v%1===0?String(v):v.toFixed(1))+'%':'\u2014';}
function hsText(e){return e?e.v+(e.notOut?'*':''):'\u2014';}
function figs(e){return e?e.w+'/'+e.r:'\u2014';}

function ballsN(n){return n+(n===1?' BALL':' BALLS');}

function sentence(parts){
return parts.filter(function(x){return x!==null&&x!==undefined&&x!=='';}).map(function(x){x=String(x);return x.length<=22?x.replace(/ /g,'\u00a0'):x;}).join(DOT);
}
function fmtWord(f,l){
if(!f)return'';
var F={T10:'T10',T20:'T20',ODI:'ONE-DAY',TEST:l&&l!=='international'?'FIRST-CLASS':'TEST'}[f]||upper(f);
var L={club:'CLUB',domestic:'DOMESTIC',franchise:'FRANCHISE',international:'INTERNATIONAL'}[l]||'';
return sentence([F,f==='TEST'&&l==='international'?'':L]);
}


function stamp(text){return h('span','bk-stamp',{text:text});}
function cardEl(title,rows,o){
o=o||{};
return h('section','bk-card tx-item '+(o.cls||''),{'aria-label':o.label||title,style:{'--i':String(o.i||0)}},[
h('div','bk-cap',null,[stamp(title),o.right?h('span','bk-cap-r',null,o.right):null]),
rows&&rows.length?h('div','bk-rows',null,rows):null,
o.foot?h('p','bk-foot',null,o.foot):null
]);
}
function tallyEl(items,cls){
return h('div','bk-tally rb-tally num '+(cls||''),null,items.filter(Boolean).map(function(t){
return h('span','bk-tally-c'+(t.dim?' is-dim':''),null,[h('b',null,{text:String(t.v)}),h('small',null,{text:t.l})]);
}));
}
function t(v,l,dim){return{v:v,l:l,dim:dim===undefined?v==='\u2014':dim};}

function figRow(o){
var kids=[h('b','bk-k',{text:o.k})];
if(o.none)kids.push(h('span','bk-meta is-none',{text:o.none}));
else(o.lines||[]).forEach(function(l,i){if(l)kids.push(h('span',i===0&&o.opp?'bk-opp-l':'bk-meta num',{text:l}));});
var main=h('span','bk-main',null,kids);
var val=h('span','bk-val',null,[h('b','bk-v num',{text:o.v}),o.u&& !o.none?h('small','bk-u',{text:o.u}):null]);
return cardRow('rb-row'+(o.none?' is-none':''),[main,val],o.card,o.aria||o.k+' '+o.v);
}

function cardRow(cls,kids,card,aria){
if(card&&card.go){
return tap('bk-row is-card tx-press '+cls,{'aria-label':aria+'. Open the scorecard','data-fid':'rb-'+card.key},kids.concat([icon('next','bk-go')]),card.go);
}
return h('div','bk-row '+cls+(card&&card.wait?' is-wait':''),null,kids);
}
function multi(model){return!!(model.pro&&model.pro.careers.length>1);}

function whereLines(e,model){
if(!e)return[];
var bits=[e.season?'SEASON '+e.season:'',fmtWord(e.format,e.level)];
return[e.vs?'v '+upper(e.vs):null,sentence(bits.concat(multi(model)&&e.career?[upper(e.career)]:[]))];
}


function proOf(slot){var l=St.src?St.src.pros:[];for(var i=0;i<l.length;i++)if(l[i].slot===slot)return l[i].p;return null;}
function mgrOf(slot){var l=St.src?St.src.mgrs:[];for(var i=0;i<l.length;i++)if(l[i].slot===slot)return l[i].m;return null;}
function warm(p){
var B=TC.ProBook;
if(!B|| !p|| !p.id||St.warming[p.id]||(typeof B.warmed==='function'&&B.warmed(p)))return;
St.warming[p.id]=1;
try{B.warm(p).then(function(){if(onScreen()&&St.open)K.refresh();},function(){});}catch(e){}
}
function contextOf(m){
if(!m)return'';
var bits=['SEASON '+m.season];
if(m.comp)bits.push(upper(m.comp)+(m.stage?' · '+upper(m.stage):''));
if(m.ground)bits.push(upper(m.ground));
return bits.map(function(x,i){return i<2?x.replace(/ /g,'\u00a0'):x;}).join('\u00a0· ');
}
function showCard(x){
St.busy=false;
if(!onScreen())return;
if(!x){K.toast({text:'No record of that match.'});return;}
K.open('scorecard',{scorecard:x.scorecard,teams:x.teams,result:x.result,level:x.level,context:contextOf(x.meta),innings:Math.max(0,x.scorecard.innings.length-1)});
}

function proCard(slot,id){
var B=TC.ProBook,p=proOf(slot);
if(!id|| !B|| !p||slot!==slotOf(TC.Pro)||typeof B.hasCard!=='function')return null;
var has=B.hasCard(p,id);
if(has===null){warm(p);return{wait:true};}
if(has!==true)return null;
return{key:'p'+slot+id,go:function(){
if(St.busy)return;
St.busy=true;
B.card(p,id).then(function(c){var x=null;try{x=c?B.expand(c):null;}catch(e){x=null;}showCard(x);},function(){showCard(null);});
}};
}

function mgrCard(slot,id){
var M=TC.Manager,m=mgrOf(slot);
if(!id|| !M|| !M.book||typeof M.book.match!=='function'|| !m||slot!==slotOf(M)|| !m.book|| !Array.isArray(m.book.cards))return null;
var n=parseInt(String(id).replace(/^m/,''),10);
if(m.book.cards.indexOf(n)<0)return null;
return{key:'m'+slot+id,go:function(){
if(St.busy)return;
St.busy=true;
var done=function(x){showCard(x);};
try{M.book.match(m,id).then(function(r){done(r&&r.card?r.card:null);},function(){done(null);});}catch(e){done(null);}
}};
}


function batBests(P,model){
var B=P.batting,rows=[];
function c(e){return e?proCard(e.slot,e.card):null;}
rows.push(B.hs?figRow({k:'HIGHEST SCORE',v:hsText(B.hs),u:'RUNS',opp: !!B.hs.vs,lines:whereLines(B.hs,model).concat([B.hs.balls?'OFF '+ballsN(B.hs.balls):null]),card:c(B.hs)}):
figRow({k:'HIGHEST SCORE',v:'\u2014',none:'NO INNINGS YET'}));
rows.push(B.fast50?figRow({k:'FASTEST FIFTY',v:B.fast50.balls,u:'BALLS',opp: !!B.fast50.vs,lines:whereLines(B.fast50,model),card:c(B.fast50)}):figRow({k:'FASTEST FIFTY',v:'\u2014',none:'NO FIFTY YET'}));
rows.push(B.fast100?figRow({k:'FASTEST HUNDRED',v:B.fast100.balls,u:'BALLS',opp: !!B.fast100.vs,lines:whereLines(B.fast100,model),card:c(B.fast100)}):figRow({k:'FASTEST HUNDRED',v:'\u2014',none:'NO HUNDRED YET'}));
rows.push(B.mostSixes?figRow({k:'MOST SIXES IN AN INNINGS',v:B.mostSixes.v,u:plural(B.mostSixes.v,'SIX','SIXES'),opp: !!B.mostSixes.vs,
lines:whereLines(B.mostSixes,model).concat([isNum(B.mostSixes.r)?'IN AN INNINGS OF '+B.mostSixes.r:null]),card:c(B.mostSixes)}):figRow({k:'MOST SIXES IN AN INNINGS',v:'\u2014',none:'NO SIX YET'}));
if(B.longest)rows.push(figRow({k:'LONGEST INNINGS',v:B.longest.v,u:B.longest.v===1?'BALL':'BALLS',opp: !!B.longest.vs,lines:whereLines(B.longest,model).concat([isNum(B.longest.r)?'FOR '+B.longest.r+(B.longest.notOut?'*':''):null]),card:c(B.longest)}));
if(B.bestSr)rows.push(figRow({k:'BEST STRIKE RATE (30+)',v:d1(B.bestSr.v),u:'SR',opp: !!B.bestSr.vs,lines:whereLines(B.bestSr,model).concat([B.bestSr.r+' OFF '+B.bestSr.balls]),card:c(B.bestSr)}));
if(B.bestStand)rows.push(figRow({k:'BIGGEST PARTNERSHIP',v:B.bestStand.v+(B.bestStand.unbroken?'*':''),u:'RUNS',opp: !!B.bestStand.vs,
lines:whereLines(B.bestStand,model).concat([sentence([B.bestStand.partner?'WITH '+upper(B.bestStand.partner):null,B.bestStand.w?'WICKET '+B.bestStand.w:null,B.bestStand.balls?ballsN(B.bestStand.balls):null])]),card:c(B.bestStand)}));
return rows;
}
function battingCard(P,model){
var B=P.batting,rows=batBests(P,model);
var tiles=tallyEl([t(nn(B.m),'MATCHES'),t(nn(B.inns),'INNINGS'),t(B.notOuts===null&& !B.no?nn(B.no):nn(B.no),'NOT OUTS'),t(nn(B.runs),'RUNS'),t(d2(B.avg),'AVERAGE'),t(d2(B.sr),'STRIKE RATE'),
t(nn(B.h100),'HUNDREDS',!B.h100),t(nn(B.h50),'FIFTIES',!B.h50),t(nn(B.fours),'FOURS'),t(nn(B.sixes),'SIXES'),t(nn(B.ducks),'DUCKS',!B.ducks),t(nn(B.bf),'BALLS FACED')],'rb-tally--3');
var foot=null;
return cardEl('BATTING',[tiles].concat(rows),{i:1,cls:'rb-card',right:h('small','num',{text:nn(B.runs)+' '+plural(B.runs,'RUN')}),foot:foot});
}
function bowlCard(P,model){
var W=P.bowling;
if(!W.balls&& !W.wkts&& !W.inns){
return cardEl('BOWLING',[h('p','bk-sub rb-quiet',{text:'Not a ball bowled yet.'})],{i:2,cls:'rb-card'});
}
function c(e){return e?proCard(e.slot,e.card):null;}
var tiles=tallyEl([t(nn(W.wkts),'WICKETS'),t(d2(W.avg),'AVERAGE'),t(d2(W.econ),'ECONOMY'),t(d1(W.sr),'STRIKE RATE'),t(TC.RecordBook.fmt.overs(W.balls),'OVERS'),t(nn(W.maidens),'MAIDENS',!W.maidens),
t(nn(W.w3),'THREE-FORS',!W.w3),t(nn(W.w5),'FIVE-FORS',!W.w5),t(nn(W.w10),'TEN IN A MATCH',!W.w10),t(W.hats===null?'\u2014':nn(W.hats),'HAT-TRICKS',!W.hats),t(nn(W.runs),'RUNS CONCEDED'),t(nn(W.inns),'SPELLS')],'rb-tally--3');
var rows=[tiles];
rows.push(W.best?figRow({k:'BEST FIGURES',v:figs(W.best),u:'WKTS/RUNS',opp: !!W.best.vs,lines:whereLines(W.best,model).concat([W.best.balls?inOvers(W.best.balls):null]),card:c(W.best)}):figRow({k:'BEST FIGURES',v:'\u2014',none:'NO WICKET YET'}));
if(W.bestMatch)rows.push(figRow({k:'BEST IN A MATCH',v:figs(W.bestMatch),u:'WKTS/RUNS',opp: !!W.bestMatch.vs,lines:whereLines(W.bestMatch,model).concat([W.bestMatch.text||null]),card:c(W.bestMatch)}));
if(W.bestEcon)rows.push(figRow({k:'BEST ECONOMY (FULL SPELL)',v:d2(W.bestEcon.v),u:'RUNS/OVER',opp: !!W.bestEcon.vs,
lines:whereLines(W.bestEcon,model).concat([isNum(W.bestEcon.w)?W.bestEcon.w+'/'+W.bestEcon.r+' OFF '+TC.RecordBook.fmt.overs(W.bestEcon.bl):null]),card:c(W.bestEcon)}));
var foot=null;
return cardEl('BOWLING',rows,{i:2,cls:'rb-card',right:h('small','num',{text:nn(W.wkts)+' '+plural(W.wkts,'WICKET','WICKETS')}),foot:foot});
}
function fieldCard(P,model){
var F=P.fielding;
var rows=[tallyEl([t(nn(F.catches),'CATCHES'),t(nn(F.drops),'DROPPED',!F.drops),t(pc(F.catchPct),'CATCH %'),t(nn(F.runOuts),'RUN-OUTS',!F.runOuts),t(nn(F.directHits),'DIRECT HITS',!F.directHits),t(nn(F.stumpings),'STUMPINGS',!F.stumpings)],'rb-tally--3')];
if(F.mostCatches){
var e=F.mostCatches;
rows.push(figRow({k:'MOST CATCHES IN A MATCH',v:e.v,u:plural(e.v,'CATCH','CATCHES'),opp: !!e.vs,lines:whereLines(e,model),card:e.card?proCard(e.slot,e.card):null}));
}
return cardEl('FIELDING',rows,{i:3,cls:'rb-card',foot:null});
}
function outCard(P){
var B=P.batting;
if(!B.how.length)return null;
var outs=B.how.reduce(function(a,x){return a+x.n;},0);
var rows=B.how.map(function(x){
var pct=outs?Math.round(x.n*100/outs):0;
return h('div','bk-row bk-row--how',null,[h('b','bk-k',{text:HOW[x.id]||upper(x.id.replace(/_/g,' '))}),h('span','bk-bar',{'aria-hidden':'true'},h('i',null,{style:{width:Math.max(2,pct)+'%'}})),
h('span','bk-how-n num',null,[h('b',null,{text:String(x.n)}),h('small',null,{text:pct+'%'})])]);
});
var st=B.stands,extra=[];
if(B.runs){
var f4=B.fours*4,s6=B.sixes*6,rest=Math.max(0,B.runs-f4-s6),p=function(v){return Math.round(v*100/B.runs)+'%';};
extra.push(h('div','bk-tally bk-tally--3 num',null,[
h('span','bk-tally-c',null,[h('b',null,{text:p(f4)}),h('small',null,{text:'IN FOURS ('+fmtInt(B.fours)+')'})]),
h('span','bk-tally-c',null,[h('b',null,{text:p(s6)}),h('small',null,{text:'IN SIXES ('+fmtInt(B.sixes)+')'})]),
h('span','bk-tally-c',null,[h('b',null,{text:p(rest)}),h('small',null,{text:'RUN'})])]));
}
var out=[cardEl(ownT('HOW {own.HE} GETS OUT'),rows,{i:4,cls:'rb-card',right:h('small','num',{text:(B.notOuts||0)+' NOT OUT'}),foot:null})];
if(extra.length||st){
var kids=extra.slice();
if(st)kids.push(tallyEl([t(nn(st.n),plural(st.n,'STAND')),t(nn(st.s50),'50+ STANDS',!st.s50),t(nn(st.s100),'100+ STANDS',!st.s100),t(st.n?(st.runs/st.n).toFixed(1):'\u2014','AVG STAND')],'rb-tally--4'));
out.push(cardEl('WHERE THE RUNS COME FROM',kids,{i:5,cls:'rb-card',foot:st?ownT('Partnerships: every stand {own.he} was part of.'):null}));
}
return out;
}
function honoursCard(P){
var H=P.honours,big=H.awards.filter(function(a){return a.kind==='team'||a.kind==='night'||a.kind==='event'||a.kind==='tour'||a.kind==='season';});
var caps=H.caps.T20I+H.caps.ODI+H.caps.Test;
var rows=[tallyEl([t(nn(H.potm),'PLAYER OF THE MATCH',!H.potm),t(nn(H.titles),'TITLES',!H.titles),t(nn(H.events+H.tournaments+H.season),'TOURNAMENT HONOURS',!(H.events+H.tournaments+H.season)),
t(nn(H.nights),'AWARDS NIGHT',!H.nights),t(nn(caps),'TEST, ODI, T20I CAPS',!caps),t(nn(P.won),'MATCHES WON',!P.won)],'rb-tally--3')];
if(caps){
rows.push(h('p','bk-sub rb-quiet num',{text:sentence([H.caps.Test?H.caps.Test+' TEST':null,H.caps.ODI?H.caps.ODI+' ODI':null,H.caps.T20I?H.caps.T20I+' T20I':null])}));
}
var order={team:0,event:1,night:2,season:3,tour:4};
big.sort(function(a,b){return(order[a.kind]-order[b.kind])||((b.season||0)-(a.season||0));});
var lim=St.more.honours?200:8;
big.slice(0,lim).forEach(function(a){
var gold=a.tier==='gold'||a.kind==='team';
rows.push(h('div','bk-row rb-row rb-row--cup'+(gold?' is-gold':''),null,[
icon(a.kind==='team'||a.trophy?'trophy':a.kind==='night'?'star':'medal','rb-cup-ic'),

h('span','bk-main',null,[h('b','bk-k',{text:upper(a.name).replace(/ · /g,' · ')}),h('span','bk-meta num',{text:sentence([a.season?'SEASON '+a.season:'',P.careers.length>1?upper(a.career):''])})])]));
});
if(big.length>lim)rows.push(btn('btn-secondary btn-block bk-more',[h('span',null,{text:'ALL '+big.length+' HONOURS'})],function(){St.more.honours=true;K.refresh();},{fid:'rb-more-hon'}));
if(!big.length)rows.push(h('p','bk-sub rb-quiet',{text:'Nothing won yet.'}));
return cardEl('AWARDS AND TROPHIES',rows,{i:6,cls:'rb-card',foot:'Player of the Match awards are counted in the tally; each title and honour is listed.'});
}


function bookName(name,lines,title,own){
var el=own||K.nameEl('b','bk-k',upper(name));
if(!TC.NameCard)return el;
return TC.NameCard.btn({name:name,plain:true,lines:lines,linesTitle:title,note:'One of your careers. The Record Book keeps these numbers.'},el,'rb-namebtn');
}
function hallCard(P){
var H=P.honours;
if(!H.hall.length)return null;

var scored=H.hall.some(function(x){return!!x.career;}),DIF={rookie:'GENTLE',easy:'TIDY',normal:'FIERY',hard:'BRUTAL'},first=true;
var rows=H.hall.map(function(x){
var c=x.career,best= !!c&&first;
if(c)first=false;
return h('div','bk-row rb-row'+(scored?' rb-past':'')+(best?' rb-best':''),null,[
scored?bookName(x.name,[['TIER',upper(x.tier)],['SEASONS',String(x.seasons)],['MATCHES',nn(x.matches)],['RUNS',nn(x.runs)],['WICKETS',nn(x.wkts)],c?['SCORE',nn(c.n)]:['LEGACY',nn(x.score)]],'THE HALL OF FAME',h('b','bk-k tc-fit csc-fit',null,K.nameEl('span',null,upper(x.name)))):null,
h('span','bk-main',null,[scored?null:bookName(x.name,[['TIER',upper(x.tier)],['SEASONS',String(x.seasons)],['MATCHES',nn(x.matches)],['RUNS',nn(x.runs)],['WICKETS',nn(x.wkts)],c?['SCORE',nn(c.n)]:['LEGACY',nn(x.score)]],'THE HALL OF FAME'),h('span','bk-meta num',{text:sentence([upper(x.tier),c&&c.years?c.years:x.seasons+' '+plural(x.seasons,'SEASON'),c&&c.dif?DIF[c.dif]:'',nn(x.matches)+' '+plural(x.matches,'MATCH','MATCHES')])}),
h('span','bk-meta num',{text:sentence([nn(x.runs)+' '+plural(x.runs,'RUN'),nn(x.wkts)+' '+plural(x.wkts,'WKT'),c&&c.moment?'BEST: '+c.moment:''])})]),
scored?h('span','bk-val',null,[h('b','bk-v num',{text:c?nn(c.n):'\u2014'}),h('small','bk-u',{text:best?'YOUR BEST':c?'SCORE':'CUSTOM'})])
:h('span','bk-val',null,[h('b','bk-v num',{text:nn(x.score)}),h('small','bk-u',{text:'LEGACY'})])]);
});
var tt=H.hallTotals;
return cardEl(scored?'PAST CAREERS':'THE HALL OF FAME',rows,{i:7,cls:'rb-card',right:h('small','num',{text:H.hall.length+(scored?' '+plural(H.hall.length,'CAREER'):' INDUCTED')}),
foot:tt?'Retired legends: '+nn(tt.matches)+' matches, '+nn(tt.runs)+' runs, '+nn(tt.wkts)+' wickets. Their numbers stay in the Hall, out of the averages above.':'Careers in a slot and deleted careers are counted in the book above.'});
}
function careersCard(model){
var list=model.pro?model.pro.careers:[];
if(!list.length)return null;
var rows=list.map(function(c){

var meta=c.fold?[c.fold+' '+plural(c.fold,'CAREER')]:[c.gone?'':'SLOT '+c.slot,upper(c.role),c.retired?'RETIRED':'SEASON '+c.season,c.age?'AGE '+c.age:''];
return h('div','bk-row rb-row'+(c.gone?' is-gone':''),null,[
h('span','bk-main',null,[bookName(c.name,[['SLOT',c.gone?'DELETED':String(c.slot)],['ROLE',upper(c.role)],['MATCHES',nn(c.matches)],['RUNS',nn(c.runs)],['WICKETS',nn(c.wkts)]],'THE CAREER'),h('span','bk-meta num',{text:sentence(meta)}),
h('span','bk-meta num',{text:sentence([nn(c.matches)+' '+plural(c.matches,'MATCH','MATCHES'),nn(c.runs)+' '+plural(c.runs,'RUN'),nn(c.wkts)+' WKTS'])})]),
c.active||c.gone?h('span','bk-val',null,[h('small','bk-u',{text:c.gone?'DELETED':'IN USE'})]):null]);
});
return cardEl('THE CAREERS',rows,{i:8,cls:'rb-card',right:h('small','num',{text:list.length+' PRO '+plural(list.length,'CAREER')})});
}
function playerTab(model){
var P=model.pro;
if(!P|| !P.matches){
var kids=[K.empty('No Pro Career on this phone has played a match yet. The first one opens these pages.','book')];
var hc=P?hallCard(P):null;
if(hc)kids.push(hc);
return kids;
}
var win=P.winPct;
var body=[tallyEl([t(nn(P.matches),plural(P.matches,'MATCH','MATCHES')),t(nn(P.won),'WON'),t(pc(win),'WIN %'),t(nn(P.batting.runs),'RUNS'),t(nn(P.bowling.wkts),plural(P.bowling.wkts,'WICKET','WICKETS')),t(nn(P.fielding.catches),'CATCHES')],'rb-lead')];
body.push(battingCard(P,model),bowlCard(P,model),fieldCard(P,model));
var oc=outCard(P);
if(oc)body=body.concat(oc);
body.push(honoursCard(P));
var hc2=hallCard(P);
if(hc2)body.push(hc2);
var cc=careersCard(model);
if(cc)body.push(cc);
body.push(h('p','bk-since',{text:'Every Pro Career on this phone added up, the deleted ones too. Scorecards open for the career in use; the rest keep their numbers.'}));
return body;
}


function lineBat(r){
return sentence(['RUNS '+nn(r.runs),'AVG '+d2(r.avg),'SR '+d2(r.sr),r.inns?'HS '+r.hs+(r.hsNo?'*':''):null,r.h100?r.h100+' '+plural(r.h100,'HUNDRED'):null,r.h50?r.h50+' '+plural(r.h50,'FIFTY','FIFTIES'):null]);
}
function lineBowl(r){
if(!r.wkts&& !r.best)return null;
return sentence(['WKTS '+nn(r.wkts),'AVG '+d2(r.bAvg),'ECON '+d2(r.econ),r.best?'BEST '+r.best.w+'/'+r.best.r:null,r.w5?r.w5+' FIVE-'+plural(r.w5,'FOR','FORS').replace(/^FOR/,'FOR'):null]);
}
function splitRow(r,label){
var lines=[lineBat(r),lineBowl(r),sentence([r.ct?r.ct+' '+plural(r.ct,'CATCH','CATCHES'):null,r.won?r.won+' WON':null,r.potm?r.potm+' POTM':null])];
return h('div','bk-row rb-row rb-row--split',null,[
h('span','bk-main',null,[h('b','bk-k',{text:label||r.label})].concat(lines.filter(Boolean).map(function(l){return h('span','bk-meta num',{text:l});}))),
h('span','bk-val',null,[h('b','bk-v num',{text:nn(r.m)}),h('small','bk-u',{text:plural(r.m,'MATCH','MATCHES')})])]);
}
function tallyRow(x){
return h('div','bk-row rb-row rb-row--split',null,[
h('span','bk-main',null,[h('b','bk-k',{text:upper(x.name)}),h('span','bk-meta num',{text:sentence([x.inns+' '+plural(x.inns,'INNINGS','INNINGS'),'RUNS '+nn(x.runs),'AVG '+d1(x.avg)])}),
x.wkts?h('span','bk-meta num',{text:sentence(['WKTS '+nn(x.wkts),'AVG '+d1(x.bAvg)])}):null]),
h('span','bk-val',null,[h('b','bk-v num',{text:nn(x.m)}),h('small','bk-u',{text:plural(x.m,'MATCH','MATCHES')})])]);
}
function splitsTab(model){
var P=model.pro,body=[];
if(!P|| !P.matches)return[K.empty('Nothing to split yet. Play a match first.','stats')];
var chips=K.chipRow(SPLITS,St.split,function(id){St.split=id;K.refresh();},'Split by');
body.push(h('div','bk-filters rb-wide',null,chips));
var sp=P.splits;
if(St.split==='format')body.push(cardEl('BY FORMAT',sp.format.map(function(r){return splitRow(r);}),{i:1,foot:'Every level of each format. A Test below the international game is first-class cricket.'}));
else if(St.split==='level')body.push(cardEl('BY LEVEL',sp.level.map(function(r){return splitRow(r);}),{i:1,foot:'Every format at each level of the game.'}));
else if(St.split==='season'){
if(!sp.seasons.length)body.push(K.empty('No seasons played yet.','calendar'));
sp.seasons.forEach(function(c,i){
var rows=c.rows.slice().reverse().map(function(r){return splitRow(r,'SEASON '+r.season+(r.age?' · AGE '+r.age:'')+(r.now?' · NOW':''));});
body.push(cardEl(P.careers.length>1?upper(c.career):'BY SEASON',rows,{i:1+i,right:P.careers.length>1?h('small','num',{text:'BY SEASON'}):null}));
});
}else if(St.split==='ground'){
body.push(sp.venues.length?cardEl('AT EACH GROUND',sp.venues.slice(0,St.more.ground?200:14).map(tallyRow).concat(more('ground',sp.venues.length,14)),{i:1,foot:'Every format. Kept by the careers themselves.'}):K.empty('No grounds on the books yet.','pin'));
}else{
body.push(sp.opponents.length?cardEl('AGAINST EACH SIDE',sp.opponents.slice(0,St.more.side?200:14).map(tallyRow).concat(more('side',sp.opponents.length,14)),{i:1,foot:'Every format. Kept by the careers themselves.'}):K.empty('No opponents on the books yet.','flag'));
}
return body;
}
function more(key,total,shown){
if(St.more[key]||total<=shown)return[];
return[btn('btn-secondary btn-block bk-more',[h('span',null,{text:'ALL '+total})],function(){St.more[key]=true;K.refresh();},{fid:'rb-more-'+key})];
}


var MON=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
function dayText(ts){
if(!isNum(ts)||ts<=0)return'';
var d=new Date(ts);
return d.getDate()+' '+MON[d.getMonth()]+' '+d.getFullYear();
}

function ledgerTab(model){
var L=model.ledger,S=TC.ProStatsUI;
if(!L|| !L.m|| !S)return[K.empty('The ledger fills with the next Pro Career match, played or simmed: the phases, the shots, the timing, the head-to-heads. It keeps every career, even a deleted one.','stats')];
var secs=S.SECTIONS.map(function(s){return{id:s.id,label:s.label,disabled: !S.has(L,s.id)};});
if(!secs.some(function(s){return s.id===St.sec;}))St.sec='bat';
var body=[h('p','rb-lede num rb-wide',{text:sentence(['EVERY CAREER EVER PLAYED',nn(L.m)+' '+plural(L.m,'MATCH','MATCHES')])}),
h('div','bk-filters rb-wide',null,K.chipRow(secs,St.sec,function(id){St.sec=id;K.refresh();},'Ledger'))];
return body.concat(S.cards(L,St.sec,{ledger:true,start:1}));
}


function recRow(k,e,v,u,lines,slot){
if(!e)return figRow({k:k,v:'\u2014',none:'NOT YET'});
return figRow({k:k,v:v,u:u,opp: !!e.vs,lines:lines,card:e.card?mgrCard(e.slot,e.card):null});
}

function mgrWhere(e,extra){
var bits=[e.season?'SEASON '+e.season:'',e.format?(e.format==='TEST'?(String(e.side).indexOf('nat:')===0?'TEST':'FIRST-CLASS'):e.format==='ODI'?'ONE-DAY':e.format):''];
return[e.vs?'v '+upper(e.vs):null,extra||null,sentence([e.team?upper(e.team):null].concat(bits))];
}
function managerTab(model){
var G=model.mgr;
if(!G|| !G.m)return[K.empty('No Manager Career has played a match yet.','board'),G&&G.careers.length?mgrCareers(G):null].filter(Boolean);
var body=[tallyEl([t(nn(G.m),plural(G.m,'MATCH','MATCHES')),t(nn(G.w),'WON'),t(pc(G.winPct),'WIN %'),t(nn(G.seasons),plural(G.seasons,'SEASON')),t(nn(G.titles.length),plural(G.titles.length,'TITLE'),!G.titles.length),t(nn(G.sides),plural(G.sides,'SIDE'))],'rb-lead')];
body.push(cardEl('THE RECORD',[tallyEl([t(nn(G.w),'WON'),t(nn(G.l),'LOST',!G.l),t(nn(G.d),'DRAWN',!G.d),t(nn(G.t),'TIED',!G.t),t(nn(G.ups),'PROMOTED',!G.ups),t(nn(G.derbyWins),'DERBY WINS',!G.derbyWins)],'rb-tally--3'),
h('p','bk-sub rb-quiet',{text:'WIN % counts a draw or a tie as half a win, as the Manager\u2019s own record does.'})],{i:1,cls:'rb-card'}));
var R=G.records,rows=[];

var tot=function(e){return e?String(e.text||'').replace(/ \(.*$/,''):'';};
rows.push(recRow('HIGHEST TEAM TOTAL',R.highest,R.highest?R.highest.runs:'\u2014','RUNS',R.highest?mgrWhere(R.highest,tot(R.highest)):[]));
rows.push(recRow('LOWEST TEAM TOTAL',R.lowest,R.lowest?R.lowest.runs:'\u2014','RUNS',R.lowest?mgrWhere(R.lowest,tot(R.lowest)):[]));
rows.push(recRow('MOST RUNS BY ONE PLAYER',R.bestBat,R.bestBat?R.bestBat.runs+(R.bestBat.notOut?'*':''):'\u2014','RUNS',
R.bestBat?mgrWhere(R.bestBat,sentence([R.bestBat.name?upper(R.bestBat.name):null,R.bestBat.balls?'OFF '+ballsN(R.bestBat.balls):null])):[]));
rows.push(recRow('BEST BOWLING IN A MATCH',R.bestBowl,R.bestBowl?R.bestBowl.w+'/'+R.bestBowl.r:'\u2014','WKTS/RUNS',R.bestBowl?mgrWhere(R.bestBowl,R.bestBowl.name?upper(R.bestBowl.name):null):[]));
rows.push(recRow('BIGGEST WIN BY RUNS',R.bigWinRuns,R.bigWinRuns?R.bigWinRuns.runs:'\u2014','RUNS',R.bigWinRuns?mgrWhere(R.bigWinRuns,R.bigWinRuns.innings?'BY AN INNINGS AND '+R.bigWinRuns.runs+' '+plural(R.bigWinRuns.runs,'RUN'):null):[]));
rows.push(recRow('BIGGEST WIN BY WICKETS',R.bigWinWkts,R.bigWinWkts?R.bigWinWkts.wkts:'\u2014','WICKETS',R.bigWinWkts?mgrWhere(R.bigWinWkts,R.bigWinWkts.balls?ballsN(R.bigWinWkts.balls)+' TO SPARE':null):[]));
rows.push(recRow('HEAVIEST DEFEAT',R.bigLoss,R.bigLoss?R.bigLoss.runs:'\u2014','RUNS',R.bigLoss?mgrWhere(R.bigLoss,R.bigLoss.innings?'BY AN INNINGS AND '+R.bigLoss.runs+' RUNS':null):[]));
rows.push(R.winStreak?figRow({k:'LONGEST WINNING RUN',v:R.winStreak,u:'MATCHES'}):figRow({k:'LONGEST WINNING RUN',v:'\u2014',none:'NOT YET'}));
body.push(cardEl('THE RECORDS',rows,{i:2,cls:'rb-card',foot:bossT('Of every side {boss.he} has managed. The biggest and the best, kept in {boss.his} book.')}));
var tl=G.tally;
body.push(cardEl(bossT('{boss.HIS} SIDES, IN {boss.HIS} MATCHES'),[tallyEl([t(nn(tl.runs),'RUNS'),t(nn(tl.wkts),'WICKETS'),t(nn(tl.h100),'HUNDREDS',!tl.h100),t(nn(tl.h50),'FIFTIES',!tl.h50),t(nn(tl.sixes),'SIXES'),t(nn(tl.w5),'FIVE-FORS',!tl.w5)],'rb-tally--3'),
h('p','bk-sub rb-quiet',{text:'Players developed: '+G.developed.n+' · first-team debuts: '+G.developed.firstTeam+' · internationals: '+G.developed.internationals+'.'})],{i:3,cls:'rb-card',foot:bossT('What {boss.his} own sides\u2019 players made, in the matches {boss.he} managed.')}));
var wl=function(r){
return h('div','bk-row rb-row',null,[h('span','bk-main',null,[h('b','bk-k',{text:r.label}),h('span','bk-meta num',{text:sentence(['W'+r.w,'L'+r.l,r.d?'D'+r.d:null,r.t?'T'+r.t:null])})]),
h('span','bk-val',null,[h('b','bk-v num',{text:pc(r.winPct)}),h('small','bk-u',{text:nn(r.m)+' '+plural(r.m,'MATCH','MATCHES')})])]);
};
if(G.byFormat.length)body.push(cardEl('BY FORMAT',G.byFormat.map(wl),{i:4,cls:'rb-card'}));
if(G.byLevel.length)body.push(cardEl('BY LEVEL',G.byLevel.map(wl),{i:5,cls:'rb-card',foot:'Club, province, franchise and national sides.'}));
if(G.bySeason&&G.bySeason.length){
var slim=St.more.mseasons?200:8;
var srows=G.bySeason.slice(0,slim).map(function(r){
var rec=isNum(r.m)?sentence(['W'+r.w,'L'+r.l,r.d?'D'+r.d:null,r.t?'T'+r.t:null]):null;
var lines=[rec].concat(r.jobs.map(function(j){return sentence([upper(j.team),upper(j.finish).replace(/ · /g,DOT)]);})).concat(r.trophies.map(function(x){return'WON '+upper(x);}));
return h('div','bk-row rb-row rb-row--split',null,[
h('span','bk-main',null,[h('b','bk-k',{text:sentence(['SEASON '+r.season,G.careers.length>1?upper(r.career):null])})].concat(lines.filter(Boolean).map(function(l){return h('span','bk-meta num',{text:l});}))),
isNum(r.m)?h('span','bk-val',null,[h('b','bk-v num',{text:nn(r.m)}),h('small','bk-u',{text:plural(r.m,'MATCH','MATCHES')})]):null]);
});
if(G.bySeason.length>slim)srows.push(btn('btn-secondary btn-block bk-more',[h('span',null,{text:'ALL '+G.bySeason.length+' SEASONS'})],function(){St.more.mseasons=true;K.refresh();},{fid:'rb-more-mseasons'}));
body.push(cardEl('BY SEASON',srows,{i:5,cls:'rb-card',right:h('small','num',{text:G.bySeason.length+' '+plural(G.bySeason.length,'SEASON')+' DONE'}),foot:bossT('The seasons {boss.he} has finished: {boss.his} jobs and how each side ended, the trophies won.')}));
}
if(G.titles.length){
var lim=St.more.titles?200:8;
var trows=G.titles.slice(0,lim).map(function(x){
return h('div','bk-row rb-row rb-row--cup is-gold',null,[icon('trophy','rb-cup-ic'),h('span','bk-main',null,[h('b','bk-k',{text:upper(x.name)}),h('span','bk-meta num',{text:sentence(['SEASON '+x.season,upper(x.team),G.careers.length>1?upper(x.career):''])})])]);
});
if(G.titles.length>lim)trows.push(btn('btn-secondary btn-block bk-more',[h('span',null,{text:'ALL '+G.titles.length+' TITLES'})],function(){St.more.titles=true;K.refresh();},{fid:'rb-more-titles'}));
body.push(cardEl('TITLES',trows,{i:6,cls:'rb-card',right:h('small','num',{text:G.titles.length+' '+plural(G.titles.length,'TROPHY','TROPHIES')})}));
}
var cc=mgrCareers(G);
if(cc)body.push(cc);
return body;
}
function mgrCareers(G){
if(!G.careers.length)return null;
var rows=G.careers.map(function(c){

var meta=c.fold?[c.fold+' '+plural(c.fold,'CAREER'),c.seasons+' '+plural(c.seasons,'SEASON')+' DONE']:[c.gone?'':'SLOT '+c.slot,'SEASON '+c.season,c.seasons+' '+plural(c.seasons,'SEASON')+' DONE'];
return h('div','bk-row rb-row'+(c.gone?' is-gone':''),null,[h('span','bk-main',null,[K.nameEl('b','bk-k',upper(c.name)),h('span','bk-meta num',{text:sentence(meta)}),
h('span','bk-meta num',{text:sentence([nn(c.m)+' '+plural(c.m,'MATCH','MATCHES'),'W'+c.w+' L'+c.l+(c.d?' D'+c.d:'')+(c.t?' T'+c.t:'')])})]),
c.active||c.gone?h('span','bk-val',null,[h('small','bk-u',{text:c.gone?'DELETED':'IN USE'})]):null]);
});
return cardEl('THE MANAGER CAREERS',rows,{i:8,cls:'rb-card',right:h('small','num',{text:G.careers.length+' '+plural(G.careers.length,'CAREER')})});
}


function kv(k,v,u){
return h('div','bk-row rb-row rb-row--kv',null,[h('b','bk-k',{text:k}),h('span','bk-val',null,[h('b','bk-v num',{text:String(v)}),u?h('small','bk-u',{text:u}):null])]);
}
function quickTab(model){
var Q=model.quick,T=model.tour,body=[];
if(!Q&& !T)return[K.empty('No Play Now games on this phone yet.','bat')];
if(Q&&Q.records){
var r=Q.records;
body.push(cardEl('PLAY NOW',[tallyEl([t(r.bestScore===null?'\u2014':r.bestScore,'BEST SCORE'),t(r.mostSixes===null?'\u2014':r.mostSixes,'MOST SIXES'),t(r.chasesWon===null?'\u2014':r.chasesWon,'CHASES WON'),
t(r.fastest50===null?'\u2014':r.fastest50,'FASTEST 50 (BALLS)'),t(r.fastest100===null?'\u2014':r.fastest100,'FASTEST 100 (BALLS)')],'rb-tally--3')],{i:1,cls:'rb-card',foot:'Play Now matches, the classic chases. A simmed finish is never counted.'}));
}
if(Q&&Q.daily){
var D=Q.daily,best=D.best;
var rows=[tallyEl([t(nn(D.played),'DAYS PLAYED'),t(nn(D.won),'DAYS WON',!D.won),t(nn(D.threeStar),'THREE STARS',!D.threeStar),t(nn(D.streak),'STREAK NOW',!D.streak),t(nn(D.longest),'LONGEST STREAK',!D.longest),t(nn(D.tries),'TRIES')],'rb-tally--3')];
if(best)rows.push(figRow({k:'BEST DAY',v:'\u2605'.repeat(Math.max(0,best.s))||'\u2014',u:'',lines:[best.l?best.l:null,best.w?upper(best.w):null].filter(Boolean)}));
body.push(cardEl('THE DAILY CHALLENGE',rows,{i:2,cls:'rb-card',foot:'The last '+D.window+' days are kept. The streak lives while you play today or yesterday.'}));
}
if(Q&&Q.scenarios){
var S=Q.scenarios;
body.push(cardEl('SCENARIOS',[tallyEl([t(nn(S.solved),'DONE'),t(nn(S.threeStar),'THREE STARS',!S.threeStar),t(nn(S.stars),'STARS'),t(nn(S.played),'PLAYED'),t(nn(S.tried),'TRIED')],'rb-tally--3')],{i:3,cls:'rb-card',foot:'The moments: \u201c24 off the last over\u201d and friends.'}));
}
if(Q&&Q.party&&(Q.party.played||Q.party.nets.sessions)){
var P=Q.party,rs=[];
rs.push(tallyEl([t(nn(P.played),'GAMES PLAYED'),t(nn(P.nets.sessions),'NETS SESSIONS',!P.nets.sessions),t(nn(P.nets.balls),'NETS BALLS',!P.nets.balls)],'rb-tally--3'));
if(P.smash.played)rs.push(figRow({k:'SIX SMASH',v:P.smash.best?nn(P.smash.best.score):'\u2014',u:'BEST SCORE',lines:[sentence([P.smash.played+' PLAYED',P.smash.sixes+' SIXES',P.smash.longest?'LONGEST '+P.smash.longest+' M':null]),sentence([P.smash.gold?P.smash.gold+' GOLD':null,P.smash.silver?P.smash.silver+' SILVER':null,P.smash.bronze?P.smash.bronze+' BRONZE':null])]}));
if(P.superOver.played)rs.push(figRow({k:'SUPER OVER',v:P.superOver.won+'\u2013'+(P.superOver.played-P.superOver.won-P.superOver.tied),u:'W\u2013L',lines:[sentence([P.superOver.played+' PLAYED',P.superOver.tied?P.superOver.tied+' TIED':null])]}));
if(P.lastOver.played)rs.push(figRow({k:'LAST OVER TO WIN',v:P.lastOver.level?'LV '+P.lastOver.level:'\u2014',u:'BEST LEVEL',lines:[sentence([P.lastOver.played+' PLAYED',P.lastOver.won+' WON',P.lastOver.stars+' STARS'])]}));
if(P.bowlOut.played)rs.push(figRow({k:'BOWL THEM OUT',v:P.bowlOut.won+'\u2013'+(P.bowlOut.played-P.bowlOut.won),u:'W\u2013L',lines:[sentence([P.bowlOut.played+' PLAYED',P.bowlOut.balls?P.bowlOut.hits+'/'+P.bowlOut.balls+' HITS':null,P.bowlOut.accuracy!==null?pc(P.bowlOut.accuracy)+' ACCURACY':null])]}));
if(P.cup.played)rs.push(figRow({k:'WORLD CUP',v:P.cup.titles,u:plural(P.cup.titles,'TITLE'),lines:[P.cup.played+' '+plural(P.cup.played,'CUP')+' PLAYED'].concat(P.cup.history.slice(0,1).map(function(x){return'LAST: '+upper(x.finish)+(x.nation?' ('+upper(x.nation)+')':'');}))}));
if(P.nets.drills||P.nets.drillStars)rs.push(figRow({k:'NETS DRILLS',v:P.nets.drills,u:'PASSED',lines:[P.nets.drillStars+' '+plural(P.nets.drillStars,'STAR')]}));
if(P.pnp.played)rs.push(figRow({k:'PASS & PLAY',v:P.pnp.played,u:'GAMES',lines:[P.pnp.wins.length?sentence(P.pnp.wins.map(function(w,i){return'PLAYER '+(i+1)+': '+w;})):null]}));
body.push(cardEl('QUICK MODES',rs,{i:4,cls:'rb-card'}));
}
if(T){
body.push(cardEl('CAP TOUR',[tallyEl([t(nn(T.matches),'MATCHES'),t(nn(T.wins),'WON'),t(nn(T.level),'LEVEL'),t(nn(T.runs),'RUNS'),t(nn(T.sixes),'SIXES'),t(nn(T.fours),'FOURS'),t(T.bestScore===null?'\u2014':T.bestScore,'BEST SCORE'),
t(nn(T.stars),'STARS'),t(nn(T.trialsCompleted),'TRIALS')],'rb-tally--3')],{i:5,cls:'rb-card',right:h('small','num',{text:upper(T.name)}),foot:'The old arcade ladder, kept as it was.'}));
}
if(!body.length)body.push(K.empty('Nothing recorded here yet.','bat'));
return body;
}


var FIRST_IC={debut:'cap',cap:'cap',firstwkt:'ball',first50:'bat',first100:'bat',first5w:'ball',firstpotm:'star',test100:'bat',test5w:'ball',title:'trophy',trophy:'trophy',job:'contract',hof:'medal'};
function firstRow(f,model){
var when=sentence([f.date||'',f.season?'SEASON '+f.season:'',f.age?'AGE '+f.age:'',f.match?'MATCH '+f.match:'']);
var kids=[h('span','bk-badge bk-badge--ic',null,icon(FIRST_IC[f.kind||f.id]||'medal')),
h('span','bk-main',null,[h('b','bk-k',{text:f.kind==='debut'&& !f.first?sentence(['DEBUT',fmtWord(f.format,f.level)]):f.label}),h('span','bk-sub',{text:f.text}),h('span','bk-meta num',{text:when})])];
var card=f.card?proCard(f.slot,f.card):null;
return cardRow('rb-row rb-row--first',kids,card,f.label+': '+f.text);
}
function firstsTab(model){
var P=model.pro,G=model.mgr,body=[],any=false;
if(P&&P.firsts.length){
var by={},order=[];
P.firsts.forEach(function(f){var k=f.slot;if(!by[k]){by[k]=[];order.push(k);}by[k].push(f);});
order.forEach(function(k,i){
var list=by[k],name=list[0].career;
body.push(cardEl(P.careers.length>1?upper(name):ownT('{own.HIS} FIRSTS'),list.map(function(f){return firstRow(f,model);}),{i:1+i,cls:'rb-card',right:h('small','num',{text:list.length+' '+plural(list.length,'FIRST')}),
foot:i===order.length-1?'A row with an arrow has its scorecard in the archive (the career in use). Each first says its season and age; a first from the LEDGER update on also has its calendar day.':null}));
any=true;
});
}
if(G&&G.careers.length){
var mf=(G.firsts||[]);
if(mf.length){
body.push(cardEl('AS A MANAGER',mf.map(function(f){
return h('div','bk-row rb-row rb-row--first',null,[h('span','bk-badge bk-badge--ic',null,icon(FIRST_IC[f.id]||'medal')),
h('span','bk-main',null,[h('b','bk-k',{text:f.label}),h('span','bk-sub',{text:f.text}),h('span','bk-meta num',{text:sentence([f.season?'SEASON '+f.season:'',G.careers.length>1?upper(f.career):''])})])]);
}),{i:9,cls:'rb-card'}));
any=true;
}
}
if(!any)body.push(K.empty('No firsts yet.','medal'));
return body;
}


function diffBar(){
return h('div','bk-filters rb-wide rb-diffbar',null,K.segmented(DIFFS,St.diff,function(v){St.diff=v;K.refresh();},'Difficulty','rb-diff'));
}

function sinceLine(k,at,what){
return sentence([what+' AT '+diffName(k)]);
}
function playerDiff(model,k){
var D=model.diff&&model.diff[k],P=D?D.pro:null;
if(!P)return[K.empty('No Pro Career match at '+diffName(k)+' yet. Every match from 25 Oct on keeps its difficulty; the ones before are in ALL.','book')];
var b=P.bat.all,w=P.bowl.all,F=P.fld;
var body=[h('p','rb-lede num rb-wide',{text:sinceLine(k,P.sinceAt,'EVERY PRO CAREER MATCH')}),
tallyEl([t(nn(P.m),plural(P.m,'MATCH','MATCHES')),t(nn(P.won),'WON'),t(pc(P.winPct),'WIN %'),t(nn(b.runs),'RUNS'),t(nn(w.wkts),plural(w.wkts,'WICKET','WICKETS')),t(nn(F.ct),'CATCHES')],'rb-lead')];
var notOuts=Math.max(0,b.inns-b.outs);
var brows=[tallyEl([t(nn(b.inns),'INNINGS'),t(nn(notOuts),'NOT OUTS',!notOuts),t(nn(b.runs),'RUNS'),t(d2(b.avg),'AVERAGE'),t(d2(b.sr),'STRIKE RATE'),t(nn(P.bat.h100),'HUNDREDS',!P.bat.h100),
t(nn(P.bat.h50),'FIFTIES',!P.bat.h50),t(nn(b.fours),'FOURS'),t(nn(b.sixes),'SIXES'),t(nn(P.bat.ducks),'DUCKS',!P.bat.ducks),t(nn(b.balls),'BALLS FACED'),t(pc(b.dotPct),'DOT %')],'rb-tally--3')];
var hs=P.bat.hs;
brows.push(hs?figRow({k:'HIGHEST SCORE',v:hs.runs+(hs.notOut?'*':''),u:'RUNS',opp: !!hs.vs,lines:whereLines(hs,model).concat([hs.balls?'OFF '+ballsN(hs.balls):null])}):figRow({k:'HIGHEST SCORE',v:'\u2014',none:'NO INNINGS YET'}));
if(P.bat.fast50)brows.push(figRow({k:'FASTEST FIFTY',v:P.bat.fast50.balls,u:'BALLS',opp: !!P.bat.fast50.vs,lines:whereLines(P.bat.fast50,model)}));
if(P.bat.fast100)brows.push(figRow({k:'FASTEST HUNDRED',v:P.bat.fast100.balls,u:'BALLS',opp: !!P.bat.fast100.vs,lines:whereLines(P.bat.fast100,model)}));
if(P.bat.six)brows.push(figRow({k:'LONGEST SIX',v:P.bat.six.m,u:'METRES',opp: !!P.bat.six.vs,lines:whereLines(P.bat.six,model)}));

if(P.bat.over)brows.push(figRow({k:'MOST RUNS IN AN OVER',v:P.bat.over.runs,u:'RUNS',opp: !!P.bat.over.vs,lines:whereLines(P.bat.over,model).concat([P.bat.over.bowler?'OFF '+upper(P.bat.over.bowler):null])}));
body.push(cardEl('BATTING',brows,{i:1,cls:'rb-card',right:h('small','num',{text:nn(b.runs)+' RUNS'})}));
if(w.balls||w.wkts){
var wrows=[tallyEl([t(nn(w.wkts),'WICKETS'),t(d2(w.avg),'AVERAGE'),t(d2(w.econ),'ECONOMY'),t(d1(w.sr),'STRIKE RATE'),t(TC.RecordBook.fmt.overs(w.balls),'OVERS'),t(nn(w.maidens),'MAIDENS',!w.maidens),
t(nn(P.bowl.w3),'THREE-FORS',!P.bowl.w3),t(nn(P.bowl.w5),'FIVE-FORS',!P.bowl.w5),t(nn(w.runs),'RUNS CONCEDED')],'rb-tally--3')];
var bb=P.bowl.best,bm=P.bowl.bm;
wrows.push(bb?figRow({k:'BEST FIGURES',v:bb.w+'/'+bb.r,u:'WKTS/RUNS',opp: !!bb.vs,lines:whereLines(bb,model).concat([bb.balls?inOvers(bb.balls):null])}):figRow({k:'BEST FIGURES',v:'\u2014',none:'NO WICKET YET'}));
if(bm&&(!bb||bm.w!==bb.w||bm.r!==bb.r))wrows.push(figRow({k:'BEST IN A MATCH',v:bm.w+'/'+bm.r,u:'WKTS/RUNS',opp: !!bm.vs,lines:whereLines(bm,model)}));
if(P.bowl.fast)wrows.push(figRow({k:'FASTEST BALL',v:P.bowl.fast.kmh,u:'KM/H',opp: !!P.bowl.fast.vs,lines:whereLines(P.bowl.fast,model)}));
if(P.bowl.over)wrows.push(figRow({k:'MOST EXPENSIVE OVER',v:P.bowl.over.runs,u:'RUNS',opp: !!P.bowl.over.vs,lines:whereLines(P.bowl.over,model)}));
body.push(cardEl('BOWLING',wrows,{i:2,cls:'rb-card',right:h('small','num',{text:nn(w.wkts)+' '+plural(w.wkts,'WICKET','WICKETS')})}));
}else body.push(cardEl('BOWLING',[h('p','bk-sub rb-quiet',{text:'Not a ball bowled at '+diffName(k)+' yet.'})],{i:2,cls:'rb-card'}));
body.push(cardEl('FIELDING',[tallyEl([t(nn(F.ct),'CATCHES'),t(nn(F.dr),'DROPPED',!F.dr),t(pc(F.catchPct),'CATCH %'),t(nn(F.ro),'RUN-OUTS',!F.ro),t(nn(F.st),'STUMPINGS',!F.st),t(nn(P.potm),'PLAYER OF THE MATCH',!P.potm)],'rb-tally--3')],{i:3,cls:'rb-card'}));
body.push(h('p','bk-since',{text:'Every Pro Career match at '+diffName(k)+', the deleted careers too, played or simmed.'}));
return body;
}
function ledgerDiff(model,k){
var D=model.diff&&model.diff[k],L=D?D.pro:null,S=TC.ProStatsUI;
if(!L|| !S)return[K.empty('The ledger at '+diffName(k)+' fills with the next Pro Career match played on it.','stats')];
var secs=S.SECTIONS.map(function(x){return{id:x.id,label:x.label,disabled: !S.has(L,x.id)};});
if(!secs.some(function(x){return x.id===St.sec;}))St.sec='bat';
return[h('p','rb-lede num rb-wide',{text:sentence([sinceLine(k,L.sinceAt,'EVERY CAREER'),nn(L.m)+' '+plural(L.m,'MATCH','MATCHES')])}),
h('div','bk-filters rb-wide',null,K.chipRow(secs,St.sec,function(id){St.sec=id;K.refresh();},'Ledger'))]
.concat(S.cards(L,St.sec,{ledger:true,start:1,foot:'Every career\u2019s matches at '+diffName(k)+', the deleted ones too.'}));
}
var SMASH_KIND={balls:'20 BALLS',timed:'90 SECONDS',outs:'5 OUTS'};
function quickDiff(model,k){
var D=model.diff&&model.diff[k];
if(!D|| !D.any)return[K.empty('No Play Now game at '+diffName(k)+' yet. Six Smash and Last Over always kept their bests by difficulty; the rest count from 25 Oct.','bat')];
var body=[],Q=D.quick;
if(Q){
body.push(cardEl('PLAY NOW · '+diffName(k),[tallyEl([t(nn(Q.m),plural(Q.m,'MATCH','MATCHES')),t(nn(Q.won),'WON'),t(Q.top?Q.top.r:'\u2014','BEST SCORE'),
t(Q.hs?Q.hs.r+(Q.hs.notOut?'*':''):'\u2014','BEST INNINGS'),t(Q.six===null?'\u2014':Q.six,'MOST SIXES'),t(d2(Q.sr),'STRIKE RATE'),
t(Q.ov?Q.ov:'\u2014','MOST IN AN OVER'),t(Q.sm?Q.sm+' M':'\u2014','LONGEST SIX')],'rb-tally--3')],
{i:1,cls:'rb-card',foot:'The chases, Custom Matches and World Cup matches at '+diffName(k)+(Q.sinceAt?', since '+dayText(Q.sinceAt):'')+'. A simmed finish is never counted. BEST INNINGS: one batter\u2019s.'}));
}
var rs=[];
D.smash.forEach(function(x){rs.push(figRow({k:'SIX SMASH · '+(SMASH_KIND[x.kind]||upper(x.kind)),v:nn(x.score),u:'BEST SCORE',lines:[x.medal?upper(x.medal)+' MEDAL':null]}));});
if(D.lastOver)rs.push(figRow({k:'LAST OVER TO WIN',v:'LV '+D.lastOver.level,u:'BEST LEVEL',lines:[D.lastOver.stars?D.lastOver.stars+' '+plural(D.lastOver.stars,'STAR'):null]}));
if(rs.length)body.push(cardEl('QUICK MODE BESTS · '+diffName(k),rs,{i:2,cls:'rb-card',foot:'Six Smash and Last Over to Win always kept their bests by difficulty.'}));
body.push(h('p','bk-since',{text:'The Daily Challenge, the scenarios, Pass & Play and the quick modes\u2019 other numbers are in ALL.'}));
return body;
}



function oddTab(model){
var M=model.odd,OU=TC.OddballsUI;
if(!M|| !OU|| !OU.ready())return[K.empty('Something went wrong opening this tab. Go back and try again.','book')];
var body=[h('p','bk-sub ob-lede rb-wide',{text:'Odd records, the kind real record books keep: the slowest fifty, the longest duck, the most expensive five-for and more. Each one comes with a line.'})];
if(M.pro)body=body.concat(OU.cards(M.pro,{fid:'rb-odd-',i:1,title:function(g){return'PRO CAREER · '+g.title;}}));
if(M.quick)body=body.concat(OU.cards(M.quick,{fid:'rb-oddq-',i:5,title:function(g){return'PLAY NOW · '+g.title;},
foot:'Play Now keeps its own, every difficulty together. A simmed finish never counts.'}));
return body;
}



function boardsOn(){var LB=TC.LeaderboardsUI;return!!(LB&&typeof LB.topCards==='function');}
function boardsShown(){return St.open&&onScreen()&&St.tab==='boards';}
function tabsEl(u){
var bar=h('div','bk-tabs rb-tabs',{role:'tablist','aria-label':'Record Book'});
TABS.forEach(function(tb){
if(tb.id==='boards'&& !boardsOn())return;
var on=tb.id===u.tab;
var b=h('button','bk-tab'+(on?' is-on':''),{type:'button',role:'tab','aria-selected':on?'true':'false','data-fid':'rb-tab-'+tb.id},tb.label);
b.addEventListener('click',function(ev){
ev.stopPropagation();
if(u.tab===tb.id)return;
K.sfx('page_flip');
u.tab=tb.id;
K.refresh();
});
bar.appendChild(b);
});
return bar;
}
function backBtn(){
return btn('btn-icon panel-back',icon('back'),function(){UI.exit();},{label:'Back',back:true});
}
PUI.define('recordbook',function(d){
d=d||{};
if(d.from!==undefined)St.from=d.from;
var model=St.model||build();
if(!model){
var bad=K.panelScreen({title:'RECORD BOOK',noBack:true,cls:'pui-panel--book pui-panel--rbook panel--wide',scrollKey:'rb-none',body:[K.empty('Something went wrong opening the record book. Go back and try again.','book')]});
attachBack(bad);
return bad;
}
if(!St.tab)St.tab=firstTab(model);
var body;
var dk=DIFF_TABS[St.tab]&&St.diff!=='all'?St.diff:null;
if(St.tab==='boards'&&boardsOn())body=TC.LeaderboardsUI.topCards(boardsShown);
else if(model.empty)body=[K.empty('Nothing recorded yet. Play a match in any mode and the first page fills in.','book')];
else if(St.tab==='splits')body=splitsTab(model);
else if(St.tab==='ledger')body=dk?ledgerDiff(model,dk):ledgerTab(model);
else if(St.tab==='manager')body=managerTab(model);
else if(St.tab==='quick')body=dk?quickDiff(model,dk):quickTab(model);
else if(St.tab==='firsts')body=firstsTab(model);
else if(St.tab==='odd')body=oddTab(model);
else body=dk?playerDiff(model,dk):playerTab(model);
if(!model.empty&&DIFF_TABS[St.tab])body=[diffBar()].concat(body);

var c=model.counts,bits=[c.pro?c.pro+' PRO '+plural(c.pro,'CAREER'):null,c.mgr?c.mgr+' MANAGER '+plural(c.mgr,'CAREER'):null,'PLAY NOW'].filter(Boolean);
var lede=model.empty||St.tab!=='player'||St.diff!=='all'?null:h('p','rb-lede num rb-wide',{text:sentence(['EVERY CAREER','EVERY MODE'].concat(bits))});
var grid=h('div','bk-grid rb-grid rb-grid--'+St.tab,null,[lede].concat(body).filter(Boolean));
fixDots(grid);
var el=K.panelScreen({title:'RECORD BOOK',noBack:true,cls:'pui-panel--book pui-panel--rbook panel--wide',scrollKey:'rb-'+St.tab+(St.tab==='splits'?'-'+St.split:St.tab==='ledger'?'-'+St.sec:'')+(DIFF_TABS[St.tab]?'-'+St.diff:''),sub:tabsEl(St),subCls:'bk-sub',body:grid});
attachBack(el);
return el;
},'Record Book',true);



function fixDots(root){
var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null,false),list=[],n,MARK='\u00a0·';
while((n=walker.nextNode()))if(n.nodeValue.indexOf(DOT)>=0)list.push(n);
list.forEach(function(tn){
var parts=tn.nodeValue.split(DOT).filter(function(x){return x!=='';}),frag=document.createDocumentFragment();
parts.forEach(function(x,i){
var last=i===parts.length-1,t=last?x:x+MARK;

if(x.length<=24){var s=document.createElement('span');s.className='rb-nw';s.textContent=t;frag.appendChild(s);}
else frag.appendChild(document.createTextNode(t));
if(!last)frag.appendChild(document.createTextNode(' '));
});
if(tn.parentNode)tn.parentNode.replaceChild(frag,tn);
});
}

function attachBack(el){
var head=el.querySelector('.pui-head');
if(head)head.insertBefore(backBtn(),head.firstChild);
}


function inMatchNow(){
try{return!!(TC.Game&&typeof TC.Game.inMatch==='function'&&TC.Game.inMatch()&&TC.UI&&TC.UI.currentScreen&&TC.UI.currentScreen()==='none');}catch(e){return false;}
}

UI.open=function(from,tab){
if(!RB()||inMatchNow())return false;
St.from=from||null;
St.more={};
St.model=null;
St.diff='all';
build();
if(boardsOn())TC.LeaderboardsUI.topFresh();
St.tab=tab&&TABS.some(function(x){return x.id===tab;})?tab:boardsOn()&&TC.LeaderboardsUI.topReady()?'boards':firstTab(St.model);
St.open=true;
try{if(TC.UI&&TC.UI.showScreen&&from)TC.UI.showScreen('none');}catch(e){}

try{var p=proOf(slotOf(TC.Pro));if(p)warm(p);}catch(e2){}
PUI.show('recordbook',{from:from||null});
return true;
};
UI.isOpen=function(){return St.open&&onScreen();};
UI.model=function(){return St.model;};
UI.refresh=function(){if(UI.isOpen()){build();K.refresh();}};
UI.close=function(){
var from=St.from;
St.open=false;St.model=null;St.src=null;St.tab=null;St.busy=false;
try{PUI.hide();}catch(e){}
try{
if(from==='settings'&&TC.UI&&TC.UI.showScreen){
TC.UI.showScreen('settings',TC.Game&&TC.Game.getSettings?TC.Game.getSettings():undefined);
}else if(from==='title'&&TC.UI&&TC.UI.showScreen){
TC.UI.showScreen('title',{records:TC.Game&&TC.Game.getRecords?TC.Game.getRecords():undefined});
}else if(from===null||from===undefined)K.goBack();
}catch(e2){try{if(TC.Game&&TC.Game.quitToMenu)TC.Game.quitToMenu();}catch(e3){}}
};
UI.exit=function(){
if(St.from===null||St.from===undefined){

St.open=false;St.model=null;St.src=null;St.tab=null;
K.goBack();
return;
}
UI.close();
};


UI.backFirst=function(){
if(!St.open)return false;
if(!onScreen())return false;
K.sfx('ui_back');
UI.exit();
return true;
};



var WARM={done:false,tries:0,ok:false};
function warmBook(){
if(WARM.done||WARM.tries>=24)return;
WARM.tries++;
var onTitle=false;
try{onTitle= !St.open&&TC.UI&&TC.UI.currentScreen&&TC.UI.currentScreen()==='title'&& !inMatchNow();}catch(e){onTitle=false;}
if(!onTitle){window.setTimeout(warmBook,5000);return;}
var go=function(){
if(WARM.done||St.open)return;
WARM.done=true;
var R=RB();
if(!R)return;
try{R.build(R.load(storage()),{now:Date.now(),teamName:teamName,activeProSlot:slotOf(TC.Pro),activeMgrSlot:slotOf(TC.Manager)});WARM.ok=true;}catch(e){}
};
if(typeof window.requestIdleCallback==='function')window.requestIdleCallback(go,{timeout:3000});else window.setTimeout(go,60);
}
window.setTimeout(warmBook,7000);
UI.warmState=function(){return{done:WARM.done,tries:WARM.tries,ok:WARM.ok};};
TC.RecordBookUI=UI;
})(window.TC=window.TC||{});
