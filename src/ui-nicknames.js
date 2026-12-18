














(function(TC){
'use strict';
var PUI=TC.ProUI;
if(!PUI|| !PUI.kit||typeof PUI.define!=='function')return;
var K=PUI.kit,h=K.h,icon=K.icon,btn=K.btn,tap=K.tap,label=K.label,upper=K.upper;
var UI=TC.NicknamesUI={},tab=null;

function N(){return TC.Nicknames||null;}
function tx(s){return TC.Lang&&typeof TC.Lang.t==='function'?TC.Lang.t(s):s;}
function up(s){return upper(tx(s));}
function persist(p){
if(K.hasHandler('onLegendSave')){K.call('onLegendSave',p);return;}
try{if(TC.Pro&&typeof TC.Pro.save==='function')TC.Pro.save(p);}catch(e){}
}
function sayEdge(r){return h('p','lg-sheet-when',null,[h('small',null,{text:'WHAT IT DOES'}),h('span','nk-does',{text:r.does})]);}
function sayWhy(r,k){return h('p','lg-sheet-when',null,[h('small',null,{text:k}),h('b',null,{text:r.why})]);}
function put(p,id,lv){
var NK=N(),r=NK?NK.use(p,id,lv):null;
if(!r||r.error){K.toast({text:'That did not work.'});return false;}
persist(p);
return true;
}


UI.card=function(p,o){
o=o||{};
var NK=N(),c=NK?NK.cardOf(p):null,done=o.onDone||function(){};
if(!c){done();return false;}
NK.seen(p);persist(p);
var r=c.row,acts=[];
if(c.old){
var go=btn('btn-primary btn-block lg-sheet-go','USE THIS NAME',function(){if(put(p,r.id))K.closeModal();},{fid:'nick-use'});
go.setAttribute('data-primary','');
acts=[go,btn('btn-secondary btn-block nk-keep',[h('span',null,{text:'KEEP'}),h('b',null,{text:up(c.old.name)})],function(){K.closeModal();},{fid:'nick-keep'})];
}else{
var ok=btn('btn-primary btn-block lg-sheet-go','CONTINUE',function(){K.closeModal();},{fid:'nick-ok'});
ok.setAttribute('data-primary','');
acts=[ok];
}
var kids=[
h('h3','nk-head',{text:'A NEW NICKNAME'}),
h('div','nk-l',null,[h('div','nk-plate',null,[h('small',null,{text:NK.LEVEL_NAME[r.lv]}),h('b',null,{text:up(r.name)})]),h('p','lg-sheet-l',{text:r.line})]),
h('div','nk-r',null,[sayWhy(r,'WHY'),sayEdge(r),
c.sig?h('p','sec-note nk-note',{text:'The commentators still use your signature name. This one only adds its edge.'}):null,
c.more?h('p','sec-note nk-note num',{text:c.more===1?'Your record earned 1 more. It is in SKILLS, under NICKNAMES.':'Your record earned '+c.more+' more. They are in SKILLS, under NICKNAMES.'}):null]),
h('div','nk-acts',null,acts)
];
K.openModal(h('div','lg-sheet nk-card',null,kids),{cls:'lg-modal nk-modal',label:'A new nickname: '+r.name,onClose:function(){K.refresh();done();}});
try{if(TC.Audio)TC.Audio.play('star_pop',{intensity:0.6});}catch(e){}
return true;
};
var Q=null;
UI.queue=function(p,o){
o=o||{};
var NK=N(),stage=PUI.stage;
if(!NK|| !stage|| !p|| !o.first||Q===p.id|| !NK.cardOf(p))return false;
Q=p.id;
stage.push({id:'nk:'+p.id,kind:'card',screen:o.screen||null,wait:450,prio:2,
run:function(done){
Q=null;
var cur=TC.ProFlow&&typeof TC.ProFlow.player==='function'?TC.ProFlow.player():p;
if(!cur||cur.id!==p.id){done();return;}
try{UI.card(cur,{onDone:done});}catch(e){if(window.console)console.error(e);done();}
},
cancel:function(){try{K.closeModal(true);}catch(e){}},
drop:function(){Q=null;}});
return true;
};


UI.row=function(p){
var NK=N(),v=null;
if(!NK|| !p|| !p.ratings)return null;
try{v=NK.view(p);}catch(e){v=null;}
if(!v)return null;

var on=v.use||v.slots.map(function(x){return x.row;}).filter(Boolean).pop()||null;
var title=on?up(on.name):v.count?'NO NAME IN USE':'NONE YET',sub=v.count+' OF '+v.total+' EARNED';
return tap('lg-row nk-row'+(on?' is-open':''),{'data-fid':'nicknames','aria-label':'Nicknames: '+title.toLowerCase()+', '+sub.toLowerCase()},[
h('span','lg-row-ic',null,icon('star')),
h('span','lg-row-txt',null,[h('small',null,{text:'NICKNAMES'}),h('b',null,{text:title}),h('span','num',{text:sub})]),
h('span'),icon('next')
],function(){tab=null;K.open('nicknames',{player:p});});
};


function sheet(r,p){
var act=null;
if(r.owned){
act=r.use?btn('btn-secondary btn-block lg-sheet-go','STOP USING IT',function(){if(put(p,null,r.lv)){K.closeModal(true);K.refresh();}},{fid:'nick-off'})
:btn('btn-primary btn-block lg-sheet-go','USE THIS NAME',function(){if(put(p,r.id)){K.closeModal(true);K.refresh();}},{fid:'nick-use'});
if(!r.use)act.setAttribute('data-primary','');
}
K.openModal(h('div','lg-sheet',null,[
h('small','lg-sheet-k',{text:N().LEVEL_NAME[r.lv]}),
h('h3','lg-sheet-t',{text:up(r.name)}),
r.owned?h('p','lg-sheet-l',{text:r.line}):null,
sayWhy(r,r.owned?'WHY':'TO EARN IT'),
r.owned?null:h('p','sec-note nk-note num',{text:r.have+' OF '+r.n+' SO FAR'}),
!r.owned&&r.played?h('p','sec-note nk-note',{text:'Counts from the balls you play yourself.'}):null,
sayEdge(r),act
]),{cls:'lg-modal',label:r.name});
}
function nickRow(r,p){
var state=r.use?'IN USE':r.owned?'YOURS':r.have+' OF '+r.n;
return h('li',null,tap('lg-tr nk-tr'+(r.owned?' is-owned':' is-locked')+(r.use?' is-on':''),{'data-fid':'nick-'+r.id,'aria-label':r.name+', '+r.why+', '+state.toLowerCase()},[
h('span','lg-tr-t',null,[h('b',null,{text:up(r.name)}),h('span','nk-why',{text:r.why})]),
h('span','lg-tr-s num',null,[icon(r.use?'check':r.owned?'star':'lock'),h('span',null,{text:state})])
],function(){sheet(r,p);}));
}
PUI.define('nicknames',function(d){
var p=K.player(d),NK=N(),v=NK&&p?NK.view(p):null;
if(!v)return K.panelScreen({title:'NICKNAMES',cls:'pui-panel--legend',body:h('p',null,{text:'Nothing here yet.'})});
if(!tab)tab=v.level||(v.use?v.use.lv:'school');
var L=v.levels.filter(function(x){return x.id===tab;})[0]||v.levels[0];

var head=h('section','nk-use'+(v.slots.length?'':' is-none'),{'aria-label':'The names in use'},v.slots.length?[
h('small',null,{text:'IN USE'}),
h('ul','nk-slots',null,v.slots.map(function(x){
var nm=x.row?up(x.row.name):tx('NO NAME');
return h('li',null,tap('nk-slot'+(x.row?'':' is-none')+(x.lv===v.level?' is-next':'')+(x.lv===L.id?' is-on':''),
{'data-fid':'nickslot-'+x.lv,'aria-label':x.name+': '+nm+(x.lv===v.level?', your next match':'')},
[h('small',null,{text:x.name}),h('b',null,{text:nm}),x.lv===v.level?h('span','nk-next',{text:'NEXT MATCH'}):null],
function(){tab=x.lv;K.refresh();}));
}))
]:[h('small',null,{text:'IN USE'}),h('b',null,{text:'NO NAME'}),h('p',null,{text:'Each name is earned by how you play. The first one comes by itself.'})]);
var tabs=h('div','nk-tabs',{role:'group','aria-label':'Level'},v.levels.map(function(x){
var on=x.id===L.id;
return tap('nk-tab'+(on?' is-on':''),{'data-fid':'nicktab-'+x.id,'aria-pressed':on?'true':'false'},
[h('b',null,{text:x.name}),h('span','num',{text:x.got+'/'+x.of})],function(){tab=x.id;K.refresh();});
}));
return K.panelScreen({title:'NICKNAMES',cls:'pui-panel--legend pui-panel--nick panel--wide',scrollKey:'nick-'+L.id,
right:K.pill([h('b','num',{text:String(v.count)}),h('small',null,{text:'/'+v.total})],'pui-pts'),
body:h('div','nk-grid',null,[
h('div','nk-side',null,[head,tabs,h('p','sec-note nk-note',{text:'One name for each level, used in that level\'s matches. Its edge is small, and only on the balls you play yourself. Your ratings never change.'})]),
h('section','nk-list',{'aria-label':L.name},[label(L.name,h('span','pui-label-note num',{text:L.got+'/'+L.of})),h('ul','lg-trs',null,L.rows.map(function(r){return nickRow(r,p);}))])
])});
},'Nicknames');





UI.debug=function(what,lv){
var p=TC.ProFlow&&typeof TC.ProFlow.player==='function'?TC.ProFlow.player():null,NK=N();
if(!p|| !NK)return'SKIP: no career';
var own=NK.DEFS.filter(function(d){return!lv||d.lv===lv;});
K.closeModal(true);
p.nicks=null;
var S=NK.ensure(p);
S.own=what==='empty'?[]:(what==='card'?own.slice(0,1):own.slice(0,5)).map(function(d,i){return{id:d.id,s:1,m:i+1};});
S.use=S.own.length?S.own[0].id:null;S.due=null;S.more=0;S.c={};
S.ul={};
if(S.use)S.ul[NK.BY[S.use].lv]=S.use;

if(what==='list3'){
S.own=[];S.ul={};
['domestic','franchise','international'].forEach(function(l,j){
NK.DEFS.filter(function(d){return d.lv===l;}).slice(0,3-j).forEach(function(d,i){S.own.push({id:d.id,s:2+j,m:10*j+i+1});if(!i)S.ul[l]=d.id;});
});
S.use=S.ul.domestic;
what='list';
}
own.slice(5).forEach(function(d,i){var C=S.c[d.lv]||(S.c[d.lv]={});C[d.k]=Math.max(C[d.k]||0,Math.floor(d.n*(i%4)/5));});
if(/^card/.test(what)){
S.due=S.own[S.own.length-1].id;
if(what==='cardrec'){S.use=S.due;S.ul[NK.BY[S.due].lv]=S.due;S.more=11;}
UI.card(p);
return what;
}
tab=lv||null;
PUI.show('nicknames',{player:p});
if(what==='sheet'||what==='sheetown'){
var row=NK.view(p).levels.filter(function(x){return x.id===(lv||'school');})[0].rows.filter(function(r){return what==='sheet'? !r.owned:r.owned&& !r.use;})[0];
if(row)sheet(row,p);
}
return what;
};
})(window.TC);
