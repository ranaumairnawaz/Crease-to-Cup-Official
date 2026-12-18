

















(function(TC){
'use strict';
var OUI=TC.OddballsUI=TC.OddballsUI||{};
OUI.ready=function(){return!!(TC.ProUI&&TC.ProUI.kit&&TC.Oddballs);};


OUI.count=function(groups){
var set=0,all=0;
(groups||[]).forEach(function(g){(g.rows||[]).forEach(function(r){all++;if(r.list?r.list.length: !r.none)set++;});});
return{set:set,all:all};
};

function K(){return TC.ProUI.kit;}



function glue(t){return String(t).replace(/ · /g,' · ');}
function stamp(t){return K().h('span','bk-stamp',{text:t});}
function cardEl(title,rows,o){
var h=K().h;
return h('section','bk-card tx-item ob-card '+(o.cls||''),{'aria-label':title,style:{'--i':String(o.i||0)}},[
h('div','bk-cap',null,[stamp(title),o.right?h('span','bk-cap-r',null,o.right):null]),
rows.length?h('div','bk-rows',null,rows):null,
o.foot?h('p','bk-foot',null,o.foot):null
]);
}

function oneRow(r,o,n){
var k=K(),h=k.h;
var where=[r.opp,glue([r.meta,r.sub].filter(Boolean).join(' · '))].filter(Boolean);
var main=h('span','bk-main',null,[
h('b','bk-k',{text:r.label}),
h('span','ob-line',{text:r.line}),
r.none?h('span','bk-meta is-none',{text:'NOT YET'}):null,
!r.none&&r.who?h('span','bk-opp-l',{text:r.who}):null
].concat(r.none?[]:where.map(function(t,i){return h('span',i===0&&r.opp?'bk-opp-l':'bk-meta num',{text:t});})));
var val=h('span','bk-val',null,[h('b','bk-v num',{text:r.none?'\u2014':r.value}),r.unit&& !r.none?h('small','bk-u',{text:r.unit}):null]);
var cls='ob-row'+(r.none?' is-none':'');
var aria=r.label+(r.none?', not yet':': '+r.value+(r.unit?' '+r.unit:''));
if(typeof o.wrap==='function'&& !r.none){var el=o.wrap(r,[main,val],cls,aria,(o.fid||'ob-')+r.k);if(el)return el;}
return h('div','bk-row '+cls,{'aria-label':aria,'data-fid':(o.fid||'ob-')+r.k},[main,val]);
}

function listRow(r,o){
var k=K(),h=k.h;
var head=h('div','ob-head',null,[h('b','bk-k',{text:r.label}),h('span','ob-line',{text:r.line})]);
var items=r.list.map(function(e){
var meta=[e.vs?'v '+String(e.vs).toUpperCase():'',e.year?String(e.year):''].filter(Boolean).join(' · ');
var name=e.you?'YOU':String(e.who||'\u2014').toUpperCase();

var team=e.id===null||e.id===undefined;
var whoKids=[team|| !k.fitName?h('b','ob-name'+(team?' ob-name--team':' tc-name'),{text:name}):k.fitName('ob-name',name),
meta||e.sub?h('small','ob-meta num',{text:glue([meta,e.sub].filter(Boolean).join(' · '))}):null];

var NC=TC.NameCard,rec=[[r.label,e.value+(e.unit?' '+e.unit:'')],meta?['WHEN',meta]:null].filter(Boolean);
var who=e.id!==null&&e.id!==undefined&&o.d!==undefined&&typeof k.nameBtn==='function'&& !e.you
?k.nameBtn({id:e.id,name:e.who,world:true},o.d||undefined,[h('span','ob-who',null,whoKids)],'ob-namebtn')
: !team&&NC?NC.btn(e.you?{name:'YOU',plain:true,lines:rec,linesTitle:'THE ODDBALLS',note:'Your own record.'}:{id:e.id,name:e.who,world:true,lines:rec,linesTitle:'THE ODDBALLS'},[h('span','ob-who',null,whoKids)],'ob-namebtn')
:h('span','ob-who',null,whoKids);
return h('li','ob-pod'+(e.rank===1?' is-1':'')+(e.you?' is-you':''),null,[
h('span','ob-rank num',{text:String(e.rank),'aria-hidden':'true'}),who,
h('span','bk-val',null,[h('b','bk-v num',{text:e.value}),e.unit?h('small','bk-u',{text:e.unit}):null])
]);
});
return h('div','ob-rec'+(items.length?'':' is-none'),{'data-fid':(o.fid||'ob-')+r.k},[head,
items.length?h('ol','ob-pods',null,items):h('span','bk-meta is-none ob-none',{text:'NOT SET YET'})]);
}
OUI.cards=function(groups,o){
o=o||{};
if(!OUI.ready())return[];
var out=[],showEmpty=o.empty!==false;
(groups||[]).forEach(function(g,gi){
var rows=(g.rows||[]).filter(function(r){return showEmpty||(r.list?r.list.length: !r.none);});
if(!rows.length)return;
var els=rows.map(function(r,i){return r.list?listRow(r,o):oneRow(r,o,i);});
out.push(cardEl(typeof o.title==='function'?o.title(g):g.title,els,{i:(o.i||0)+gi,cls:'ob-card--'+g.g}));
});
if(out.length&&o.foot)out[out.length-1].appendChild(K().h('p','bk-foot',null,o.foot));
return out;
};
})(window.TC=window.TC||{});
