














(function(TC){
'use strict';
var PUI=TC.ProUI;
if(!PUI|| !PUI.kit||typeof PUI.define!=='function')return;
var K=PUI.kit,h=K.h,icon=K.icon,btn=K.btn,tap=K.tap,upper=K.upper;
var UI=TC.ProHeirUI={};

function H(){return TC.ProHeir||null;}



function W(x,s){
var Hr=H();
if(!x|| !Hr||typeof Hr.her!=='function')return s;
return x.stats?Hr.her(x,s):Hr.her({g:x.g==='f'||x.girl===true?'f':'m',_kn:x.kn||''},s);
}
function st(){var S=K.state();return S.ui.heir||(S.ui.heir={sel:''});}
function save(p){try{if(TC.Pro&&typeof TC.Pro.save==='function')TC.Pro.save(p);}catch(e){}}
function safe(fn,d){try{return fn();}catch(e){if(window.console)console.warn('[TC.ProHeirUI]',e);return d;}}
function kitOf(code){
var PD=TC.ProData,n=PD&&PD.nation?PD.nation(code):null,k=n&&n.kit?n.kit:{shirt:'#1E3563',accent:'#C8F03C'};
return{shirt:k.shirt,trousers:'#F4ECD8',accent:k.accent,helmet:k.shirt,cap:k.shirt};
}

var LOOKS={};
function lookOf(V){
var key=V.seed+':'+Math.min(V.age,30)+(V.girl?':f':'');
if(LOOKS[key])return LOOKS[key];
var hp=TC.Pro&&TC.Pro._u19h,PD=TC.ProData,n=PD&&PD.nation?PD.nation(V.nation):null,U=TC.Util;
if(!hp||typeof hp.genLook!=='function'|| !U|| !U.makeRng)return null;
try{
var lk=hp.genLook(U.makeRng(U.hashString(V.seed+':look')||1),n?n.skin:{fair:1},Math.min(V.age,30),V.girl===true);
if(V.age<18)lk.facialHair='none';


if(lk.glasses==='shades')lk.glasses='none';
LOOKS[key]=lk;
return lk;
}catch(e){return null;}
}

UI._lookOf=lookOf;

UI.hubCard=function(p){
var Hr=H();
if(!Hr|| !p|| !p.stats||p.retired)return null;
var s=safe(function(){return Hr.hubState(p);},null);
if(!s)return null;
var V=safe(function(){return Hr.view(p);},null);
if(!V)return null;
var open=function(){K.open('heir',{});};
if(s==='offer'||s==='nets'){
return tap('gl-hub gl-hub--letter heir-hub',{'data-fid':'hub-heir','aria-label':W(p,s==='offer'?'Alfie asked for you: coach a young player':'The nets with Alfie: pick one thing to work on')},[icon('whistle','gl-hub-ic'),
h('span','gl-hub-t',null,[h('b',null,{text:W(p,s==='offer'?'ALFIE ASKED FOR YOU':'THE NETS WITH ALFIE')}),
h('small',null,{text:s==='offer'?'COACH A YOUNG PLAYER IN THE NETS':'PICK ONE THING TO WORK ON THIS SEASON'})]),h('span','pui-badge-n num pui-badge-new',{text:'NEW'})],open);
}

if(s==='standing'){
return tap('gl-hub heir-hub heir-hub--standing',{'data-fid':'hub-heir','aria-label':W(p,'Alfie\'s club: the offer to coach him stands')},[icon('whistle','gl-hub-ic'),
h('span','gl-hub-t',null,[h('b',null,{text:W(p,'ALFIE\'S CLUB')}),h('small',null,{text:'THE OFFER STANDS · SAY YES ANY TIME'})]),icon('next','gl-hub-go')],open);
}
return tap('gl-hub heir-hub',{'data-fid':'hub-heir','aria-label':V.name+', '+V.age+', '+V.levelWord+', rated '+V.ovr},[icon('whistle','gl-hub-ic'),
h('span','gl-hub-t',null,[h('b',null,{text:upper(V.name)}),h('small','num',{text:'AGE '+V.age+' · '+V.levelWord+' · '+V.ovr+' OVR'})]),icon('next','gl-hub-go')],open);
};


function card(V){
return h('section','heir-card',{'aria-label':V.name},[
h('div','heir-top',null,[
h('span','heir-face',null,K.lazyPortrait(lookOf(V),kitOf(V.nation),'heir-img')),
h('div','heir-who',null,[
h('b','heir-name',{text:upper(V.name)}),
h('small','num',{text:'AGE '+V.age+' · '+V.roleWord}),
h('i','heir-lv',{text:V.levelWord})
])
]),
h('div','pui-stats pui-stats--3',null,[K.statTile(String(V.ovr),'OVR'),K.statTile(String(V.bat),'BAT'),K.statTile(String(V.bowl),'BOWL')]),
h('p','heir-scouts',null,[h('small',null,{text:'THE SCOUTS SAY'}),h('b',null,{text:V.forecast})])
]);
}
function lineBody(V){
if(!V.line.length)return[];
return[K.label(W(V,'HIS CAREER')),h('ul','gl-past heir-line',null,V.line.map(function(x){
var n=x.first?'YOUR FIRST SESSION':x.runs>=x.wkts*20?x.runs+' RUNS':x.wkts+' WICKETS';

return h('li',null,[h('b','num',{text:'S'+x.season}),h('span','heir-row',null,[h('span',null,{text:x.levelWord}),h('small','num',{text:'AGE '+x.age+' · '+x.ovr+' OVR'})]),
h('i','heir-n num',{text:n})]);
}))];
}
PUI.define('heir',function(d){
var p=K.player(d),Hr=H(),u=st();
var V=Hr&&p&&p.stats?safe(function(){return Hr.view(p);},null):null;
if(!V)return K.panelScreen({title:W(p,'ALFIE'),cls:'pui-panel--heir',body:[K.empty(W(p,'Alfie is still a fan for now. His club may ask about him once you are 30.'),'bat')]});
var body=[card(V)],foot=null;
if(V.offer){
body.push(h('div','gl-letter heir-note',null,[h('p',null,{text:V.offer.text}),h('p','gl-letter-from',{text:W(p,'Alfie\'s club')})]));

body.push(h('p','gl-fine',{text:W(p,V.offer.standing?'You said not now. The offer stands: say yes whenever you like. Coaching Alfie changes nothing in your own game.'
:'Coaching Alfie changes nothing in your own game. Say not now and the offer stays here for when you want it.')}));
foot=[
btn('btn-primary btn-block',[h('span',null,{text:W(p,'COACH HIM')})],function(){var r=Hr.choose(p,'coach');if(r&&r.ok){save(p);K.sfx&&K.sfx('ui_confirm');K.toast&&K.toast({title:W(p,'ALFIE'),text:'FIRST SESSION ON TUESDAY'});}K.refresh();},{fid:'heir-coach'}),
V.offer.standing?null:btn('btn-secondary btn-block',[h('span',null,{text:'NOT NOW'})],function(){var r=Hr.choose(p,'later');if(r&&r.ok)save(p);K.open('hub',{});},{fid:'heir-later'})
].filter(Boolean);
foot[0].setAttribute('data-primary','');
}else if(V.nets&&V.nets.open){
body.push(K.label('THE NETS THIS SEASON'));
body.push(h('div','gl-opts',{role:'group','aria-label':'Three things to work on'},V.nets.opts.map(function(o,i){
var on=u.sel===o.id;


return tap('gl-opt'+(on?' is-on':'')+(o.best?' is-best':''),{'data-fid':'heir-opt-'+o.id,'aria-pressed':on?'true':'false','aria-label':o.label+'. '+o.sub+(o.best?W(p,'. Helps him most now'):'')+(o.why?'. '+o.why:'')},[
h('span','gl-opt-n num',{text:String(i+1)}),
h('span','gl-opt-t',null,[h('b',null,{text:o.label}),h('small','gl-opt-min',{text:o.sub}),
o.best?h('span','gl-reward heir-best',null,[icon('up'),h('span',null,{text:W(p,'HELPS HIM MOST NOW')})]):o.why?h('small','heir-why',{text:o.why}):null]),
on?icon('check','gl-opt-ok'):null
],function(){u.sel=u.sel===o.id?'':o.id;K.refresh();});
})));
body.push(h('p','gl-fine',{text:W(p,'One session a season. If you do not pick, he finds his own way.')}));
foot=[btn('btn-primary btn-block',[h('span',null,{text:u.sel?'WORK ON THIS':'TAP ONE TO PICK IT'})],function(){
if(!u.sel)return;
var r=Hr.nets(p,u.sel);
if(r&&r.ok){u.sel='';save(p);K.sfx&&K.sfx('ui_confirm');}
K.refresh();
},{fid:'heir-pick',disabled: !u.sel})];
foot[0].setAttribute('data-primary','');
}else if(V.nets&&V.nets.pick){
var pk=V.nets.opts.filter(function(o){return o.id===V.nets.pick;})[0];
if(pk)body.push(h('p','heir-now',null,[h('small',null,{text:'THE NETS THIS SEASON'}),h('b',null,{text:pk.label})]));
}
if(V.st==='on')body.push(h('p','gl-fine',{text:W(p,'Alfie grows with your cricket: a good season of yours lifts how far he can go, and he copies your hundreds and five-fors at practice.')}));
body=body.concat(lineBody(V));
return K.panelScreen({title:W(p,'ALFIE'),cls:'pui-panel--heir',scrollKey:'heir',body:h('div','gl-wrap heir-wrap',null,body),foot:foot});
},'Alfie');


function wait(ms){return new Promise(function(r){setTimeout(r,ms);});}

UI._qa=function(state,o){
var p=K.player({}),Hr=H();
if(!Hr|| !p|| !p.stats)return Promise.resolve('SKIP: no career');
o=o||{};
if(state==='offer')Hr._force(p,{st:'o',age:o.age||24});
else if(state==='nets'){Hr._force(p,{st:'on',age:o.age||19,seasons:3});st().sel='bat';}
else Hr._force(p,{st:'on',age:o.age||24,seasons:6,pick:'own'});
if(o.hub){K.open('hub',{});return wait(700).then(function(){return document.querySelector('[data-fid=hub-heir]')?'the hub card':'ERROR: no hub card';});}
K.open('heir',{});
return wait(700).then(function(){return document.querySelector('.pui-panel--heir')?'heir '+state:'ERROR: no heir screen';});
};
})(window.TC=window.TC||{});
