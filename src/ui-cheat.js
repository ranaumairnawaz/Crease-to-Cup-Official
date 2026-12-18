




















(function(TC){
'use strict';
var PUI=TC.ProUI,K=PUI&&PUI.kit;
if(!K)return;
var h=K.h,btn=K.btn,icon=K.icon,setText=K.setText;
var CU=TC.CheatUI={};
var RELEASE= !!window.TC_RELEASE;
function X(){return TC.Cheat||null;}
function PF(){return TC.ProFlow||null;}
function player(){try{var F=PF();return F&&typeof F.player==='function'?F.player():null;}catch(e){return null;}}
function sfx(n){try{K.sfx(n);}catch(e){}}

CU.isCheat=function(p){var C=X();return!!(C&&C.isCheat(p));};
CU.chip=function(cls){
return h('span','pcu-chip chs-chip '+(cls||''),{text:'CHEAT',title:'A cheat career: it counts for nothing, anywhere','aria-label':'Cheat career'});
};

CU.scoreNote=function(p){
var C=X(),s=C&&p&&p.cheat?C.summary(p.cheat.lim):'',all= !!(C&&C.whoOf&&C.whoOf(p)==='all');
return h('p','chs-scnote',null,[CU.chip('chs-chip--sc'),h('span',null,{text:s?'Played with cheats'+(all?' for both sides':'')+': '+s+'.':'A cheat career. Nothing here goes on a record.'})]);
};

CU.inMatch=function(){
var C=X(),Ph=TC.Physics;
try{return!!(C&&C.active()&&Ph&&typeof Ph.rules==='function'&&Ph.rules());}catch(e){return false;}
};




var WHO_UI={
me:{name:'YOU ONLY',line:'Only your own bowling and batting get the cheats. Every other player plays the normal game.'},
all:{name:'YOU AND AI',line:'Every other player gets the same cheats: the bowlers use them on you, and the batters get the same power and timing help.'}
};
CU.WHO_UI=WHO_UI;

function whoBox(o){
var cur=o.who==='all'?'all':'me';
var line=h('p','chs-who-line',{text:WHO_UI[cur].line});
var btns={};
var seg=h('div','chs-who-seg',{role:'radiogroup','aria-label':'Who gets the cheats'},['me','all'].map(function(w){
var b=h('button','chs-who-b',{type:'button',role:'radio','data-fid':(o.fid||'chs-who')+'-'+w,'aria-checked':w===cur?'true':'false'},
[h('span',null,{text:WHO_UI[w].name})]);
b.addEventListener('click',function(ev){
ev.stopPropagation();
if(cur===w)return;
sfx('ui_tap');
cur=w;paint();
if(o.onPick)o.onPick(w);
});
btns[w]=b;
return b;
}));
function paint(){
['me','all'].forEach(function(w){btns[w].setAttribute('aria-checked',w===cur?'true':'false');btns[w].classList.toggle('is-on',w===cur);});
setText(line,WHO_UI[cur].line);
}
paint();
return h('div','chs-who '+(o.cls||''),{'data-fid':o.fid||'chs-who'},[h('b','chs-who-h',{text:'WHO GETS THE CHEATS'}),seg,line]);
}


CU.whoPick=function(){
var C=X();
if(!C||typeof C.setupWho!=='function')return null;
return whoBox({who:C.setupWho(),cls:'chs-who--setup',fid:'setup-who',onPick:function(w){C.setupWho(w);}});
};


CU.hubCard=function(p){
var C=X();
if(!C|| !C.isCheat(p))return null;
var lim=C.normalize(p.cheat.lim),on=C.LIMITS.filter(function(L){return lim[L.id]!==L.def;});
var rows=on.slice(0,4).map(function(L){
var lv=C.levelOf?C.levelOf(L.id,lim[L.id]):null;
return h('li',null,[h('span',null,{text:L.name}),h('b','num',{text:lv&& !lv.def?lv.name:C.label(L.id,lim[L.id])})]);
});
var go=btn('btn-primary btn-block chs-hub-go',[icon('bolt'),h('span',null,{text:'SET THE CHEATS'})],function(){CU.sheet({from:'hub'});},{fid:'chs-hub-go',label:'Set the cheats'});
var who=C.whoOf?C.whoOf(p):'me';
return h('section','chs-hub',{'aria-label':'Cheats','data-fid':'chs-hub'},[
h('div','chs-hub-head',null,[icon('bolt','chs-hub-ic'),h('b',null,{text:'CHEATS'}),CU.chip('chs-chip--hub')]),
h('p','chs-hub-who',{'data-fid':'chs-hub-who'},[h('span',null,{text:'FOR '}),h('b',null,{text:WHO_UI[who].name})]),
on.length?h('ul','chs-hub-list',null,rows.concat(on.length>4?[h('li','chs-hub-more',{text:'+'+(on.length-4)+' MORE'})]:[]))
:h('p','chs-hub-none',{text:'Every cheat is off. Turn some on.'}),
h('p','chs-hub-note',{text:'No daily missions, records or achievements in a cheat career.'}),
go
]);
};





var PRESETS=[
{id:'normal',name:'BACK TO NORMAL',line:'Every cheat off.',lim:{},top:true},
{id:'batter',name:'SUPERHUMAN BATTER',line:'Big hits, a big bat, and you can\'t get out.',lim:{power:200,perfect:200,bat:200,mywkt:0,bound:200},top:true},
{id:'bowler',name:'UNPLAYABLE BOWLER',line:'200 km/h, huge swing and turn, five times the wickets.',lim:{pace:200,swing:4,seam:4,turn:60,wkt:500},top:true},
{id:'maxed',name:'EVERYTHING MAXED',line:'Every cheat at its top level.',top:true,
lim:{pace:250,swing:6,seam:6,turn:90,bounce:250,wkt:500,power:300,perfect:300,bat:300,mywkt:0,bound:300,outfield:300,
held:0,fielders:25,keepers:1,sticky:300,scorer:1,gravity:15,air:0,ball:400}},
{id:'express',name:'EXPRESS PACE',lim:{pace:250,bounce:150}},
{id:'square',name:'SQUARE TURNERS',lim:{turn:90,swing:3}},
{id:'moon',name:'MOON CRICKET',lim:{gravity:15,air:0,power:200}},

{id:'butter',name:'BUTTER FINGERS',lim:{held:0,fielders:50,outfield:200}},

{id:'wickets',name:'WICKET MACHINE',lim:{wkt:500}},
{id:'immortal',name:'IMMORTAL',lim:{mywkt:0}}
];
CU.PRESETS=PRESETS;
var TAB={cur:'bowl'};
var SH={el:null,keys:null};
function close(){
var el=SH.el;
SH.el=null;
if(SH.keys){document.removeEventListener('keydown',SH.keys,true);SH.keys=null;}
if(!el)return;
el.classList.remove('is-in');
setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el);},180);
try{if(PUI.isOpen()&&PUI.current()==='hub')PUI.update(player());}catch(e){}
}
CU.close=close;
CU.isOpen=function(){return!!SH.el;};
function keep(lim,o){
var F=PF(),r=null;
if(o&&o.qa)return X().normalize(lim);
try{r=F&&typeof F.cheatSet==='function'?F.cheatSet(lim):null;}catch(e){r=null;}
return r||X().normalize(lim);
}
function presetLim(P){
var C=X(),n=C.defaults(),k;
for(k in P.lim)if(Object.prototype.hasOwnProperty.call(P.lim,k))n[k]=P.lim[k];
return C.normalize(n);
}
CU.presetLim=function(id){var P=PRESETS.filter(function(x){return x.id===id;})[0];return P?presetLim(P):null;};
function same(a,b){return X().LIMITS.every(function(L){return a[L.id]===b[L.id];});}

function chipSub(C,id,lv){
var t=C.label(id,lv.v);
return t==='NORMAL'||t==='ON'||t===lv.name?'':t;
}







var HOLD={first:400,every:90,fast:8};
CU.HOLD=HOLD;
function customBox(id,L,cu,onSet){
var C=X(),cur=L.def,rep=null;
var inp=h('input','chs-cu-n num',{type:'text',inputmode:cu.dp?'decimal':'numeric',enterkeyhint:'done',autocomplete:'off',spellcheck:'false',
maxlength:6,'data-fid':'chs-'+id+'-num','aria-label':L.name+': type a number from '+C.numText(id,cu.min)+' to '+C.numText(id,cu.max)});
var unit=h('span','chs-cu-u',{text:cu.unit,'aria-hidden':'true'});
function sideBtn(dir){
var b=h('button','chs-cu-b chs-cu-b--'+(dir>0?'up':'down'),{type:'button','data-fid':'chs-'+id+(dir>0?'-plus':'-minus'),
'aria-label':(dir>0?'More ':'Less ')+L.name.toLowerCase()},[h('span',null,{text:dir>0?'+':'\u2212'})]);
function nudge(big){
var nv=C.stepVal(id,cur,dir,big);
if(nv===cur)return false;
cur=nv;
onSet(nv,false);
return true;
}
function stop(keepIt){
if(!rep)return;
clearTimeout(rep.t);
var moved=rep.n>0;
rep=null;
b.classList.remove('is-held');
if(keepIt&&moved)onSet(cur,cur>=cu.max?'max':cur<=cu.min?'min':true);
}
b.addEventListener('pointerdown',function(ev){
if(ev.button>0)return;
ev.preventDefault();
ev.stopPropagation();
stop(true);
try{b.setPointerCapture(ev.pointerId);}catch(eP){}
sfx('ui_tap');
rep={n:0,t:0};
b.classList.add('is-held');
if(nudge(false)&&rep)rep.n++;
(function again(wait){
if(!rep)return;
rep.t=setTimeout(function(){
if(!rep)return;
if(nudge(rep.n>=HOLD.fast)&&rep){rep.n++;again(HOLD.every);}else stop(true);
},wait);
})(HOLD.first);
});
b.addEventListener('pointerup',function(ev){ev.stopPropagation();stop(true);});
b.addEventListener('pointercancel',function(){stop(true);});
b.addEventListener('lostpointercapture',function(){stop(true);});

b.addEventListener('click',function(ev){
ev.stopPropagation();
if(ev.detail!==0)return;
if(nudge(false))onSet(cur,cur>=cu.max?'max':cur<=cu.min?'min':true);
});
b.__stop=stop;
return b;
}
var minus=sideBtn(-1),plus=sideBtn(1);
function typed(){
var r=C.parse(id,inp.value);
if(!r.ok){inp.value=C.numText(id,cur);show(cur);return;}
var was=cur;
cur=r.v;
inp.value=C.numText(id,cur);
show(cur);
if(cur!==was||r.clamped)onSet(cur,r.clamped||true);
}
inp.addEventListener('focus',function(){val.classList.add('is-typing');try{inp.select();}catch(e){}});
inp.addEventListener('blur',function(){val.classList.remove('is-typing');});

function fit(){inp.style.width=(Math.max(2,String(inp.value).length)+0.9)+'ch';}
inp.addEventListener('input',fit);
inp.addEventListener('change',typed);
inp.addEventListener('keydown',function(ev){
ev.stopPropagation();
if(ev.key==='Enter'){ev.preventDefault();typed();try{inp.blur();}catch(e){}}
});
inp.addEventListener('click',function(ev){ev.stopPropagation();});
var val=h('label','chs-cu-val'+(cu.pre?' is-pre':''),null,cu.pre?[unit,inp]:[inp,unit]);
var rng=h('p','chs-cu-r',{text:C.numText(id,cu.min)+' to '+C.numText(id,cu.max)+(cu.unit==='KM/H'?' km/h':cu.pre?' times':cu.unit)+'. Tap the number to type one.'+(cu.limit?' '+cu.limit:'')});
var el=h('div','chs-cu',{'data-fid':'chs-'+id+'-custom'},[h('div','chs-cu-row',null,[minus,val,plus]),rng]);
function show(v){
cur=v;
if(document.activeElement!==inp)inp.value=C.numText(id,v);
fit();

minus.classList.toggle('is-end',v<=cu.min);minus.setAttribute('aria-disabled',v<=cu.min?'true':'false');
plus.classList.toggle('is-end',v>=cu.max);plus.setAttribute('aria-disabled',v>=cu.max?'true':'false');
}
return{el:el,show:show,input:inp};
}
CU._customBox=customBox;
function scopeText(sc,who){return sc==='world'?'EVERYONE':sc==='you'?'ONLY YOU':who==='all'?'YOU + AI':'YOU';}
CU.scopeText=scopeText;
function sheetBody(lim,who,o){
var C=X(),rows={},say=h('p','chs-say',{role:'status','aria-live':'polite'});
var SCOPE=C.SCOPE||{},BY={};
C.LIMITS.forEach(function(L){BY[L.id]=L;});
function said(t){setText(say,(o.from==='pause'?'From the next ball: ':'Kept: ')+t);}
function row(id){
var L=BY[id];
if(!L)return null;
var cu=C.custom?C.custom(id):null;
var tag=h('i','chs-scope chs-scope--'+(SCOPE[id]||'side'));
var chips=h('div','chs-lv',{role:'radiogroup','aria-label':L.name});
var line=h('p','chs-l');
var box=cu?customBox(id,L,cu,function(v,done){

lim[id]=v;
if(!done){paint();return;}
lim=keep(lim,o);
paintAll();
var lv=C.levelOf(id,lim[id]);
said(L.name.toLowerCase()+', '+(lv?(lv.def?'normal':lv.name.toLowerCase()):C.label(id,lim[id]).toLowerCase())+(done==='max'?' (the most there is)':done==='min'?' (the least there is)':'')+'.');
}):null;
var el=h('div','chs-row',{'data-lim':id},[h('div','chs-row-top',null,[h('span','chs-k',{text:L.name}),tag]),chips,box?box.el:null,line]);
var open=false,first=true;
function paint(){
var v=lim[id],ls=C.levels(id),cur=C.levelOf(id,v);

if(!cur&& !cu)ls=ls.concat([{v:v,name:C.label(id,v),say:L.line,def:false,own:true}]).sort(function(a,b){return a.v-b.v;});
while(chips.firstChild)chips.removeChild(chips.firstChild);
chips.setAttribute('data-n',String(ls.length+(cu?1:0)));

try{chips.classList.toggle('is-lt',document.documentElement.classList.contains('tc-lt'));}catch(eL){}
if(first){first=false;if(cu&& !cur)open=true;}
ls.forEach(function(lv){
var sub=lv.own?'YOURS':chipSub(C,id,lv),on=lv.v===v;
var b=h('button','chs-lvb'+(on?' is-on':'')+(lv.def?' is-def':'')+(lv.own?' is-own':''),{
type:'button',role:'radio','aria-checked':on?'true':'false','data-fid':'chs-'+id+'-'+String(lv.v).replace('.','_').replace('-','m'),
'aria-label':L.name+': '+lv.name+(sub?', '+sub:'')+'. '+lv.say},[h('b',null,{text:lv.name}),sub?h('small','num',{text:sub}):null]);
b.addEventListener('click',function(ev){
ev.stopPropagation();
if(lim[id]===lv.v)return;
sfx('ui_tap');
lim[id]=lv.v;
lim=keep(lim,o);
paintAll();
said(L.name.toLowerCase()+', '+(lv.def?'normal':lv.name.toLowerCase()+(sub?' ('+sub.toLowerCase()+')':''))+'.');
});
chips.appendChild(b);
});
if(cu){

var csub=cur?'':(cu.pre?'×'+C.numText(id,v):C.numText(id,v)+(cu.unit==='KM/H'?' KM/H':cu.unit));
var cb=h('button','chs-lvb chs-lvb--cu'+(!cur?' is-on':'')+(open?' is-open':''),{
type:'button',role:'radio','aria-checked': !cur?'true':'false','aria-expanded':open?'true':'false','data-fid':'chs-'+id+'-cu',
'aria-label':L.name+': custom'+(csub?', '+C.label(id,v):'')+'. '+(open?'Hide':'Show')+' the number to set it exactly.'},
[h('b',null,{text:'CUSTOM'}),csub?h('small','num',{text:csub}):null]);
cb.addEventListener('click',function(ev){
ev.stopPropagation();
sfx('ui_tap');
open= !open;
paint();
if(open)try{box.el.scrollIntoView({block:'nearest'});}catch(eS){}
});
chips.appendChild(cb);
box.el.hidden= !open;
box.show(v);
}
setText(line,cur?cur.say:L.line);
setText(tag,scopeText(SCOPE[id]||'side',who));
el.classList.toggle('is-on',v!==L.def);
}
el.__paint=paint;
rows[id]=el;
paint();
return el;
}

var groups=C.GROUPS||[{id:'all',name:'CHEATS',ids:C.LIMITS.map(function(L){return L.id;})}];
if(o.tab)TAB.cur=o.tab;
if(!groups.some(function(g){return g.id===TAB.cur;}))TAB.cur=groups[0].id;
var tabBtns={},panels={};
var tabs=h('div','chs-tabs',{role:'tablist','aria-label':'Kinds of cheat'},groups.map(function(g){
var n=h('i','chs-tab-n num',{'aria-hidden':'true'});
var b=h('button','chs-tab',{type:'button',role:'tab','data-tab':g.id,'data-fid':'chs-tab-'+g.id},[h('span',null,{text:g.name}),n]);
b.__n=n;
b.addEventListener('click',function(ev){ev.stopPropagation();if(TAB.cur===g.id)return;sfx('ui_tap');TAB.cur=g.id;paintTabs(true);});
tabBtns[g.id]=b;
return b;
}));
var list=h('div','chs-rows',{'data-scroll':'chs-rows'},groups.map(function(g){
var pn=h('div','chs-panel',{role:'tabpanel','data-panel':g.id,'aria-label':g.name},g.ids.map(row));
panels[g.id]=pn;
return pn;
}));
function paintTabs(moved){
groups.forEach(function(g){
var on=g.id===TAB.cur,k=g.ids.filter(function(id){return BY[id]&&lim[id]!==BY[id].def;}).length;
tabBtns[g.id].classList.toggle('is-on',on);
tabBtns[g.id].setAttribute('aria-selected',on?'true':'false');
setText(tabBtns[g.id].__n,k?String(k):'');
tabBtns[g.id].__n.hidden= !k;
tabBtns[g.id].setAttribute('aria-label',g.name+(k?', '+k+' on':''));
panels[g.id].hidden= !on;
});
if(moved)try{list.scrollTop=0;}catch(e){}
}

var pBtns=[];
function preset(P){
var b=h('button','chs-set'+(P.top?' chs-set--top':' chs-set--more'),{type:'button','data-fid':'chs-set-'+P.id,'aria-pressed':'false',
'aria-label':P.name+(P.line?'. '+P.line:'')},P.top?[h('b',null,{text:P.name}),h('small',null,{text:P.line})]:[h('b',null,{text:P.name})]);
b.addEventListener('click',function(ev){
ev.stopPropagation();
sfx('ui_tap');
lim=keep(presetLim(P),o);
paintAll();
setText(say,P.id==='normal'?'Every cheat is off again.':P.name+': on.');
});
b.__P=P;
pBtns.push(b);
return b;
}
var presets=h('div','chs-presets',{role:'group','aria-label':'One-tap sets'},PRESETS.filter(function(P){return P.top;}).map(preset));
var more=h('div','chs-more',{role:'group','aria-label':'More sets'},[h('b','chs-more-h',{text:'MORE SETS'})].concat(PRESETS.filter(function(P){return!P.top;}).map(preset)));
function paintSets(){pBtns.forEach(function(b){var on=same(lim,presetLim(b.__P));b.classList.toggle('is-on',on);b.setAttribute('aria-pressed',on?'true':'false');});}
function paintAll(){C.LIMITS.forEach(function(L){if(rows[L.id])rows[L.id].__paint();});paintTabs(false);paintSets();}
var whoEl=whoBox({who:who,fid:'chs-who',onPick:function(w){
who=w;
if(!o.qa){
var p=player();
try{if(p&&C.setWho){C.setWho(p,w);lim=keep(lim,o);}}catch(e){}
}
paintAll();
setText(say,(o.from==='pause'?'From the next ball: ':'Kept: ')+(w==='all'?'every player gets the cheats.':'only you get the cheats.'));
}});
paintTabs(false);paintSets();
var done=btn('btn-primary btn-block chs-done',[h('span',null,{text:o.from==='pause'?'BACK TO THE MATCH':'DONE'})],function(){close();},{fid:'chs-done',back:true});
done.setAttribute('data-primary','');



return h('div','chs-card',{role:'dialog','aria-modal':'true','aria-label':'Cheats'},[
h('div','chs-body',{'data-scroll':'chs-body'},[
h('div','chs-side',null,[
h('div','chs-head',null,[icon('bolt','chs-head-ic'),h('h2','chs-title',{text:'CHEATS'}),CU.chip('chs-chip--head')]),
whoEl,
h('b','chs-sets-h',{text:'ONE TAP'}),
presets,
more
]),
h('div','chs-main',null,[tabs,list])
]),
h('div','chs-foot',null,[say,h('p','chs-fair',{text:C.NOTE_FAIR}),done])
]);
}

CU.sheet=function(o){
o=o||{};
var C=X(),p=o.p||player();
if(!C||(!o.qa&& !C.isCheat(p)))return null;
if(SH.el)close();
var lim=C.normalize(o.lim||(p&&p.cheat?p.cheat.lim:null));
var who=o.who==='all'||o.who==='me'?o.who:C.whoOf?C.whoOf(p):'me';
var el=h('div','chs-ov'+(o.from==='pause'?' is-pause':''),{'data-fid':'chs-sheet'},sheetBody(lim,who,o));
el.addEventListener('click',function(ev){if(ev.target===el)close();});
document.body.appendChild(el);
SH.el=el;
SH.keys=function(ev){if(ev.key==='Escape'){ev.stopPropagation();ev.preventDefault();close();}};
document.addEventListener('keydown',SH.keys,true);
void el.offsetWidth;
el.classList.add('is-in');
sfx('ui_tap');
return el;
};


function dots(n,need){
var out=[];
for(var i=0;i<need;i++)out.push(h('i','chs-dot'+(i<n?' is-on':''),{'aria-hidden':'true'}));
return h('span','chs-dots',{role:'img','aria-label':n+' of '+need+' adverts watched'},out);
}
function offerFull(){
var SU=TC.StoreUI;
if(SU&&typeof SU.shop==='function'){K.closeModal(true);SU.shop({context:'tickets',focus:'full'});return;}
K.toast({text:'The Full Game is in the app\'s shop.',kind:'info'});
}



function adSay(why){
if(why==='offline'||why==='none'||why==='loading')return'No advert is ready right now. Try again in a minute.';
if(!why||why==='skipped')return'The advert stopped early. It didn\'t count.';
var SU=TC.StoreUI,k=SU&&SU.kit;
try{if(k&&typeof k.adAfter==='function')return k.adAfter(why);}catch(e){}
return why==='gap'?'Another advert in a moment. Never two in a row.':'That did not work. Try again.';
}
CU._adSay=adSay;
CU.unlock=function(then,qa){
var C=X();
if(!C)return null;
var g=qa&&typeof qa.n==='number'?{ok:qa.n>=C.NEED,owned:false,n:qa.n,need:C.NEED}:C.gate();
if(g.ok&& !qa){if(then)then();return null;}
var say=h('p','chs-say',{role:'status','aria-live':'polite'});
var meter=h('div','chs-unl-meter',null,[dots(g.n,g.need),h('b','num',{text:g.n+' OF '+g.need})]);
var busy=false;
var watch=btn('btn-primary btn-block chs-watch',[icon('play'),h('span',null,{text:'WATCH AN ADVERT'})],function(){
if(busy||qa)return;
busy=true;
watch.classList.add('is-busy');
var pr=C.watch();
if(!pr||typeof pr.then!=='function'){busy=false;watch.classList.remove('is-busy');setText(say,'Adverts come with the Android app.');return;}
pr.then(function(r){
busy=false;watch.classList.remove('is-busy');
if(r&&r.ok){K.closeModal(true);K.toast({text:'Cheat career unlocked. Pick it and carry on.',kind:'info'});if(then)then();return;}
if(r&&r.rewarded){K.closeModal(true);CU.unlock(then);return;}
setText(say,adSay(r&&r.why));
},function(){busy=false;watch.classList.remove('is-busy');setText(say,'That did not work. Try again.');});
},{fid:'chs-watch',label:'Watch advert '+Math.min(g.need,g.n+1)+' of '+g.need});
watch.setAttribute('data-primary','');
var box=h('div','chs-unl',null,[
h('h3','pui-celebs-t',{text:'CHEAT CAREER'}),
h('p','sec-note',{text:'A career with silly physics: bowling at up to 1000 km/h, balls that turn square, shots at ten times the power, moon gravity.'}),
h('ul','chs-unl-list',null,[
h('li',null,[h('b',null,{text:'THE CHEATS'}),h('span',null,{text:'Pace, swing, seam, turn, bounce, power, gravity, air, ball and bat size, and more. Pick a level or type your own number.'})]),
h('li',null,[h('b',null,{text:'YOU OR BOTH'}),h('span',null,{text:'Keep the cheats for yourself. Or give every player the same ones.'})]),
h('li',null,[h('b',null,{text:'ANY TIME'}),h('span',null,{text:'Change them from the hub or the pause menu.'})]),
h('li',null,[h('b',null,{text:'A JOKE KIT'}),h('span',null,{text:'The CHEATER helmet and stumps.'})]),
h('li',null,[h('b',null,{text:'COUNTS FOR NOTHING'}),h('span',null,{text:'No records, achievements, leaderboards or daily missions. Match tickets as normal.'})])
]),
h('p','chs-unl-how',{text:'Watch '+g.need+' adverts to unlock it. Free with the Full Game.'}),
meter,say,
h('div','chs-unl-btns',null,[
watch,


qa|| !TC.AdSkip?null:TC.AdSkip.rewarded('cheat',undefined,function(){
var g2=C.gate();
K.closeModal(true);
if(g2.ok){K.toast({text:'Cheat career unlocked. Pick it and carry on.',kind:'info'});if(then)then();return;}
CU.unlock(then);
},{cls:'btn-block chs-skip',fid:'chs-skip'}),
btn('btn-secondary btn-block chs-full',[h('span',null,{text:'GET THE FULL GAME'})],function(){offerFull();},{fid:'chs-full'}),
btn('btn-ghost btn-block chs-no',[h('span',null,{text:'NOT NOW'})],function(){K.closeModal();},{fid:'chs-no',back:true})
])
]);
return K.openModal(box,{cls:'pui-modal-card--cheat',label:'Cheat career'});
};


CU._qa=function(state){
if(RELEASE&& !window.__oa)return'SKIP: never in a release build';
var C=X();
if(!C)return'SKIP: no TC.Cheat';
if(state==='sheet'||state==='sheet-pause')return CU.sheet({qa:true,from:state==='sheet-pause'?'pause':'hub',lim:C.defaults()})?'ok':'SKIP';
if(state==='sheet-wild')return CU.sheet({qa:true,from:'pause',lim:{pace:250,turn:90,power:300,gravity:15,ball:250,bat:200}})?'ok':'SKIP';

if(state==='sheet-all')return CU.sheet({qa:true,from:'hub',who:'all',tab:'bowl',lim:{pace:185,swing:4,turn:60,wkt:200}})?'ok':'SKIP';
var tm= /^sheet-tab-(bowl|bat|field|world)$/.exec(state||'');
if(tm)return CU.sheet({qa:true,from:'pause',who:'me',tab:tm[1],lim:{power:300,perfect:200,keepers:1,gravity:15,umpire:1,held:0}})?'ok':'SKIP';


var cm= /^sheet-custom-(pace|turn|bat|world|typing)$/.exec(state||'');
if(cm){
var cl={pace:{pace:1000,swing:20},typing:{pace:1000},turn:{turn:75,seam:12.5,bounce:400},bat:{power:1000,bat:350,perfect:40},world:{gravity:10,air:275,ball:480}}[cm[1]];
var el=CU.sheet({qa:true,from:'hub',who:cm[1]==='pace'?'all':'me',tab:cm[1]==='bat'?'bat':cm[1]==='world'?'world':'bowl',lim:cl});
if(!el)return'SKIP';
var first={pace:'pace',typing:'pace',turn:'turn',bat:'power',world:'gravity'}[cm[1]];
var box=el.querySelector('[data-fid="chs-'+first+'-custom"]');
try{if(box)box.scrollIntoView({block:'center'});}catch(e){}
if(cm[1]==='typing'){var inp=el.querySelector('[data-fid="chs-pace-num"]');if(inp){inp.focus();inp.parentNode.classList.add('is-typing');inp.value='750';try{inp.dispatchEvent(new Event('input'));}catch(e2){}}}
return'ok';
}
if(state==='unlock'||state==='unlock-2'){CU.unlock(null,{n:state==='unlock'?0:2});return'ok';}
return'SKIP: unknown state';
};
})(window.TC=window.TC||{});
