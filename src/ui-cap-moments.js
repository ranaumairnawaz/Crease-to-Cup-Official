














(function(TC){
'use strict';
var PUI=TC.ProUI;
if(!PUI|| !PUI.kit||typeof PUI.define!=='function')return;
var K=PUI.kit,h=K.h,icon=K.icon,btn=K.btn,upper=K.upper,str=K.str;
var UI=TC.CapMomentsUI={};

function kitOf(code){
var PD=TC.ProData,n=PD&&PD.nation?PD.nation(code):null,k=n&&n.kit?n.kit:{shirt:'#1E3563',accent:'#C8F03C'};
return{shirt:k.shirt,trousers:'#F4ECD8',accent:k.accent,helmet:k.shirt,cap:k.shirt};
}
function open(box,label,finish){
var el=K.openModal(box,{cls:'pui-modal-card--tale pui-modal-card--xr',label:label,onClose:finish});

if(el)el.addEventListener('click',function(ev){if(ev.target===el){ev.stopImmediatePropagation();ev.preventDefault();}},true);
K.sfx('card_sweep',{intensity:0.5});
if(!el)finish();
return el;
}
function foot(fid){
var go=btn('btn-primary btn-block',[h('span',null,{text:'CONTINUE'}),icon('next')],function(){K.closeModal(true);},{fid:fid});
go.setAttribute('data-primary','');
return h('div','pst-tale-foot',null,go);
}

UI.hundredth=function(v,p,o){
o=o||{};
var done=false,finish=function(){if(done)return;done=true;if(o.onDone)o.onDone();};
if(!v){finish();return null;}
var box=h('div','pst-tale pxr-moment cm-card cm-card--cap');
K.append(box,[
h('div','pst-kicker pst-tale-kick cm-kick',null,[K.flag(v.nation||p.nation,'pxr-flag'),h('span',null,{text:v.kicker})]),
h('b','pst-tale-t',{text:v.title}),

h('div','cm-cols',null,[
h('div','cm-col',null,[
h('p','pst-tale-x cm-x',{text:v.text}),
h('p','pst-tale-x cm-x cm-hand',{text:v.hand})]),
h('div','cm-col',null,[
h('div','cm-first',null,[
h('small',null,{text:'YOUR FIRST CAP'}),
h('b','num',{text:v.first}),
v.by?h('small','cm-by',{text:v.by}):null]),
h('p','pxr-note cm-since num',{text:'SINCE THEN: '+v.since})])
]),
foot('cm-cap-ok')
]);
return open(box,v.title,finish);
};

UI.alfie=function(v,p,o){
o=o||{};
var done=false,finish=function(){if(done)return;done=true;if(o.onDone)o.onDone();};
if(!v){finish();return null;}
var HU=TC.ProHeirUI,look=null;
try{look=HU&&typeof HU._lookOf==='function'?HU._lookOf({seed:p.id+':heir',age:v.age,nation:p.nation,girl:v.g==='f'}):null;}catch(e){look=null;}
var box=h('div','pst-tale pxr-moment cm-card cm-card--alfie');
K.append(box,[
h('div','pst-kicker pst-tale-kick cm-kick',null,[icon('phone'),h('span',null,{text:v.kicker})]),
h('b','pst-tale-t',{text:v.title}),
h('div','cm-cols',null,[
h('div','cm-col cm-col--msg',null,[
h('span','heir-face cm-face',null,K.lazyPortrait(look,kitOf(p.nation),'heir-img')),
h('div','pst-phone cm-call',null,[
h('div','pst-phone-from',null,[h('b',null,{text:upper(v.name)}),h('small',null,{text:'AGE '+v.age})]),
h('p','pst-phone-text',{text:v.text})])]),
h('div','cm-col',null,[h('p','pst-tale-x cm-x',{text:v.after})])
]),
foot('cm-alfie-ok')
]);
return open(box,str(v.title),finish);
};


function wait(ms){return new Promise(function(r){setTimeout(r,ms);});}


UI._qa=function(kind,o){
o=o||{};
var p=K.player({}),CM=TC.CapMoments,Hr=TC.ProHeir;
if(!p|| !p.intl|| !CM)return Promise.resolve('SKIP: no career');
if(kind==='alfie'||kind==='alfie-apart'){
if(!Hr)return Promise.resolve('SKIP: no heir');
Hr._force(p,{st:'on',age:21,seasons:6,pick:'own'});
var hh=p.heir;
hh.m=hh.m.replace(/[CSR6]/g,'')+'6';
hh.lv=6;
if(hh.h.length)hh.h[hh.h.length-1][1]=6;else hh.h.push([p.season,6,77,0,0]);
p.intl.status=kind==='alfie'?'squad':'none';
var av=Hr.capCard(p);
if(!av)return Promise.resolve('ERROR: no card from Alfie');
UI.alfie(av,p,{});
return wait(700).then(function(){return document.querySelector('.cm-card--alfie')?'alfie: '+(av.shared?'the same squad':'apart'):'ERROR: no card';});
}
var C=p.intl.caps=p.intl.caps||{},test=kind==='test50';
C.T20I={number:212,season:Math.max(1,p.season-9),vs:'Scotland',matches:test?30:41};
C.ODI={number:168,season:Math.max(1,p.season-8),vs:'Ireland',matches:test?40:35};
C.Test={number:97,season:Math.max(1,p.season-7),vs:'Pakistan',matches:test?49:23};
p.intl.cp={T20I:{b:o.by||'Clem Ironbark',g:'Kingsmead'},Test:{b:'Reg Thistlewaite',g:'The Grand'}};
p.intl.cm='';

var Q=p.cur&&Array.isArray(p.cur.queue)?p.cur.queue:[],fmt=test?'TEST':'ODI',qi= -1;
for(var i=0;i<Q.length&&qi<0;i++)if(Q[i]&&Q[i].level==='international'&&(Q[i].format===fmt|| !test))qi=i;
if(qi>0)Q.unshift(Q.splice(qi,1)[0]);
var fx=qi>=0?Q[0]:{level:'international',format:fmt};
var v=CM.hubCard(p,fx,{since:test?{runs:3105,wkts:4,m:49}:{runs:4210,wkts:96,m:99},
ev:qi>=0?null:{opponent:{name:'Australia'},venue:{name:'The Grand'}}});
if(!v)return Promise.resolve('ERROR: no hub card');
UI.hundredth(v,p,{});
return wait(700).then(function(){return document.querySelector('.cm-card--cap')?v.title+': '+v.first:'ERROR: no card';});
};
})(window.TC=window.TC||{});
