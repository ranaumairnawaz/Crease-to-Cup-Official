









(function(TC){
'use strict';
var PUI=TC.ProUI;
if(!PUI|| !PUI.kit)return;
var K=PUI.kit,h=K.h,label=K.label,upper=K.upper;
var UI=TC.CareerScoreUI={};
var NBSP=String.fromCharCode(160),WJ=String.fromCharCode(0x2060);
function CS(){return TC.CareerScore||null;}
function safe(fn,d){try{return fn();}catch(e){if(window.console)console.warn('[TC.CareerScoreUI]',e);return d;}}
function fmt(n){return CS()?CS().fmt(n):String(n);}
var ROLE={batter:'BATTER',pace:'PACE BOWLER',spin:'SPINNER',keeper:'WICKETKEEPER',allrounder:'ALL-ROUNDER',allrounder_pace:'ALL-ROUNDER',allrounder_spin:'ALL-ROUNDER'};
function roleWord(r){return ROLE[r]||upper(String(r||''));}
function nationName(c){return safe(function(){return K.nationOf?K.nationOf(c).name:c;},c)||c;}


UI.hubTag=function(p){
var C=CS();
if(!C|| !p|| !p.stats||C.none(p))return null;
var sc=safe(function(){return C.of(p);},null),tb=p.retired?null:safe(function(){return C.toBeat(p);},null);
if(!sc||sc.none||(!sc.n&& !tb))return null;
var beat=tb&&sc.n>tb.n;
return h('span','csc-hub num',{'aria-label':'Career score '+fmt(sc.n)+(tb?(beat?', past your best of '+fmt(tb.n):', your best is '+fmt(tb.n)):'')},[
h('span','csc-hub-row',null,[h('small',null,{text:'CAREER SCORE'}),h('b',null,{text:fmt(sc.n)})]),
tb?h('small','csc-hub-beat'+(beat?' is-past':''),{text:beat?'PAST YOUR BEST '+fmt(tb.n):'TO BEAT '+fmt(tb.n)}):null
]);
};


UI.hofBlock=function(p,hof){
var C=CS();
if(!C|| !p)return[];
var no=C.none(p);
if(no)return[label('THE CAREER SCORE'),h('p','csc-none',{text:no==='cheat'?'A cheat career has no score. It counts for nothing, as everywhere.':'A custom career has no score. It counts for nothing, as everywhere.'})];
var sc=safe(function(){return C.of(p,{hof:hof});},null);
if(!sc||sc.none)return[];
var others=safe(function(){return C.careers().filter(function(c){return c.id!==String(p.id);});},[])||[];
var best=others[0]||null;
var line= !best?'Your first finished career. The next one has this to beat.'
:sc.n>best.n?'A new best. Your old best was '+fmt(best.n)+' ('+best.name+').'
:sc.n===best.n?'Level with your best, '+best.name+'.'
:'Your best is '+fmt(best.n)+' ('+best.name+'). '+fmt(best.n-sc.n)+' short.';
var parts=sc.parts.slice().sort(function(a,b){return b.pts-a.pts;});
return[
label('THE CAREER SCORE',h('span','pui-label-note num',{text:sc.difLabel+(sc.mult!==1?' · ×'+sc.mult:'')})),
h('div','csc-big',{'data-fid':'csc-big'},[
h('b','csc-big-n num',{text:fmt(sc.n)}),
h('span','csc-big-tier',{text:sc.tier.label}),
h('p','csc-big-line',{text:line})
]),


h('p','csc-parts-h',{text:'WHERE THE POINTS CAME FROM'}),
h('ul','csc-parts',{'aria-label':'Where the points came from'},parts.map(function(x){
return h('li',null,{'aria-label':x.label+': '+fmt(x.pts)+' points'},[h('small',null,{text:x.label}),h('b','num',null,[fmt(x.pts),h('i','csc-pts',{text:' PTS'})])]);
}))
];
};


UI.pastList=function(p){
var C=CS();
if(!C)return null;
var list=safe(function(){return C.careers();},[])||[];
if(!list.length)return null;
var me=p?String(p.id):'';
var rows=list.slice(0,10).map(function(c,i){

var sub=[roleWord(c.role),upper(nationName(c.nation)),c.years||(c.ages?'AGE '+c.ages:''),c.difLabel||''].filter(Boolean)
.map(function(x){return String(x).length<=22?String(x).replace(/ /g,NBSP).replace(/\u2013/g,'\u2013'+WJ):x;}).join(NBSP+'· ');
return h('li','csc-row'+(c.id===me?' is-you':'')+(c.best?' is-best':''),{'data-fid':'csc-row-'+i},[
h('span','csc-row-rank num',{text:String(i+1)}),



TC.NameCard?TC.NameCard.btn({name:c.name,plain:true,linesTitle:'PAST CAREERS',note:'One of your careers. The Hall keeps these numbers.',
lines:[['SCORE',fmt(c.n)],['TIER',c.tier.label]].concat(c.moment?[['BEST',c.moment]]:[])},h('b','csc-row-name tc-fit',null,K.nameEl('span',null,upper(c.name))),'tc-nbtn--block csc-row-namebtn')
:h('b','csc-row-name tc-fit',null,K.nameEl('span',null,upper(c.name))),
h('span','csc-row-main',null,[
h('small','csc-row-sub num',{text:sub}),
c.moment?h('small','csc-row-moment num',{text:'BEST: '+c.moment}):null
]),
h('span','csc-row-val',null,[
h('b','num',{text:fmt(c.n)}),
h('small',null,{text:c.best?'YOUR BEST':c.id===me?'THIS CAREER':c.tier.label})
])
]);
});
return[label('PAST CAREERS',h('span','pui-label-note num',{text:list.length+(list.length===1?' CAREER':' CAREERS')})),h('ol','csc-list',null,rows)];
};
})(window.TC=window.TC||{});
