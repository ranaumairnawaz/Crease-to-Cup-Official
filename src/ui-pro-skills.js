










(function(TC){
'use strict';
var PUI=TC.ProUI;
if(!PUI|| !PUI.kit||typeof PUI.define!=='function')return;
var K=PUI.kit,h=K.h,icon=K.icon,btn=K.btn,tap=K.tap,upper=K.upper;
var SKU={};

function S(){return TC.ProSkills||null;}
function own(t,p){return TC.Pron&&typeof t==='string'?TC.Pron.fill(t,null,{own:p||null}):t;}
function call(fn,args,def){var R=S();try{return R&&typeof R[fn]==='function'?R[fn].apply(R,args||[]):def;}catch(e){if(window.console)console.warn('[TC.ProSkillsUI] '+fn,e);return def;}}


SKU.row=function(p){
if(!S()|| !p|| !p.ratings||p.retired)return null;
var st=call('styleNow',[p],null),fc=call('forecast',[p],null),sp=call('stylePending',[p],null);
var title=st?st.name:sp?'PICK YOUR STYLE':'PICKED AT 17';
var sub=fc?fc.text:'';
return tap('psk-row'+(sp?' is-live':''),{'data-fid':'skills-style','aria-label':'Your style: '+title.toLowerCase()+'. '+sub.toLowerCase()},[
h('span','psk-row-ic',null,icon('skills')),
h('span','psk-row-txt',null,[h('small',null,{text:'YOUR STYLE'}),h('b',null,{text:title}),sub?h('span','psk-row-fc',{text:sub}):null]),
icon('next')
],function(){SKU.sheet(p);});
};


function styleCard(s,p,opts){
opts=opts||{};
return h('div','psk-style'+(s.on?' is-on':''),null,[
h('div','psk-style-top',null,[h('b','psk-style-n',{text:s.name}),h('span','psk-style-max num',{text:'TOPS OUT AT '+s.max})]),
h('p','psk-style-l',{text:s.line}),
h('p','psk-style-c',null,[h('i','psk-tag psk-tag--star',{text:'99'}),h('span',null,{text:s.star.join(' · ')})]),
h('p','psk-style-c',null,[h('i','psk-tag psk-tag--weak',{text:String(S().TUNE.caps.weak)}),h('span',null,{text:s.weak.join(' · ')})]),
opts.action||null
]);
}
function ceilings(p){
var P=TC.Pro,rows=[],keys=P&&P.ratingKeysOf?P.ratingKeysOf(p):[];
var w=TC.ProData&&TC.ProData.ROLES?(TC.ProData.ROLES[P.roleId(p)]||{}).weights||{}:{};
keys.filter(function(k){return(w[k]||0)>0.03;}).forEach(function(k){
var c=P.capOf(p,k),why=P.capWhy?P.capWhy(p,k):null;
if(c>=99)return;
rows.push(h('li','psk-ceil',null,[h('b',null,{text:upper(P.ratingLabel?P.ratingLabel(k):k).replace('VS PACE','V PACE').replace('VS SPIN','V SPIN')}),
h('span','num',{text:'TO '+c}),h('small','psk-why psk-why--'+(why||'age'),{text:why==='style'?'STYLE':why==='experience'?'EXPERIENCE':'AGE'})]));
});
return rows;
}
function act(how,id,p,done){
var r=null;
if(K.hasHandler('onStyle'))r=K.call('onStyle',how,id);
else r=how==='retool'?call('retool',[p,id],null):call('pickStyle',[p,id],null);
if(!r|| !r.ok){K.toast({text:'That did not work. Try again.'});return;}
K.toast({title:how==='retool'?'RE-TOOLED':'YOUR STYLE',icon:'skills',text:r.name+(r.refund?': '+r.refund+' skill points back.':'.')});
if(done)done();
}
SKU.sheet=function(p){
if(!S()|| !p)return;
var box=h('div','psk-sheet'),ui={confirm:null};
var paint=function(){
box.innerHTML='';
var st=call('styleNow',[p],null),sp=call('stylePending',[p],null),fc=call('forecast',[p],null),list=call('styles',[p],[]);
var kids=[h('h3','pui-celebs-t',{text:'YOUR STYLE'})];
if(st){
kids.push(styleCard({name:st.name,line:st.line,star:st.star,weak:st.weak,max:st.max,on:true},p));
}else if(sp){
kids.push(h('p','sec-note',{text:'Pick your style: it decides which skills can reach 99. Every other skill you use tops out at '+S().TUNE.caps.strong+'.'}));
list.forEach(function(s){
kids.push(styleCard(s,p,{action:btn('btn-primary btn-sm psk-go',[h('span',null,{text:s.id===sp.suggest?'PICK · THE COACH\'S PICK':'PICK'})],
function(){act('pick',s.id,p,function(){paint();K.refresh();});},{fid:'style-pick-'+s.id})}));
});
}else{
kids.push(h('p','sec-note',{text:'The coaches pick a style with you at '+S().TUNE.styleAge+', after two seasons of learning. Until then every skill can reach 99, as far as experience allows.'}));
}

kids.push(h('h4','psk-h',{text:'THE SCOUTS'}));
kids.push(h('p','psk-fc',{text:fc?fc.text:'SCOUTS: TOO EARLY TO SAY.'}));
kids.push(h('p','sec-note',{text:'From last season\'s cricket, the growth curve and every ceiling to come. It is a forecast, never a limit: play better than your ratings and you grow faster.'}));

var cl=ceilings(p);
kids.push(h('h4','psk-h',{text:'THE CEILINGS'}));
kids.push(h('p','sec-note',{text:'Experience opens the craft skills (placement, temperament, accuracy, variation, a spinner\'s turn) a point and a half a year, to 99 at 30. Age brings the physical ones down first, from about 30 for a fast bowler, 32 for a batter and 34 for a spinner; the eye and the wrists later.'}));
if(cl.length)kids.push(h('ul','psk-ceils',null,cl));

if(st&&st.retool){
kids.push(h('h4','psk-h',{text:'RE-TOOL · ONCE'}));
list.filter(function(s){return!s.on;}).forEach(function(s){
var sure=ui.confirm===s.id;
kids.push(styleCard(s,p,{action:btn((sure?'btn-primary':'btn-secondary')+' btn-sm psk-go',[h('span',null,{text:sure?'SURE? ONCE ONLY':'RE-TOOL AS THIS'})],function(){
if(!sure){ui.confirm=s.id;paint();return;}
act('retool',s.id,p,function(){ui.confirm=null;paint();K.refresh();});
},{fid:'style-retool-'+s.id})}));
});
}else if(st&&p.dev&& !p.dev.rt){
kids.push(h('p','sec-note',{text:'One re-tool, from '+S().TUNE.retoolAge+': a new style, new ceilings.'}));
}
K.append(box,kids);
};
paint();
K.openModal(box,{cls:'pui-modal-card--style',label:'Your style',onClose:function(){K.later(K.refresh,0);}});
};

TC.ProSkillsUI=SKU;
})(window.TC=window.TC||{});
