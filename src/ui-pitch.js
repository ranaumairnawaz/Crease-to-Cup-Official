










(function(TC){
'use strict';
function K(){return TC.ProUI&&TC.ProUI.kit;}

function block(R,o){
var X=K();
if(!X|| !R)return null;
o=o||{};
var h=X.h,kids=[];
kids.push(h('div','pt-top',null,[h('span','pt-name'+(R.soil==='RED SOIL'?' is-red':R.prof&&R.prof.grass>=0.6?' is-green':R.prof&&R.prof.spin>=0.62?' is-dry':''),{text:R.name}),
R.soil&&R.name!==R.soil?h('small','pt-soil',{text:R.soil}):null]));
kids.push(h('div','pt-bars',{role:'list','aria-label':'The pitch'},R.bars.map(function(b){
return h('span','pt-bar',{role:'listitem'},[h('span','pt-bar-t',null,[h('small',null,{text:b.label}),h('b','num',{text:String(Math.round(b.v*100))})]),X.meter(b.v,'pt-bar-m',b.label)]);
})));
if(R.words&&R.words.length)kids.push(h('div','pt-words',null,R.words.map(function(w){return h('span','pt-word',{text:w});})));
if(R.days&&R.days.length){
kids.push(h('div','pt-days',{role:'list','aria-label':'The pitch by day'},R.days.map(function(d){
return h('span','pt-day is-'+d.tag.toLowerCase(),{role:'listitem'},[h('small','num',{text:'DAY '+d.day}),h('b',null,{text:d.tag})]);
})));
}
kids.push(h('p','pt-line',{text:R.line}));

if(R.ball)kids.push(h('p','pt-ball',null,[h('span','pt-ball-dot is-'+R.ball.kind,{'aria-hidden':'true'}),h('b',null,{text:'THE BALL · '+R.ball.name}),
R.ball.line?h('span',null,{text:' '+R.ball.line}):null]));
if(R.prep)kids.push(h('p','pt-prep',null,[h('b',null,{text:R.prep.word}),h('span',null,{text:' '+R.prep.line})]));
if(!o.compact&&R.key)kids.push(h('p','pt-key',null,[h('small',null,{text:'THE KEY IN THE PITCH '}),h('span',null,{text:R.key})]));
return h('div','pt-rep',null,kids);
}

function money(n){try{return TC.Pro&&TC.Pro.money?TC.Pro.money(n):'T$'+n;}catch(e){return'T$'+n;}}
function brief(info,onPick){
var X=K();
if(!X|| !info|| !info.can)return null;
var h=X.h,cur=info.kind||null;
var opts=[{k:null,short:'AS IT COMES',line:'Leave it to the groundsman.',cost:0}].concat(info.options||[]);
var row=h('div','pt-brief-row',{role:'radiogroup','aria-label':'The groundsman\'s brief'},opts.map(function(op){
var on=op.k===cur;
return X.tap('pt-brief-opt'+(on?' is-on':''),{'data-fid':'md-prep-'+(op.k||'none'),role:'radio','aria-checked':on?'true':'false',
'aria-label':op.short+(op.cost?', costs '+money(op.cost):'')},[h('b',null,{text:op.short}),h('small','num',{text:op.k?(op.cost?money(op.cost):'NO COST'):'FREE'})],
function(){if(!on&&onPick)onPick(op.k);});
}));
var sel=null;
opts.forEach(function(op){if(op.k===cur)sel=op;});
return h('div','pt-brief',null,[row,h('p','pt-brief-line',{text:(sel?sel.line:'')+(cur?' Both sides bat on it, and they will see it in the report.':'')})]);
}

TC.PitchUI={block:block,brief:brief};
})(window.TC=window.TC||{});
