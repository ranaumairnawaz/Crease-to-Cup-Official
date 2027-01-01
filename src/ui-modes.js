


































(function(TC){
'use strict';
var MU=TC.ModesUI={};
var U=TC.Util||{},C=TC.Config||{};
function M(){return TC.Modes||null;}
var S={inited:false,root:null,layer:null,screens:null,hudEl:null,coachEl:null,toastEl:null,boEl:null,screen:null,data:null,el:null,
toastT:0,confirm:null,tournFrom:'title',cupFrom:'tournaments'};


function clamp(v,a,b){return v<a?a:v>b?b:v;}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function upper(s){return s===null||s===undefined?'':String(s).toUpperCase();}


function styleText(b){
var st=b&&b.style,left= !!b&&b.arm==='L';
if(left&&st==='offspin')return'LEFT-ARM ORTHODOX';
if(left&&st==='legspin')return'LEFT-ARM WRIST SPIN';
return upper(st==='offspin'?'off-spin':st==='legspin'?'leg-spin':st||'')+(left?' · LEFT ARM':'');
}

function glued(s){return String(s===null||s===undefined?'':s).replace(/ · /g,'\u00a0· ');}

function nbStars(s){return String(s).replace(/ /g,'\u00a0');}


function nameEl(tag,cls,name){
var K=TC.ProUI&&TC.ProUI.kit;
if(K&&typeof K.nameEl==='function')return K.nameEl(tag,cls,name);
var t=name===null||name===undefined?'':String(name),el=h(tag,'tc-name'+(cls?' '+cls:''),{text:t});
el.style.setProperty('--n',String(Math.max(6,t.length)));
return el;
}
function fitName(cls,name){return h('span','tc-fit'+(cls?' '+cls:''),null,nameEl('span',null,name));}

function marks(t){return String(t===null||t===undefined?'':t).replace(/ · /g,'\u00a0· ').replace(/(\S) × (\S)/g,'$1\u00a0×\u00a0$2');}


function keepNums(t){return marks(t).replace(/(\d) (?=\S)|([^\s·]) (?=\d)/g,function(m,a,b){return(a||b)+'\u00a0';}).replace(/(\d)\u2013(\d)/g,'$1\u2060\u2013\u2060$2');}
function fmtInt(n){n=Math.round(num(n,0));return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,',');}
function later(fn,ms){return window.setTimeout(function(){try{fn();}catch(e){warn(e);}},ms||0);}
function warn(e){try{if(window.console)console.warn('[TC.ModesUI]',e);}catch(x){}}
function sfx(name,o){try{if(TC.Audio&&TC.Audio.play&&(!TC.Audio.has||TC.Audio.has(name)))TC.Audio.play(name,o||{});}catch(e){}}
function reduced(){try{return TC.UI&&TC.UI.reducedMotion?TC.UI.reducedMotion():false;}catch(e){return false;}}
function h(tag,cls,attrs,kids){
var el=document.createElement(tag);
if(cls)el.className=cls;
if(attrs){
for(var k in attrs){
if(!Object.prototype.hasOwnProperty.call(attrs,k)||attrs[k]===null||attrs[k]===undefined)continue;
if(k==='text')el.textContent=attrs[k];
else if(k==='html')el.innerHTML=attrs[k];
else el.setAttribute(k,attrs[k]);
}
}
append(el,kids);
return el;
}
function append(el,kids){
if(kids===null||kids===undefined)return el;
if(!Array.isArray(kids))kids=[kids];
kids.forEach(function(k){if(k===null||k===undefined||k===false)return;el.appendChild(typeof k==='string'||typeof k==='number'?document.createTextNode(String(k)):k);});
return el;
}
function tap(el,fn,sound){
el.addEventListener('click',function(ev){ev.stopPropagation();if(sound!==false)sfx(sound||'ui_tap');fn(ev);});
return el;
}
function btn(cls,label,fn,o){
o=o||{};
var b=h('button','btn '+(cls||''),{type:'button','aria-label':o.label||null},label);
if(o.primary)b.setAttribute('data-primary','');
return tap(b,fn,o.sound);
}
var SV=' fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"';
var ICONS={
back:'<path d="M15 5l-7 7 7 7"'+SV+' stroke-width="3"/>',
play:'<path d="M8 5.5v13l10.5-6.5z"/>',
next:'<path d="M9 5l7 7-7 7"'+SV+' stroke-width="3"/>',
six:'<circle cx="12" cy="12" r="8.2"'+SV+' stroke-width="2.2"/><path d="M7 9.5c2 1.6 2 3.4 0 5M17 9.5c-2 1.6-2 3.4 0 5"'+SV+' stroke-width="1.6"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3"'+SV+' stroke-width="2"/>',
superover:'<path d="M12 3l2.4 5.6 6.1.5-4.6 4 1.4 6-5.3-3.2-5.3 3.2 1.4-6-4.6-4 6.1-.5z"/>',
clock:'<circle cx="12" cy="13" r="8"'+SV+' stroke-width="2.4"/><path d="M12 8.5V13l3 2.2M9.5 2.5h5"'+SV+' stroke-width="2.4"/>',
stumps:'<path d="M7 5v15M12 4v16M17 5v15"'+SV+' stroke-width="2.6"/><path d="M6 4.6h5.5M12.5 4.6H18"'+SV+' stroke-width="2.2"/>',
trophy:'<path d="M7.5 4h9v4.5a4.5 4.5 0 01-9 0z"/><path d="M7.5 6H4.5a3 3 0 003 4M16.5 6h3a3 3 0 01-3 4"'+SV+' stroke-width="2"/><path d="M12 13v4M8.5 20h7"'+SV+' stroke-width="2.6"/>',
nets:'<path d="M4 20V7l8-4 8 4v13"'+SV+' stroke-width="2.2"/><path d="M4 11h16M4 15h16M9 5v15M15 5v15"'+SV+' stroke-width="1.4"/>',
phone:'<rect x="6.5" y="2.5" width="11" height="19" rx="2.4"'+SV+' stroke-width="2.2"/><path d="M10.5 18.2h3"'+SV+' stroke-width="2.2"/>',
sliders:'<path d="M5 4v16M12 4v16M19 4v16"'+SV+' stroke-width="2.2"/><circle cx="5" cy="15" r="2.4"/><circle cx="12" cy="8" r="2.4"/><circle cx="19" cy="13" r="2.4"/>',
chase:'<path d="M4 18l5-6 4 3 7-9"'+SV+' stroke-width="2.6"/><path d="M15 6h5v5"'+SV+' stroke-width="2.6"/>',
share:'<circle cx="6" cy="12" r="2.6"/><circle cx="17.5" cy="5.5" r="2.6"/><circle cx="17.5" cy="18.5" r="2.6"/><path d="M8.3 10.8l7-4M8.3 13.2l7 4"'+SV+' stroke-width="2"/>',
replay:'<path d="M5 12a7 7 0 1 0 2.2-5.1"'+SV+' stroke-width="2.6"/><path d="M5 4.5V9h4.5"'+SV+' stroke-width="2.6"/>',
film:'<rect x="3.5" y="5.5" width="17" height="13" rx="2"'+SV+' stroke-width="2.2"/><path d="M10 9.5l4.5 2.5-4.5 2.5z"/>',
home:'<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"'+SV+' stroke-width="2.2"/>',
star:'<path d="M12 3.2l2.6 5.6 6.1.6-4.6 4.1 1.3 6-5.4-3.1-5.4 3.1 1.3-6-4.6-4.1 6.1-.6z"/>',
lock:'<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 017 0v2.5"'+SV+' stroke-width="2.4"/>',
check:'<path d="M5 12.5l4.5 4.5L19 7.5"'+SV+' stroke-width="3.2"/>',
close:'<path d="M6 6l12 12M18 6L6 18"'+SV+' stroke-width="3"/>',
minus:'<path d="M6 12h12"'+SV+' stroke-width="3"/>',
plus:'<path d="M6 12h12M12 6v12"'+SV+' stroke-width="3"/>',
info:'<circle cx="12" cy="12" r="8.6"'+SV+' stroke-width="2.4"/><path d="M12 11v6"'+SV+' stroke-width="2.8"/><circle cx="12" cy="7.4" r="1.6"/>',
bat:'<path d="M14.5 3.5l6 6-9 9-3.6-.6-.6-3.6z"/><path d="M7.5 16.5L3.5 20.5"'+SV+' stroke-width="2.6"/>',

batball:'<path d="M13.5 3l5.5 5.5-8.4 8.4-3.3-.6-.6-3.3z"/><path d="M6.9 16.1L3 20"'+SV+' stroke-width="2.6"/><circle cx="18.2" cy="17.8" r="2.9"/>',
ball:'<circle cx="12" cy="12" r="8"/><path d="M8.5 5.2c2 2.6 2 11 0 13.6M15.5 5.2c-2 2.6-2 11 0 13.6"'+SV+' stroke="#0E1210" stroke-width="1.2" opacity=".5"/>',
code:'<rect x="2.5" y="6" width="19" height="12" rx="2.4"'+SV+' stroke-width="2.2"/><path d="M6.5 14.5h2.4M10.8 14.5h2.4M15.1 14.5h2.4"'+SV+' stroke-width="2.4"/>',


fence:'<path d="M5 20.5V8.5l2-2.5 2 2.5v12M11 20.5V8.5l2-2.5 2 2.5v12M17 20.5V8.5l2-2.5 2 2.5v12"'+SV+' stroke-width="2"/><path d="M3 11.5h18M3 16.5h18"'+SV+' stroke-width="2"/>',
door:'<path d="M6.5 20.5V3.5h11v17"'+SV+' stroke-width="2.2"/><path d="M6.5 3.5l6.5 2.2v16l-6.5-1.2z"/><circle cx="11.2" cy="13" r="1.1" fill="#0E1210"/><path d="M3 20.5h18"'+SV+' stroke-width="2.2"/>',
day:'<rect x="3.5" y="5" width="17" height="15.5" rx="2.4"'+SV+' stroke-width="2.2"/><path d="M3.5 9.8h17M8 3v4M16 3v4"'+SV+' stroke-width="2.2"/><circle cx="12" cy="15" r="2.6"/>'
};
function svg(name,cls){return h('span','ic md-ic '+(cls||''),{'aria-hidden':'true',html:'<svg viewBox="0 0 24 24" fill="currentColor">'+(ICONS[name]||ICONS.ball)+'</svg>'});}
function flag(code,w){
var F=TC.Flags;
if(!code|| !F||typeof F.el!=='function'||(F.has&& !F.has(code)))return null;
try{var el=F.el(code,{w:w||24,h:Math.round((w||24)*2/3),rounded:2});el.classList.add('md-flag');return el;}catch(e){return null;}
}
function cupBadge(code,w){
var PS=TC.PlaySides;
var isLg=false;
if(TC.Emblems&&typeof TC.Emblems.team==='function'){
try{return TC.Emblems.team(code,w||28);}catch(e){}
}
try{isLg=!!(PS&&typeof PS.teamMeta==='function'&&((typeof PS.isLeagueTeam==='function'&&PS.isLeagueTeam(code))||(typeof PS.isHundred==='function'&&PS.isHundred(code))));}catch(e){}
if(isLg){
var tm=PS.teamMeta(code);
if(tm){
var sz=w||24,fs=Math.max(8,Math.round(sz*(tm.abbr&&tm.abbr.length>3?0.27:0.34)));
var sh=(tm.kit&&tm.kit.shirt)||'#1E3563',ac=(tm.kit&&tm.kit.accent)||'#C8F03C';
var txt=String(tm.abbr||tm.code||'').replace(/ W$/,'').slice(0,4);
return h('span','md-lg-badge',{'aria-hidden':'true',style:'width:'+sz+'px;height:'+Math.round(sz*0.72)+'px;background:'+sh+';border-color:'+ac+';font-size:'+fs+'px'},txt);
}
}
return flag(code,w);
}
function cupLogoNode(code,size){
size=size||56;
var PS=TC.PlaySides;
var isLg=false;
try{isLg=!!(PS&&typeof PS.teamMeta==='function'&&((typeof PS.isLeagueTeam==='function'&&PS.isLeagueTeam(code))||(typeof PS.isHundred==='function'&&PS.isHundred(code))));}catch(e){}
var wrap=h('div','rc-cup-logo',{style:'width:'+size+'px;height:'+size+'px'});
var LP=TC.LogoPack;
if(LP&&typeof LP.on==='function'&&LP.on()&&typeof LP.nodeFor==='function'){
try{
var lmeta=isLg?PS.teamMeta(code):null;
var ln=LP.nodeFor(lmeta?{name:lmeta.name,id:lmeta.abbr||lmeta.code,short:lmeta.short||lmeta.abbr,kit:lmeta.kit||{}}:{id:code,code:code},size,code);
if(ln){wrap.appendChild(ln);return wrap;}
}catch(e){}
}
if(TC.Emblems&&typeof TC.Emblems.team==='function'){
try{
var emObj=isLg&&PS.teamMeta?PS.teamMeta(code):code;
wrap.classList.add('rc-cup-logo--emb');
wrap.appendChild(TC.Emblems.team(emObj||code,size));
return wrap;
}catch(e){}
}
if(isLg){
var tm=PS.teamMeta(code);
if(tm){
var k=tm.kit||{};
var sh=k.shirt||'#182438',ac=k.accent||'#f25c19';
var txt=String(tm.abbr||tm.code||'XI').replace(/ W$/,'').slice(0,4);
wrap.classList.add('rc-cup-logo--shield');
wrap.style.setProperty('--sh',sh);
wrap.style.setProperty('--ac',ac);
wrap.appendChild(h('span','rc-cup-logo-txt',{text:txt}));
return wrap;
}
}
var F=TC.Flags;
if(F&&typeof F.el==='function'&&(!F.has||F.has(code))){
try{
var fw=Math.round(size*1.04),fh=Math.round(fw*2/3);
var fe=F.el(code,{w:fw,h:fh,rounded:4});
if(fe){wrap.classList.add('rc-cup-logo--flag');wrap.appendChild(fe);return wrap;}
}catch(e){}
}
var f=flag(code,size);
if(f){wrap.classList.add('rc-cup-logo--flag');wrap.appendChild(f);return wrap;}
wrap.classList.add('rc-cup-logo--shield');
wrap.style.setProperty('--sh','#1e3563');
wrap.style.setProperty('--ac','#18b5c8');
wrap.appendChild(h('span','rc-cup-logo-txt',{text:String(code||'XI').slice(0,4)}));
return wrap;
}
function cupAbbr(code){
var m=M();
if(m&&typeof m.teamAbbr==='function')return m.teamAbbr(code);
return code;
}
function teams(){
var D=TC.Data,out=[];
if(!D)return out;
(D.TEAMS||[]).forEach(function(t){out.push({id:t.id,name:t.name,short:t.short||t.name,kit:t.kit||{},intl:false});});
try{(D.nationalTeams?D.nationalTeams():[]).forEach(function(t){out.push({id:t.id,name:t.name,short:t.short||t.name,kit:t.kit||{},intl:true,code:t.nation||t.id});});}catch(e){}

try{(D.womenTeams?D.womenTeams():[]).forEach(function(t){out.push({id:t.id,name:t.name,short:t.short||t.name,kit:t.kit||{},intl:true,women:true,code:t.nation});});}catch(e){}
return out;
}
function hasWomen(){try{return!!(TC.Data&&TC.Data.womenTeams&&TC.Data.womenTeams().length);}catch(e){return false;}}
function isW(id){var t=teamById(id);return!!(t&&t.women);}
function teamById(id){var l=teams();for(var i=0;i<l.length;i++)if(l[i].id===id)return l[i];return null;}
function badge(t,w){
if(!t)return h('span','md-badge');
if(TC.Emblems&&typeof TC.Emblems.team==='function'){
try{
var sz=w||28;
var elE=h('span','md-badge md-badge--emb',{'aria-hidden':'true',style:'width:'+sz+'px;height:'+sz+'px'});
elE.appendChild(TC.Emblems.team(t,sz));
return elE;
}catch(e){}
}
var f=t.intl?flag(t.code||t.id,w||24):null;
if(f)return f;
var k=t.kit||{},C=TC.Crests,node=null;

if(C&&typeof C.node==='function'){try{node=C.node({name:t.name,code:t.id,kit:k},'sm');}catch(e){node=null;}}
if(node){var el=h('span','md-badge md-badge--crest',{'aria-hidden':'true'});el.appendChild(node);return el;}
return h('span','md-badge',{'aria-hidden':'true',style:'background:'+(k.shirt||'#1E3563')+';border-color:'+(k.accent||'#C8F03C')},h('b',null,{text:String(t.short||t.id).slice(0,1)}));
}

function diffs(){return TC.Diff.items();}


function init(){
if(S.inited&&S.layer&&document.body.contains(S.layer))return;
S.inited=true;
S.root=document.getElementById('ui-root')||document.body;
S.layer=h('div','tc-ui md',{'data-md':''});
S.hudEl=h('div','md-hud',{'aria-live':'polite',hidden:''});
S.coachEl=h('div','md-coach',{'aria-live':'polite',hidden:''});
S.boEl=h('div','md-bo',{hidden:''});
S.screens=h('div','md-screens');
S.toastEl=h('div','md-toast',{role:'status','aria-live':'polite'});
S.popEl=h('div','md-pop',{'aria-live':'polite',hidden:''});
append(S.layer,[S.hudEl,S.popEl,S.coachEl,S.boEl,S.screens,S.toastEl]);
S.root.appendChild(S.layer);

try{if(TC.HStrip&&TC.HStrip.host)TC.HStrip.host(S.screens);}catch(eH){}
window.addEventListener('resize',function(){if(S.hudOn)placeHud();});


try{if(TC.ProUI&&typeof TC.ProUI.keepScroll==='function')TC.ProUI.keepScroll(S.layer);}catch(e){}
S.land=(window.innerWidth||0)>(window.innerHeight||0);
window.addEventListener('resize',function(){
var land=(window.innerWidth||0)>(window.innerHeight||0);
if(land===S.land)return;
S.land=land;
if(S.popEl&& !S.popEl.hidden){window.clearTimeout(S.popT);S.popEl.classList.remove('is-in');S.popEl.hidden=true;}
});
}
MU.isOpen=function(){return!!S.screen;};
MU.current=function(){return S.screen;};


var BUILDERS={};
function show(name,data){
init();
var b=BUILDERS[name];
if(!b){warn('unknown screen '+name);return;}
closeConfirm();
var old=S.el,oldName=S.screen,oldData=S.data;
S.screen=name;S.data=data||{};
var el;

try{el=b(S.data);}catch(e){warn(e);S.screen=old?oldName:null;S.data=old?oldData:null;return;}

if(/_result$|^cup_post$|^cup_end$/.test(name))achInto(el,S.data);

if(/_result$|^cup_post$/.test(name)&& !/^(nets|practise|bowlout|pnp|qm)_result$/.test(name)&&name!=='gully_result')practInto(el,name,S.data);
el.classList.add('tc-screen','md-screen','md-screen--'+name);
el.setAttribute('data-nav',S.navDir||'fwd');
S.navDir='fwd';
S.screens.appendChild(el);
S.el=el;

if(S.toastOn&&Date.now()-(S.toastAt||0)>300){window.clearTimeout(S.toastT);S.toastEl.classList.remove('is-in');S.toastOn=false;}
try{if(TC.UI&&TC.UI.currentScreen&&TC.UI.currentScreen()!=='none'&&TC.UI.currentScreen()!=='loading')TC.UI.showScreen('none');}catch(e2){}
try{TC.UI.calmIn(el);}catch(eC){}
void el.offsetWidth;
el.classList.add('is-in');
if(old)leave(old);
if(typeof el.__mounted==='function'){try{el.__mounted();}catch(e3){warn(e3);}}
var primary=el.querySelector('[data-primary]');
if(primary&&TC.UI&&TC.UI.getInputMode&&TC.UI.getInputMode()==='keys'){try{primary.focus({preventScroll:true});}catch(e4){}}
else if(TC.A11y&&typeof TC.A11y.screen==='function'){try{TC.A11y.screen(el);}catch(e5){}}
}
function achInto(el,d){
var line=null;
try{line=TC.UI&&typeof TC.UI.achLine==='function'?TC.UI.achLine(d):null;}catch(e){line=null;}
var body=line?el.querySelector('.md-body'):null;
if(!body)return;
line.classList.add('md-achline');
body.insertBefore(line,body.firstChild?body.firstChild.nextSibling:null);
}
function practInto(el,name,d){
var m=M(),b=m&&typeof m.practiseFor==='function'?m.practiseFor({run:true}):null;
var body=b?el.querySelector('.md-body'):null;
if(!body)return;
var card=MU.practiseCard({ball:b,source:b.source,hide:function(){hideAll();},back:function(){S.navDir='back';show(name,d);}});
if(!card)return;

var stats=null;
for(var n=body.firstChild;n&& !stats;n=n.nextSibling)if(n.classList&&n.classList.contains('md-stats'))stats=n;
body.insertBefore(card,stats?stats.nextSibling:null);
}







MU.practiseCard=function(o){
var m=M(),b=o&&o.ball;
if(!b|| !m||typeof m.practiseStart!=='function')return null;
var ds=m.practise&&m.practise.describe?m.practise.describe(b):null;
var why=b.why||(ds?ds.text:'');
var go=btn('btn-secondary btn-sm tc-prac-go',[svg('nets'),h('span',null,{text:'PRACTISE THIS BALL'})],function(){
if(typeof o.hide==='function'){try{o.hide();}catch(e){warn(e);}}
var ok=false;
try{ok=m.practiseStart({source:o.source||b.source,back:o.back});}catch(e2){warn(e2);ok=false;}
if(!ok&&typeof o.back==='function')o.back();
},{label:'Practise this ball: the same delivery, three times in the nets'});
go.setAttribute('data-fid','practise-ball');
return h('div','tc-prac'+(o.cls?' '+o.cls:''),{role:'group','aria-label':'The ball that got you'},[
h('div','tc-prac-txt',null,[h('small','tc-prac-k',{text:'THE BALL THAT GOT YOU'}),why?h('span','tc-prac-why',{text:why}):null]),
go
]);
};
function leave(el){
el.classList.remove('is-in');
el.classList.add('is-leaving');
if(typeof el.__unmount==='function'){try{el.__unmount();}catch(e){warn(e);}}
later(function(){
try{var KG=TC.ProUI&&TC.ProUI.kit;if(KG&&KG.dispose)KG.dispose(el);}catch(eD){}
if(el.parentNode)el.parentNode.removeChild(el);
},reduced()?0:220);
}
function hideAll(){
closeConfirm();
if(S.el)leave(S.el);
S.el=null;S.screen=null;S.data=null;
if(S.toastOn&&Date.now()-(S.toastAt||0)>300){window.clearTimeout(S.toastT);S.toastEl.classList.remove('is-in');S.toastOn=false;}
}
MU.show=show;
MU.hideAll=hideAll;


var XS={};
MU.addScreen=function(name,fn,sample){
if(typeof fn!=='function'||BUILDERS[name])return false;
BUILDERS[name]=function(d){return fn(d,{h:h,tap:tap,btn:btn,svg:svg,panel:panel,statGrid:statGrid,recEls:recEls,recShareBtn:recShareBtn,
shareCardEl:shareCardEl,resultFoot:resultFoot,hlBtn:hlBtn,chipRow:chipRow,fmtInt:fmtInt});};
if(typeof sample==='function')XS[name]=sample;
return true;
};
function goHub(){S.navDir='back';show('hub',{});}

MU.back=function(){
if(S.confirm){if(!S.confirm.__modal)closeConfirm();return true;}
var s=S.screen,d=S.data||{};
sfx('ui_back');
if(!s)return false;
if(s==='hub'){hideAll();try{TC.Game.quitToMenu();}catch(e){}return true;}
if(s==='tournaments'){
if(S.tournFrom==='hub'){goHub();return true;}
hideAll();try{TC.Game.quitToMenu();}catch(e){}return true;
}
if(s==='short_games'||s==='challenges'){goHub();return true;}
if(s==='setup'){
if(d&&d.id==='worldcup'){S.navDir='back';show('tournaments',{});return true;}
if(d&&(d.id==='superover'||d.id==='lastover'||d.id==='bowlout'||d.id==='sixsmash')){S.navDir='back';show('short_games',{});return true;}
goHub();return true;
}
if(s==='qm_break'&&typeof d.centre==='function'){d.centre();return true;}
if(s==='qm_centre'&&typeof d.leave==='function'){d.leave();return true;}
if(s==='intro'){
if(d.pro){var mp=M();if(mp&&mp.cancelDrill)mp.cancelDrill();return true;}
if(d.codeText){S.navDir='back';show('code',{text:d.codeText});return true;}
if(typeof d.tieBack==='function'){d.tieBack();return true;}
if(d.dsm){S.navDir='back';show('challenges',{tab:'challenges'});return true;}
if(d.mode==='superover'||d.mode==='lastover'||d.mode==='bowlout'||d.mode==='sixsmash'){S.navDir='back';show('setup',{id:d.mode});return true;}
if(d.mode){S.navDir='back';show('setup',{id:d.mode});}else goHub();
return true;
}
if(s==='code'){goHub();return true;}
if(s==='cup_hub'){var m=M();if(m)m.menu(S.cupFrom||'tournaments');return true;}
if(s==='cup_past'){S.navDir='back';show('setup',{id:'worldcup'});return true;}
if(s==='pass'||s==='planner'||s==='reveal'){askQuit();return true;}


if(s==='scn_library'){S.navDir='back';show('challenges',{tab:'scenarios'});return true;}

if(s==='scn_intro'&&d.career){var mc=M();if(mc)mc.menu();return true;}
if(s==='scn_intro'){S.navDir='back';if(d.code)show('code',{text:d.code.code});else if(d.daily)show('challenges',{tab:'challenges'});else show('scn_library',{});return true;}
if(s==='scn_result'){var ms=M();if(ms)ms.menu(d.home?'challenges':'scenarios');return true;}
if(s==='practise_result'&&typeof d.back==='function'){d.back();return true;}
if(s==='pnp_result'){var mp2=M();if(mp2){if(mp2.pnpGate)mp2.pnpGate(function(){mp2.menu();});else mp2.menu();}return true;}
var mm=M();if(mm)mm.menu();
return true;
};
function askQuit(){
confirmBox('QUIT THIS GAME?','The game so far is lost.','QUIT',function(){var m=M();if(m){if(m.abandon)m.abandon();else m.menu();}});
}
MU.askQuit=function(){init();askQuit();};
function confirmBox(title,line,yes,onYes){
closeConfirm();
var card=h('div','md-confirm-card',{role:'alertdialog','aria-label':title},[
h('h3','md-confirm-t',{text:title}),h('p','md-confirm-l',{text:line}),
h('div','md-confirm-row',null,[btn('btn-ghost','CANCEL',function(){closeConfirm();}),btn('btn-danger',yes,function(){closeConfirm();onYes();})])
]);
var box=h('div','md-confirm',null,[h('div','md-confirm-scrim'),card]);
tap(box.firstChild,function(){closeConfirm();},false);
S.layer.appendChild(box);
void box.offsetWidth;
box.classList.add('is-in');
S.confirm=box;
boxA11y(box);
}
function closeConfirm(){if(S.confirm){var b=S.confirm;S.confirm=null;if(b.parentNode)b.parentNode.removeChild(b);if(b.__ax)b.__ax.close();if(b.__onClose){try{b.__onClose();}catch(e){warn(e);}}}}


function boxA11y(box){var X=TC.A11y;if(X&&typeof X.dialog==='function'){try{box.__ax=X.dialog(box.lastChild,{wrap:box});}catch(e){warn(e);}}}


MU.overlay=function(card,onClose){
init();
closeConfirm();
var box=h('div','md-confirm md-confirm--sheet',null,[h('div','md-confirm-scrim'),card]);
tap(box.firstChild,function(){closeConfirm();},false);
if(typeof onClose==='function')box.__onClose=onClose;
S.layer.appendChild(box);
void box.offsetWidth;
box.classList.add('is-in');
S.confirm=box;
boxA11y(box);
return box;
};
MU.closeOverlay=function(){closeConfirm();};


MU.openHub=function(from){
init();
try{if(TC.UI&&TC.UI.showScreen)TC.UI.showScreen('none');}catch(e){}
S.navDir=from==='back'?'back':'fwd';
show('hub',{});
var n=M()&&M().notice?M().notice():null;
if(!n){try{n=TC.Scenarios&&TC.Scenarios.notice?TC.Scenarios.notice():null;}catch(e2){n=null;}}
if(n)later(function(){MU.toast(n);},400);
};
MU.openTournaments=function(from){
init();
try{if(TC.UI&&TC.UI.showScreen)TC.UI.showScreen('none');}catch(e){}
if(from==='hub'||from==='title')S.tournFrom=from;
S.cupFrom=S.tournFrom==='hub'?'hub':'title';
S.navDir=from==='back'?'back':'fwd';
show('tournaments',{});
};



MU.openSetup=function(id,st){
var m=M();
if(!m|| !m.info|| !m.info(id))return false;
init();
try{if(TC.UI&&TC.UI.showScreen)TC.UI.showScreen('none');}catch(e){}
S.navDir='fwd';
show('setup',st&&typeof st==='object'?{id:id,st:st}:{id:id});
return true;
};

MU.openScenarios=function(from){
init();
try{if(TC.UI&&TC.UI.showScreen)TC.UI.showScreen('none');}catch(e){}
S.navDir=from==='back'?'back':'fwd';
show('scn_library',{});
};


function panel(title,onBack,body,foot,o){
o=o||{};
var head=h('div','panel-head',null,[
onBack?tap(h('button','btn btn-icon panel-back',{type:'button','aria-label':'Back'},svg('back')),onBack,'ui_back'):null,
h('div','md-head-txt',null,[o.eyebrow?h('span','md-eyebrow',{text:o.eyebrow}):null,h('h2','panel-title',{text:title})]),
o.headExtra||null
]);

var bodyEl=h('div','panel-body md-body'+(o.bodyCls?' '+o.bodyCls:''),{'data-scroll':'md-body'},body);
return h('div','md-screen--panel',{role:'dialog','aria-label':title},h('div','panel panel--wide md-panel'+(o.cls?' '+o.cls:''),null,[
head,bodyEl,foot?h('div','panel-foot md-foot'+(o.footRow?' panel-foot--row':''),null,foot):null
]));
}
function section(label,kids,cls,note){
return h('section','sec md-sec '+(cls||''),null,[h('h3','sec-label',{text:label})].concat(kids,note?[h('p','sec-note',{text:note})]:[]));
}

function seg(items,value,onChange,label,cls){
var g=h('div','seg md-seg'+(cls?' '+cls:''),{role:'radiogroup','aria-label':label||null});
var els=[];
function sel(id){
value=id;
els.forEach(function(b){var on=b.getAttribute('data-id')===String(id);b.classList.toggle('is-on',on);b.setAttribute('aria-checked',on?'true':'false');});
}
items.forEach(function(it){
var b=h('button','seg-btn',{type:'button',role:'radio','data-id':String(it.id)},it.label);
tap(b,function(){if(String(value)===String(it.id))return;sel(it.id);onChange(it.id);});
els.push(b);
g.appendChild(b);
});
sel(value);
g.setValue=sel;
return g;
}

function chips(items,value,onChange,label,cls){
var row=h('div','md-chips'+(cls?' '+cls:''),{role:'radiogroup','aria-label':label||null});
var els=[];
function sel(id,scroll){
value=id;
els.forEach(function(b){
var on=b.getAttribute('data-id')===String(id);
b.classList.toggle('is-on',on);
b.setAttribute('aria-checked',on?'true':'false');
if(on&&scroll)later(function(){var x0=b.offsetLeft-row.offsetLeft,x1=x0+b.offsetWidth;if(x0<row.scrollLeft+8||x1>row.scrollLeft+row.clientWidth-8)row.scrollLeft=Math.max(0,x0-24);},30);
});
}
items.forEach(function(it){
var b=h('button','md-chip'+(it.cls?' '+it.cls:''),{type:'button',role:'radio','data-id':String(it.id),'aria-label':it.aria||null},it.el);

tap(b,function(){if(it.locked&&it.locked()){if(it.peek)it.peek(b);return;}if(String(value)===String(it.id)){if(it.peek)it.peek(null);return;}sel(it.id,false);onChange(it.id);});
els.push(b);
row.appendChild(b);
});
sel(value,true);

later(function(){if(TC.HStrip&&row.isConnected)TC.HStrip.mark(row);},40);
row.setValue=function(id){sel(id,true);};
return row;
}

function teamChips(value,onChange,label,exclude,women){
var list=teams().filter(function(t){return t.id!==exclude&& !!t.women=== !!women;});
return chips(list.map(function(t){
return{id:t.id,aria:t.name,el:[badge(t,22),h('span','md-chip-t',{text:t.intl?t.code||t.id:t.short})]};
}),value,onChange,label,'md-chips--teams');
}


function sidePair(id,women,not){
var D=TC.Data,out=null,code=null;
try{code=D&&D.menId?D.menId(id):id;}catch(e){code=id;}
try{out=women?(D&&D.womenId?D.womenId(code):null):(code!==id&&D&&D.hasTeam&&D.hasTeam(code)?code:isW(id)?null:id);}catch(e2){out=null;}
if(out&&out!==not)return out;
var l=teams().filter(function(t){return!!t.women=== !!women&&t.id!==not;});
return l.length?l[0].id:id;
}




function sidesSection(st,keys,labels,onChange){
keys=keys||['team','opponent'];
labels=labels||['YOUR SIDE','OPPONENT'];
var a,b,rows=h('div','md-sides-rows');
var name=h('p','sec-note md-sides-note');
var women=isW(st[keys[0]]);
if(women!==isW(st[keys[1]]))st[keys[1]]=sidePair(st[keys[1]],women,st[keys[0]]);
function note(){var A=teamById(st[keys[0]]),B=teamById(st[keys[1]]);name.textContent=(A?A.name:st[keys[0]])+' v '+(B?B.name:st[keys[1]]);}
function build(){
rows.innerHTML='';
a=teamChips(st[keys[0]],function(id){if(id===st[keys[1]]){st[keys[1]]=st[keys[0]];b.setValue(st[keys[1]]);}st[keys[0]]=id;note();if(onChange)onChange();},labels[0],null,women);
b=teamChips(st[keys[1]],function(id){if(id===st[keys[0]]){st[keys[0]]=st[keys[1]];a.setValue(st[keys[0]]);}st[keys[1]]=id;note();if(onChange)onChange();},labels[1],null,women);
append(rows,[h('p','md-mini',{text:labels[0]}),a,h('p','md-mini',{text:labels[1]}),b]);
note();
}
build();
var gSeg=hasWomen()||women?seg([{id:'m',label:'MEN\'S'},{id:'f',label:'WOMEN\'S'}],women?'f':'m',function(v){
women=v==='f';
var t0=sidePair(st[keys[0]],women,null);
st[keys[1]]=sidePair(st[keys[1]],women,t0);
st[keys[0]]=t0;
build();
if(onChange)onChange();
},'Men\'s or women\'s cricket','md-seg--sm md-seg--mw'):null;
return section('TEAMS',[gSeg,rows,name]);
}


function xiRow(st,id){
var X=TC.ShareXI;
if(!X||typeof X.open!=='function')return null;
return h('div','md-xi',null,[tap(h('button','md-link md-xi-b',{type:'button','data-fid':'xi-open'},glued('SHARE YOUR XI · ENTER A CODE')),function(){
X.open({team:st.team,onUse:function(tid){if(tid===st.opponent)st.opponent=st.team;st.team=tid;S.navDir='fwd';show('setup',{id:id,st:st});}});
})]);
}
function venueList(){var m=M();return m&&m.custom?m.custom.venues():[];}
function venueEl(v){
var t=v.time==='night'||v.time==='dusk'?v.time:'day';
return[h('span','md-v-top',null,[h('span','md-v-time md-v-time--'+t,{text:upper(t)}),v.country?flag(v.country,20):null,premium(v.id)?svg('lock','md-v-lock'):null]),
h('span','md-v-name',{text:v.area?v.areaName||v.short||v.name:v.short||v.name}),h('span','md-v-kind',{text:upper(v.kind||'')+(v.capacity?' · '+fmtInt(v.capacity):'')})];
}



function premium(id){var Gr=TC.Grounds;return!!(Gr&&typeof Gr.isPremium==='function'&&Gr.isPremium(id));}
function locked(id){return premium(id)&& !TC.Grounds.unlocked();}
function groundPeek(v){
var Gr=TC.Grounds,url=Gr&&typeof Gr.preview==='function'?Gr.preview(v.id):null;
var shopB=tap(h('button','md-gp-shop',{type:'button'},[svg('lock','md-gp-lock'),h('span',null,{text:(Gr&&Gr.LINE)||'Included with any purchase in THE SHOP.'})]),function(){
var SU=TC.StoreUI;
if(SU&&typeof SU.shop==='function'){try{SU.shop({context:'shop'});}catch(e){}}
});
return h('div','md-gp',{role:'group','aria-label':v.name+', a premium ground'},[
url?h('div','md-gp-img',{'aria-hidden':'true',style:'background-image:url('+url+')'}):null,
h('div','md-gp-txt',null,[h('p','md-gp-k',{text:'PREMIUM GROUND'}),h('p','md-gp-name',{text:v.name}),h('p','md-gp-blurb',{text:v.blurb||''}),shopB])
]);
}
function venueSection(st,onChange,filter){
var all=venueList().filter(function(v){return!filter||filter(v);});


var list=all.filter(function(v){return!v.area||v.level==='intl';});
function vOf(id){var r=null;all.forEach(function(x){if(x.id===id)r=x;});return r;}
function areaLevel(area,lv){var r=null;all.forEach(function(x){if(x.area===area&&x.level===lv)r=x.id;});return r;}
function chipOf(id){var v=vOf(id);return v&&v.area?areaLevel(v.area,'intl')||id:id;}
var note=h('p','sec-note sec-note--italic'),peekBox=h('div','md-gp-box',{'aria-live':'polite'}),peekId=null,c=null,lvRow=null;
peekBox.hidden=true;
function sync(){
if(peekId&& !locked(peekId)){st.venue=peekId;peekId=null;if(c)c.setValue(chipOf(st.venue));}
var v=vOf(st.venue);
note.textContent=v?v.blurb||'':'';
note.hidden= !!peekId;peekBox.hidden= !peekId;
if(lvRow){lvRow.hidden= !v|| !v.area|| !!peekId;if(v&&v.area)lvRow.setValue(v.level);}
if(c)Array.prototype.forEach.call(c.children,function(b){
var id=b.getAttribute('data-id'),lk=locked(id),bv=vOf(id);
b.classList.toggle('is-locked',lk);b.classList.toggle('is-peek',id===peekId);
if(premium(id))list.forEach(function(x){if(x.id===id)b.setAttribute('aria-label',x.name+(lk?', locked: '+((TC.Grounds&&TC.Grounds.LINE)||'included with any purchase'):', a premium ground'));});
if(bv&&bv.area){
var lv=v&&v.area===bv.area?v:bv;
if(b.getAttribute('data-shown')!==lv.id){b.setAttribute('data-shown',lv.id);b.innerHTML='';venueEl(lv).forEach(function(e){if(e)b.appendChild(e);});b.setAttribute('aria-label',lv.name);}
}
});
}
function peek(id){
peekId=id;
peekBox.innerHTML='';
list.forEach(function(x){if(x.id===id)peekBox.appendChild(groundPeek(x));});
sync();
}
if(list.length&&(!all.some(function(v){return v.id===st.venue;})||locked(st.venue)))st.venue=list[0].id;
c=chips(list.map(function(v){
var it={id:v.id,el:venueEl(v),aria:v.name};
if(premium(v.id)){it.cls='md-chip--premium';it.locked=function(){return locked(v.id);};it.peek=function(b){if(!b){if(peekId)peek(null);return;}peek(v.id);var x0=b.offsetLeft-c.offsetLeft,x1=x0+b.offsetWidth;if(x0<c.scrollLeft+8||x1>c.scrollLeft+c.clientWidth-8)c.scrollLeft=Math.max(0,x0-24);};}
else it.peek=function(){if(peekId)peek(null);};
return it;
}),chipOf(st.venue),function(id){
var v=vOf(id),cur=vOf(st.venue);
st.venue=v&&v.area?(cur&&cur.area===v.area?st.venue:areaLevel(v.area,st.level||'intl')||id):id;
peekId=null;sync();if(onChange)onChange();
},'Ground','md-chips--venues');
lvRow=chips([{id:'school',el:h('span','md-chip-t',{text:'SCHOOL'})},{id:'club',el:h('span','md-chip-t',{text:'CLUB'})},
{id:'intl',el:h('span','md-chip-t',{text:'INTERNATIONAL'})}],'intl',function(lv){
var cur=vOf(st.venue),to=cur&&cur.area?areaLevel(cur.area,lv):null;
if(to){st.level=lv;st.venue=to;sync();if(onChange)onChange();}
},'Ground level','md-chips--level');
sync();
var sec=section('GROUND',[c,lvRow,note,peekBox]);
var off=TC.Grounds&&typeof TC.Grounds.on==='function'?TC.Grounds.on(function(){
if(!sec.isConnected){if(off)off();off=null;return;}
if(locked(st.venue)){st.venue=list[0].id;c.setValue(st.venue);if(onChange)onChange();}
sync();
}):null;


try{var KG=TC.ProUI&&TC.ProUI.kit;if(off&&KG&&KG.onGone)KG.onGone(sec,function(){if(off)off();off=null;});}catch(eG){}
return sec;
}
function diffSection(st,onChange,note){
var D=C.DIFFICULTY||{};
var n=h('p','sec-note');

function sync(){n.textContent=note?note(st.difficultyId):'';n.hidden= !note;}
var s=TC.Diff.picker({value:st.difficultyId,label:'Difficulty',onPick:function(id){st.difficultyId=id;sync();if(onChange)onChange();}})||
seg(diffs(),st.difficultyId,function(id){st.difficultyId=id;sync();if(onChange)onChange();},'Difficulty');
sync();
return section('DIFFICULTY',[s,n]);
}
function stepper(value,min,max,onChange,fmt){
var v=value,out=h('b','md-step-v num');
function set(x){v=clamp(x,min,max);out.textContent=fmt?fmt(v):String(v);onChange(v);}
var minus=tap(h('button','btn btn-icon md-step-b',{type:'button','aria-label':'Less'},svg('minus')),function(){set(v-1);});
var plus=tap(h('button','btn btn-icon md-step-b',{type:'button','aria-label':'More'},svg('plus')),function(){set(v+1);});
out.textContent=fmt?fmt(v):String(v);
var el=h('div','md-step',null,[minus,out,plus]);
el.set=function(x){v=clamp(x,min,max);out.textContent=fmt?fmt(v):String(v);};
return el;
}
function stars(n,of){var s='';for(var i=0;i<(of||3);i++)s+=i<n?'\u2605':'\u2606';return s;}
function medalEl(kind,big,ic){
var k=kind==='gold'||kind==='silver'||kind==='bronze'?kind:'none';
return h('div','md-medal md-medal--'+k+(big?' md-medal--big':''),{role:'img','aria-label':k==='none'?'No medal':k+' medal'},[
h('span','md-medal-ribbon',{'aria-hidden':'true'}),h('span','md-medal-disc',null,k==='none'?h('b',null,{text:'\u2013'}):svg(ic||'six','md-medal-ic'))
]);
}
function statGrid(items){
return h('div','md-stats',null,items.filter(Boolean).map(function(it){
return h('div','md-stat'+(it.hot?' is-hot':''),null,[h('b','md-stat-v num',{text:String(it.v)}),h('span','md-stat-k',{text:it.k})]);
}));
}
function countUp(el,to,ms){
to=Math.round(num(to,0));
if(reduced()||to<=0){el.textContent=fmtInt(to);return;}
var t0=0,dur=ms||900;
var step=function(now){
if(!t0)t0=now;
var k=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-k,3);
el.textContent=fmtInt(to*e);
if(k<1&&el.isConnected)window.requestAnimationFrame(step);
};
window.requestAnimationFrame(step);
}
function startBtn(label,fn){
var b=btn('btn-primary btn-block md-go',[h('span',null,{text:label}),svg('play','btn-play-ic')],fn,{primary:true});
return b;
}
function footRow(list){return list;}


function recLine(id){
var m=M(),st=m.store();

if(id==='sixsmash'){
var b=0,med=null;
Object.keys(st.smash.best).forEach(function(k){if(st.smash.best[k].score>b){b=st.smash.best[k].score;med=st.smash.best[k].medal;}});
var s6=m.setup('sixsmash'),cuts=m.smash.cuts(s6.kind,s6.difficultyId),mine=m.smash.best(s6.kind,s6.difficultyId);

var goal=mine>=cuts[2]?'GOLD WON':fmtInt(cuts[2])+' POINTS FOR GOLD';
return b?'BEST '+fmtInt(b)+(med?' · '+upper(med):'')+' · '+goal:goal;
}
if(id==='superover')return st.superover.played?'WON '+st.superover.won+' OF '+st.superover.played:'WIN THE OVER';
if(id==='lastover'){
var s5=m.setup('lastover'),lv=m.lastOver.level(s5.difficultyId),T=TC.Party&&TC.Party.lastOver,nd=T?T.TUNING.need[s5.difficultyId]||T.TUNING.need.normal:null;
return'LEVEL '+(lv+1)+(nd?' · '+(nd[0]+T.TUNING.step*lv)+'\u2013'+Math.min(T.TUNING.maxNeed,nd[1]+T.TUNING.step*lv)+' OFF 6':'')+(st.lastover.won?' · '+st.lastover.won+' WON':'');
}
if(id==='bowlout')return st.bowlout.played?'WON '+st.bowlout.won+' OF '+st.bowlout.played+(st.bowlout.balls?' · '+Math.round(100*st.bowlout.hits/st.bowlout.balls)+'% HITS':''):'HIT MORE THAN THEM';
if(id==='nets'){var pass=0;Object.keys(st.nets.drills).forEach(function(k){if(st.nets.drills[k].stars>0)pass++;});return pass?pass+' OF '+(((TC.Nets&&TC.Nets.DRILLS.length)||9)+(TC.CatchNets?1:0))+' DRILLS PASSED':'';}
if(id==='pnp'){

var q=m.pnp.quickStarts?m.pnp.quickStarts().filter(function(x){return x.kind==='h2h';})[0]:null;
if(q&&q.line&&q.line!=='FIRST MEETING')return q.line;
return st.pnp.played?upper(st.pnp.names[0])+' '+((st.pnp.wins&&st.pnp.wins[0])||0)+' · '+upper(st.pnp.names[1])+' '+((st.pnp.wins&&st.pnp.wins[1])||0):'';
}
return'';
}


function cabinetEl(cls){
var m=M(),c=m&&m.cabinet?m.cabinet.view():null;
if(!c)return null;
var cell=function(k){return h('span','md-cab-c md-cab-c--'+k,{'aria-hidden':'true'},[medalEl(k),h('b','num',{text:String(c[k])})]);};
return tap(h('button','md-cab'+(cls?' '+cls:''),{type:'button','aria-label':'The cabinet: '+c.gold+' gold, '+c.silver+' silver, '+c.bronze+' bronze. Tap for the medals'},[
h('span','md-cab-k',null,[h('b',null,{text:'THE CABINET'}),c.total?h('span',null,{text:plural(c.total,'medal')}):null]),
h('span','md-cab-row',null,[cell('gold'),cell('silver'),cell('bronze'),svg('next','md-cab-chev')])
]),function(){cabinetSheet();});
}
var CAB_FROM={sixsmash:'SIX SMASH',lastover:'LAST OVER',daily:'THE DAILY CHALLENGE',scenario:'A SCENARIO',dsmash:'THE DAILY SMASH',week:'THE WEEK\'S MEDAL',season:'A SEASON'};

function weekBoardEl(){
var m=M(),v=null;
try{v=m&&m.week?m.week.view(scnNow()):null;}catch(e){v=null;}
if(!v|| !v.of)return null;
var main=v.medal?[h('b','md-wkb-m',{text:upper(v.medal)}),h('span','md-wkb-l num',{text:glued('YOUR BEST THIS WEEK · '+v.stars+' OF '+v.max+' \u2605')})]:
[h('b','md-wkb-m',{text:'FINISH ALL THREE'}),h('span','md-wkb-l num',{text:glued('THIS WEEK\'S SCENARIOS · '+v.done+' OF '+v.of+' DONE · '+v.stars+' OF '+v.max+' \u2605')})];
return h('div','md-wkb'+(v.medal?' is-won':''),{'aria-label':'The week\'s medal, '+v.label+'. '+(v.medal?v.medal+'. '+v.stars+' of '+v.max+' stars this week.':v.done+' of '+v.of+' scenarios done.')},[
h('span','md-wkb-k',{text:'THE WEEK\'S MEDAL\u00a0· '+v.label}),
h('span','md-wkb-row',null,[medalEl(v.medal,false,'stumps'),h('span','md-wkb-t',null,main)])
]);
}

function cabSeasonEl(){var U=TC.SeasonsUI;try{return U&&typeof U.cabinetBoard==='function'?U.cabinetBoard():null;}catch(e){warn(e);return null;}}
function cabSeasonHow(){var U=TC.SeasonsUI;try{return U&&typeof U.cabinetHow==='function'?U.cabinetHow():null;}catch(e){warn(e);return null;}}

function cabinetSheet(){
var m=M(),c=m&&m.cabinet?m.cabinet.view():null;
if(!c)return;
closeConfirm();
var when=function(at){try{var d=new Date(at);return d.getDate()+' '+['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'][d.getMonth()];}catch(e){return'';}};
var last=(c.last||[]).slice(0,12).map(function(x){
return h('li','md-cabs-r',null,[medalEl(x.m,false,x.mode==='week'?'stumps':x.mode==='season'?'bat':null),h('span','md-cabs-t',null,[h('b',null,{text:upper(x.what||CAB_FROM[x.mode]||'A MEDAL')}),
h('small',null,{text:[CAB_FROM[x.mode]&&upper(x.what||'').indexOf(CAB_FROM[x.mode])!==0?CAB_FROM[x.mode]:'',x.at?when(x.at):'',x.x2?'TWICE':''].filter(Boolean).join('\u00a0· ')})])]);
});
var cell=function(k,w){return h('span','md-cabs-c',null,[medalEl(k),h('b','num',{text:String(c[k])}),h('small',null,{text:w})]);};


var card=h('div','md-confirm-card md-cabs md-cabs--foot',{role:'dialog','aria-label':'The cabinet'},[h('div','md-cabs-scroll',null,[
h('h3','md-confirm-t',{text:'THE CABINET'}),
h('div','md-cabs-n',null,[cell('gold','GOLD'),cell('silver','SILVER'),cell('bronze','BRONZE')]),
cabSeasonEl(),
weekBoardEl(),
h('ul','md-cabs-how',null,[
cabSeasonHow(),
h('li',null,null,[h('b',null,{text:'SIX SMASH'}),h('span',null,{text:'Gold, silver or bronze by your points. The Daily Smash\'s counted try too.'})]),
h('li',null,null,[h('b',null,{text:'THE WEEK\'S MEDAL'}),h('span',null,{text:'Finish all three of THIS WEEK\'s scenarios. All nine stars gold, six silver, fewer bronze.'})]),
h('li',null,null,[h('b',null,{text:'CHALLENGES'}),h('span',null,{text:'Three stars gold, two silver, one bronze. The Daily Challenge too.'})]),
h('li',null,null,[h('b',null,{text:'LAST OVER'}),h('span',null,{text:'Win it: your stars are your medal.'})])
]),
last.length?h('h4','md-cabs-k',{text:'THE LAST '+(last.length===1?'ONE':last.length)}):h('p','md-confirm-l',{text:'Nothing won yet.'}),
last.length?h('ul','md-cabs-list',null,last):null]),
h('div','md-confirm-row',null,[btn('btn-secondary','CLOSE',function(){closeConfirm();},{label:'Close the cabinet'})])
]);
var box=h('div','md-confirm md-confirm--cab',null,[h('div','md-confirm-scrim'),card]);
tap(box.firstChild,function(){closeConfirm();},false);
S.layer.appendChild(box);
void box.offsetWidth;
box.classList.add('is-in');
S.confirm=box;
boxA11y(box);
}



function gamesMatter(){
var St=TC.Store,G=null;
try{G=St&&typeof St.games==='function'?St.games():null;}catch(e){G=null;}
return!!G&& !G.unlimited&&(!!G.used||G.n<G.max);
}
MU.gamesMatter=gamesMatter;
function gamesEl(cls){
var SU=TC.StoreUI;
if(!gamesMatter())return null;
try{return SU&&typeof SU.gamesStrip==='function'?SU.gamesStrip({at:'hub',cls:cls||'md-games'}):null;}catch(e){return null;}
}


function firstChaseLine(){
var TU=TC.BatAdv&&TC.BatAdv.TUTORIAL?TC.BatAdv.TUTORIAL:{overs:1,target:12};
return Math.round(num(TU.target,12))+' to win off the last '+Math.round(num(TU.overs,1)*6)+' balls. Where it all started.';
}
MU.firstChaseLine=firstChaseLine;


function quickTile(){
var m=M(),inf=m&&m.info?m.info('quick'):null;
if(!inf)return null;

return tap(h('button','md-again md-quick md-quick--hero',{type:'button','data-fid':'md-quick','aria-label':'Quick Match. '+inf.tag+' Always free.'},[
h('span','md-again-ic',null,svg(inf.icon)),
h('span','md-again-txt',null,[h('span','md-again-k',{text:'ALWAYS FREE'}),h('span','md-again-t',{text:inf.name}),h('span','md-again-l md-quick-l',{text:inf.tag})]),
h('span','md-quick-play',null,[h('span',null,{text:'PLAY'}),svg('play')])
]),function(){m.start('quick');});
}





function foldName(n){
return String(n).toLowerCase().replace(/(^|[\s-])([a-z])/g,function(m,a,c){return a+c.toUpperCase();}).replace(/ /g,'\u00a0').replace(/-/g,'-\u2060');
}
MU._foldName=foldName;

var ALL_WAYS_LINE='Scenarios, quick modes, the World Cup, series, nets and more.';
MU.ALL_WAYS_LINE=ALL_WAYS_LINE;

var FOLD_SEE=120;
function foldTopSeen(wrap,inner){
try{
var sc=wrap.closest?wrap.closest('.md-body'):null,r=inner.getBoundingClientRect();
var bot=sc?sc.getBoundingClientRect().bottom:(window.innerHeight||0);
return!!bot&&r.top+FOLD_SEE<=bot;
}catch(e){return false;}
}
function foldEl(id,title,names,kids,open){
if(S.fold&&S.fold[id])open=true;


if(Array.isArray(names))names=names.map(function(n,i){return(i&&i===names.length-1?'and ':'')+foldName(n);}).join(', ')+'.';
var inner=h('div','md-fold-body',{id:'md-fold-'+id},kids);
inner.hidden= !open;
var b=tap(h('button','md-fold-b',{type:'button','aria-expanded':open?'true':'false','aria-controls':'md-fold-'+id,'data-fid':'md-fold-'+id},[
h('span','md-fold-txt',null,[h('span','md-fold-t',{text:title}),h('span','md-fold-l',{text:names})]),
svg('next','md-fold-chev')
]),function(){
var on=inner.hidden;
inner.hidden= !on;
b.setAttribute('aria-expanded',on?'true':'false');
wrap.classList.toggle('is-open',on);
S.fold=S.fold||{};
S.fold[id]=on;


if(on&& !foldTopSeen(wrap,inner)){try{b.scrollIntoView({block:'start',behavior:'smooth'});}catch(e){}}
});
var wrap=h('section','md-fold'+(open?' is-open':''),{'data-fold':id},[b,inner]);
return wrap;
}


function tryCtx(){
var m=M(),st=m.store(),ctx={played:{},sixes:0,matches:0,pro:0,scheme:'normal',low:null,cosmetic:false};
var S0=SCN(),Ul=TC.Util&&TC.Util.store;
ctx.played={sixsmash:st.smash.played|0,superover:st.superover.played|0,lastover:st.lastover.played|0,bowlout:st.bowlout.played|0,
worldcup:(st.cup.played|0)+(m.cupInProgress&&m.cupInProgress()?1:0),nets:st.nets.sessions|0,pnp:st.pnp.played|0,
scenarios:S0?Object.keys(S0.store().best||{}).length:0};
try{var ft=Ul?Ul.get('tonk.ftue.v1',null):null;ctx.sixes=ft&&ft.six?1:0;}catch(e){}
try{ctx.scheme=(TC.Game&&TC.Game.getSettings&&TC.Game.getSettings().batControls)||'normal';}catch(e2){}

if(ctx.scheme!=='normal'&& !(TC.BatAdv&&TC.BatAdv.startedNew&&TC.BatAdv.startedNew(Ul)))ctx.played.controls=1;

try{if(TC.Game&&typeof TC.Game.ftueWaysDone==='function'&&TC.Game.ftueWaysDone())ctx.played.controls=1;}catch(e3){}
var p=null;
try{p=TC.ProFlow&&typeof TC.ProFlow.player==='function'?TC.ProFlow.player():null;}catch(e3){p=null;}
if(p&&p.stats){
ctx.pro=p.stats.matches|0;
var lg=Array.isArray(p.stats.log)?p.stats.log[p.stats.log.length-1]:null;
if(lg&&lg.bat&&typeof lg.bat.runs==='number'&&lg.bat.runs<10&& !lg.bat.notOut)ctx.low=lg.bat.runs;
}
try{if(TC.Saves&&TC.Saves.getItem&&TC.Saves.getItem('tonk.mgr.v1'))ctx.played.manager=1;}catch(e4){}
try{var Co=TC.Coins;ctx.cosmetic= !!(Co&&Co.LOCKER&&Co.LOCKER.some(function(it){return Co.owns(it.id);}));}catch(e5){ctx.cosmetic=false;}


ctx.played.dsmash=dsmPlayed();
ctx.played.series=(st.make&&st.make.played)|0;
try{var Gs=TC.Gully&&typeof TC.Gully.view==='function'?TC.Gully.view():null;ctx.played.gully=Gs?Gs.played|0:0;}catch(e6){ctx.played.gully=0;}
try{
var Se=TC.Seasons,sv=Se&&typeof Se.view==='function'?Se.view():null;
ctx.season=sv?{until:sv.until}:null;
ctx.played.seasons=sv&&(sv.started||sv.complete)?1:0;
}catch(e7){ctx.season=null;}
try{var Sb=TC.ShotBook,sp=Sb&&typeof Sb.played==='function'?Sb.played():null;ctx.shots=sp?sp.shots|0:0;}catch(e8){ctx.shots=0;}


ctx.matches=ctx.pro+ctx.played.sixsmash+ctx.played.superover+ctx.played.lastover+ctx.played.bowlout+ctx.played.pnp+ctx.played.scenarios+(ctx.played.nets?1:0)+
((st.quick&&st.quick.played)|0)+((st.batbowl&&st.batbowl.played)|0);
ctx.dow=new Date().getDay();
return ctx;
}
var TRY_IC={sixsmash:'six',lastover:'clock',scenarios:'clock',controls:'bat',superover:'superover',bowlout:'stumps',nets:'nets',worldcup:'trophy',pnp:'phone',manager:'sliders',locker:'star',
dsmash:'six',series:'trophy',gully:'bat',seasons:'ball',shotbook:'batball'};

function dsmPlayed(){var st=M().store();return st.dsm&&st.dsm.days&&typeof st.dsm.days==='object'?Object.keys(st.dsm.days).length:0;}

function doorOpen(id,played){var Cm=TC.Calm;try{return!Cm||typeof Cm.doorOpen!=='function'||Cm.doorOpen(id,played);}catch(e){return true;}}

function tryGo(id){
var m=M();
if(id==='scenarios'){show('scn_library',{});return;}
if(id==='controls'){
hideAll();

var Gm=TC.Game;
if(Gm&&typeof Gm.ftueWays==='function'&& !(typeof Gm.ftueWaysDone==='function'&&Gm.ftueWaysDone())){try{Gm.ftueWays('try');return;}catch(eW){warn(eW);}}
var s0={},s1=TC.Game&&TC.Game.getSettings?TC.Game.getSettings()||{}:{};
for(var k in s1)if(Object.prototype.hasOwnProperty.call(s1,k))s0[k]=s1[k];
try{TC.UI.showScreen('settings',s0);}catch(e){warn(e);}

later(function(){var b=document.querySelector('.tc-screen--settings .seg-btn[data-id="controls"]');if(b&&b.getAttribute('aria-checked')!=='true')b.click();},60);
return;
}
if(id==='manager'){hideAll();if(TC.ManagerFlow&&typeof TC.ManagerFlow.open==='function')TC.ManagerFlow.open();return;}
if(id==='locker'){if(TC.LockerUI&&typeof TC.LockerUI.open==='function')TC.LockerUI.open({tab:'helmet'});return;}

if(id==='dsmash'){if(m.dsmash&&typeof m.dsmash.go==='function')m.dsmash.go({});return;}
if(id==='series'){show('setup',{id:'make'});return;}
if(id==='gully'){m.start('gully');return;}
if(id==='seasons'){if(TC.SeasonsUI&&typeof TC.SeasonsUI.sheet==='function')TC.SeasonsUI.sheet();return;}
if(id==='shotbook'){if(TC.ShotBookUI&&typeof TC.ShotBookUI.open==='function')TC.ShotBookUI.open('play');return;}
if(m.info(id))show('setup',{id:id});
}

function tryCard(){
var Cm=TC.Calm,t=null;
if(!Cm||typeof Cm.today!=='function')return null;
try{t=Cm.today(tryCtx());}catch(e){warn(e);t=null;}
if(!t)return null;
return tap(h('button','md-again md-try',{type:'button','data-fid':'md-try','data-try':t.id,'aria-label':'One to try: '+t.title+'. '+t.why+' New'},[
h('span','md-again-ic',null,svg(TRY_IC[t.id]||'play')),
h('span','md-again-txt',null,[h('span','md-again-k',{text:'ONE TO TRY'}),h('span','md-again-t',{text:t.title}),h('span','md-again-l md-try-l',{text:t.why})]),
h('span','md-scn-tile-new md-try-new',{text:'NEW'})
]),function(){try{Cm.tried(t.id);}catch(e){}tryGo(t.id);});
}
MU._tryCtx=tryCtx;




function againWords(last){
if(last.id!=='quick')return{t:last.name,l:last.line,quick:false,wrap:last.id==='gully'};
var qm=last.setup&&last.setup.mode,n=qm==='superover'||qm==='nets'?1:2,segs=String(last.line||'').split(' · ');
return{t:segs.slice(0,n).join(' · ')||last.name,l:segs.slice(n).join(' · '),quick:true};
}
MU._againWords=againWords;

function freshMark(newOk,cls,stCls){return newOk?h('span','md-scn-tile-new'+(cls?' '+cls:''),{text:'NEW'}):scnStars(0,'md-scn-st--sm'+(stCls?' '+stCls:''));}


var HOME_TILES=[
{id:'gully',name:'GULLY',line:'Street rules. Six overs.',icon:'bat'},
{id:'garden',name:'THE BACK GARDEN',line:'Today\'s targets. Twelve balls.',icon:'fence'},
{id:'hallway',name:'THE HALLWAY',line:'Twelve balls. Five homes.',icon:'door'},
{id:'sixsmash',name:'SIX SMASH',line:'Hit sixes for points.',icon:'six'}
];
MU.HOME_TILES=HOME_TILES;


function homeGo(id){
var m=M();
if(id==='gully'||id==='garden'){m.start(id);return;}
if(id==='hallway'){MU.show('hallway_pick',{});return;}
show('setup',{id:id});
}
MU._homeGo=homeGo;

function homeGamesEl(have){
var m=M(),list=HOME_TILES.filter(function(t){return t.id==='sixsmash'? !!m.info('sixsmash'): !!(have&&have[t.id]);});
if(list.length<2)return null;
var grid=h('div','md-tiles md-tiles--home');
list.forEach(function(t){
grid.appendChild(tap(h('button','md-tile md-tile--home md-tile--'+t.id,{type:'button','data-fid':'md-home-'+t.id,'aria-label':t.name+'. '+t.line},[
h('span','md-tile-ic',null,svg(t.icon)),h('span','md-tile-t',{text:t.name}),h('span','md-tile-tag',{text:t.line})
]),function(){homeGo(t.id);}));
});
return section('SHORT GAMES',[grid],'md-sec--home');
}
function tournDefs(){
var PS=TC.PlaySides;
var WC_T=TC.Party&&TC.Party.worldCup&&TC.Party.worldCup.TUNING;
function hasEd(id){return!!(WC_T&&WC_T.editions&&WC_T.editions[id]);}
function hasLg(id){
try{return!!(PS&&typeof PS.leagueMeta==='function'&&PS.leagueMeta(id)&&typeof PS.leagueTeams==='function'&&PS.leagueTeams(id,false).length>=4);}
catch(e){return false;}
}
var base=[
{id:'odiwc2027',k:'ODI · 14 TEAMS',t:'ODI WC 2027',fmt:'2 GROUPS → SUPER 6 → FINAL',abbr:'WC 27',col:'#1565c0',live:hasEd('odiwc2027'),st:{edition:'odiwc2027',league:null,format:'ODI',shape:'full',overs:10,women:false,nation:'RSA'}},
{id:'t20wc2028',k:'T20 · 20 TEAMS',t:'T20 WC 2028',fmt:'5 GROUPS → SUPER 10 → FINAL',abbr:'T20 28',col:'#0f7a63',live:hasEd('t20wc2028'),st:{edition:'t20wc2028',league:null,format:'T20',shape:'full',overs:5,women:false,nation:'AUS'}},
{id:'ipl',k:'INDIA · 10 TEAMS',t:'IPL 2026',fmt:'ROUND ROBIN · PLAYOFFS',abbr:'IPL',col:'#1e3a8a',live:hasLg('IPL'),st:{edition:null,league:'IPL',format:'T20',shape:'league',overs:5,women:false,nation:'LG-IPL-CSK'}},
{id:'psl',k:'PAKISTAN · 8 TEAMS',t:'PSL 2026',fmt:'ROUND ROBIN · PLAYOFFS',abbr:'PSL',col:'#166534',live:hasLg('PSL'),st:{edition:null,league:'PSL',format:'T20',shape:'league',overs:5,women:false,nation:'LG-PSL-PZ'}},
{id:'hundred',k:'ENG & WALES · 8 TEAMS',t:'THE HUNDRED',fmt:'100-BALL · TOP 3 PLAYOFFS',abbr:'100',col:'#0f766e',live:hasLg('HUNDRED'),st:{edition:null,league:'HUNDRED',format:'HUNDRED',shape:'league',overs:10,women:false,nation:'H100-BP'}},
{id:'bbl',k:'AUSTRALIA · 8 TEAMS',t:'BBL 2025–26',fmt:'ROUND ROBIN · FINALS',abbr:'BBL',col:'#c2410c',live:hasLg('BBL'),st:{edition:null,league:'BBL',format:'T20',shape:'league',overs:5,women:false,nation:'LG-BBL-SCO'}},
{id:'sa20',k:'SOUTH AFRICA · 6 TEAMS',t:'SA20 2026',fmt:'DOUBLE RR · PLAYOFFS',abbr:'SA20',col:'#047857',live:hasLg('SA20'),st:{edition:null,league:'SA20',format:'T20',shape:'league',overs:5,women:false,nation:'LG-SA20-SEC'}},
{id:'cpl',k:'CARIBBEAN · 7 TEAMS',t:'CPL 2026',fmt:'ROUND ROBIN · PLAYOFFS',abbr:'CPL',col:'#b45309',live:hasLg('CPL'),st:{edition:null,league:'CPL',format:'T20',shape:'league',overs:5,women:false,nation:'LG-CPL-ABF'}},
{id:'ilt20',k:'UAE · 6 TEAMS',t:'ILT20 2026',fmt:'DOUBLE RR · PLAYOFFS',abbr:'ILT20',col:'#991b1b',live:hasLg('ILT20'),st:{edition:null,league:'ILT20',format:'T20',shape:'league',overs:5,women:false,nation:'LG-ILT20-ADKR'}},
{id:'champions',k:'ODI · 8 TEAMS',t:'CHAMPIONS CUP',fmt:'2 GROUPS → SEMIS → FINAL',abbr:'CC',col:'#0e4d64',live:hasEd('champions'),st:{edition:'champions',league:null,format:'ODI',shape:'full',overs:10,women:false,nation:'IND'}},
{id:'triseries',k:'ODI · 3 TEAMS',t:'TRI-SERIES',fmt:'DOUBLE RR → TOP 2 FINAL',abbr:'TRI',col:'#b45309',live:hasEd('triseries'),st:{edition:'triseries',league:null,format:'ODI',shape:'full',overs:10,women:false,nation:'AUS'}}
];
return base;
}
function tournEmblem(c){
if(TC.Emblems&&typeof TC.Emblems.tournament==='function'){
try{return TC.Emblems.tournament(c.id,94);}catch(e){}
}
return h('div','rc-tc-emblem',{style:'--tc-col:'+c.col,'aria-hidden':'true'},[
svg(c.live?'trophy':'lock','rc-tc-emblem-ic'),
h('span','rc-tc-emblem-abbr',{text:c.abbr})
]);
}
function tournHubSection(){
var row=h('div','rc-tourn-strip');
var m=M();
tournDefs().forEach(function(c){
var card=tap(h('button','rc-tcard'+(c.live?'':' is-upcoming'),{type:'button','aria-label':c.t+(c.live?'. '+c.fmt:'. Upcoming')},[
h('span','rc-tcard-head',{text:c.t}),
tournEmblem(c),
c.live?h('span','rc-tcard-fmt',{text:c.k}):h('span','rc-tcard-up',{text:'UPCOMING'}),
h('span','rc-tcard-sub',{text:c.live?c.fmt:'COMING SOON'})
]),function(){
if(!c.live||!c.st){MU.toast(c.t+' is upcoming.');return;}
show('setup',{id:'worldcup',st:Object.assign({},m.setup('worldcup'),c.st)});
});
row.appendChild(card);
});
return section('TOURNAMENTS',[row],'md-sec--tourn');
}
BUILDERS.tournaments=function(){
var m=M(),cup=m.cupInProgress();
var topBar=h('header','rc-top rc-top--sub',null,[
h('div','rc-top-left',null,[
tap(h('button','rc-back-pill',{type:'button','aria-label':'Back'},[svg('back'),h('span',null,{text:'BACK'})]),function(){MU.back();},'ui_back'),
h('div','rc-brand',null,[h('img','rc-brand-badge',{src:'./src/assets/images/matchday_cricket_icon_1798579510810.jpg',alt:'',width:'28',height:'28'}),h('span','rc-brand-a',{text:'MATCHDAY '}),h('span','rc-brand-b',{text:'CRICKET'})])
])
]);
var banner=h('div','rc-skew-banner',null,[
h('h2','rc-skew-title',{text:'TOURNAMENTS'}),
cup?tap(h('button','rc-resume-pill',{type:'button'},[h('span',null,{text:'RESUME: '+upper(cup.name)})]),function(){S.cupFrom='tournaments';m.cupResume();}):null
]);
var track=h('div','rc-tourn-bento');
tournDefs().forEach(function(c){
var card=tap(h('button','rc-tcard'+(c.live?'':' is-upcoming'),{type:'button','aria-label':c.t+(c.live?'. '+c.fmt:'. Upcoming')},[
h('span','rc-tcard-head',{text:c.t}),
tournEmblem(c),
c.live?h('span','rc-tcard-fmt',{text:c.k}):h('span','rc-tcard-up',{text:'UPCOMING'}),
h('span','rc-tcard-sub',{text:c.live?c.fmt:'COMING SOON'})
]),function(){
if(!c.live||!c.st){MU.toast(c.t+' is upcoming.');return;}
S.cupFrom='tournaments';
show('setup',{id:'worldcup',st:Object.assign({},m.setup('worldcup'),c.st)});
});
track.appendChild(card);
});
var trophyPanel=h('aside','rc-tourn-hero',{'aria-hidden':'true'},[
h('div','rc-tourn-hero-frame',null,[
h('img','rc-tourn-hero-img',{src:'./src/assets/images/rc_trophy_hero_1797706932179.jpg',alt:'',loading:'eager',decoding:'async'}),
h('div','rc-tourn-hero-cap',null,[
h('span','rc-tourn-hero-k',{text:'ALL CHAMPIONSHIPS'}),
h('span','rc-tourn-hero-t',{text:'PLAY FOR THE CUP'})
])
])
]);
var ctBar=null;
var ctListEl=null;
if(TC.CustomTourUI&&typeof TC.CustomTourUI.openCreator==='function'&&TC.CustomTour){
  var createBtn=tap(h('button','rc-ct-create',{type:'button'},[
    h('span','rc-ct-plus',{text:'+'}),
    h('span','rc-ct-ctxt',null,[
      h('b',null,{text:'CREATE CUSTOM TOURNAMENT'}),
      h('small',null,{text:'Mix Nations, All-Stars & Franchises · 4–16 Teams · Custom Overs'})
    ])
  ]),function(){
    TC.CustomTourUI.openCreator({onBack:function(){show('tournaments',{});}});
  });
  ctBar=h('div','rc-ct-top',null,[createBtn]);
  var saved=TC.CustomTour.list();
  if(saved.length){
    ctListEl=h('div','rc-ct-saved',null,[
      h('span','rc-ct-shdr',{text:'MY CUSTOM TOURNAMENTS'}),
      h('div','rc-ct-list',null,saved.map(function(ct){
        var pr=TC.CustomTour.progressOf(ct);
        var ov=TC.CustomTour.oversOf(ct);
        var metaText=(ct.format==='CUSTOM'?ov+' OV':ct.format)+' · '+pr.done+'/'+pr.total+(ct.status==='complete'&&ct.champion?' · CHAMPION: '+upper(TC.CustomTour.teamMeta(ct.champion).short):'');
        var item=h('div','rc-ct-item'+(ct.status==='complete'?' is-done':''));
        var openB=tap(h('button','rc-ct-open',{type:'button'},[
          h('b',null,{text:upper(ct.name)}),
          h('small',null,{text:metaText}),
          h('span','rc-ct-go',{text:ct.status==='complete'?'VIEW':'RESUME'})
        ]),function(){
          TC.CustomTourUI.openHub(ct.id,{onBack:function(){show('tournaments',{});}});
        });
        var armed=false;
        var delB=h('button','rc-ct-del',{type:'button','aria-label':'Delete '+ct.name},'\u2715');
        delB.addEventListener('click',function(ev){
          ev.stopPropagation();
          if(!armed){armed=true;delB.textContent='DEL?';delB.classList.add('is-arm');return;}
          TC.CustomTour.remove(ct.id);
          sfx('ui_back');
          show('tournaments',{});
        });
        item.appendChild(openB);
        item.appendChild(delB);
        return item;
      }))
    ]);
  }
}
var main=h('div','rc-tourn-stage',null,[
h('div','rc-tourn-left',null,[ctBar,ctListEl,track]),
trophyPanel
]);
var foot=h('footer','rc-step-foot',null,[
tap(h('button','rc-nav-arrow rc-nav-arrow--back',{type:'button','aria-label':'Back'},[h('span',null,{text:'\u00ab'})]),function(){MU.back();},'ui_back'),
h('div','rc-tourn-hint',{text:'SELECT ANY TOURNAMENT OR CREATE YOUR OWN'}),
h('span','rc-nav-spacer',{'aria-hidden':'true'})
]);
return h('div','rc-full-screen rc-tourn-screen',{role:'dialog','aria-label':'Tournaments'},[
h('div','rc-bg rc-bg--stadium',{'aria-hidden':'true'}),
topBar,
banner,
main,
foot
]);
};
BUILDERS.hub=function(){
var m=M(),cup=m.cupInProgress();
var tmCount=0;
try{tmCount=TC.TourMaker&&typeof TC.TourMaker.list==='function'?TC.TourMaker.list().length:0;}catch(e){}
var ctCount=0;
try{ctCount=TC.CustomTour&&typeof TC.CustomTour.list==='function'?TC.CustomTour.list().length:0;}catch(e){}
var scnStarsCount=0,scnMax=0;
try{if(TC.Scenarios){scnStarsCount=TC.Scenarios.totalStars();scnMax=TC.Scenarios.maxStars();}}catch(e){}

var topBar=h('header','rc-top rc-top--sub',null,[
h('div','rc-top-left',null,[
tap(h('button','rc-back-pill',{type:'button','aria-label':'Back'},[svg('back'),h('span',null,{text:'BACK'})]),function(){MU.back();},'ui_back'),
h('div','rc-brand',null,[h('img','rc-brand-badge',{src:'./src/assets/images/matchday_cricket_icon_1798579510810.jpg',alt:'',width:'28',height:'28'}),h('span','rc-brand-a',{text:'MATCHDAY '}),h('span','rc-brand-b',{text:'CRICKET'})])
]),
cup?tap(h('button','rc-resume-pill',{type:'button'},[h('span',null,{text:'RESUME: '+upper(cup.name)})]),function(){S.cupFrom='hub';m.cupResume();}):null
]);

var banner=h('div','rc-skew-banner',null,[
h('h2','rc-skew-title',{text:'ALL MODES'})
]);

function catCard(opts){
var imgEl=h('img','rc-am-bg',{src:opts.img,alt:'',loading:'eager',decoding:'async'});
var card=tap(h('button','rc-am-card rc-am-card--'+opts.cls,{type:'button','aria-label':opts.title+'. '+opts.sub},[
imgEl,
h('span','rc-am-scrim',{'aria-hidden':'true'}),
h('span','rc-am-top',null,[
h('span','rc-am-k',{text:opts.kicker}),
opts.badge?h('span','rc-am-badge',{text:opts.badge}):null
]),
h('span','rc-am-bot',null,[
h('span','rc-am-ic',null,svg(opts.icon)),
h('span','rc-am-t',{text:opts.title}),
h('span','rc-am-sub',{text:opts.sub})
])
]),opts.go);
return card;
}

var grid=h('div','rc-am-grid',null,[
catCard({
cls:'tourn',
kicker:'CHAMPIONSHIPS',
badge:ctCount?ctCount+' CUSTOM':null,
icon:'trophy',
title:'TOURNAMENTS',
sub:'World Cups, 2026 leagues & custom cups with full scorecards & Top 5 stats',
img:'./src/assets/images/rc_trophy_hero_1797706932179.jpg',
go:function(){MU.openTournaments('hub');}
}),
catCard({
cls:'tourmaker',
kicker:'BILATERAL SERIES',
badge:tmCount?tmCount+' SAVED':'NEW',
icon:'chase',
title:'TOUR MAKER',
sub:'Mix T20, ODI & Test matches in one full tour schedule before you play',
img:'./src/assets/images/rc_stadium_backdrop_1797706930744.jpg',
go:function(){
if(TC.TourMakerUI&&typeof TC.TourMakerUI.open==='function'){TC.TourMakerUI.open({onBack:function(){show('hub',{});}});return;}
MU.toast('Tour Maker unavailable.');
}
}),
catCard({
cls:'short',
kicker:'7 QUICK GAMES',
badge:null,
icon:'six',
title:'SHORT GAMES',
sub:'Gully, Back Garden, The Hallway, Super Over, Last Over, Bowl Out & Six Smash',
img:'./src/assets/images/bento_quick_play_1797631226256.jpg',
go:function(){S.navDir='fwd';show('short_games',{});}
}),
catCard({
cls:'challenges',
kicker:'DAILY & LIBRARY',
badge:scnMax?(scnStarsCount+'/'+scnMax+' \u2605'):null,
icon:'star',
title:'CHALLENGES & SCENARIOS',
sub:'Daily Challenge, Daily Smash, Weekly Scenarios & Trophy Cabinet',
img:'./src/assets/images/bento_daily_challenge_1797631226707.jpg',
go:function(){S.navDir='fwd';show('challenges',{tab:'challenges'});}
})
]);

var utilItems=[
{lbl:'PRACTICE NETS',ic:'nets',go:function(){show('setup',{id:'nets'});}},
{lbl:'PASS & PLAY',ic:'phone',go:function(){
var saved=m.pnpSaved?m.pnpSaved():null,tour=!saved&&m.pnpTour?m.pnpTour.current():null;
if(saved)m.pnpResume();else if(tour)m.pnpTourShow();else show('setup',{id:'pnp'});
}},
{lbl:'CUSTOM MATCH',ic:'sliders',go:function(){show('setup',{id:'custom'});}},
{lbl:'ENTER A CODE',ic:'code',go:function(){show('code',{});}}
];
var strip=h('nav','rc-am-strip',{'aria-label':'More quick options'},utilItems.map(function(u){
return tap(h('button','rc-am-pill',{type:'button'},[svg(u.ic),h('span',null,{text:u.lbl})]),u.go);
}));

var main=h('div','rc-am-stage',null,[grid,strip]);
return h('div','rc-full-screen rc-modes-screen',{role:'dialog','aria-label':'All Modes'},[
h('div','rc-bg rc-bg--stadium',{'aria-hidden':'true'}),
topBar,
banner,
main
]);
};

BUILDERS.short_games=function(){
var m=M();
var hasGully=!!(TC.Gully&&typeof TC.Gully.hubRow==='function');
var hasGarden=!!(TC.Garden&&typeof TC.Garden.hubRow==='function');
var hasHallway=!!(TC.Hallway&&typeof TC.Hallway.hubRow==='function');

var defs=[
{id:'gully',name:'GULLY',tag:'STREET RULES',sub:'Six overs on the lane. One-tip out & tight walls.',icon:'bat',ok:hasGully||!!m.info('gully')},
{id:'garden',name:'BACK GARDEN',tag:'12 BALLS',sub:'Today\'s garden targets. Clear the fence, mind the greenhouse.',icon:'fence',ok:hasGarden||!!m.info('garden')},
{id:'hallway',name:'THE HALLWAY',tag:'5 HOMES',sub:'Twelve balls indoors. Pick your room and play tight.',icon:'door',ok:hasHallway||!!m.info('hallway')},
{id:'superover',name:'SUPER OVER',tag:'1 OVER',sub:'Six balls each. High-pressure tie-breaker shootout.',icon:'superover',ok:!!m.info('superover')},
{id:'lastover',name:'LAST OVER TO WIN',tag:'CLUTCH CHASE',sub:'Step in for the final over and pull off the win.',icon:'clock',ok:!!m.info('lastover')},
{id:'bowlout',name:'BOWL THEM OUT',tag:'AIM & FIRE',sub:'Five deliveries at the stumps. Knock them over to win.',icon:'stumps',ok:!!m.info('bowlout')},
{id:'sixsmash',name:'SIX SMASH',tag:'ARCADE',sub:'Maximums only. Stack multipliers for a top medal.',icon:'six',ok:!!m.info('sixsmash')}
];

var topBar=h('header','rc-top rc-top--sub',null,[
h('div','rc-top-left',null,[
tap(h('button','rc-back-pill',{type:'button','aria-label':'Back'},[svg('back'),h('span',null,{text:'BACK'})]),function(){goHub();},'ui_back'),
h('div','rc-brand',null,[h('img','rc-brand-badge',{src:'./src/assets/images/matchday_cricket_icon_1798579510810.jpg',alt:'',width:'28',height:'28'}),h('span','rc-brand-a',{text:'MATCHDAY '}),h('span','rc-brand-b',{text:'CRICKET'})])
])
]);
var banner=h('div','rc-skew-banner',null,[h('h2','rc-skew-title',{text:'SHORT GAMES'})]);

var grid=h('div','rc-sg-grid');
defs.forEach(function(g){
var rec=m.info(g.id)?keepNums(recLine(g.id)||''):'';
var card=tap(h('button','rc-sg-card rc-sg-card--'+g.id+(g.ok?'':' is-off'),{type:'button','aria-label':g.name+'. '+g.sub},[
h('span','rc-sg-top',null,[
h('span','rc-sg-ic',null,svg(g.icon)),
h('span','rc-sg-tag',{text:g.tag})
]),
h('b','rc-sg-t',{text:g.name}),
h('span','rc-sg-sub',{text:g.sub}),
h('span','rc-sg-foot',null,[
rec?h('span','rc-sg-rec num',{text:rec}):h('span','rc-sg-play',{text:'PLAY NOW'}),
svg('next','rc-sg-chev')
])
]),function(){
if(!g.ok){MU.toast(g.name+' is not available right now.');return;}
if(g.id==='gully'||g.id==='garden'||g.id==='hallway'){homeGo(g.id);return;}
show('setup',{id:g.id});
});
grid.appendChild(card);
});

return h('div','rc-full-screen rc-modes-screen rc-sg-screen',{role:'dialog','aria-label':'Short Games'},[
h('div','rc-bg rc-bg--stadium',{'aria-hidden':'true'}),
topBar,
banner,
h('div','rc-am-stage',null,[grid])
]);
};

BUILDERS.challenges=function(d){
var activeTab=(d&&d.tab==='scenarios')?'scenarios':'challenges';
var S0=SCN(),now=scnNow();

var topBar=h('header','rc-top rc-top--sub',null,[
h('div','rc-top-left',null,[
tap(h('button','rc-back-pill',{type:'button','aria-label':'Back'},[svg('back'),h('span',null,{text:'BACK'})]),function(){goHub();},'ui_back'),
h('div','rc-brand',null,[h('img','rc-brand-badge',{src:'./src/assets/images/matchday_cricket_icon_1798579510810.jpg',alt:'',width:'28',height:'28'}),h('span','rc-brand-a',{text:'MATCHDAY '}),h('span','rc-brand-b',{text:'CRICKET'})])
])
]);
var tabBar=h('div','rc-chs-tabs',{role:'tablist'});
var bodyWrap=h('div','rc-chs-body');

function paint(){
tabBar.innerHTML='';
bodyWrap.innerHTML='';
[{id:'challenges',l:'DAILY & CHALLENGES'},{id:'scenarios',l:'SCENARIOS'}].forEach(function(t){
var tb=tap(h('button','rc-chs-tab'+(activeTab===t.id?' is-on':''),{type:'button',role:'tab','aria-selected':activeTab===t.id?'true':'false'},t.l),function(){
activeTab=t.id;paint();
});
tabBar.appendChild(tb);
});

if(activeTab==='challenges'){
var day=dailyTile(true);
var dsm=dsmTile();
var today=todayEl(day,dsm);
var sea=null;
try{sea=TC.SeasonsUI&&typeof TC.SeasonsUI.strip==='function'?TC.SeasonsUI.strip({any:true}):null;}catch(eSe){sea=null;}
var cab=cabinetEl();
var cStack=h('div','rc-chs-stack',null,[gamesEl(),today,sea,cab].filter(Boolean));
if(!cStack.childNodes.length)cStack.appendChild(h('p','sec-note',{text:'Daily challenges will appear here shortly.'}));
bodyWrap.appendChild(cStack);
}else{
if(!S0){
bodyWrap.appendChild(h('p','sec-note',{text:'Scenarios are not available yet.'}));
return;
}
var total=S0.totalStars(),ws=S0.weekStars(now);
var hero=h('div','md-hero md-hero--scn',null,[
h('p','md-hero-t',{text:total+' OF '+S0.maxStars()+' STARS'}),
h('p','md-hero-l',{text:total>=S0.maxStars()?'Three stars in every scenario!':'All '+S0.LIBRARY.length+' open. Pick any moment to replay.'})
]);
var week=section('THIS WEEK · '+S0.weekLabel(now),[h('div','md-scn-rows',null,ws.ids.map(function(id){return scnRow(id,now);})),
h('p','md-scn-cdline',null,[h('span',null,{text:nbStars(ws.stars+' OF '+ws.of+' \u2605')+' THIS WEEK\u00a0· '}),h('span','md-scn-cd num',{text:'NEW IN '+S0.countdown(S0.refreshIn(now))})])],'md-sec--scnweek');
var inWeek={};ws.ids.forEach(function(id){inWeek[id]=true;});
var order=S0.LIBRARY.map(function(s,i){return{id:s.id,i:i,u:s.unlock,b:S0.best(s.id)};}).filter(function(x){return!inWeek[x.id];});
order.sort(function(a,b){return(a.b>=3)-(b.b>=3)||a.u-b.u||a.i-b.i;});
var next=order.filter(function(x){return x.b<3;}).slice(0,4),nextIds={};
next.forEach(function(x){nextIds[x.id]=true;});
var rest=order.filter(function(x){return!nextIds[x.id];});
var sStack=h('div','rc-chs-stack',null,[
hero,
week,
next.length?section('NEXT UP',[h('div','md-scn-rows',null,next.map(function(x){return scnRow(x.id,now);}))],'md-sec--scntier md-sec--scnnext'):null,
rest.length?section('EVERY SCENARIO',[h('div','md-scn-rows',null,rest.map(function(x){return scnRow(x.id,now);}))],'md-sec--scntier'):null
].filter(Boolean));
bodyWrap.appendChild(sStack);
}
}
paint();

var banner=h('div','rc-skew-banner rc-chs-banner',null,[
h('h2','rc-skew-title',{text:'CHALLENGES & SCENARIOS'}),
tabBar
]);
var el=h('div','rc-full-screen rc-modes-screen rc-chs-screen',{role:'dialog','aria-label':'Challenges and Scenarios'},[
h('div','rc-bg rc-bg--stadium',{'aria-hidden':'true'}),
topBar,
banner,
h('div','rc-am-stage rc-chs-stage',null,[bodyWrap])
]);
el.__mounted=function(){scnTimer(el);};
el.__unmount=function(){scnTimerStop(el);};
return el;
};




function SCN(){return TC.Scenarios||null;}
function scnNow(){var m=M();return m&&m.scnNow?m.scnNow():new Date();}
function scnStars(n,cls){
return h('span','md-scn-st '+(cls||''),{'aria-label':n+' of 3 stars'},[0,1,2].map(function(i){return h('span','md-scn-s'+(i<n?' is-on':''),null,svg('star'));}));
}
function scnIc(kind){return svg(kind==='bowl'?'ball':'bat');}






function scnKey(id){var S0=SCN();return S0&&typeof S0.gateId==='function'?S0.gateId(id):'scn-'+id;}


function scnGate(id){
var St=TC.Store;
try{return St&&typeof St.gameGate==='function'?St.gameGate({id:scnKey(id)}):null;}catch(e){return null;}
}

function scnGo(id,go){return gateGo(scnKey(id),go);}

function gateGo(gid,go){
var SU=TC.StoreUI;
if(!SU||typeof SU.gateGame!=='function'){go();return true;}
return SU.gateGame({id:gid},go);
}

function scnOpen(id){
var m=M(),g=scnGate(id);
if(!m)return;
if(g&&g.ok===false&&TC.StoreUI){scnGo(id,function(){m.scenario(id,{skipIntro:true});});return;}
m.scenario(id);
}


function scnTry(id,played){
var g=scnGate(id);
if(!g)return null;




if(g.ok)return g.free==='first'&& !played?{k:'first',text:'FIRST TRY FREE'}:null;

var ms=Math.max(0,num(g.msLeft,0));
return{k:'wait',text:'NEXT GAME IN\u00a0'+Math.max(1,Math.ceil(ms/60000))+'\u00a0MIN',ms:ms};
}
MU.scnTry=scnTry;

var TRY_NOTE='The first try at each is free. After that, a try uses one of your free games.';



function tryNoteText(){
var St=TC.Store,G=null;
try{G=St&&typeof St.games==='function'?St.games():null;}catch(e){G=null;}
if(!G||G.unlimited)return TRY_NOTE;
var max=num(G.max,3),n=Math.max(0,Math.round(num(G.n,max))),mins=Math.round(num(St.GAMES_REFILL,30*60000)/60000);
return'Your first try at each is free. After that, a try uses 1 of your '+max+' free games: '+(n>0?n+' left':'none left now')+
'. All '+max+' come back '+mins+' minutes after you run out.';
}
MU._tryNoteText=tryNoteText;
function tryNoteEl(){return h('p','sec-note md-scn-trynote',{text:tryNoteText(),'data-try-note':'1'});}
function anyFirst(ids){for(var i=0;i<ids.length;i++){var t=scnTry(ids[i],false);if(t&&t.k==='first')return true;}return false;}

function scnTryEl(id,played,quiet){
var t=scnTry(id,played),el=h('span','md-scn-try',{'data-scn-try':id,'data-played':played?'1':null,'data-quiet':quiet?'1':null});
scnTryPaint(el,t);
return el;
}
function scnTryPaint(el,t){
if(t&&t.k==='first'&&el.getAttribute('data-quiet')==='1')t=null;
el.hidden= !t;
el.className='md-scn-try'+(t?' md-scn-try--'+t.k:'');
if(!t||el.getAttribute('data-k')===t.k+t.text)return;
el.setAttribute('data-k',t.k+t.text);
el.innerHTML='';
append(el,[t.k==='wait'?svg('clock'):null,h('span',null,{text:t.text})]);
}


function scnTries(el){
var list=el?el.querySelectorAll('[data-scn-try]'):[],next=0;
for(var i=0;i<list.length;i++){
var t=scnTry(list[i].getAttribute('data-scn-try'),list[i].getAttribute('data-played')==='1');
scnTryPaint(list[i],t);
if(t&&t.k==='wait'){var d=t.ms%60000||60000;if(!next||d<next)next=d;}
}
if(!el)return;
var notes=el.querySelectorAll('[data-try-note]');
for(var j=0;j<notes.length;j++){var nt=tryNoteText();if(notes[j].textContent!==nt)notes[j].textContent=nt;}
window.clearTimeout(el.__scnTryT);
el.__scnTryT=next?window.setTimeout(function(){if(el.isConnected)scnTries(el);},next+50):0;
}

function scnTimer(el){
var S0=SCN();
if(!S0|| !el)return;
var key=S0.week(scnNow()).key,day=S0.daily?S0.daily.day(scnNow()): -1;
var tick=function(){
if(!el.isConnected){scnTimerStop(el);return;}
var now=scnNow();

if(S0.week(now).key!==key||(S0.daily&&S0.daily.day(now)!==day)){scnTimerStop(el);if(S.el===el)show(S.screen,S.data);return;}
var txt='NEW IN '+S0.countdown(S0.refreshIn(now)),list=el.querySelectorAll('.md-scn-cd');
for(var i=0;i<list.length;i++)if(list[i].textContent!==txt)list[i].textContent=txt;
var dc=el.querySelectorAll('.md-day-cd[data-cd]');
for(var j=0;j<dc.length;j++){var dt=dayCdText(now);if(dc[j].textContent!==dt)dc[j].textContent=dt;}
scnTries(el);
};
scnTimerStop(el);
el.__scnT=window.setInterval(tick,20000);

try{if(TC.Store&&typeof TC.Store.on==='function')el.__scnOff=TC.Store.on(function(){if(el.isConnected)scnTries(el);});}catch(e){}
scnTries(el);
}
function scnTimerStop(el){
if(el&&el.__scnT){window.clearInterval(el.__scnT);el.__scnT=0;}
if(el&&el.__scnOff){try{el.__scnOff();}catch(e){}el.__scnOff=null;}
if(el&&el.__scnTryT){window.clearTimeout(el.__scnTryT);el.__scnTryT=0;}
}

function scnWeekSection(newOk){
var S0=SCN(),m=M();
if(newOk===undefined)newOk=true;
if(!S0|| !m|| !m.scenario)return null;
var now=scnNow(),w=S0.week(now),ws=S0.weekStars(now);
var tiles=h('div','md-scn-tiles',null,ws.ids.map(function(id){
var c=S0.card(id,now),best=S0.best(id),played= !!S0.store().best[id];

return tap(h('button','md-scn-tile md-scn-tile--'+c.kind+(c.tag?' md-scn-tile--cal':''),{type:'button','aria-label':(c.tag?c.tag+'. ':'')+c.title+'. '+c.brief},[
h('span','md-scn-tile-top',null,[h('span','md-scn-tile-ic',null,scnIc(c.kind)),h('span','md-scn-tile-k',{text:c.kind==='bowl'?'BOWL':'BAT'})]),
c.tag?h('span','md-scn-tile-tag',{text:c.tag}):null,
h('span','md-scn-tile-t',{text:c.title}),


h('span','md-scn-tile-l num',{text:marks(c.board.line+(best<3&&c.stars&&c.stars[2]?' · 3\u00a0STARS: '+upper(c.stars[2]):''))}),
scnTryEl(id,played,true),
played?scnStars(best,'md-scn-st--sm'):freshMark(newOk)
]),function(){scnOpen(id);});
}));
var head=h('div','md-scn-head',null,[
h('span','md-scn-wk',{text:glued(S0.weekLabel(now)+' · '+nbStars(ws.stars+' OF '+ws.of+' \u2605'))}),
h('span','md-scn-cd num',{text:'NEW IN '+S0.countdown(S0.refreshIn(now))})
]);
var tryNote=anyFirst(ws.ids)?tryNoteEl():null;

var total=S0.totalStars();
var lib=tap(h('button','md-row md-scn-librow',{type:'button'},[
h('span','md-row-ic md-scn-libic',null,svg('clock')),
h('span','md-row-txt',null,[h('span','md-row-t',{text:'THE LIBRARY'}),
h('span','md-row-l',{text:glued('ALL '+S0.LIBRARY.length+' OPEN · '+nbStars(total+' OF '+S0.maxStars()+' \u2605'))})]),
svg('next','md-row-chev')
]),function(){show('scn_library',{});});
return section('SCENARIOS · THIS WEEK',[h('div','md-scn-week',null,[head,tiles]),tryNote,lib],'md-sec--scn');
}




function dayCdText(now){
var S0=SCN(),ms=S0&&S0.daily&&typeof S0.daily.refreshIn==='function'?S0.daily.refreshIn(now):0,t=S0&&S0.countdown?S0.countdown(ms):'';
return t?'NEW ONES IN\u00a0'+t.replace(/ /g,'\u00a0'):'';
}
MU._dayCdText=dayCdText;



function todayEl(day,dsm){
if(!day&& !dsm)return null;
var now=scnNow();
return h('section','md-today'+(day&&dsm?' md-today--pair':''),{'aria-label':'Today'},[
h('div','md-today-h',null,[h('span','md-today-k',{text:'TODAY'}),h('span','md-day-cd num',{'data-cd':'new',text:dayCdText(now)})]),
day,dsm]);
}
function dailyTile(newOk){
var S0=SCN(),m=M();
if(newOk===undefined)newOk=true;
if(!S0|| !S0.daily|| !m|| !m.scenario)return null;
var now=scnNow(),t=S0.daily.today(now),c=S0.card(t.id,now),e=t.entry;
if(!c)return null;
var line=h('span','md-day-l',null,[t.streak>0?h('span','md-day-streak',{text:t.streak+' IN A ROW'}):null,scnTryEl(t.id,!!e)]);
return tap(h('button','md-day md-day--'+c.kind,{type:'button','data-day':t.id,'aria-label':'Today\'s challenge. '+c.title+'. '+c.brief},[
h('span','md-day-ic',null,svg('day')),
h('span','md-day-txt',null,[h('span','md-day-k',{text:'THE CHALLENGE'}),h('span','md-day-t',{text:c.title}),line]),





e?scnStars(e.s,'md-scn-st--sm md-day-st'):h('span','md-dsm-go md-day-go',null,[h('span',null,{text:'PLAY'}),svg('play')])
]),function(){scnOpen(t.id);});
}


function kNum(n){n=Math.round(num(n,0));return n>=10000?Math.round(n/1000)+'K':n>=1000?(Math.floor(n/100)/10)+'K':String(n);}
function dsmTile(){
var m=M(),D=m&&m.dsmash;
if(!D||typeof D.today!=='function'||typeof D.go!=='function')return null;
var t=null;
try{t=D.today();}catch(e){t=null;}
if(!t)return null;
var line=glued(!t.taken?'SIX SMASH · FIRST TRY COUNTS':t.done?'TODAY '+fmtInt(t.score)+(t.best&&t.best.s>t.score?' · BEST DAY '+fmtInt(t.best.s):''):'TODAY\'S TRY WAS LEFT EARLY');
var right= !t.taken?h('span','md-dsm-go',null,[h('span',null,{text:'PLAY'}),svg('play')]):h('span','md-dsm-go md-dsm-go--prac',{text:'PRACTISE'});
return tap(h('button','md-dsm'+(t.taken?' is-taken':''),{type:'button','data-dsm':String(t.day),
'aria-label':'The Daily Smash. '+(t.taken?(t.done?'Today '+t.score+' points. Practice is free.':'Today\'s try was left early. Practice is free.'):'Six Smash: today\'s twenty balls, the same for everyone. Your first try counts.')},[
h('span','md-dsm-ic',null,svg('six')),
h('span','md-dsm-txt',null,[h('span','md-dsm-k',{text:'THE DAILY SMASH'}),h('span','md-dsm-l num',{text:line})]),
right
]),function(){D.go({});});
}





MU.openDaily=function(o){
o=o||{};
var S0=SCN(),m=M();
if(!S0|| !S0.daily|| !m|| !m.scenario)return false;
var t=null;
try{t=S0.daily.today(scnNow());}catch(e){t=null;}
if(!t|| !t.id|| !S0.get(t.id))return false;
var id=t.id,from=o.from||null;
var leave=typeof o.leave==='function'?o.leave:function(go){go();};
var g=scnGate(id);
if(g&&g.ok===false&&TC.StoreUI){scnGo(id,function(){leave(function(){m.scenario(id,{skipIntro:true,from:from});});});return true;}
leave(function(){m.scenario(id,{from:from});});
return true;
};

function beatEl(b){
if(!b)return null;
return h('div','md-beat',{'aria-label':'To beat: '+b.stars+' stars. '+(b.words||'')},[h('span','md-beat-k',{text:'TO BEAT'}),
scnStars(b.stars,'md-scn-st--sm'),h('b','md-beat-w',{text:b.words||''})]);
}

function vsEl(vs){
if(!vs)return null;
var k=vs.cmp>0?'won':vs.cmp===0?'tie':'lost';
var head={won:'YOU BEAT IT',tie:'LEVEL',lost:'NOT BEATEN'}[k],line={won:'Send it back. See what they do.',tie:'The same score.',lost:'Their score stands.'}[k];
return h('div','md-vs md-vs--'+k,null,[
h('p','md-vs-h',null,[h('b',null,{text:head}),h('span',null,{text:line})]),
h('div','md-vs-r',null,[h('span','md-vs-k',{text:'THEIRS'}),scnStars(vs.theirs.stars,'md-scn-st--xs'),h('span','md-vs-w',{text:vs.tw})]),
h('div','md-vs-r is-you',null,[h('span','md-vs-k',{text:'YOURS'}),scnStars(vs.mine.stars,'md-scn-st--xs'),h('span','md-vs-w',{text:vs.mw})])
]);
}

function chalParts(ch,words){
if(!ch)return null;
words=words||['CHALLENGE','A FRIEND'];
var strip=h('div','md-chal',{hidden:''},[h('span','md-chal-k',{text:'YOUR CODE'}),h('b','md-chal-c',{text:ch.shown}),
h('span','md-chal-l',{text:'A friend types it in Play Now: ENTER\u00a0A\u00a0CODE.'})]);

var b=btn('btn-secondary md-share md-chal-b',[svg('share'),h('span','md-chal-t',null,[h('span',null,{text:words[0]}),' ',h('span',null,{text:words[1]})])],function(){
strip.hidden=false;
try{strip.scrollIntoView({block:'nearest'});}catch(e){}
var m=M();
if(m&&m.shareChallenge)m.shareChallenge(ch);
},{label:words[0]==='SHARE'?'Share your result':'Challenge a friend'});
return{strip:strip,btn:b};
}

function dayHistEl(hist){
return h('div','md-dh',{role:'list','aria-label':'The last seven days'},(hist||[]).map(function(x){
var st='';
for(var i=0;i<3;i++)st+=x.e&&i<x.e.s?'\u2605':'\u2606';
return h('div','md-dh-d'+(x.today?' is-today':'')+(x.e?' is-played':''),{role:'listitem','aria-label':x.wd+' '+x.d+': '+(x.e?x.e.s+' stars':'not played')},[
h('span','md-dh-wd',{text:x.wd}),h('span','md-dh-st',{text:x.e?st:'\u2013'})
]);
}));
}

function scnRow(id,now){
var S0=SCN(),m=M(),c=S0.card(id,now),played= !!S0.store().best[id];
var right=c.locked?h('span','md-scn-lock',null,[svg('lock'),h('b','num',{text:c.unlock+' \u2605'})]):
scnStars(played?c.best:0,'md-scn-st--sm');
return tap(h('button','md-scn-row md-scn-row--'+c.kind+(c.locked?' is-locked':'')+(c.featured?' is-week':''),{type:'button','aria-label':c.title+(c.locked?'. Locked':'')},[
h('span','md-scn-row-ic',null,scnIc(c.kind)),
h('span','md-scn-row-txt',null,[h('span','md-scn-row-t',{text:c.title}),h('span','md-scn-row-l',{text:c.locked?c.brief:(c.tag?[c.tag]:[]).concat([c.board.line],c.chips.slice(0,c.tag?1:2)).join('\u00a0· ')}),
c.locked?null:scnTryEl(id,played,true)]),
right
]),function(){
if(c.locked){MU.toast('Locked. '+c.unlock+' stars opens it. You have '+S0.totalStars()+'.');return;}
scnOpen(id);
},c.locked?'ui_back':undefined);
}
BUILDERS.scn_library=function(){
var S0=SCN(),m=M(),now=scnNow();
if(!S0)return panel('SCENARIOS',goHub,[h('p','sec-note',{text:'Not here yet.'})]);
var total=S0.totalStars(),nx=S0.nextUnlock(),ws=S0.weekStars(now),w=S0.week(now);


var hero=h('div','md-hero md-hero--scn',null,[
h('p','md-hero-t',{text:total+' OF '+S0.maxStars()+' STARS'}),
h('p','md-hero-l',{text:total>=S0.maxStars()?'Three stars in every one. The groundsman is impressed. He will not say so.':
'All '+S0.LIBRARY.length+' are open. Play any of them. NEXT UP is a good place to start.'})
]);
var week=section('THIS WEEK · '+S0.weekLabel(now),[h('div','md-scn-rows',null,ws.ids.map(function(id){return scnRow(id,now);})),
h('p','md-scn-cdline',null,[h('span',null,{text:nbStars(ws.stars+' OF '+ws.of+' \u2605')+' THIS WEEK\u00a0· '}),h('span','md-scn-cd num',{text:'NEW IN '+S0.countdown(S0.refreshIn(now))})])],'md-sec--scnweek');

var inWeek={};
ws.ids.forEach(function(id){inWeek[id]=true;});
var order=S0.LIBRARY.map(function(s,i){return{id:s.id,i:i,u:s.unlock,b:S0.best(s.id)};}).filter(function(x){return!inWeek[x.id];});
order.sort(function(a,b){return(a.b>=3)-(b.b>=3)||a.u-b.u||a.i-b.i;});
var next=order.filter(function(x){return x.b<3;}).slice(0,4),nextIds={};
next.forEach(function(x){nextIds[x.id]=true;});
var rest=order.filter(function(x){return!nextIds[x.id];});
var secs=[
next.length?section('NEXT UP',[h('div','md-scn-rows',null,next.map(function(x){return scnRow(x.id,now);}))],'md-sec--scntier md-sec--scnnext'):null,
rest.length?section('EVERY SCENARIO',[h('div','md-scn-rows',null,rest.map(function(x){return scnRow(x.id,now);}))],'md-sec--scntier'):null
].filter(Boolean);
var libNote=anyFirst(S0.LIBRARY.map(function(x){return x.id;}))?tryNoteEl():null;
var el=panel('SCENARIOS',function(){S.navDir='back';show('challenges',{tab:'scenarios'});},h('div','tx-stagger',null,[gamesEl(),hero,libNote,week].concat(secs)),null,{eyebrow:'CHALLENGES & SCENARIOS',cls:'md-panel--scn'});
el.__mounted=function(){scnTimer(el);};
el.__unmount=function(){scnTimerStop(el);};
return el;
};
function plural(n,a){return n+' '+a+(n===1?'':'s');}



function scnBoard(c,end){
var b=c.board,bt=teamById(b.batId);
return h('div','md-scn-board'+(end?' has-end':''),{'aria-label':b.bat+' '+b.score+' after '+b.overs+' overs. '+b.line+(end?'. '+end:'')},[
h('div','md-scn-bug',null,[
h('span','md-scn-bug-team',null,[badge(bt,22),h('b',null,{text:b.bat})]),
h('b','md-scn-bug-score num',{text:b.score}),

h('span','md-scn-bug-ov num',null,[String(b.overs),b.of?h('span','md-scn-bug-of',{text:'/'+b.of}):null,' OV']),
b.target?h('span','md-scn-bug-tgt num',{text:'TARGET '+b.target}):null
]),
h('div','md-scn-ask',null,[h('b','num',{text:b.line}),b.rrr?h('span','num',{text:'RRR '+b.rrr.toFixed(1)}):null]),

end?h('div','md-scn-end num',{text:glued(String(end).split(' · ').map(function(x){return x.replace(/ /g,'\u00a0');}).join(' · '))}):null
]);
}

function scnCrease(c){
var rows=(c.crease||[]).map(function(x){
return h('div','md-scn-bat'+(x.on?' is-on':''),null,[fitName('md-scn-bat-n',x.name+(x.on?' *':'')),h('b','num',{text:String(x.runs)}),h('span','md-scn-bat-b num',{text:'('+x.balls+')'})]);
});
var bw=c.bowler?h('div','md-scn-bowl'+(c.bowler.you?' is-you':''),null,[h('span','md-scn-bowl-k',{text:c.bowler.you?'YOU BOWL':'BOWLING'}),
nameEl('b',null,c.bowler.name),h('span',null,{text:c.bowler.type})]):null;
return h('div','md-scn-crease',null,[h('div','md-scn-bats',null,rows),bw]);
}
function scnStats(items){var g=statGrid(items);if(items.length===4)g.classList.add('md-stats--4');return g;}
function scnStarList(c,met,best){
return h('ol','md-scn-goals',null,(c.stars||[]).map(function(t,i){
var on=met? !!met[i]:i<(best||0);
return h('li','md-scn-goal'+(on?' is-on':''),null,[scnStars(i+1,'md-scn-st--xs'),h('span',null,{text:t})]);
}));
}
BUILDERS.scn_intro=function(d){

var c=d.card||{},go=function(){if(d.__went)return;scnGo(c.id,function(){if(d.__went)return;d.__went=true;if(typeof d.go==='function')d.go();});};


var cv=d.code||null,dv=d.daily||null;
var eyebrow=cv?'A FRIEND\'S CODE · '+(c.daily?'DAILY, '+c.daily.label:c.venue||''):dv?'TODAY\'S CHALLENGE · '+(c.venue||''):
(c.featured?'THIS WEEK · ':'SCENARIO · ')+(c.tag||c.eyebrow||'');
var mine=dv?[dv.entry?'BEST TODAY: '+stars(dv.entry.s):null,dv.streak>0?dv.streak+' IN A ROW':null].filter(Boolean).join(' · '):c.best?'YOUR BEST: '+stars(c.best):'';

var card=h('div','md-scn-card md-scn-card--'+(c.kind||'bat')+(cv?' md-scn-card--code':dv?' md-scn-card--day':''),null,[
h('div','md-scn-col md-scn-col--a',null,[
h('div','md-scn-top',null,[h('span','md-eyebrow',{text:glued(eyebrow)}),h('h1','md-scn-title',{text:c.title||''})]),
scnBoard(c),scnCrease(c),
h('div','md-scn-chips',null,(c.chips||[]).map(function(x){return h('span','md-scn-chip',{text:x});})),

dv&&mine?h('p','md-intro-best md-scn-day',{text:glued(mine)}):null
]),
h('div','md-scn-col md-scn-col--b',null,[
h('p','md-scn-brief',{text:c.brief||''}),
cv?null:h('p','md-scn-sub',{text:c.sub||''}),
h('div','md-scn-obj',null,[h('span','md-scn-obj-k',{text:'OBJECTIVE'}),h('b',null,{text:c.objective||''})]),
scnStarList(c,null,c.best),
cv?beatEl({stars:cv.theirs.stars,words:cv.words}):mine&& !dv?h('p','md-intro-best',{text:glued(mine)}):null,
btn('btn-primary btn-block md-go',[h('span',null,{text:c.kind==='bowl'?'TAKE THE BALL':'TAKE GUARD'}),svg('play','btn-play-ic')],go,{primary:true})
])
]);
var close=tap(h('button','btn btn-icon md-x',{type:'button','aria-label':'Back'},svg('close')),function(){MU.back();},'ui_back');
return h('div','md-screen--card md-screen--scn',{role:'dialog','aria-label':c.title||'Scenario'},[h('div','md-scrim md-scrim--deep'),close,card]);
};
BUILDERS.scn_result=function(d){
var m=M(),S0=SCN(),scn=d.scn||{},c=d.card||(S0?S0.card(scn.id):{}),v=d.v||{stars:0,met:[]},out=d.out||{},rec=d.rec||{};
var g=scn.goal?scn.goal.type:'chase',items;
if(g==='chase')items=[{k:'NEEDED',v:scn.target-scn.at.runs},{k:'SCORED',v:out.runs},{k:'BALLS LEFT',v:out.left},{k:'WICKETS LOST',v:out.lost}];
else if(g==='survive')items=[{k:'BALLS FACED',v:out.balls},{k:'WICKETS LOST',v:out.lost},{k:'RUNS',v:out.runs},{k:'BALLS LEFT',v:out.left}];
else if(g==='score')items=[{k:'ADDED',v:out.runs},{k:'BALLS',v:out.balls},{k:'WICKETS LOST',v:out.lost}];
else items=[{k:'CONCEDED',v:out.conceded},{k:'WICKETS',v:out.took,hot:out.took>0},{k:'BALLS',v:out.balls}];


var dv=d.daily||null,home= !!d.home,chal=chalParts(d.challenge,dv&&dv.today&& !d.code?['SHARE','RESULT']:null),dr=dv&&dv.rec;
var tags=dv?h('div','md-tags',null,[dr&&dr.newBest&&v.stars>0?h('span','md-tag md-tag--lime',{text:'NEW BEST TODAY'}):null,
dr&& !dr.newBest&& !dr.first&&dr.best.s>0?h('span','md-tag',{text:'BEST TODAY '+stars(dr.best.s)}):null,
dv.today&&dv.streak>0?h('span','md-tag md-tag--amber',{text:dv.streak+(dv.streak===1?' DAY':' DAYS')+' IN A ROW'}):null]):
h('div','md-tags',null,[rec.newBest&&v.stars>0?h('span','md-tag md-tag--lime',{text:'NEW BEST'}):null,
!rec.newBest&&rec.best>0?h('span','md-tag',{text:'BEST '+stars(rec.best)}):null,
c.featured&& !d.code?h('span','md-tag md-tag--amber',{text:'THIS WEEK'}):null,
rec.opened>0?h('span','md-tag md-tag--amber',{text:rec.opened+(rec.opened===1?' NEW SCENARIO OPEN':' NEW SCENARIOS OPEN')}):null]);
var shareB=chal?chal.btn:btn('btn-secondary md-share',[svg('share'),h('span',null,{text:'SHARE'})],function(){m.share(d.share||'','Matchday Cricket');});
var nextB=d.next?btn('btn-ghost md-scn-next',[h('span',null,{text:'NEXT: '+d.next.title}),svg('next')],function(){scnOpen(d.next.id);}):null;
var days=dv&&dv.today&&dr?section('THE LAST SEVEN DAYS',[dayHistEl(dv.history)],'md-sec--dh'):null;

var body=[
h('div','md-res-banner md-res-banner--'+(v.simmed?'tie':v.tone),null,[h('b',null,{text:v.banner||''}),h('span',null,{text:v.line||''})]),
vsEl(d.vs),
h('div','md-res-stars',{'aria-label':v.stars+' stars'},[0,1,2].map(function(i){return h('span','md-res-star'+(i<v.stars?' is-on':''),null,svg('star'));})),
qpCoinsEl(d.coins),
doubleEl(d.cab,m.cabinet?m.cabinet.medalOf(v.stars):''),
weekMedalEl(d.week),
seasonBoardEl(d.season),
chal?chal.strip:null,
scnStarList(c,v.met,0),tags,scnStats(items),days,scnBoard(c,S0&&typeof S0.finalLine==='function'?S0.finalLine(scn,out):''),nextB
];
var out0=function(){m.menu(home?undefined:'scenarios');};

var outW=d.career?'CAREER':home?'PLAY NOW':'SCENARIOS';
var foot=[btn('btn-ghost md-menu',[svg('home'),h('span',null,{text:outW})],out0,{label:d.career?'Career':home?'Play Now':'Scenarios'}),shareB,hlBtn(),
btn('btn-primary md-again-b',[svg('replay'),h('span',null,{text:'RETRY'})],function(){scnGo(scn.id,function(){m.again();});},{primary:true})];
var eb=d.code?'A FRIEND\'S CODE · RESULT':dv?'TODAY\'S CHALLENGE · RESULT':'SCENARIO · RESULT';
return panel(scn.title||'SCENARIO',out0,body,foot.filter(Boolean),{eyebrow:eb,footRow:true,cls:'md-panel--result md-panel--scnres'});
};


function seasonBoardEl(r){
if(!r|| !TC.SeasonsUI||typeof TC.SeasonsUI.resultBoard!=='function')return null;
try{return TC.SeasonsUI.resultBoard(r);}catch(e){warn(e);return null;}
}


function weekMedalEl(w){
if(!w|| !w.medal)return null;
return h('div','md-wkb md-wkm is-won',{role:'status','aria-label':'The week\'s medal: '+w.medal+(w.up?', up from '+w.prev:'')+'. '+w.stars+' of '+w.max+' stars this week. In the cabinet.'},[
h('span','md-wkb-k',{text:'THE WEEK\'S MEDAL\u00a0· '+(w.label||'')}),
h('span','md-wkb-row',null,[medalEl(w.medal,false,'stumps'),h('span','md-wkb-t',null,[
h('b','md-wkb-m',{text:(w.up?'UP TO ':'')+upper(w.medal)}),
h('span','md-wkb-l num',{text:glued((w.up?'':'ALL THREE DONE · ')+'YOUR BEST THIS WEEK: '+w.stars+' OF '+w.max+' \u2605 · IN THE CABINET')})])])
]);
}


BUILDERS.code=function(d){
var m=M(),cur=null;
var input=h('input','md-input md-code-in',{type:'text',maxlength:'2000',value:d.text?String(d.text):'','aria-label':'The code',autocomplete:'off',
autocorrect:'off',autocapitalize:'characters',spellcheck:'false',placeholder:'XXXX-XXXX',enterkeyhint:'go'});
var msg=h('p','md-code-msg',{'aria-live':'polite'});
var prev=h('div','md-code-prev',{hidden:''});
var HINT='8 letters and numbers. Spaces and dashes do not matter.';
function paint(c,say){
cur=c&&c.ok?c:null;
prev.innerHTML='';
prev.hidden= !cur;
msg.classList.toggle('is-bad',!cur&& !!say);
if(cur){
var a=(cur.view&&cur.view.about)||{},kind=cur.kind==='last'?'last':(SCN()&&SCN().get(cur.id)||{}).kind||'bat';
append(prev,[h('div','md-code-top',null,[h('span','md-code-ic md-code-ic--'+kind,null,cur.kind==='last'?svg('clock'):cur.kind==='daily'?svg('day'):scnIc(kind)),
h('span','md-code-txt',null,[h('span','md-code-e',{text:glued(a.eyebrow||'')}),h('b','md-code-t',{text:a.title||''}),h('span','md-code-l',{text:glued(a.line||'')})])]),
beatEl({stars:cur.theirs.stars,words:cur.view?cur.view.words:''})]);
msg.textContent='It reads. PLAY IT when you are ready.';
}else msg.textContent=say&&c?c.words:HINT;
}
function check(final){
var raw=String(input.value||''),c=m.code.read(raw),n=raw.replace(/[^A-Za-z0-9]/g,'').length;

if(c.ok&&c.view&&(n!==8||final))input.value=c.view.shown;
paint(c,final||(!c.ok&&c.why!=='empty'&&(c.why!=='length'||n>8)));
return c;
}

function go(){var c=check(true);if(c.ok)m.code.play(c.code);else{try{input.focus({preventScroll:true});}catch(e){}}}

input.addEventListener('input',function(){
var X=TC.ShareXI,raw=String(input.value||'');
if(X&&typeof X.find==='function'&&X.find(raw)&&typeof X.open==='function'){
input.value='';paint(null,false);
var cst=m.setup('custom');
X.open({team:cst.team,paste:raw,onUse:function(tid){if(tid===cst.opponent)cst.opponent=cst.team;cst.team=tid;S.navDir='fwd';show('setup',{id:'custom',st:cst});}});
return;
}
check(false);
});
input.addEventListener('keydown',function(ev){ev.stopPropagation();if(ev.key==='Enter'){ev.preventDefault();go();}});
var body=[section('THE CODE',[input,msg]),prev,
h('p','sec-note md-code-note',{text:'Get a code from CHALLENGE\u00a0A\u00a0FRIEND after a match.'})];
var el=panel('ENTER A CODE',goHub,body,[startBtn('PLAY IT',go)],{eyebrow:'PLAY NOW',cls:'md-panel--code'});
el.__mounted=function(){
if(input.value)check(true);else paint(null,false);

later(function(){if(el.isConnected&&S.el===el){try{input.focus({preventScroll:true});}catch(e){}}},320);
};
return el;
};


BUILDERS.setup=function(d){
var id=d.id,m=M(),st=d.st&&typeof d.st==='object'?d.st:m.setup(id),inf=m.info(id);
var b=SETUPS[id];
if(!b)return panel(inf?inf.name:'PLAY NOW',goHub,[h('p','sec-note',{text:'Not here yet.'})]);
var el=b(st,inf,m);

try{var sl=el&&el.querySelector('.md-same');if(sl&&sl.__paint)el.addEventListener('click',function(){later(function(){sl.__paint();},0);},true);}catch(eS){}

try{var pn=el&&el.querySelector('.md-panel');if(pn){pn.classList.add('md-panel--setup');pn.classList.add('md-set--'+id);}}catch(e){}
try{gamesLeftFoot(el,id,st);}catch(eG){warn(eG);}
return el;
};



function gamesLeftText(){
var St=TC.Store,G=null;
try{G=St&&typeof St.games==='function'?St.games():null;}catch(e){G=null;}
if(!G||G.unlimited)return'';
return G.n>0?glued(G.n+' OF '+G.max+' PLAY NOW GAMES LEFT'):'NO PLAY NOW GAMES LEFT';
}
MU._gamesLeftText=gamesLeftText;
function gamesLeftFoot(el,id,st){
var m=M(),ft=null;
(function find(x){if(ft|| !x)return;if(x.classList&&x.classList.contains('md-foot')){ft=x;return;}for(var i=0;i<(x.children||[]).length;i++)find(x.children[i]);})(el);
if(!ft|| !m||typeof m.counted!=='function'|| !m.counted(id,st))return;
var t=gamesLeftText();
if(!t)return;
var line=h('p','panel-summary num md-games-left',{text:t,'data-fid':'md-games-left'});
var sum=ft.firstElementChild&&ft.firstElementChild.classList.contains('panel-summary')&&ft.children.length>1?ft.firstElementChild:null;
var box=h('div','md-foot-txt');
ft.insertBefore(box,sum||ft.lastElementChild);
if(sum)box.appendChild(sum);
box.appendChild(line);
}
var SETUPS={};


function sameLine(id,st){
var m=M(),saved=null;
try{saved=m.store().setups[id];}catch(e){saved=null;}
if(!saved||typeof saved!=='object')return null;
var el=h('p','panel-summary num md-same');

var same=function(){for(var k in saved)if(Object.prototype.hasOwnProperty.call(saved,k)&&typeof saved[k]!=='object'&&saved[k]!==st[k])return false;return true;};
var paint=function(){
var l='';
try{l=m.setupLine(id,st);}catch(e2){l='';}
var on=same();
el.classList.toggle('is-changed',!on);
el.textContent=glued(on?'SAME AS LAST TIME'+(l?' · '+l:''):l);
};
paint();
el.__paint=paint;
return el;
}
MU._sameLine=sameLine;
SETUPS.sixsmash=function(st,inf,m){
var summary=h('p','panel-summary num');
var medals=h('div','md-cuts');
var board=h('div','md-board');
function sync(){
var cuts=m.smash.cuts(st.kind,st.difficultyId),best=m.smash.best(st.kind,st.difficultyId);
medals.innerHTML='';
append(medals,[['gold',cuts[2]],['silver',cuts[1]],['bronze',cuts[0]]].map(function(x){
return h('div','md-cut md-cut--'+x[0],null,[medalEl(x[0]),h('b','num',{text:fmtInt(x[1])}),h('span',null,{text:upper(x[0])})]);
}));
summary.textContent=glued((st.kind==='timed'?'90 SECONDS':st.kind==='outs'?'5 OUTS':'20 BALLS')+' · '+m.diffName(st.difficultyId)+(best?' · BEST '+fmtInt(best):''));
}
var K=m.smash.KINDS,kNote=h('p','sec-note');
var kSeg=seg(K.map(function(k){return{id:k.id,label:k.label};}),st.kind,function(v){st.kind=v;K.forEach(function(k){if(k.id===v)kNote.textContent=k.note;});sync();},'Round');
K.forEach(function(k){if(k.id===st.kind)kNote.textContent=k.note;});
var bSeg=seg([{id:'mixed',label:'MIXED'},{id:'fast',label:'FAST'},{id:'medium',label:'MEDIUM'},{id:'spin',label:'SPIN'}],st.bowler,function(v){st.bowler=v;sync();},'Bowling machine');
var bd=m.store().smash.board;
if(bd.length){
append(board,[h('h4','md-board-h',{text:'LONGEST SIXES'})].concat(bd.slice(0,5).map(function(e,i){
return h('div','md-board-r'+(i===0?' is-top':''),null,[h('b','num',{text:(i+1)+'.'}),h('span','md-board-d num',{text:e.d+' M'}),h('span','md-board-m',{text:(e.t?upper(e.t)+' · ':'')+(e.at||'')})]);
})));
}else board.appendChild(h('p','sec-note',{text:'No sixes on the board yet.'}));
sync();
var body=[
section('THE ROUND',[kSeg,kNote]),
section('MEDALS',[medals],null,'Points for a medal grow with the round. Sixes carry 70\u201390 m; a MONSTER goes 90 m or more.'),
section('THE MACHINE',[bSeg],null,'Mixed: their bowlers take turns (seam, pace, spin). It gets nastier as your streak grows.'),
diffSection(st,sync),
sidesSection(st),venueSection(st),
section('THE BOARD',[board])
];
return panel(inf.name,goHub,body,[summary,startBtn('SMASH IT',function(){m.start('sixsmash',st);})],{eyebrow:'QUICK MODES'});
};
SETUPS.superover=function(st,inf,m){
var rec=m.store().superover;
var body=[h('div','md-hero md-hero--superover',null,[h('p','md-hero-t',{text:'SIX BALLS. TWO WICKETS. MILD PANIC.'}),
h('p','md-hero-l',{text:'The toss decides who sets the total. A tie means another Super Over; the side that batted second bats first.'})]),
diffSection(st),sidesSection(st),venueSection(st),
rec.played?section('YOUR RECORD',[statGrid([{k:'PLAYED',v:rec.played},{k:'WON',v:rec.won},{k:'TIED',v:rec.tied}])]):null];
return panel(inf.name,goHub,body,[sameLine('superover',st),startBtn('START',function(){m.start('superover',st);})],{eyebrow:'QUICK MODES'});
};
SETUPS.lastover=function(st,inf,m){
var lvl=h('div','md-ladder'),bestEl=h('p','md-ladder-best num');

var lad=m.lastOver.ladder?m.lastOver.ladder():[],anyBest=lad.some(function(x){return x.best>0;});
var ladSec=anyBest?section('THE LADDER',[statGrid(lad.map(function(x){return{k:x.name,v:x.best>0?x.best:'\u2013',hot:x.id===st.difficultyId&&x.best>0};}))],'md-sec--ladder',
'The highest level you have won on each difficulty.'):null;
function sync(){
var lv=m.lastOver.level(st.difficultyId),T=TC.Party.lastOver,need=T.TUNING.need[st.difficultyId]||T.TUNING.need.normal;
lvl.innerHTML='';
append(lvl,[h('span','md-ladder-k',{text:'LEVEL'}),h('b','md-ladder-v num',{text:String(lv+1)}),
h('span','md-ladder-n',{text:(need[0]+T.TUNING.step*lv)+'\u2013'+Math.min(T.TUNING.maxNeed,need[1]+T.TUNING.step*lv)+' OFF 6'})]);
var b=m.lastOver.best?m.lastOver.best(st.difficultyId):0;
bestEl.textContent=b>0?glued('YOUR BEST ON '+m.diffName(st.difficultyId)+' · LEVEL '+b+' WON'):'';
bestEl.hidden= !(b>0);
}
sync();
var reset=tap(h('button','md-link',{type:'button'},'BACK TO LEVEL 1'),function(){m.lastOver.reset(st.difficultyId);sync();MU.toast('Back to level 1.');});
var body=[h('div','md-hero md-hero--lastover',null,[h('p','md-hero-t',{text:'TOO MANY OFF THE LAST OVER'}),
h('p','md-hero-l',{text:'Two wickets, the death bowler, pressure on every ball. Win it and the next one asks for two more.'}),lvl,bestEl,reset]),
diffSection(st,sync,function(id){var lv=m.lastOver.level(id),T=TC.Party.lastOver,nd=T.TUNING.need[id]||T.TUNING.need.normal;return'Level '+(lv+1)+' on '+(TC.Diff?TC.Diff.name(id):id)+', which starts at '+nd[0]+'\u2013'+nd[1]+' to win.';}),
ladSec,sidesSection(st),venueSection(st)];
return panel(inf.name,goHub,body,[sameLine('lastover',st),startBtn('TAKE GUARD',function(){m.start('lastover',st);})],{eyebrow:'QUICK MODES'});
};
SETUPS.bowlout=function(st,inf,m){
var mine=h('div','md-bowlers');
function sync(){
mine.innerHTML='';
var bo=TC.Party.bowlOut.create({seed:1,team:st.team,opp:st.opponent});
bo.mine.forEach(function(b,i){
mine.appendChild(h('div','md-bowler',null,[h('b','num',{text:String(i+1)}),fitName('md-bowler-n',b.short||b.name),
h('span','md-bowler-s',{text:styleText(b)})]));
});
}
sync();
var body=[h('div','md-hero md-hero--bowlout',null,[h('p','md-hero-t',{text:'NO BATTER. NO EXCUSES.'}),
h('p','md-hero-l',{text:'Five each at the stumps; level after five is sudden death. Drag the spot, RUN IN, then tap in the lime groove. Spinners turn it: aim outside the line.'})]),
diffSection(st,null,function(id){return({rookie:'Their bowlers hit about 4 in 10.',easy:'Their bowlers hit just under half.',normal:'Their bowlers hit just over half.',hard:'Their bowlers hit about 7 in 10.'})[id];}),
sidesSection(st,null,null,sync),section('YOUR FIVE',[mine]),venueSection(st)];
return panel(inf.name,goHub,body,[sameLine('bowlout',st),startBtn('TO THE MIDDLE',function(){m.start('bowlout',st);})],{eyebrow:'QUICK MODES'});
};
SETUPS.worldcup=function(st,inf,m){
var cup=m.cupInProgress();
var PS=TC.PlaySides;
var WC_T=TC.Party&&TC.Party.worldCup&&TC.Party.worldCup.TUNING;
var LF_MAP=TC.Party&&TC.Party.worldCup&&TC.Party.worldCup.LEAGUE_FORMATS;
var ed=st.edition&&WC_T&&WC_T.editions&&WC_T.editions[st.edition]?WC_T.editions[st.edition]:null;
var lgId=st.league?String(st.league).toUpperCase():null;
var lgMeta=lgId&&PS&&typeof PS.leagueMeta==='function'?PS.leagueMeta(lgId):null;
var lgFmt=lgMeta&&LF_MAP?LF_MAP[lgMeta.id]:null;
var isLg=!!lgMeta;

if(isLg){st.edition=null;st.format=lgMeta.format==='HUNDRED'?'HUNDRED':'T20';st.shape='league';}
else if(ed){st.league=null;st.format=ed.format;st.shape='full';st.women=false;}
else{st.women=!!st.women&&hasWomen();}

function fmtKey(){return isLg&&lgMeta.format==='HUNDRED'?'HUNDRED':(st.format==='ODI'?'ODI':'T20');}
function shapeText(){
if(isLg)return lgMeta.teams+' TEAMS \u00b7 '+(lgFmt?lgFmt.formatDesc:'ROUND ROBIN \u00b7 PLAYOFFS');
if(ed)return ed.teams+' TEAMS \u00b7 '+ed.groups+' GROUPS \u00b7 '+(ed.then==='super6'?'SUPER 6':ed.then==='super10'?'SUPER 10':'SEMIS')+' \u00b7 FINAL';
return st.format==='ODI'?(st.shape==='full'?'10 TEAMS \u00b7 ONE TABLE \u00b7 SEMIS':'8 TEAMS \u00b7 2 GROUPS \u00b7 SEMIS'):(st.shape==='full'?(st.women?'10 TEAMS \u00b7 2 GROUPS \u00b7 SEMIS':'16 TEAMS \u00b7 4 GROUPS \u00b7 SUPER 8 \u00b7 SEMIS'):'8 TEAMS \u00b7 2 GROUPS \u00b7 SEMIS');
}
function flowNodes(){
if(isLg&&lgFmt&&Array.isArray(lgFmt.flow))return lgFmt.flow;
if(ed){
if(ed.then==='super6')return[ed.groups+' GROUPS (14 TEAMS)','SUPER 6','SEMI-FINALS','FINAL'];
if(ed.then==='super10')return[ed.groups+' GROUPS (20 TEAMS)','SUPER 10','SEMI-FINALS','FINAL'];
return[ed.groups+' GROUPS','SEMI-FINALS','FINAL'];
}
if(st.format==='ODI')return st.shape==='full'?['10-TEAM TABLE','SEMI-FINALS','FINAL']:['2 GROUPS','SEMI-FINALS','FINAL'];
return st.shape==='full'?(st.women?['2 GROUPS','SEMI-FINALS','FINAL']:['4 GROUPS','SUPER 8','SEMI-FINALS','FINAL']):['2 GROUPS','SEMI-FINALS','FINAL'];
}
function titleText(){
if(isLg)return upper(lgMeta.short||lgMeta.name);
if(ed)return upper(ed.short||ed.name);
return st.format==='ODI'?'WORLD CUP':'T20 WORLD CUP';
}
function fullLabel(){
if(isLg)return upper(lgMeta.name+(st.women?' Women':'')+' '+lgMeta.season);
if(ed)return upper(ed.name);
return m.cupLabel?m.cupLabel(st.format,st.women):titleText();
}
function teamList(){
if(isLg)return PS.leagueTeams(lgId,!!st.women)||[];
var list=teams().filter(function(t){return t.intl&&!!t.women===!!st.women;});
if(ed){var edSet={};ed.order.forEach(function(c){edSet[c]=true;});list=list.filter(function(t){return edSet[t.code||t.id];});}
return list.map(function(t){return{id:t.code||t.id,code:t.code||t.id,abbr:t.code||t.id,short:t.short||t.name,name:t.name};});
}
function ensureTeam(){
var list=teamList();
if(!list.length)return list;
if(!list.some(function(t){return t.id===st.nation;})){
st.nation=(!isLg&&list.some(function(t){return t.id==='IND';}))?'IND':list[0].id;
}
return list;
}
function ensureOvers(){
var fk=fmtKey(),opts=(m.cup.OVERS[fk]||m.cup.OVERS.T20);
if(opts.indexOf(st.overs)<0)st.overs=opts[Math.min(1,opts.length-1)];
return opts;
}
function lenText(){
return fmtKey()==='HUNDRED'&&st.overs===17?'100 BALLS':st.overs+' OVERS';
}
function pickedName(){return upper(m.nationName(st.nation)||st.nation||'');}
function openXI(){
if(!TC.SquadXI)return;
var tid=st.women&&!isLg?st.nation+'-W':st.nation;
if(typeof TC.SquadXI.openPoolEditor==='function'){
TC.SquadXI.openPoolEditor({teamId:tid,label:pickedName(),min:15,max:18,selected:st.squadPool||null,onSave:function(poolNames){
st.squadPool=poolNames;
render();
}});
return;
}
if(typeof TC.SquadXI.openEditor==='function'){
TC.SquadXI.openEditor({teamId:tid,label:pickedName(),onSave:function(){render();}});
}
}
function startCup(){
if(isLg){
var tlist=ensureTeam();
if(!tlist.length){MU.toast('Teams unavailable for this league.');return;}
st.format=lgMeta.format==='HUNDRED'?'HUNDRED':'T20';
st.shape='league';
st.edition=null;
}
ensureOvers();
var ok=m.cupNew(st);
if(ok===false)MU.toast('Could not start tournament. Please try again.');
}
function goBackTourn(){S.navDir='back';show('tournaments',{});}

var step=1; // 1 = Team selection, 2 = Settings & start
var diffItems=diffs();
var rootEl=h('div','rc-full-screen rc-ts-screen',{role:'dialog','aria-label':titleText()+' Setup'});
rootEl.appendChild(h('div','rc-bg rc-bg--stadium',{'aria-hidden':'true'}));
var content=h('div','rc-ts-stage');
rootEl.appendChild(content);

function warnBar(){
if(!cup)return null;
return h('div','rc-ts-warn',null,[
h('span','rc-ts-warn-txt',null,[
h('b',null,{text:'ACTIVE CUP: '}),
upper(cup.name)+' \u00b7 '+upper(cup.nationName)+' ('+cup.stageLabel+')'
]),
tap(h('button','rc-ts-resume',{type:'button'},[h('span',null,{text:'RESUME CUP'})]),function(){m.cupResume();})
]);
}
function headerBar(subLabel,rightEl){
return h('header','rc-hdr-bar',null,[
h('div','rc-hdr-left',null,[
h('h2','rc-hdr-title',{text:titleText()+' \u00b7 '+subLabel})
]),
rightEl||null
]);
}
function stepFooter(backFn,nextLabel,nextFn,isStart){
return h('footer','rc-step-foot',null,[
tap(h('button','rc-nav-arrow rc-nav-arrow--back',{type:'button','aria-label':'Back'},[h('span',null,{text:'\u00ab'})]),backFn,'ui_back'),
h('div','rc-step-dots',null,[
h('span','rc-step-dot'+(step===1?' is-on':''),{text:'1 TEAM'}),
h('span','rc-step-dot'+(step===2?' is-on':''),{text:'2 SETTINGS & START'})
]),
tap(h('button','rc-nav-arrow rc-nav-arrow--next'+(isStart?' rc-nav-arrow--go':''),{type:'button','aria-label':nextLabel},[
h('span','rc-nav-lbl',{text:nextLabel}),
h('span',null,{text:'\u00bb'})
]),nextFn)
]);
}

function renderStep1(){
var list=ensureTeam();
ensureOvers();
var rightCtrl=null;
if(isLg&&lgMeta.women){
rightCtrl=h('div','rc-hdr-seg',null,[
tap(h('button','rc-hseg-b'+(!st.women?' is-on':''),{type:'button'},[h('span',null,{text:"MEN'S 2026"})]),function(){if(!st.women)return;st.women=false;render();}),
tap(h('button','rc-hseg-b'+(st.women?' is-on':''),{type:'button'},[h('span',null,{text:"WOMEN'S 2026"})]),function(){if(st.women)return;st.women=true;render();})
]);
}else if(!isLg&&!ed&&hasWomen()){
rightCtrl=h('div','rc-hdr-seg',null,[
tap(h('button','rc-hseg-b'+(!st.women?' is-on':''),{type:'button'},[h('span',null,{text:"MEN'S"})]),function(){if(!st.women)return;st.women=false;render();}),
tap(h('button','rc-hseg-b'+(st.women?' is-on':''),{type:'button'},[h('span',null,{text:"WOMEN'S"})]),function(){if(st.women)return;st.women=true;render();})
]);
}else{
rightCtrl=h('span','rc-hdr-pill',{text:isLg?lgMeta.teams+' FRANCHISES':ed?ed.teams+' NATIONS':list.length+' TEAMS'});
}

var infoLine=isLg?(upper(lgMeta.season)+' \u00b7 '+shapeText()):ed?(upper(ed.hosts)+' \u00b7 '+upper(ed.dates)+' \u00b7 '+shapeText()):shapeText();
var grid=h('div','rc-ts-grid',{role:'radiogroup','aria-label':isLg?'Select your franchise':'Select your nation'});
list.forEach(function(t){
var c=t.id,on=c===st.nation;
var card=tap(h('button','rc-ts-tcard'+(on?' is-on':''),{type:'button',role:'radio','aria-checked':on?'true':'false','aria-label':t.name},[
cupLogoNode(c,52),
h('span','rc-ts-tname',{text:upper(t.short||t.name)}),
h('span','rc-ts-tabbr',{text:upper(t.abbr||t.code||'')})
]),function(){
st.nation=c;
render();
});
grid.appendChild(card);
});

var pickedStrip=h('div','rc-ts-picked',null,[
h('div','rc-ts-picked-l',null,[
cupLogoNode(st.nation,36),
h('div','rc-ts-picked-txt',null,[
h('span','rc-ts-picked-k',{text:'SELECTED TEAM'}),
h('b','rc-ts-picked-v',{text:pickedName()})
])
]),
h('div','rc-ts-picked-r',null,[
tap(h('button','rc-ts-xibtn',{type:'button'},[svg('sliders'),h('span',null,{text:Array.isArray(st.squadPool)&&st.squadPool.length>=11?'SQUAD ('+st.squadPool.length+')':'SQUAD POOL'})]),openXI)
])
]);

append(content,[
headerBar(isLg?'SELECT FRANCHISE':'SELECT TEAM',rightCtrl),
warnBar(),
h('div','rc-ts-subbar',null,[h('span',null,{text:infoLine})]),
h('div','rc-ts-body',null,[grid]),
pickedStrip,
stepFooter(goBackTourn,'NEXT',function(){step=2;render();},false)
]);
}

function renderStep2(){
ensureTeam();
var opts=ensureOvers();
var dIdx=0;
for(var i=0;i<diffItems.length;i++)if(String(diffItems[i].id)===String(st.difficultyId))dIdx=i;
var curDiff=diffItems[dIdx]||diffItems[0]||{id:'normal',label:'NORMAL'};
var oIdx=Math.max(0,opts.indexOf(st.overs));

function cycleRow(lbl,val,prevFn,nextFn){
return h('div','rc-ms-row',null,[
h('span','rc-ms-lbl',{text:lbl}),
h('div','rc-ms-valbox',null,[
tap(h('button','rc-ms-arr',{type:'button','aria-label':'Previous '+lbl},[h('span',null,{text:'\u00ab'})]),prevFn),
h('span','rc-ms-val',{text:upper(val)}),
tap(h('button','rc-ms-arr',{type:'button','aria-label':'Next '+lbl},[h('span',null,{text:'\u00bb'})]),nextFn)
])
]);
}

var leftRows=h('div','rc-ts-panel',null,[
h('div','rc-ts-phead',{text:'MATCH SETTINGS'}),
h('div','rc-ms-rows rc-ts-rows',null,[
cycleRow('MATCH LENGTH',lenText(),function(){
st.overs=opts[(oIdx-1+opts.length)%opts.length];render();
},function(){
st.overs=opts[(oIdx+1)%opts.length];render();
}),
cycleRow('DIFFICULTY',curDiff.label,function(){
st.difficultyId=diffItems[(dIdx-1+diffItems.length)%diffItems.length].id;render();
},function(){
st.difficultyId=diffItems[(dIdx+1)%diffItems.length].id;render();
}),
(!isLg&&!ed)?cycleRow('FORMAT',st.format==='ODI'?'ODI':'T20',function(){
st.format=st.format==='ODI'?'T20':'ODI';ensureOvers();render();
},function(){
st.format=st.format==='ODI'?'T20':'ODI';ensureOvers();render();
}):null,
(!isLg&&!ed)?cycleRow('LENGTH',st.shape==='full'?'FULL CUP':'SHORT CUP',function(){
st.shape=st.shape==='full'?'short':'full';render();
},function(){
st.shape=st.shape==='full'?'short':'full';render();
}):null
]),
h('div','rc-ts-flowwrap',null,[
h('div','rc-ts-flow-k',{text:'TOURNAMENT PATH'}),
h('div','rc-ts-flow',null,flowNodes().reduce(function(acc,txt,idx,arr){
if(idx>0)acc.push(h('span','rc-ts-farr',{text:'\u2192'}));
acc.push(h('span','rc-ts-fnode'+(idx===arr.length-1?' is-final':''),{text:txt}));
return acc;
},[]))
])
]);

var extraInfo=[];
if(isLg){
extraInfo.push(h('p','rc-ts-blurb',{text:lgMeta.blurb||('Compete in '+lgMeta.name+' '+lgMeta.season+' with full squads and playoffs.')}));
}else if(ed){
extraInfo.push(h('p','rc-ts-blurb',{text:upper(ed.hosts)+' \u00b7 '+ed.dates+' \u00b7 '+ed.matches+' official matches.'}));
if(Array.isArray(ed.venues)&&ed.venues.length){
extraInfo.push(h('div','rc-ts-vchips',null,ed.venues.slice(0,8).map(function(v){
return h('span','rc-ts-vchip'+(v.role==='FINAL'||v.role==='SEMI-FINAL'?' is-ko':''),{text:upper(v.city||v.name)});
})));
}
}
var sumCard=h('div','rc-ts-panel rc-ts-summary',null,[
h('div','rc-ts-phead',{text:'CHAMPIONSHIP ENTRY'}),
h('div','rc-ts-teambox',null,[
cupLogoNode(st.nation,76),
h('div','rc-ts-teamtxt',null,[
h('span','rc-ts-picked-k',{text:fullLabel()}),
h('b','rc-ts-teamname',{text:pickedName()}),
h('span','rc-ts-teammeta',{text:lenText()+' \u00b7 '+upper(curDiff.label)})
])
]),
h('div','rc-ts-sumextra',null,extraInfo),
h('div','rc-ts-sumactions',null,[
tap(h('button','rc-ts-xibtn',{type:'button'},[svg('sliders'),h('span',null,{text:'PLAYING XI & SQUAD POOL'})]),openXI),
tap(h('button','rc-ts-gobtn',{type:'button'},[h('span',null,{text:cup?'START NEW TOURNAMENT':'START TOURNAMENT'}),svg('play')]),startCup)
])
]);

append(content,[
headerBar('SETTINGS',h('span','rc-hdr-pill',{text:pickedName()})),
warnBar(),
h('div','rc-ts-setgrid',null,[leftRows,sumCard]),
stepFooter(function(){step=1;render();},cup?'START NEW':'START TOURNAMENT',startCup,true)
]);
}

function render(){
content.innerHTML='';
if(step===1)renderStep1();
else renderStep2();
}
render();
return rootEl;
};

function shotBookLink(){
var b=btn('btn-ghost md-shotbook',[svg('bat'),h('span','md-shotbook-t',null,[h('b',null,{text:'THE SHOT BOOK'}),h('small',null,{text:'How to play every shot and ball.'})]),svg('next','md-shotbook-go')],
function(){TC.ShotBookUI.open('nets');},{label:'The shot book: how to play every shot and ball'});
b.setAttribute('data-fid','md-shotbook');
return b;
}
/* ---- REUSABLE LANDSCAPE GAME STEP WIZARD (zero-scroll console-style setup) ---- */
function makeGameWizard(opts){
var steps=opts.steps||[],cur=0,onExit=opts.onExit||goHub;
var rootEl=h('div','rc-full-screen rc-wiz-screen'+(opts.cls?' '+opts.cls:''),{role:'dialog','aria-label':upper(opts.title||'')});
rootEl.appendChild(h('div','rc-bg rc-bg--stadium',{'aria-hidden':'true'}));
var backLbl=h('span',null,{text:'BACK'});
var tabsEl=h('div','rc-wiz-steps',{role:'tablist','aria-label':'Setup steps'});
var stage=h('div','rc-wiz-stage');
var footPrev=tap(h('button','rc-nav-arrow rc-nav-arrow--back',{type:'button','aria-label':'Back'},[h('span',null,{text:'\u00ab'})]),goPrev,'ui_back');
var footNextLbl=h('span','rc-nav-lbl');
var footNext=tap(h('button','rc-nav-arrow rc-nav-arrow--next',{type:'button'},[footNextLbl,h('span',null,{text:'\u00bb'})]),goNext);
var header=h('header','rc-hdr-bar rc-wiz-hdr',null,[
h('div','rc-hdr-left',null,[
tap(h('button','rc-back-pill rc-back-pill--sm',{type:'button','aria-label':'Back'},[svg('back'),backLbl]),goPrev,'ui_back'),
h('h2','rc-hdr-title',{text:upper(opts.title||'')})
]),
tabsEl
]);
var foot=h('footer','rc-step-foot',null,[footPrev,opts.summary||h('div','rc-ch-sum'),footNext]);
function goPrev(){
if(cur>0){cur--;paint();}
else if(typeof onExit==='function')onExit();
}
function goNext(){
var s=steps[cur];
if(s&&typeof s.beforeNext==='function'&&s.beforeNext()===false)return;
if(cur<steps.length-1){cur++;paint();}
else if(typeof opts.onDone==='function')opts.onDone();
}
function paint(){
tabsEl.innerHTML='';
steps.forEach(function(s,i){
var on=i===cur,done=i<cur;
tabsEl.appendChild(tap(h('button','rc-wiz-step'+(on?' is-on':'')+(done?' is-done':''),{type:'button',role:'tab','aria-selected':on?'true':'false'},[
h('b','rc-wiz-step-n num',{text:String(i+1)}),
h('span','rc-wiz-step-t',{text:s.label})
]),function(){
if(i===cur)return;
if(i>cur&&steps[cur]&&typeof steps[cur].beforeNext==='function'&&steps[cur].beforeNext()===false)return;
cur=i;paint();
}));
});
stage.innerHTML='';
var s=steps[cur];
if(s&&typeof s.onShow==='function')s.onShow();
if(s&&s.el){stage.appendChild(s.el);}
var isLast=cur===steps.length-1;
backLbl.textContent=cur===0?'BACK':'STEP '+cur;
footPrev.setAttribute('aria-label',cur===0?'Back':'Previous step');
footNext.classList.toggle('rc-nav-arrow--go',isLast);
footNextLbl.textContent=isLast?(opts.doneLabel||'START'):'NEXT';
footNext.setAttribute('aria-label',isLast?(opts.doneLabel||'Start'):'Next step');
try{stage.scrollTop=0;}catch(e){}
}
rootEl.appendChild(header);
rootEl.appendChild(stage);
rootEl.appendChild(foot);
paint();
return rootEl;
}

SETUPS.nets=function(st,inf,m){
var N=TC.Nets,NM=m.nets;
var summary=h('div','rc-ch-sum num');
var free=h('div','rc-wiz-2col rc-wiz-2col--nets'),drills=h('div','md-drills rc-wiz-drills'),catchBox=h('div','md-drills md-drills--catch rc-wiz-drills');
var dEls=[],CD=TC.CatchNets?TC.CatchNets.DRILL:null;
var KD=TC.KeeperNets?TC.KeeperNets.DRILL:null,cEls=[];

var isCatch=function(){return!!(CD&&st.tab==='drills'&&(st.drill===CD.id||(KD&&st.drill===KD.id)));};
var catchD=function(){return KD&&st.drill===KD.id?KD:CD;};
var lastBat=st.tab==='drills'&&st.drill&&N.drill(st.drill)?st.drill:null;
var diffSec=null,sidesSec=null,venueSec=null,step2=null;
var catchNote=h('p','sec-note md-catch-note',{text:'For catches: the higher the difficulty, the less time the ring gives you.'});
function view(){return isCatch()?'catch':st.tab==='drills'?'drills':'free';}
function sync(){
if(st.tab==='drills'&& !isCatch()&&(!st.drill|| !N.drill(st.drill)))st.drill=lastBat||N.DRILLS[0].id;
if(st.tab==='drills'&&N.drill(st.drill))lastBat=st.drill;
var v=view();
free.hidden=v!=='free';drills.hidden=v!=='drills';catchBox.hidden=v!=='catch';
if(sidesSec)sidesSec.hidden=v!=='drills';
if(venueSec)venueSec.hidden=v==='catch';
if(step2)step2.classList.toggle('is-single',v==='catch');
if(diffSec)diffSec.classList.toggle('md-sec--catchdiff',v==='catch');
catchNote.hidden=v!=='catch';
cEls.forEach(function(x){x.classList.toggle('is-on',x.getAttribute('data-id')===st.drill);});
summary.textContent=glued(v==='catch'?catchD().name+' · '+catchD().balls+(catchD()===KD?' BALLS':' CHANCES'):v==='drills'?(N.drill(st.drill)?N.drill(st.drill).name+' · 12 BALLS':''):m.netsLine(st).replace(/\.$/,''));
dEls.forEach(function(x){x.classList.toggle('is-on',x.getAttribute('data-id')===st.drill);});
if(tabs&&tabs.setValue)tabs.setValue(v);
}
var tabs=null;
var freeLeft=h('div','rc-wiz-col',null,[
section('THE BOWLER',[seg(NM.BOWLERS,st.bowler,function(v){st.bowler=v;sync();},'Bowler')]),
section('LINE',[seg(NM.LINES,st.line,function(v){st.line=v;sync();},'Line','md-seg--sm')]),
section('LENGTH',[seg(NM.LENGTHS,st.length,function(v){st.length=v;sync();},'Length','md-seg--sm md-seg--wrap')])
]);
var freeRight=h('div','rc-wiz-col',null,[
section('PACE',[seg(NM.VARIATIONS,st.variation,function(v){st.variation=v;sync();},'Variation')]),
section('PRACTISE A SHOT',[seg(NM.SHOTS.map(function(s){return{id:s.id===null?'any':s.id,label:s.label};}),st.shot||'any',function(v){st.shot=v==='any'?null:v;sync();},'Shot','md-seg--sm')]),
section('BALLS',[seg(NM.BALLS,st.balls||0,function(v){st.balls=Number(v);sync();},'Balls')]),
TC.ShotBookUI&&typeof TC.ShotBookUI.open==='function'?shotBookLink():null
]);
append(free,[freeLeft,freeRight]);
N.DRILLS.forEach(function(dr){
var best=m.nets.drillBest(dr.id);
var el=tap(h('button','md-drill',{type:'button','data-id':dr.id},[
h('span','md-drill-top',null,[h('span','md-drill-n',{text:dr.name}),h('span','md-drill-s'+(best?' is-on':''),{text:stars(best)})]),
h('span','md-drill-d',{text:dr.desc}),
h('span','md-drill-m',{text:upper(dr.bowler)+' · '+dr.balls+' BALLS · '+Object.keys(dr.skills).map(function(k){return upper(k.replace('vs','v '));}).join(' · ')})
]),function(){st.drill=dr.id;sync();});
dEls.push(el);
drills.appendChild(el);
});
if(CD){
var cBest=m.nets.drillBest(CD.id);
var cEl=tap(h('button','md-drill md-drill--catch',{type:'button','data-id':CD.id},[
h('span','md-drill-top',null,[h('span','md-drill-n',{text:CD.name}),h('span','md-drill-s'+(cBest?' is-on':''),{text:stars(cBest)})]),
h('span','md-drill-d',{text:CD.desc}),
h('span','md-drill-m',{text:'THE COACH · '+CD.balls+' CHANCES · CATCHING'})
]),function(){st.drill=CD.id;sync();});
cEls.push(cEl);
catchBox.appendChild(cEl);
}
if(CD&&KD){
var kBest=m.nets.drillBest(KD.id);
var kEl=tap(h('button','md-drill md-drill--catch md-drill--keeper',{type:'button','data-id':KD.id},[
h('span','md-drill-top',null,[h('span','md-drill-n',{text:KD.name}),h('span','md-drill-s'+(kBest?' is-on':''),{text:stars(kBest)})]),
h('span','md-drill-d',{text:KD.desc}),
h('span','md-drill-m',{text:'THE COACH AND THE MACHINE · '+KD.balls+' BALLS · KEEPING'})
]),function(){st.drill=KD.id;sync();});
cEls.push(kEl);
catchBox.appendChild(kEl);
}
var tabItems=[{id:'free',label:'FREE SESSION'},{id:'drills',label:'DRILLS'}];
if(CD)tabItems.push({id:'catch',label:'CATCHING'});
tabs=seg(tabItems,view(),function(v){
if(v==='catch'){st.tab='drills';if(!isCatch())st.drill=CD.id;}
else{st.tab=v;if(v==='drills'&&CD&&(st.drill===CD.id||(KD&&st.drill===KD.id)))st.drill=lastBat||N.DRILLS[0].id;}
sync();
},'Nets','md-seg--tabs'+(CD?' md-seg--tabs3':''));
diffSec=diffSection(st,sync);
diffSec.appendChild(catchNote);
sidesSec=sidesSection(st,null,['BATTING','BOWLING']);
venueSec=venueSection(st);
var step1=h('div','rc-wiz-pane rc-wiz-pane--nets',null,[tabs,free,drills,catchBox]);
step2=h('div','rc-wiz-pane rc-wiz-2col',null,[
h('div','rc-wiz-col',null,[diffSec,sidesSec]),
h('div','rc-wiz-col',null,[venueSec])
]);
sync();
return makeGameWizard({
title:'PRACTICE NETS',
cls:'rc-wiz--nets',
summary:summary,
doneLabel:'PAD UP',
onExit:goHub,
onDone:function(){m.start('nets',st);},
steps:[
{label:'SESSION',el:step1,onShow:sync},
{label:'SETUP & GROUND',el:step2,onShow:sync}
]
});
};






function plate(name,col,cls){
var el=h('span','md-np'+(cls?' '+cls:''),{style:'--pc:'+(col||'#f25c19')},nameEl('span','md-np-n',upper(name)));
return el;
}
function dot(col){return h('i','md-dot-c',{style:'background:'+(col||'#f25c19'),'aria-hidden':'true'});}

function pnpMinutes(matches,overs){return Math.max(5,Math.round(matches*(overs*2*1.7+1)/5)*5);}
SETUPS.pnp=function(st,inf,m){
var P2=m.pnp,F=P2.friends,COLS=P2.COLOURS,MAXP=P2.MAX_PLAYERS||8;
var summary=h('div','rc-ch-sum num');

var rows=[];
(Array.isArray(st.players)?st.players:[]).forEach(function(p){var f=p&&(F.get(p.id)||F.byName(p.name));if(f&&rows.length<MAXP)rows.push({id:f.id,name:f.name,col:f.col});});
if(rows.length<2&&st.names&& !/^PLAYER [12]$/.test(String(st.names[0]))){rows=[0,1].map(function(i){var f=F.byName(st.names[i]);return{id:f?f.id:null,name:f?f.name:String(st.names[i]||''),col:f?f.col:COLS[i]};});}
while(rows.length<2)rows.push({id:null,name:'',col:P2.freeColour(rows.map(function(r){return r.col;}))});
if(st.kind!=='ko')st.kind='rr';
var editing=false,msg=h('p','sec-note md-pnp-msg',{'aria-live':'polite'});
var listEl=h('div','md-pnp-rows'),friendsEl=h('div','md-pnp-friends'),dynEl=h('div','md-pnp-dyn');
function nameOf(r,i){return String(r.name||'').trim()||'PLAYER '+(i+1);}
function taken(except){return rows.filter(function(r){return r!==except;}).map(function(r){return r.col;});}
function sync(){
var n=rows.length;
if(n>2&&P2.tourOvers)st.overs=P2.tourOvers(st.overs);
var len=P2.isLong&&P2.isLong(st.overs)?P2.lengthName(st.overs):st.overs+(st.overs===1?' OVER':' OVERS')+' EACH';
summary.textContent=glued(n===2?upper(nameOf(rows[0],0))+' V '+upper(nameOf(rows[1],1))+' · '+len
:(st.kind==='ko'?'KNOCKOUT':'ROUND ROBIN')+' · '+n+' PLAYERS · '+len);
}
function renderRows(){
listEl.innerHTML='';
rows.forEach(function(r,i){
var sw=tap(h('button','md-pnp-sw',{type:'button',style:'--pc:'+r.col,'aria-label':'Colour for player '+(i+1)+'. Tap for another'}),function(){
var t=taken(r),k=COLS.indexOf(r.col);
for(var j=1;j<=COLS.length;j++){var c=COLS[(k+j)%COLS.length];if(t.indexOf(c)<0){r.col=c;break;}}
sw.style.setProperty('--pc',r.col);
});
var inp=h('input','md-input md-pnp-in',{type:'text',maxlength:'14',value:r.name||'','aria-label':'Player '+(i+1)+' name',autocomplete:'off',spellcheck:'false',placeholder:'PLAYER '+(i+1)});
inp.addEventListener('input',function(){r.name=String(inp.value||'');r.id=null;sync();});
inp.addEventListener('change',function(){var f=F.byName(r.name);if(f){r.id=f.id;}renderFriends();renderDyn();});
inp.addEventListener('keydown',function(ev){ev.stopPropagation();if(ev.key==='Enter'){try{inp.blur();}catch(e){}}});
var rm=rows.length>2?tap(h('button','btn btn-icon md-pnp-rm',{type:'button','aria-label':'Take '+nameOf(r,i)+' out'},svg('close')),function(){rows.splice(i,1);renderAll();},'ui_back'):null;
listEl.appendChild(h('div','md-pnp-row',null,[h('b','md-pnp-no num',{text:String(i+1)}),sw,inp,rm]));
});
if(rows.length<MAXP)listEl.appendChild(tap(h('button','btn btn-ghost btn-block md-pnp-add',{type:'button'},[svg('plus'),h('span',null,{text:'ADD A PLAYER'})]),function(){
rows.push({id:null,name:'',col:P2.freeColour(taken(null))});
renderAll();
var ins=listEl.querySelectorAll('.md-pnp-in');
try{if(ins.length)ins[ins.length-1].focus({preventScroll:true});}catch(e){}
}));
}
function inLineup(f){return rows.some(function(r){return r.id===f.id||String(r.name||'').trim().toUpperCase()===f.name.toUpperCase();});}
function renderFriends(){
friendsEl.innerHTML='';
var all=F.list();
if(!all.length){friendsEl.appendChild(h('p','sec-note md-pnp-empty',{text:'No saved friends yet. Names you play with are remembered here for quick rematches.'}));return;}
if(editing){
append(friendsEl,[h('p','md-mini',{text:'YOUR FRIENDS · CHANGE A NAME, OR FORGET SOMEBODY'})].concat(all.map(function(f){
var inp=h('input','md-input md-pnp-in',{type:'text',maxlength:'14',value:f.name,'aria-label':'Rename '+f.name,autocomplete:'off',spellcheck:'false'});
inp.addEventListener('keydown',function(ev){ev.stopPropagation();if(ev.key==='Enter'){try{inp.blur();}catch(e){}}});
inp.addEventListener('change',function(){
var r=F.rename(f.id,inp.value);
if(!r.ok){inp.value=f.name;msg.textContent=r.why==='taken'?'That name is taken. Pick another.':'Type a name first.';return;}
msg.textContent='';
rows.forEach(function(x){if(x.id===f.id)x.name=F.get(f.id).name;});
renderRows();renderQuick();sync();
});
var forget=btn('btn-ghost md-pnp-forget','FORGET',function(){
confirmBox('FORGET '+upper(f.name)+'?','The name, the colour, the head-to-heads and the titles go. You cannot undo this.','FORGET',function(){
F.remove(f.id);
rows.forEach(function(x){if(x.id===f.id)x.id=null;});
renderAll();
});
});
return h('div','md-pnp-row md-pnp-row--edit',null,[dot(f.col),inp,forget]);
})));
}else{
var free=all.filter(function(f){return!inLineup(f);});
if(free.length)append(friendsEl,[h('p','md-mini',{text:'TAP A FRIEND TO ADD THEM'}),h('div','md-pnp-chips',null,free.map(function(f){
return tap(h('button','md-pnp-chip',{type:'button',style:'--pc:'+f.col,'aria-label':'Add '+f.name},[dot(f.col),nameEl('span',null,upper(f.name))]),function(){
var empty=null;
rows.forEach(function(r){if(!empty&& !String(r.name||'').trim())empty=r;});
if(!empty&&rows.length>=MAXP){MU.toast('Eight players at most.');return;}
if(!empty){empty={id:null,name:'',col:f.col};rows.push(empty);}
empty.id=f.id;empty.name=f.name;
empty.col=taken(empty).indexOf(f.col)<0?f.col:P2.freeColour(taken(empty));
renderAll();
});
}))]);
}
friendsEl.appendChild(tap(h('button','md-link md-pnp-edit',{type:'button'},editing?'DONE':'EDIT FRIENDS'),function(){editing= !editing;msg.textContent='';renderFriends();}));
}
var quickEl=h('div','md-pnp-quick');
function renderQuick(){
quickEl.innerHTML='';
var qs=P2.quickStarts().slice(0,4);
if(!qs.length){quickEl.hidden=true;return;}
quickEl.hidden=false;
append(quickEl,[h('h3','sec-label',{text:'QUICK START'})].concat(qs.map(function(q){
var two=q.kind==='h2h';
return tap(h('button','md-qs md-qs--'+q.kind,{type:'button','aria-label':(two?'Rematch: ':'New tournament: ')+q.title+'. '+q.line},[
h('span','md-qs-dots',{'aria-hidden':'true'},q.cols.slice(0,4).map(dot)),
h('span','md-qs-txt',null,[h('span','md-qs-t',{text:q.title}),h('span','md-qs-l',{text:marks(q.line)})]),
h('span','md-qs-go',{text:two?'REMATCH':'NEW TOURNAMENT'})
]),function(){
var ps=q.ids.map(function(id){var f=F.get(id);return{id:f.id,name:f.name,col:f.col};});
m.pnpPlay({players:ps,kind:q.kind,overs:q.overs,venue:st.venue,first:'toss',teams:two?st.teams:null});
});
})));
}
var sides={team:st.teams[0],opponent:st.teams[1]};
function renderDyn(){
var n=rows.length,left=[],right=[];
if(n>2){
var mt=h('p','sec-note');
var fsync=function(){var k=st.kind==='ko'?n-1:n*(n-1)/2;mt.textContent=(k===1?'1 match':k+' matches')+', about '+pnpMinutes(k,st.overs)+' minutes. '+(st.kind==='ko'?'Lose and you are out. A tie is played again.':'Everyone plays everyone. Two points a win, one a tie.');};
left.push(section('THE FORMAT',[seg([{id:'rr',label:'ROUND ROBIN'},{id:'ko',label:'KNOCKOUT'}],st.kind,function(v){st.kind=v;fsync();sync();},'Format'),mt]));
fsync();
}else{
var a=rows[0].id||(F.byName(rows[0].name)||{}).id,b=rows[1].id||(F.byName(rows[1].name)||{}).id;
var rec=a&&b&&a!==b?P2.h2h(a,b):null;
left.push(h('div','md-hero md-hero--pnp',null,[h('p','md-hero-t',{text:'HEAD-TO-HEAD'}),
h('p','md-hero-l',{text:rec&&rec.n?rec.text+(rec.t?' · '+plural(rec.t,'tie'):'')+'. The record is kept.':'One match. One bats, one bowls, then swap. The record is kept.'})]));
}
var ovs=n>2&&P2.TOUR_OVERS?P2.TOUR_OVERS:m.pnp.OVERS;
if(ovs.indexOf(st.overs)<0)st.overs=P2.tourOvers?P2.tourOvers(st.overs):ovs[0];
var lg= !!(P2.isLong&&P2.isLong(st.overs)),wk=m.pnp.wicketsFor(st.overs);
left.push(section('OVERS EACH',[seg(ovs.map(function(o){return{id:o,label:[h('b','num',{text:P2.isLong&&P2.isLong(o)?'T'+o:String(o)})]};}),st.overs,function(v){st.overs=Number(v);sync();renderDyn();},'Overs',ovs.length>4?'md-seg--ov6':'')],
null,plural(wk,'wicket')+' each'+(n===2?', about '+pnpMinutes(1,st.overs)+' minutes':'')+'.'+(lg?' A whole match: saved after every over, so stop when you like.':'')));
if(n===2){
left.push(section('WHO BATS FIRST',[seg([{id:'toss',label:'TOSS'},{id:0,label:upper(nameOf(rows[0],0))},{id:1,label:upper(nameOf(rows[1],1))}],st.first,function(v){st.first=v==='toss'?'toss':Number(v);},'First','md-seg--sm')]));
right.push(sidesSection(sides,null,[upper(nameOf(rows[0],0))+'\'S SIDE',upper(nameOf(rows[1],1))+'\'S SIDE'],function(){st.teams=[sides.team,sides.opponent];}));
}else right.push(section('CLUB SIDES',[h('p','sec-note md-pnp-sides',{text:'Sides are drawn automatically so every player gets their own club.'})]));
dynEl.innerHTML='';
append(dynEl,[h('div','rc-wiz-2col',null,[h('div','rc-wiz-col',null,left),h('div','rc-wiz-col',null,right)])]);
}
function checkNames(){
var seen={},dup=null;
rows.forEach(function(r,i){var nm=nameOf(r,i),k=nm.toUpperCase();if(seen[k])dup=nm;seen[k]=1;});
if(dup){MU.toast('Two players called '+upper(dup)+'. One of you has to change.');return false;}
return true;
}
function startPnp(){
if(!checkNames())return;
var ps=rows.map(function(r,i){
var nm=nameOf(r,i),k=nm.toUpperCase();
if(/^PLAYER \d$/.test(k))return{id:'anon-'+(i+1),name:'PLAYER '+(i+1),col:r.col};
var f=F.add(nm,r.col);
F.colour(f.id,r.col);
return{id:f.id,name:f.name,col:r.col};
});
st.teams=[sides.team,sides.opponent];
if(st.teams[0]===st.teams[1])st.teams[1]=st.teams[0]==='SCX'?'WST':'SCX';
m.pnpPlay({players:ps,kind:rows.length>2?st.kind:'h2h',overs:st.overs,venue:st.venue,first:st.first,teams:st.teams});
}
function renderAll(){renderRows();renderFriends();renderDyn();sync();}
renderQuick();
renderAll();
var step1=h('div','rc-wiz-pane rc-wiz-2col',null,[
h('div','rc-wiz-col',null,[section('THE PLAYERS',[listEl,msg],'md-sec--pnp-players','Two to eight players. Tap a colour square to switch.')]),
h('div','rc-wiz-col',null,[quickEl,section('FRIENDS',[friendsEl],'md-sec--pnp-friends','Saved names appear here for one-tap lineups.')])
]);
var step2=h('div','rc-wiz-pane',null,[dynEl]);
var step3=h('div','rc-wiz-pane rc-wiz-pane--venue',null,[venueSection(st,sync)]);
return makeGameWizard({
title:inf.name||'PASS & PLAY',
cls:'rc-wiz--pnp md-panel--pnp',
summary:summary,
doneLabel:'START',
onExit:goHub,
onDone:startPnp,
steps:[
{label:'PLAYERS',el:step1,beforeNext:checkNames},
{label:'FORMAT & TEAMS',el:step2,onShow:function(){renderDyn();sync();}},
{label:'STADIUM',el:step3,onShow:sync}
]
});
};

var PITCH_NOTE='Green: seam and bounce. Flat: runs. Dry: turn. Cracked: turn, and the odd one that stays low.';
SETUPS.custom=function(st,inf,m){
var summary=h('div','rc-ch-sum num');
var wkAuto=h('p','sec-note');
var tgtNote=h('p','sec-note');
var wkStep;
function wk(){return st.wickets>0?st.wickets:m.custom.wicketsFor(st.overs);}
function sync(){
wkAuto.textContent=st.wickets>0?'Set by you.':'Auto: '+wk()+' for '+st.overs+(st.overs===1?' over.':' overs.');
var est=m.custom.rate?Math.round(st.overs*m.custom.rate(st.overs,st.difficultyId)):0;
tgtNote.textContent=est>0?'Par ~'+est+' ('+(est/st.overs).toFixed(1)+' an over).':'';
if(wkStep)wkStep.set(wk());
var v=m.custom.venue(st.venue);
summary.textContent=glued(st.overs+' OV · '+wk()+' WKTS · '+upper(v.short||v.name)+' · '+(st.pitch==='venue'?upper((v.pitch&&v.pitch.kind)||'flat'):upper(st.pitch))+' · '+(st.time==='night'?'D/N':'DAY'));
repSync();
}
var repBox=h('div','md-pitchrep');
function repSync(){
if(!repBox)return;
repBox.innerHTML='';
var R=null;
try{R=m.custom.preview?m.custom.preview(st):null;}catch(e){R=null;}
var el=R&&TC.PitchUI&&typeof TC.PitchUI.block==='function'?TC.PitchUI.block(R,{compact:true}):null;
if(el)repBox.appendChild(el);
repBox.hidden= !el;
}
var ovStep=stepper(st.overs,1,50,function(v){st.overs=v;sync();},function(v){return v+(v===1?' OVER':' OVERS');});
var quick=h('div','md-quick',null,[1,2,5,10,20,50].map(function(o){return tap(h('button','md-qchip',{type:'button'},String(o)),function(){st.overs=o;ovStep.set(o);sync();});}));
wkStep=stepper(wk(),1,10,function(v){st.wickets=v;sync();},function(v){return v+(v===1?' WICKET':' WICKETS');});
var auto=tap(h('button','md-link',{type:'button'},'AUTO'),function(){st.wickets=0;sync();});
var timeNote=h('p','sec-note');
function tSync(){timeNote.textContent=st.time==='night'?'Under lights: dew later in the chase, spinners lose grip.':'Day game: true bounce and swing from the sky.';}
tSync();
sync();
var pitchSeg=seg(m.custom.PITCHES,st.pitch,function(v){st.pitch=v;sync();},'Pitch','md-seg--sm md-seg--wrap');
var step1=h('div','rc-wiz-pane rc-wiz-2col',null,[
h('div','rc-wiz-col',null,[sidesSection(st,null,null,sync)]),
h('div','rc-wiz-col',null,[
xiRow(st,'custom'),
section('OVERS',[ovStep,quick,tgtNote]),
section('WICKETS',[h('div','md-wk',null,[wkStep,auto]),wkAuto])
])
]);
var step2=h('div','rc-wiz-pane rc-wiz-2col',null,[
h('div','rc-wiz-col',null,[
diffSection(st,sync),
section('IF YOU WIN THE TOSS',[seg([{id:'bat',label:'BAT FIRST'},{id:'bowl',label:'BOWL FIRST'}],st.toss==='bowl'?'bowl':'bat',function(v){st.toss=v;},'If you win the toss')])
]),
h('div','rc-wiz-col',null,[
section('PITCH',[pitchSeg],null,PITCH_NOTE),
section('TIME OF DAY',[seg(m.custom.TIMES,st.time,function(v){st.time=v;tSync();sync();},'Day or day/night'),timeNote])
])
]);
var step3=h('div','rc-wiz-pane rc-wiz-2col',null,[
h('div','rc-wiz-col',null,[venueSection(st,sync)]),
h('div','rc-wiz-col',null,[section('THE PITCH REPORT',[repBox],'md-sec--pitchrep')])
]);
return makeGameWizard({
title:inf.name||'CUSTOM MATCH',
cls:'rc-wiz--custom',
summary:summary,
doneLabel:'START MATCH',
onExit:goHub,
onDone:function(){m.start('custom',st);},
steps:[
{label:'TEAMS & LENGTH',el:step1,onShow:sync},
{label:'MATCH RULES',el:step2,onShow:sync},
{label:'STADIUM',el:step3,onShow:sync}
]
});
};







function QPM(){return TC.QPMatch||null;}

function sideBadge(s,w){
if(!s)return h('span','md-badge');
if(TC.Emblems&&typeof TC.Emblems.team==='function'){
try{return TC.Emblems.team(s,w||28);}catch(e){}
}
if(s.group==='intl'&&s.nation){var f=flag(s.nation,w||24);if(f)return f;}
return badge({name:s.name,id:s.code||s.short,short:s.short,kit:s.kit||{}},w);
}
function sideSub(s){var Q=QPM(),G0=Q?Q.GROUPS:[],g='';G0.forEach(function(x){if(x.id===s.group)g=s.g==='f'?x.f:x.m;});return g+(s.sub?' · '+upper(s.sub):'');}

function qmTile(){
var Q=QPM(),m=M(),sv=null;
if(!Q|| !m|| !m.info|| !m.info('qmatch'))return null;
try{sv=Q.saved();}catch(e){sv=null;}
var tile=tap(h('button','md-again md-qmatch'+(sv?' md-qmatch--cont':''),{type:'button','data-fid':'md-qmatch',
'aria-label':'Play a match. '+(sv?'Continue: '+sv.line:'T10, T20, 50 overs or a Test. Any two sides in the game.')},[
h('span','md-again-ic',null,svg('stumps')),
h('span','md-again-txt',null,[h('span','md-again-k',{text:sv?'MATCH IN PROGRESS':glued('T10 · T20 · 50 OVERS · TEST')}),h('span','md-again-t',{text:'PLAY A MATCH'}),
h('span','md-again-l md-qmatch-l',{text:sv?glued(sv.line):'Any two sides in the game. You play every ball.'})]),
sv?h('span','md-row-badge md-qmatch-cont',{text:'CONTINUE'}):h('span','md-again-go md-qmatch-go',null,svg('next'))
]),function(){if(sv)Q.resume();else show('setup',{id:'qmatch'});});
if(!sv)return tile;


var nw=tap(h('button','md-qm-newm',{type:'button','data-fid':'md-qmatch-new','aria-label':'A new match: the setup. The match in progress stays saved until you start the new one.'},
[svg('plus'),h('span',null,{text:'NEW MATCH'})]),function(){show('setup',{id:'qmatch'});});
return h('div','md-qm-tilewrap',null,[tile,nw]);
}
MU._qmTile=qmTile;

function qmFlip(Q,ref,g,not){
var b=Q.baseRef(ref),to=g==='f'?'w:'+b:b;
if(to!==not&&Q.side(to))return to;
var l=Q.catalogue(g).filter(function(s){return s.group==='intl'&&s.ref!==not;});
return l.length?l[0].ref:to;
}
function qmTeamLogo(s,size){
size=size||120;
if(!s)return h('div','rc-vs-logo rc-vs-logo--empty',{style:'width:'+size+'px;height:'+size+'px'});
var wrap=h('div','rc-vs-logo',{style:'width:'+size+'px;height:'+size+'px'});
var k=s.kit||{};
// Check custom LogoPack first, then our bespoke TC.Emblems, then Crests/Flags
var LP=TC.LogoPack;
if(LP&&typeof LP.on==='function'&&LP.on()&&typeof LP.nodeFor==='function'){
try{
var ln=LP.nodeFor({name:s.name,id:s.code||s.short,short:s.short,kit:k},size,s.nation);
if(ln){wrap.appendChild(ln);return wrap;}
}catch(e){}
}
if(TC.Emblems&&typeof TC.Emblems.team==='function'){
try{
wrap.classList.add('rc-vs-logo--crest');
wrap.appendChild(TC.Emblems.team(s,size));
return wrap;
}catch(e){}
}
var C=TC.Crests;
if(C&&typeof C.node==='function'&&s.group!=='intl'){
try{
var cn=C.node({name:s.name,code:s.code||s.short||s.id,kit:k},'lg');
if(cn){wrap.classList.add('rc-vs-logo--crest');wrap.appendChild(cn);return wrap;}
}catch(e){}
}
if(s.group==='intl'&&s.nation){
var F=TC.Flags;
if(F&&typeof F.el==='function'&&(!F.has||F.has(s.nation))){
try{
var fw=Math.round(size*1.05),fh=Math.round(fw*2/3);
var fe=F.el(s.nation,{w:fw,h:fh,rounded:6});
if(fe){wrap.classList.add('rc-vs-logo--flag');wrap.appendChild(fe);return wrap;}
}catch(e){}
}
}
var sh=k.shirt||'#1e3563',ac=k.accent||'#f26522';
wrap.classList.add('rc-vs-logo--shield');
wrap.style.setProperty('--sh',sh);
wrap.style.setProperty('--ac',ac);
var init=String(s.name||s.short||'XI').split(/\s+/).slice(0,2).map(function(w){return w.charAt(0);}).join('').toUpperCase();
wrap.appendChild(h('span','rc-vs-shield-txt',{text:init}));
return wrap;
}
function qmRoleSvg(code){
var wrap=h('span','rc-sq-ric',{'aria-hidden':'true'});
if(code==='WK'){
wrap.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 11.5V7a1.5 1.5 0 013 0v3h1V5.5a1.5 1.5 0 013 0V10h1V6a1.5 1.5 0 013 0v4.5h1V8a1.5 1.5 0 013 0v7a6 6 0 01-6 6h-3a6 6 0 01-6-6v-3.5z"/></svg>';
}else if(code==='AR'){
wrap.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14.2 3.2l5.6 5.6-8.4 8.4-3.2-.5-.5-3.2z"/><path d="M7.2 16.2L3.5 20" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="17.5" cy="17.5" r="3.8"/></svg>';
}else if(code==='BOWL'){
wrap.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="7.5"/><path d="M8.8 5.8c1.8 2.4 1.8 10 0 12.4M15.2 5.8c-1.8 2.4-1.8 10 0 12.4" fill="none" stroke="rgba(255,255,255,0.65)" stroke-width="1.3"/></svg>';
}else{
wrap.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14.5 3.5l6 6-9 9-3.6-.6-.6-3.6z"/><path d="M7.5 16.5L3.5 20.5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
}
return wrap;
}
function qmStyleText(p){
if(!p)return'BALANCED';
var b=String(p.bowl||'').toLowerCase();
if(b==='offspin')return'OFF BREAK';
if(b==='legspin')return'LEG BREAK';
if(b==='leftspin'||b==='sla')return'SLOW LEFT ARM';
if(b==='spin')return'SPIN';
if(b==='fast')return'FAST';
if(b==='fastmed'||b==='fastmedium')return'FAST MEDIUM';
if(b==='seam'||b==='medium')return'MEDIUM FAST';
if(p.bowl)return upper(String(p.bowl));
return'NA';
}
function qmBatStyle(p){
var bt=TC.SquadXI&&TC.SquadXI.batScore?TC.SquadXI.batScore(p):60;
var pw=p&&p.ratings&&p.ratings.bat?(p.ratings.bat.power||bt):bt;
if(pw>=78)return'BRUTE';
if(bt>=78)return'MASTER';
if(pw-bt>=6)return'RADICAL';
return'BALANCED';
}
function qmTeamBadgeSm(s,size){
if(!s)return h('span','md-badge');
if(TC.Emblems&&typeof TC.Emblems.team==='function'){
try{return TC.Emblems.team(s,size||40);}catch(e){}
}
if(s.group==='intl'&&s.nation){var f=flag(s.nation,size||40);if(f)return f;}
return badge({name:s.name,id:s.code||s.short,short:s.short,kit:s.kit||{}},size||36);
}
SETUPS.qmatch=function(st,inf,m){
var Q=QPM();
if(!Q)return panel(inf.name,goHub,[h('p','sec-note',{text:'Not here yet.'})]);
try{Q.refresh();}catch(eR){}
var n0=Q.norm(st);
for(var k0 in n0)if(Object.prototype.hasOwnProperty.call(n0,k0))st[k0]=n0[k0];
if(!st.venue||st.vAuto){st.venue=Q.homeVenue(st.team,st.format);st.vAuto=1;}

var step=1; // 1 = Team VS, 2 = Match Settings + Stadium, 3 = Squad Selection (My -> Opp)
var sqPhase=0; // 0 = My team, 1 = Opponent team
var draftXI={team:null,opponent:null}; // {xi:[norm], captain:norm, keeper:norm, pool:[...]}
var activeIdx=0;

var rootEl=h('div','rc-full-screen rc-qm-screen',{role:'dialog','aria-label':'Quick Play'});
var bgEl=h('div','rc-bg rc-bg--stadium',{'aria-hidden':'true'});
rootEl.appendChild(bgEl);
var content=h('div','rc-qm-stage');
rootEl.appendChild(content);

var diffItems=diffs();
var pitchItems=(m.custom&&m.custom.PITCHES)||[{id:'flat',label:'FLAT'},{id:'green',label:'GREEN'},{id:'dusty',label:'DRY'},{id:'bounce',label:'HARD'}];
var timeItems=(m.custom&&m.custom.TIMES)||[{id:'day',label:'DAY'},{id:'night',label:'DAY / NIGHT'}];

function idxOf(list,id){
for(var i=0;i<list.length;i++)if(String(list[i].id)===String(id))return i;
return 0;
}
function loadDraftFor(key){
var s=Q.side(st[key]);
var tid=(s&&s.id)||st[key];
var XI=TC.SquadXI;
if(!XI)return null;
var raw=XI.rawTeam?XI.rawTeam(tid):null;
if(!raw&&s){
try{raw=Q._rawTeam?Q._rawTeam(st[key],st.format):null;}catch(e){}
}
if(!raw||!Array.isArray(raw.players)||raw.players.length<11)return null;
var pool=XI.buildPool(tid,raw);
var saved=XI.getSaved(tid);
var def=XI.defaultState(pool,raw);
var state=saved?{xi:saved.xi.slice(),captain:saved.captain||def.captain,keeper:saved.keeper||def.keeper}:{xi:def.xi.slice(),captain:def.captain,keeper:def.keeper};
// Validate XI names exist in pool
var map={};
pool.forEach(function(p){map[XI.normName(p.name)]=p;});
var validXi=state.xi.filter(function(nm){return!!map[nm];});
if(validXi.length<11){
pool.forEach(function(p){var nm=XI.normName(p.name);if(validXi.length<11&&validXi.indexOf(nm)<0)validXi.push(nm);});
}
state.xi=validXi.slice(0,11);
if(state.xi.indexOf(state.captain)<0)state.captain=state.xi[0];
if(state.xi.indexOf(state.keeper)<0)state.keeper=state.xi[Math.min(4,state.xi.length-1)];
return{tid:tid,side:s,pool:pool,map:map,xi:state.xi,captain:state.captain,keeper:state.keeper,drafted:saved&&Array.isArray(saved.drafted)?saved.drafted.slice():[]};
}
function persistDraft(key){
var d=draftXI[key],XI=TC.SquadXI;
if(!d||!XI||!XI.saveSelection)return;
XI.saveSelection(d.tid,{xi:d.xi,captain:d.captain,keeper:d.keeper,drafted:d.drafted});
}
function launchMatch(){
persistDraft('team');
persistDraft('opponent');
var go=function(){m.start('qmatch',st);};
var sv=null;try{sv=Q.saved();}catch(e){sv=null;}
if(sv){confirmBox('START A NEW MATCH?','Your match in progress ('+sv.line+') is lost.','PLAY',go);return;}
go();
}
function headerBar(titleText,subEl){
return h('header','rc-hdr-bar',null,[
h('div','rc-hdr-left',null,[
h('h2','rc-hdr-title',{text:titleText})
]),
subEl||null
]);
}
function stepFooter(backFn,midEl,nextLabel,nextFn){
return h('footer','rc-step-foot',null,[
tap(h('button','rc-nav-arrow rc-nav-arrow--back',{type:'button','aria-label':'Back'},[h('span',null,{text:'\u00ab'})]),backFn,'ui_back'),
midEl||h('div','rc-step-dots',null,[
h('span','rc-step-dot'+(step===1?' is-on':''),{text:'1 TEAMS'}),
h('span','rc-step-dot'+(step===2?' is-on':''),{text:'2 SETTINGS'}),
h('span','rc-step-dot'+(step===3&&sqPhase===0?' is-on':''),{text:'3 MY XI'}),
h('span','rc-step-dot'+(step===3&&sqPhase===1?' is-on':''),{text:'4 OPP XI'})
]),
tap(h('button','rc-nav-arrow rc-nav-arrow--next',{type:'button','aria-label':nextLabel||'Next'},[
nextLabel&&nextLabel!=='NEXT'?h('span','rc-nav-lbl',{text:nextLabel}):null,
h('span',null,{text:'\u00bb'})
]),nextFn)
]);
}

var lastSlide={team:'',opponent:''};
function renderStep1(){
var cats=Q.categories?Q.categories():[];
function catIndexOf(catId){
for(var i=0;i<cats.length;i++)if(cats[i].id===catId)return i;
return 0;
}
function catById(catId){
for(var i=0;i<cats.length;i++)if(cats[i].id===catId)return cats[i];
return cats[0]||null;
}
var a=Q.side(st.team),b=Q.side(st.opponent);
var aCatId=Q.categoryOf?Q.categoryOf(st.team):'intl-m';
var bCatId=Q.categoryOf?Q.categoryOf(st.opponent):'intl-m';
var aCat=catById(aCatId),bCat=catById(bCatId);
var matchPillText=(aCat&&bCat)?(aCat.id===bCat.id?aCat.label:(aCat.label+' VS '+bCat.label)):'SELECT TEAMS';
var matchPill=h('span','rc-hdr-pill rc-hdr-pill--cat',{text:matchPillText});

function applySide(key,ref,dir){
if(!ref)return;
var oKey=key==='team'?'opponent':'team';
if(ref===st[oKey]){st[oKey]=st[key];}
st[key]=ref;
st.g=Q.gOf(st.team);
draftXI[key]=null;
lastSlide[key]=dir||'';
if(key==='team'&&st.vAuto)st.venue=Q.homeVenue(st.team,st.format);
render();
}
function stepTeam(key,delta){
var cat=catById(Q.categoryOf?Q.categoryOf(st[key]):'intl-m');
if(!cat||!cat.sides||!cat.sides.length)return;
var list=cat.sides,oKey=key==='team'?'opponent':'team',curIdx=0;
for(var i=0;i<list.length;i++)if(list[i].ref===st[key]){curIdx=i;break;}
var n=list.length;
for(var k=1;k<=n;k++){
var next=list[(curIdx+delta*k+n*4)%n];
if(next&&next.ref!==st[oKey]){applySide(key,next.ref,delta>0?'next':'prev');return;}
}
}
function stepCat(key,delta){
if(!cats.length)return;
var oKey=key==='team'?'opponent':'team';
var curId=Q.categoryOf?Q.categoryOf(st[key]):'intl-m';
var curIdx=catIndexOf(curId);
var n=cats.length;
var nextCat=cats[(curIdx+delta+n*4)%n];
if(!nextCat||!nextCat.sides.length)return;
var pick=null;
for(var i=0;i<nextCat.sides.length;i++){
if(nextCat.sides[i].ref!==st[oKey]){pick=nextCat.sides[i];break;}
}
if(!pick)pick=nextCat.sides[0];
applySide(key,pick.ref,delta>0?'next':'prev');
}

function teamPanel(key,label,s,cat){
var list=(cat&&cat.sides)||[];
var posIdx=0;
for(var i=0;i<list.length;i++)if(s&&list[i].ref===s.ref){posIdx=i;break;}
var countLabel=list.length?((posIdx+1)+' / '+list.length):'';
var animCls=lastSlide[key]==='next'?' is-slide-next':lastSlide[key]==='prev'?' is-slide-prev':'';
function vsChevron(dir){
var w=h('span','rc-vs-chev',{'aria-hidden':'true'});
w.innerHTML=dir==='prev'
?'<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="square" stroke-linejoin="miter"><path d="M15 5l-7 7 7 7"/></svg>'
:'<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="square" stroke-linejoin="miter"><path d="M9 5l7 7-7 7"/></svg>';
return w;
}
var prevArrow=tap(h('button','rc-vs-arrow rc-vs-arrow--prev',{type:'button','data-fid':'qm-prev-'+key,'aria-label':'Previous '+label.toLowerCase()},[
vsChevron('prev')
]),function(){stepTeam(key,-1);});
var nextArrow=tap(h('button','rc-vs-arrow rc-vs-arrow--next',{type:'button','data-fid':'qm-next-'+key,'aria-label':'Next '+label.toLowerCase()},[
vsChevron('next')
]),function(){stepTeam(key,1);});
if(list.length<=1){prevArrow.disabled=true;nextArrow.disabled=true;}

var card=tap(h('button','rc-vs-pick'+animCls,{type:'button','data-fid':'qm-side-'+key,'aria-label':label+': '+(s?s.name:'')+'. Tap to browse all teams.'},[
qmTeamLogo(s,124),
h('div','rc-vs-name',{text:s?upper(s.name):'SELECT TEAM'}),
h('div','rc-vs-sub',{text:s?(s.sub?upper(s.sub):sideSub(s)):''}),
h('div','rc-vs-card-meta',null,[
h('span','rc-vs-change',{text:'BROWSE ALL'}),
countLabel?h('span','rc-vs-count',{text:countLabel}):null
])
]),function(){
qmPicker(st,key,function(){
st.g=Q.gOf(st.team);
draftXI[key]=null;
lastSlide[key]='';
if(key==='team'&&st.vAuto)st.venue=Q.homeVenue(st.team,st.format);
render();
},cat?cat.id:null);
});

var catPrev=tap(h('button','rc-vs-cat-arr rc-vs-cat-arr--prev',{type:'button','data-fid':'qm-cat-prev-'+key,'aria-label':'Previous category for '+label.toLowerCase()},[
vsChevron('prev')
]),function(){stepCat(key,-1);});
var catNext=tap(h('button','rc-vs-cat-arr rc-vs-cat-arr--next',{type:'button','data-fid':'qm-cat-next-'+key,'aria-label':'Next category for '+label.toLowerCase()},[
vsChevron('next')
]),function(){stepCat(key,1);});
var catLabel=tap(h('button','rc-vs-cat-mid',{type:'button','data-fid':'qm-cat-'+key,'aria-label':'Category: '+(cat?cat.label:'')+'. Tap to browse teams.'},[
h('span','rc-vs-cat-k',{text:'CATEGORY'}),
h('b','rc-vs-cat-v',{text:cat?cat.label:'INTERNATIONAL'})
]),function(){
qmPicker(st,key,function(){
st.g=Q.gOf(st.team);
draftXI[key]=null;
lastSlide[key]='';
if(key==='team'&&st.vAuto)st.venue=Q.homeVenue(st.team,st.format);
render();
},cat?cat.id:null);
});
var catBar=h('div','rc-vs-cat',null,[catPrev,catLabel,catNext]);

var pane=h('div','rc-vs-pane rc-vs-pane--'+key,null,[
h('div','rc-vs-pane-top',{text:label}),
h('div','rc-vs-carousel',null,[prevArrow,card,nextArrow]),
catBar
]);
return pane;
}
var vsMid=h('div','rc-vs-center',null,[
h('div','rc-vs-slash',{'aria-hidden':'true'}),
h('div','rc-vs-circle',null,[h('span',null,{text:'VS'})]),
tap(h('button','rc-vs-swap',{type:'button','aria-label':'Swap teams'},[h('span',null,{text:'\u21c4 SWAP'})]),function(){
var tmp=st.team;st.team=st.opponent;st.opponent=tmp;
st.g=Q.gOf(st.team);
var td=draftXI.team;draftXI.team=draftXI.opponent;draftXI.opponent=td;
lastSlide.team='';lastSlide.opponent='';
if(st.vAuto)st.venue=Q.homeVenue(st.team,st.format);
render();
})
]);
append(content,[
headerBar('TEAM SELECTION',matchPill),
h('div','rc-vs-board',null,[
teamPanel('team','YOUR TEAM',a,aCat),
vsMid,
teamPanel('opponent','OPPONENT',b,bCat)
]),
stepFooter(goHub,null,'NEXT',function(){step=2;render();})
]);
lastSlide.team='';
lastSlide.opponent='';
}

function renderStep2(){
var allVenues=venueList();
var list=allVenues.filter(function(v){return!v.area||v.level==='intl';});
if(list.length&&!list.some(function(v){return v.id===st.venue;}))st.venue=list[0].id;
var curV=allVenues.filter(function(v){return v.id===st.venue;})[0]||list[0]||null;
var gp=TC.GroundPreviews||{};
var prevImg=curV&&gp[curV.id]?gp[curV.id]:'./src/assets/images/rc_stadium_backdrop_1797706930744.jpg';

var vListEl=h('div','rc-std-list',{role:'listbox','aria-label':'Stadium selection'});
list.forEach(function(v){
var on=v.id===st.venue,lk=locked(v.id);
var row=tap(h('button','rc-std-item'+(on?' is-on':'')+(lk?' is-locked':''),{type:'button',role:'option','aria-selected':on?'true':'false'},[
h('span','rc-std-name',{text:upper(v.name)}),
lk?h('span','rc-std-lock',{text:'LOCKED'}):null
]),function(){
if(lk){MU.toast((TC.Grounds&&TC.Grounds.LINE)||'Unlock this ground in the store.');return;}
st.venue=v.id;st.vAuto=0;render();
});
vListEl.appendChild(row);
if(on)later(function(){try{row.scrollIntoView({block:'nearest'});}catch(e){}},10);
});

function cycleRow(label,valText,onPrev,onNext){
return h('div','rc-ms-row',null,[
h('span','rc-ms-lbl',{text:label}),
h('div','rc-ms-valbox',null,[
tap(h('button','rc-ms-arr',{type:'button','aria-label':'Previous '+label},[h('span',null,{text:'\u00ab'})]),onPrev),
h('span','rc-ms-val',{text:upper(valText)}),
tap(h('button','rc-ms-arr',{type:'button','aria-label':'Next '+label},[h('span',null,{text:'\u00bb'})]),onNext)
])
]);
}
var dIdx=idxOf(diffItems,st.difficultyId);
var fIdx=idxOf(Q.FORMATS,st.format);
var pIdx=idxOf(pitchItems,st.pitch);
var tIdx=idxOf(timeItems,st.time);

var curDiff=diffItems[dIdx]||{id:'normal',label:'NORMAL'};
var curFmt=Q.FORMATS[fIdx]||Q.FORMATS[0];
var curPitch=pitchItems[pIdx]||{id:'flat',label:'FLAT'};
var curTime=timeItems[tIdx]||{id:'day',label:'DAY'};

var rowsWrap=h('div','rc-ms-rows',null,[
cycleRow('DIFFICULTY',curDiff.label,function(){
st.difficultyId=diffItems[(dIdx-1+diffItems.length)%diffItems.length].id;render();
},function(){
st.difficultyId=diffItems[(dIdx+1)%diffItems.length].id;render();
}),
cycleRow('FORMAT',curFmt.label,function(){
st.format=Q.FORMATS[(fIdx-1+Q.FORMATS.length)%Q.FORMATS.length].id;
if(st.vAuto)st.venue=Q.homeVenue(st.team,st.format);
render();
},function(){
st.format=Q.FORMATS[(fIdx+1)%Q.FORMATS.length].id;
if(st.vAuto)st.venue=Q.homeVenue(st.team,st.format);
render();
}),
cycleRow('PITCH',curPitch.label,function(){
st.pitch=pitchItems[(pIdx-1+pitchItems.length)%pitchItems.length].id;render();
},function(){
st.pitch=pitchItems[(pIdx+1)%pitchItems.length].id;render();
}),
cycleRow('TIME OF DAY',curTime.label,function(){
st.time=timeItems[(tIdx-1+timeItems.length)%timeItems.length].id;render();
},function(){
st.time=timeItems[(tIdx+1)%timeItems.length].id;render();
})
]);

var preview=h('div','rc-std-preview',null,[
h('img','rc-std-prev-img',{src:prevImg,alt:curV?curV.name:'Stadium preview'}),
h('div','rc-std-prev-cap',null,[
h('b','rc-std-prev-name',{text:curV?upper(curV.name):'STADIUM'}),
curV&&curV.blurb?h('span','rc-std-prev-sub',{text:curV.blurb}):null
])
]);

var a=Q.side(st.team),b=Q.side(st.opponent);
var sumPill=h('span','rc-hdr-pill',{text:upper(a?a.short:'')+' VS '+upper(b?b.short:'')+' \u00b7 '+upper(curFmt.label)});

append(content,[
headerBar('MATCH SETTINGS',sumPill),
h('div','rc-ms-grid',null,[
h('div','rc-ms-left',null,[preview,rowsWrap]),
h('div','rc-ms-right',null,[
h('div','rc-std-head',{text:'SELECT STADIUM'}),
vListEl
])
]),
stepFooter(function(){step=1;render();},null,'SQUADS',function(){
step=3;sqPhase=0;activeIdx=0;render();
})
]);
}

function renderStep3(){
var key=sqPhase===0?'team':'opponent';
var phaseTitle=sqPhase===0?'SQUAD SELECTION \u00b7 YOUR TEAM':'SQUAD SELECTION \u00b7 OPPONENT';
if(!draftXI[key])draftXI[key]=loadDraftFor(key);
var d=draftXI[key];
var XI=TC.SquadXI;
if(!d||!XI||typeof XI.buildBoard!=='function'){
append(content,[
headerBar(phaseTitle,null),
h('div','rc-sq-empty',{text:'Default squad ready for this side.'}),
stepFooter(function(){if(sqPhase===1){sqPhase=0;activeIdx=0;render();}else{step=2;render();}},null,sqPhase===0?'OPPONENT XI':'PLAY MATCH',function(){
if(sqPhase===0){sqPhase=1;activeIdx=0;render();}else launchMatch();
})
]);
return;
}
var phaseBadge=h('div','rc-hdr-seg',null,[
tap(h('button','rc-hseg-b'+(sqPhase===0?' is-on':''),{type:'button'},[h('span',null,{text:'MY TEAM'})]),function(){
if(sqPhase===0)return;persistDraft(key);sqPhase=0;activeIdx=0;render();
}),
tap(h('button','rc-hseg-b'+(sqPhase===1?' is-on':''),{type:'button'},[h('span',null,{text:'OPPONENT'})]),function(){
if(sqPhase===1)return;persistDraft(key);sqPhase=1;activeIdx=0;render();
})
]);
var board=XI.buildBoard({
teamId:d.tid,
label:d.side?upper(d.side.short||d.side.name):'',
autoSave:true,
onChange:function(newSt){
if(!newSt)return;
d.xi=newSt.xi.slice();
d.captain=newSt.captain;
d.keeper=newSt.keeper;
d.drafted=newSt.drafted?newSt.drafted.slice():[];
d.pool=newSt.pool;
d.map={};
newSt.pool.forEach(function(p){d.map[XI.normName(p.name)]=p;});
}
});
append(content,[
headerBar(phaseTitle,phaseBadge),
board,
stepFooter(function(){
persistDraft(key);
if(sqPhase===1){sqPhase=0;activeIdx=0;render();}
else{step=2;render();}
},null,sqPhase===0?'OPPONENT XI':'PLAY MATCH',function(){
persistDraft(key);
if(sqPhase===0){sqPhase=1;activeIdx=0;render();}
else launchMatch();
})
]);
}

function render(){
content.innerHTML='';
if(step===1)renderStep1();
else if(step===2)renderStep2();
else renderStep3();
}
render();
return rootEl;
};

function qmSideK(st,key){var a=key==='team';return st.who==='both'?(a?'TEAM 1':'TEAM 2'):a?'YOUR SIDE':'THEIR SIDE';}

function qmPicker(st,key,done,initialCat){
var Q=QPM(),oKey=key==='team'?'opponent':'team';
if(!Q)return;
var cats=Q.categories?Q.categories():[];
var curCat=initialCat||(Q.categoryOf?Q.categoryOf(st[key]):'intl-m');
var grp=cats.some(function(x){return x.id===curCat;})?curCat:(cats[0]?cats[0].id:'intl-m');
var list=h('div','md-qp-list',{role:'list'});
var input=h('input','md-input md-qp-search',{type:'search',placeholder:'SEARCH ALL CATEGORIES','aria-label':'Search for a side',autocomplete:'off',spellcheck:'false'});
var pick=function(s){
if(s.ref===st[oKey])st[oKey]=st[key];
st[key]=s.ref;
st.g=Q.gOf(st.team);
Q.addRecent(s.ref);
closeConfirm();
if(typeof done==='function')done();
};
function row(s){
var on=s.ref===st[key],them=s.ref===st[oKey];
return tap(h('button','md-qp-side'+(on?' is-on':''),{type:'button',role:'listitem','aria-label':s.name+(them?', the other side: picking it swaps them':'')},[
sideBadge(s,24),h('span','md-qp-side-txt',null,[nameEl('b','md-qp-side-n',upper(s.name)),h('span','md-qp-side-s',{text:them?qmSideK(st,oKey)+' · TAP TO SWAP':sideSub(s)})]),
on?svg('check','md-qp-tick'):null
]),function(){pick(s);});
}
function head(t){return h('h4','md-qp-h',{text:t});}
var tabs=chips(cats.map(function(x){return{id:x.id,el:h('span','md-chip-t',{text:x.label})};}),grp,function(id){grp=id;S.qmGroup=id;input.value='';paint();list.scrollTop=0;},'Categories','md-chips--qp');
function paint(){
list.innerHTML='';
var q=String(input.value||'').trim();
if(q){
var hits=Q.search(q,'all');
if(!hits.length){list.appendChild(h('p','sec-note md-qp-none',{text:'No side by that name.'}));return;}
hits.slice(0,60).forEach(function(s){list.appendChild(row(s));});
return;
}
var rec=Q.recent().map(function(r){return Q.side(r);}).filter(function(s){return s&&!(s.group==='rep'&&s.g==='f');});
if(rec.length){list.appendChild(head('RECENT'));rec.forEach(function(s){list.appendChild(row(s));});}
cats.forEach(function(G0){
if(G0.id!==grp)return;
G0.subs.forEach(function(sb){
list.appendChild(head(sb.label?upper(sb.label):G0.label));
sb.sides.forEach(function(s){list.appendChild(row(s));});
});
});
}
input.addEventListener('input',function(){paint();list.scrollTop=0;});
paint();
var title=qmSideK(st,key);
var card=h('div','md-confirm-card md-qp-pick',{role:'dialog','aria-label':'Pick '+title.toLowerCase()},[
h('div','md-qp-head',null,[h('h3','md-confirm-t',{text:title}),tap(h('button','btn btn-icon md-qp-x',{type:'button','aria-label':'Close'},svg('close')),function(){closeConfirm();},'ui_back')]),
input,tabs,list
]);
MU.overlay(card);
}
MU._qmPicker=qmPicker;

function qmInnRow(x){
var note=[x.no,x.fo?'FOLLOWING ON':'',x.live?'BATTING':x.allOut?'ALL OUT':x.dec?'DECLARED':''].filter(Boolean).join(' · ');
return h('div','md-round md-round--line'+(x.mine?' is-mine':'')+(x.live?' is-live':''),null,[h('span','md-round-k',{text:x.team,translate:'no'}),
h('b','md-round-v num',{text:x.score}),h('span','md-round-l',{text:x.overs+' OV'+(note?' · '+note:'')})]);
}
function qmRows(inns){return h('div','md-rounds md-qm-rounds',null,(inns||[]).map(qmInnRow));}

BUILDERS.qm_centre=function(d){
var st=d.state||{},busy= !!d.busy;
var rowsEl=qmRows(d.innings),stEl=h('p','md-qm-state',null,[st.day?h('b',null,{text:st.day}):null,h('span',null,{text:st.line||''})]);
S.qmc={rows:rowsEl,st:stEl};
var sims=(d.sims||[]).map(function(x){
var b=btn('btn-secondary btn-block md-qm-sim',[h('span',null,{text:busy&&d.busy===x.id?'SIMULATING\u2026':x.label})],function(){if(!busy)d.sim(x.id);},{label:x.label});
b.setAttribute('data-fid','qm-sim-'+x.id);
if(busy){b.disabled=true;b.classList.add('is-disabled');}
return b;
});
var dec=d.declare?btn('btn-ghost btn-block md-qm-dec',[h('span',null,{text:'DECLARE'})],function(){
if(busy)return;
confirmBox('DECLARE?',d.both?d.batting+' stop batting now. '+d.next+' bat next.':d.team+' stop batting now and bowl.','DECLARE',function(){d.doDeclare();});
},{label:'Declare the innings'}):null;
var card=tap(h('button','rs-more md-qm-card',{type:'button','data-fid':'qm-card'},[
h('span','rs-more-txt',null,[h('span','rs-more-t',{text:'FULL SCORECARD'}),h('small','rs-more-sub',{text:'EVERY INNINGS · PARTNERSHIPS · RUN RATES'})]),svg('next','rs-more-chev')
]),function(){d.card();});
var lives=h('p','sec-note md-qm-lives',{text:d.lives>0?'STAY IN: '+d.lives+(d.lives===1?' LIFE':' LIVES')+' LEFT THIS MATCH.':'NO LIVES LEFT THIS MATCH.'});
var body=[
h('div','rc-qm-grid',null,[
h('div','rc-qm-col rc-qm-col--score',null,[
h('div','md-qm-head rc-qm-head',null,[h('b',null,{text:d.team+' V '+d.opp}),d.venue?h('span',null,{text:d.venue}):null]),
rowsEl,
stEl
]),
h('div','rc-qm-col rc-qm-col--act',null,[
section('SKIP AHEAD',sims.concat(dec?[dec]:[]),'md-sec--qm-sims rc-qm-sims','The engine plays both sides until then. In the middle, the pause button brings you back here.'),
card,
lives
])
])
];
var play=btn('btn-primary md-again-b md-qm-play',[svg('play'),h('span',null,{text:st.bat?'PLAY ON · BAT':'PLAY ON · BOWL'})],function(){if(!busy)d.play();},{primary:true,label:'Play on in the middle'});
play.setAttribute('data-fid','qm-play');
if(busy){play.disabled=true;play.classList.add('is-disabled');}
var foot=[btn('btn-ghost md-menu rc-qm-leave',[svg('home'),h('span',null,{text:'SAVE & EXIT'})],function(){if(!busy)d.leave();},{label:'Save the match and leave'}),play];
return panel('MATCH CENTRE',function(){if(!busy)d.leave();},body,foot,{eyebrow:'QUICK MATCH · '+d.fmt,footRow:true,cls:'md-panel--qm-centre rc-qm-panel'});
};

MU.qmProgress=function(inns,st){
var c=S.qmc;
if(!c|| !c.rows|| !c.rows.isConnected)return;
var nr=qmRows(inns);
c.rows.parentNode.replaceChild(nr,c.rows);
c.rows=nr;
if(c.st&&st){c.st.innerHTML='';if(st.day)c.st.appendChild(h('b',null,{text:st.day}));c.st.appendChild(h('span',null,{text:st.line||''}));}
};

BUILDERS.qm_break=function(d){
var st=d.state||{};
var body=[
h('div','rc-qmb-grid',null,[
h('div','rc-qmb-col rc-qmb-col--score',null,[
h('span','rc-sec-k',{text:'FIRST INNINGS SUMMARY'}),
qmRows(d.innings)
]),
h('div','md-res-banner md-qm-next rc-qmb-target',null,[
h('span','rc-res-eyebrow',{text:st.day?String(st.day).toUpperCase():(st.bat?'TIME TO CHASE':'DEFEND THE TOTAL')}),
h('b',null,{text:st.head||'NEXT INNINGS'}),
h('span',null,{text:st.line||''})
])
])
];
var foot=[btn('btn-secondary md-qm-mc rc-qmb-mc',[h('span',null,{text:'MATCH CENTRE'})],function(){if(typeof d.centre==='function')d.centre();},{label:'Match centre'}),
btn('btn-primary md-again-b',[svg('play'),h('span',null,{text:st.bat?'START BATTING':'START BOWLING'})],function(){if(typeof d.go==='function')d.go();},{primary:true})];
return panel('INNINGS BREAK',null,body,foot,{eyebrow:'QUICK MATCH · '+(d.fmt||''),footRow:true,cls:'md-panel--result md-panel--qm-break rc-qmb-panel'});
};


BUILDERS.qm_result=function(d){
var k=d.won||d.winner?'won':d.lost?'lost':'tie',go=function(fn){return function(){if(typeof fn==='function')fn();};};
var potmCard=d.potm?h('div','rc-motm-card',null,[
h('div','rc-motm-badge',{'aria-hidden':'true'},svg('trophy')),
h('div','rc-motm-info',null,[
h('span','rc-motm-k',{text:'PLAYER OF THE MATCH'}),
h('b','rc-motm-name',{text:upper(d.potm.name||'')}),
d.potm.line?h('span','rc-motm-line num',{text:d.potm.line}):null
])
]):null;
var body=[
h('div','md-res-banner rc-res-hero md-res-banner--'+k,null,[
h('span','rc-res-eyebrow',{text:d.fmt?upper(d.fmt)+' · FINAL':'MATCH RESULT'}),
h('b',null,{text:d.winner?upper(d.winner)+' WIN':d.won?'YOU WIN':d.lost?'THEY WIN':d.drawn?'DRAWN':'TIED'}),
h('span',null,{text:d.head&&d.head!=='DRAWN'&&d.head!=='TIED'?d.head:d.text})
]),
h('div','rc-qmr-grid',null,[
h('div','rc-qmr-col rc-qmr-col--score',null,[
h('span','rc-sec-k',{text:'SCORES'}),
qmRows(d.innings),
d.soText?h('p','md-tip rc-res-so',{text:d.soText+'.'}):null,
qpCoinsEl(d.coins),
d.mission?h('p','md-mission',{role:'status'},[h('span',null,{text:d.mission})]):null,
d.lives>0?h('p','sec-note rc-qmr-note',{text:'Stayed in '+(d.lives===1?'once':d.lives+' times')+' with a life. The full card says where.'}):null
]),
h('div','rc-qmr-col rc-qmr-col--meta',null,[
potmCard,
tap(h('button','rs-more md-qm-card rc-res-cardbtn',{type:'button','data-fid':'qm-card'},[
h('span','rs-more-txt',null,[h('span','rs-more-t',{text:'VIEW FULL SCORECARD'}),h('small','rs-more-sub',{text:'EVERY INNINGS · PARTNERSHIPS · RUN RATES'})]),svg('next','rs-more-chev')
]),go(d.card))
])
])
];
var foot=[btn('btn-ghost md-menu',[svg('home'),h('span',null,{text:'MENU'})],go(d.menu),{label:'Menu'}),hlBtn(),
btn('btn-secondary md-qm-new',[h('span',null,{text:'NEW MATCH'})],go(d.setup),{label:'A new match: the setup'}),
btn('btn-primary md-again-b',[svg('replay'),h('span',null,{text:'PLAY AGAIN'})],go(d.again),{primary:true})].filter(Boolean);
return panel('MATCH SUMMARY',go(d.menu),body,foot,{eyebrow:'POST-MATCH · '+(d.fmt||''),footRow:true,cls:'md-panel--result md-panel--qm-result rc-post-panel rc-qmr-panel'});
};



MU.qmStay=function(d){
init();
closeConfirm();
var SU=TC.StoreUI,sk=SU&&SU.kit?SU.kit:null,Q=QPM(),busy=false,said='',timer=0;
var note=h('p','md-qmout-note',{role:'status'}),bWrap=h('div','md-qmout-go');
var paint=function(){
var o=d.owned?{how:'free',owned:true}:d.offer(),free=o.how==='free',can=free||o.ok===true;
bWrap.innerHTML='';
var ic=free?svg('replay'):sk&&sk.icon?sk.icon('advert'):null;
var b=btn('btn-primary btn-block md-qmout-b',[ic,h('span','md-qmout-bt',null,[h('span',null,{text:'STAY IN'}),free?null:h('small',null,{text:'WATCH AN ADVERT'})])],function(){
if(busy|| !can)return;
busy=true;said='';
try{if(sk&&sk.busy)sk.busy(b,true,free?'STAYING IN\u2026':'THE ADVERT\u2026');}catch(e0){}
var p=d.stay(function(w){said=w||'';});
var end=function(){busy=false;try{if(sk&&sk.busy)sk.busy(b,false);}catch(e1){}if(S.confirm===box)paint();};
if(p&&typeof p.then==='function')p.then(end,end);else end();
},{primary:true,label:free?'Stay in':'Watch an advert to stay in'});
b.setAttribute('data-fid','qs-stay');
if(!can){b.disabled=true;b.setAttribute('aria-disabled','true');b.classList.add('is-disabled');}
bWrap.appendChild(b);


var A=TC.AdSkip,place=Q&&Q.PLACE?Q.PLACE+':life':'qpmatch:life';
var sk2= !free&&can&& !busy&&A&&typeof A.rewarded==='function'?A.rewarded(place,undefined,function(){
busy=true;said='';
var p2=d.stay(function(w){said=w||'';});
var end2=function(){busy=false;if(S.confirm===box)paint();};
if(p2&&typeof p2.then==='function')p2.then(end2,end2);else end2();
},{cls:'btn-block md-qmout-skip',fid:'qs-skip'}):null;
if(sk2)bWrap.appendChild(sk2);
note.textContent=said||(o.held?'Your advert from earlier pays for this one.':can?'':Q?Q.adWords(o.why):'');
note.hidden= !note.textContent;
window.clearTimeout(timer);
if(!can&&o.ms)timer=window.setTimeout(function(){if(S.confirm===box)paint();},o.ms+100);
};
var walk=btn('btn-ghost btn-block md-qmout-walk',[h('span',null,{text:'WALK OFF'})],function(){if(!busy)d.walk();},{label:'Walk off: the wicket stands'});
walk.setAttribute('data-fid','qs-walk');
var card=h('div','md-confirm-card md-qmout',{role:'dialog','aria-label':'Out. Stay in?'},[
h('span','md-qmout-k',{text:'OUT'}),nameEl('b','md-qmout-n',d.name||''),h('span','md-qmout-how',{text:(d.how||'')}),
bWrap,h('p','md-qmout-left',{text:(d.left|0)+((d.left|0)===1?' LIFE':' LIVES')+' LEFT THIS MATCH'}),note,walk
]);
var box=h('div','md-confirm md-confirm--sheet md-qmout-box',null,[h('div','md-confirm-scrim'),card]);
box.__modal=true;
S.layer.appendChild(box);
void box.offsetWidth;
box.classList.add('is-in');
S.confirm=box;
boxA11y(box);
paint();
var St=TC.Store,off=St&&typeof St.on==='function'?St.on(function(e){if(S.confirm!==box){if(off){off();off=null;}return;}if(e&&(e.what==='ads'||e.what==='qpmatch')&& !busy)paint();}):null;
box.__onClose=function(){window.clearTimeout(timer);if(off){off();off=null;}};
return box;
};
MU.qmStayClose=function(){if(S.confirm&&S.confirm.__modal)closeConfirm();};




function qmQa(name){
var Q=QPM(),m=M();
if(!Q|| !m)return false;
var base=name.split(':')[0],arg=name.split(':')[1]||'',nop=function(){MU.toast('QA: the button works.');};
var all= /^both/.test(arg),fmt=arg==='test'||arg==='bothtest'?'TEST':arg==='t10'?'T10':'T20';
if(base==='qm_both'){var sb=m.setup('qmatch');sb.who='both';show('setup',{id:'qmatch',st:sb});return true;}
var fm=Q.create({format:fmt,team:'nat:IND',opponent:'nat:PAK',toss:'bat',who:all?'both':undefined},arg==='lost'?4243:4242);
if(!fm)return false;
if(base==='qm_centre'){
if(fmt==='TEST'){Q.simTo(fm,'stumps');Q.simTo(fm,'session');Q.simTo(fm,'five');}else Q.simTo(fm,'five');
var v=Q._flow?Q._flow.view({data:{fm:fm}},arg==='busy'?'end':null):null;
if(!v)return false;
v.play=nop;v.sim=nop;v.leave=function(){goHub();};v.doDeclare=nop;
show('qm_centre',v);
return true;
}
if(base==='qm_break'){
Q.simTo(fm,'innings');
show('qm_break',{fm:fm,innings:Q.innings(fm),state:Q.state(fm),fmt:Q.format(fm.format).label,lives:Q.livesLeft(fm),go:nop,centre:nop});
return true;
}
if(base==='qm_result'){
Q.simTo(fm,'end');
var rv=Q.resultView(fm);
rv.coins=null;rv.mission='';rv.card=function(){if(Q._flow)Q._flow.card(fm);};rv.again=nop;rv.setup=nop;rv.menu=function(){goHub();};
show('qm_result',rv);
return true;
}
if(base==='qm_pick'){
var st=m.setup('qmatch');
if(arg==='women'){st.g='f';st.team='w:nat:IND';st.opponent='w:nat:AUS';}
show('setup',{id:'qmatch',st:st});
later(function(){
qmPicker(st,arg==='them'?'opponent':'team',null);
if(arg==='search')later(function(){var i=document.querySelector('.md-qp-search');if(i){i.value='mumbai';i.dispatchEvent(new Event('input'));}},60);
},260);
return true;
}
if(base==='qm_stay'){
goHub();
later(function(){
MU.qmStay({name:'YASHASVI JAYWALKER',how:'CAUGHT · 34 (27)',left:3,owned:arg==='owned',
offer:function(){return arg==='none'?{how:'advert',ok:false,why:'none'}:{how:'advert',ok:true};},
stay:function(){nop();return null;},walk:function(){closeConfirm();}});
},260);
return true;
}
return false;
}


BUILDERS.intro=function(d){
var run=function(){if(d.__went)return;d.__went=true;if(typeof d.go==='function')d.go();};

var go=d.gate?function(){if(!d.__went)gateGo(d.gate,run);}:run;


var medals=d.medals?h('div','md-cutsw md-cutsw--medals',{role:'group','aria-label':'Points for each medal'},[h('p','md-cuts-k',{text:'POINTS FOR EACH MEDAL'}),
h('div','md-cuts md-cuts--intro',null,[['gold',d.medals[2]],['silver',d.medals[1]],['bronze',d.medals[0]]].map(function(x){
return h('div','md-cut md-cut--'+x[0],{'aria-label':upper(x[0])+': '+fmtInt(x[1])+' points'},[medalEl(x[0]),h('span','md-cut-n',null,[h('span','md-cut-k',{text:upper(x[0])}),h('b','num',{text:fmtInt(x[1])})])]);
}))]):null;


var moreEl=null;
if(d.more&&d.more.lines&&d.more.lines.length){
var moreList=h('ul','md-intro-lines md-intro-more-list',{id:'md-intro-more-'+(d.mode||'x')},d.more.lines.map(function(l){return h('li',null,{text:l});}));
moreList.hidden=true;
var moreB=tap(h('button','md-intro-more',{type:'button','data-fid':'md-intro-more','aria-expanded':'false','aria-controls':'md-intro-more-'+(d.mode||'x')},[
svg('info','md-intro-more-ic'),h('span',null,{text:d.more.label||'MORE'}),svg('next','md-intro-more-chev')]),function(){
var on=moreList.hidden;
moreList.hidden= !on;
moreB.setAttribute('aria-expanded',on?'true':'false');
moreB.classList.toggle('is-open',on);
});
moreEl=h('div','md-intro-more-w',null,[moreB,moreList]);
}


var starsEl=d.stars?h('div','md-cutsw',{role:'group','aria-label':'Points for each star'},[h('p','md-cuts-k',{text:'POINTS FOR EACH STAR'}),
h('div','md-cuts md-cuts--intro',null,d.stars.map(function(v,i){return h('div','md-cut',null,[h('span','md-cut-s',{text:stars(i+1)}),h('b','num',{text:String(v)})]);}))]):null;
var card=h('div','md-intro-card md-intro-card--'+(d.mode||'x'),null,[
h('span','md-eyebrow',{text:d.eyebrow||''}),
h('h1','md-intro-t',{text:d.title||''}),

d.vs?h('div','md-vs2',null,[plate(d.vs.names[0],d.vs.cols[0]),h('b','md-vs2-v',{text:'V'}),plate(d.vs.names[1],d.vs.cols[1])]):null,
d.big?h('p','md-intro-big num',{text:d.big}):null,
d.sub?h('p','md-intro-sub',{text:d.sub}):null,
d.toss?h('p','md-intro-toss',null,[svg('ball'),h('span',null,{text:d.toss})]):null,
h('ul','md-intro-lines',null,(d.lines||[]).map(function(l){return h('li',null,{text:l});})),
moreEl,medals,starsEl,
d.beat?beatEl(d.beat):d.bestLine?h('p','md-intro-best num',{text:d.bestLine}):d.best?h('p','md-intro-best',{text:(d.mode==='nets'?'YOUR BEST: '+stars(d.best):'YOUR BEST: '+fmtInt(d.best))}):null,
btn('btn-primary btn-block md-go',[h('span',null,{text:d.cta||'GO'}),svg('play','btn-play-ic')],go,{primary:true})
]);
var close=tap(h('button','btn btn-icon md-x',{type:'button','aria-label':'Back'},svg('close')),function(){MU.back();},'ui_back');
return h('div','md-screen--card',{role:'dialog','aria-label':d.title||'Intro'},[h('div','md-scrim'),close,card]);
};


BUILDERS.reveal=function(d){
var balls=h('div','md-balls',{'aria-label':'Their over'});
var total=h('b','md-reveal-total num',{text:d.balls&&d.balls.length?'0/0':(d.runs+'/'+d.wickets)});
var after=h('p','md-reveal-after',{text:''});
var cta=btn('btn-primary btn-block md-go',[h('span',null,{text:d.cta||'NEXT'}),svg('play','btn-play-ic')],function(){if(!done){finish();return;}if(d.__went)return;d.__went=true;d.go();},{primary:true});
var done=false,i=0,runs=0,wk=0,timer=0;
var list=d.balls||[];
function addBall(b){
var c=b.out?'is-w':b.runs===6?'is-6':b.runs===4?'is-4':b.runs===0?'is-dot':'';
balls.appendChild(h('span','md-ball '+c,{text:b.text}));
if(b.out)wk++;else runs+=b.runs;
total.textContent=runs+'/'+wk;
}
function finish(){
if(done)return;
done=true;
window.clearTimeout(timer);
while(i<list.length)addBall(list[i++]);
total.textContent=d.runs+'/'+d.wickets;
after.textContent=d.after||(d.chasing?(d.runs>=d.chasing?'They got there.':'They fell '+(d.chasing-d.runs)+' short.'):'');
card.classList.add('is-done','md-tone--'+(d.tone||'set'));
}
function step(){
if(done)return;
if(i>=list.length){finish();return;}
var b=list[i++];
addBall(b);
sfx(b.out?'wicket_sting':b.runs>=4?'crowd_cheer':'bounce',{intensity:b.runs===6?0.8:0.4,volume:0.6});
timer=later(step,reduced()?60:560);
}
var card=h('div','md-reveal-card',null,[
h('span','md-eyebrow',{text:d.title||''}),
d.team?h('h2','md-reveal-team',{text:upper(d.team)}):null,
total,d.chasing?h('p','md-reveal-chase',{text:'CHASING '+d.chasing}):null,balls,after,cta
]);
var el=h('div','md-screen--card',{role:'dialog','aria-label':d.title||'Over'},[h('div','md-scrim md-scrim--deep'),card]);
tap(el,function(){finish();},false);
el.__mounted=function(){if(list.length)timer=later(step,500);else finish();};
el.__unmount=function(){window.clearTimeout(timer);};
return el;
};




function doubleEl(key,medal){
var SU=TC.StoreUI,m=M();
if(!key|| !medal|| !SU||typeof SU.bonusButton!=='function')return null;
try{
return SU.bonusButton({placement:'double:'+key,label:'WATCH AN ADVERT\u00a0· DOUBLE THE MEDAL',cls:'md-bonus',
line:'This '+medal+' goes in your cabinet twice. Nothing else changes.',done:'Two '+medal+' medals in the cabinet. Thanks for watching.',
onGranted:function(){if(m&&m.cabinet)m.cabinet.double(key);}});
}catch(e){return null;}
}

function qpCoinsEl(c){var CU=TC.CoinsUI;try{return c&&CU&&typeof CU.quick==='function'?CU.quick(c):null;}catch(e){return null;}}
function resultFoot(again,extra){
var m=M();
var row=[btn('btn-ghost md-menu',[svg('home'),h('span',null,{text:'MENU'})],function(){m.menu();},{label:'Menu'})];
(extra||[]).forEach(function(x){if(x)row.push(x);});
row.push(btn('btn-primary md-again-b',[svg('replay'),h('span',null,{text:again.label||'PLAY AGAIN'})],again.fn,{primary:true}));
return row;
}


function recEls(rec,noHook){
if(!rec)return[];
var out=[];
if(rec.tags&&rec.tags.length)out.push(h('div','md-tags md-tags--res',null,rec.tags.map(function(x){return h('span','md-tag'+(x.k?' md-tag--'+x.k:''),{text:upper(x.t)});})));
if(rec.mission)out.push(h('p','md-mission',{role:'status'},[h('span',null,{text:rec.mission})]));
if(rec.hook&& !noHook)out.push(h('p','md-hook',{text:rec.hook}));
return out;
}

function recShareBtn(rec){
var m=M();
if(!rec|| !rec.share)return null;
return btn('btn-secondary md-share',[svg('share'),h('span',null,{text:'SHARE'})],function(){m.share(rec.share.text,rec.share.title);},{label:'Share your result'});
}

function shareCardEl(k,big,sub){
return h('div','md-share-card',null,[h('span','md-share-k',{text:k}),h('b','num',{text:big}),sub?h('span',null,{text:sub}):null]);
}


function hlBtn(){
var n=0;
try{n=TC.Game&&TC.Game.highlights?TC.Game.highlights().length:0;}catch(e){n=0;}
if(!n)return null;
return btn('btn-ghost md-hl',[svg('film'),h('span',null,{text:'HIGHLIGHTS'})],function(){
var el=S.el,back=function(){if(el&&el.isConnected){el.classList.remove('is-away');el.classList.add('is-in');}};
if(el){el.classList.add('is-away');el.classList.remove('is-in');}
try{if(!TC.Game.playHighlights(back))back();}catch(e2){back();}
},{label:'Highlights'});
}

function dsmDayEl(dv){
var e=dv.entry,rows=[];
if(e&&e.d)rows.push(h('div','md-dsm-dl',null,[h('span','md-dsm-dk',{text:'TODAY'}),h('b','num',{text:fmtInt(e.s)})]));
else if(e)rows.push(h('div','md-dsm-dl',null,[h('span','md-dsm-dk',{text:'TODAY'}),h('b',null,{text:'LEFT EARLY'})]));
if(dv.best&&dv.best.s>0)rows.push(h('div','md-dsm-dl',null,[h('span','md-dsm-dk',{text:'YOUR BEST DAY'}),h('b','num',{text:fmtInt(dv.best.s)}),h('small','num',{text:dv.best.label})]));


var S0=SCN(),Mx=M(),left=Mx&&Mx.dsmash&&typeof Mx.dsmash.refreshIn==='function'?Mx.dsmash.refreshIn():0;
if(S0&&typeof S0.countdown==='function'&&left>0&&left<=90000000)rows.push(h('div','md-dsm-dl',null,[h('span','md-dsm-dk',{text:'NEW BALLS IN'}),h('small','num',{text:S0.countdown(left)})]));
var days=h('div','md-dh md-dh--dsm',{role:'list','aria-label':'The last seven days'},(dv.history||[]).map(function(x){
var done= !!(x.e&&x.e.d);
return h('div','md-dh-d'+(x.today?' is-today':'')+(done?' is-played':''),{role:'listitem','aria-label':x.wd+' '+x.d+': '+(done?x.e.s+' points':'not played')},[
h('span','md-dh-wd',{text:x.wd}),h('span','md-dh-st num',{text:done?kNum(x.e.s):'\u2013'})
]);
}));
return section('THE DAILY SMASH · '+dv.label,[rows.length?h('div','md-dsm-dls',null,rows):null,days].filter(Boolean),'md-sec--dh md-dsm-day');
}
BUILDERS.smash_result=function(d){
if(d.dsm)return dsmResult(d);
var c=d.card,m=M(),score=h('b','md-res-score num',{text:'0'});

var next=c.medal==='gold'?'Gold.':c.next?fmtInt(c.next)+' MORE FOR '+(c.medal==='silver'?'GOLD':c.medal==='bronze'?'SILVER':'BRONZE'):'';
var tags=h('div','md-tags',null,[c.pb?h('span','md-tag md-tag--lime',{text:'PERSONAL BEST'}):null,c.newLongest?h('span','md-tag md-tag--amber',{text:'NEW LONGEST SIX'}):null,
c.boardRank>=0&& !c.newLongest?h('span','md-tag',{text:'#'+(c.boardRank+1)+' ON THE BOARD'}):null,

!c.pb&&c.prevBest>0?h('span','md-tag',{text:'YOUR BEST '+fmtInt(c.prevBest)}):null]);
var mineIx=c.boardMine||(c.boardRank>=0?[c.boardRank]:[]);
var board=h('div','md-board md-board--res',null,[h('h4','md-board-h',{text:'LONGEST SIXES'})].concat(c.board.slice(0,5).map(function(e,i){
var me=mineIx.indexOf(i)>=0;
return h('div','md-board-r'+(me?' is-you':'')+(i===0?' is-top':''),null,[h('b','num',{text:(i+1)+'.'}),h('span','md-board-d num',{text:e.d+' M'}),h('span','md-board-m',{text:me?'THIS ROUND':(e.t?upper(e.t)+' · ':'')+(e.at||'')})]);
})));
var shareB=btn('btn-secondary md-share',[svg('share'),h('span',null,{text:'SHARE'})],function(){m.share(c.share.text,c.share.title);});
var hl=d.highlights>0?hlBtn():null;
var card=h('div','md-share-card',null,[h('span','md-share-k',{text:'MATCHDAY CRICKET SIX SMASH'}),h('b','num',{text:fmtInt(c.score)+' PTS'}),h('span',null,{text:c.share.lines.join(' · ')})]);
var body=[h('div','md-res-hero md-res-hero--'+(c.medal||'none'),null,[medalEl(c.medal,true),h('div','md-res-main',null,[
h('span','md-eyebrow',{text:(c.kind==='timed'?'90 SECONDS':c.kind==='outs'?'5 OUTS':'20 BALLS')+' · '+m.diffName(c.difficultyId)}),
score,h('span','md-res-medal',{text:c.medal?upper(c.medal):'NO MEDAL'}),next?h('span','md-res-next',{text:next}):null])]),
tags,doubleEl(c.cab,c.medal),
statGrid([{k:'SIXES',v:c.sixes},{k:'LONGEST',v:c.longest?c.longest+' M':'\u2013'},{k:'AVERAGE',v:c.avgDist?c.avgDist+' M':'\u2013'},
{k:'BEST STREAK',v:c.bestStreak,hot:c.bestStreak>=3},{k:'90 M+ SIXES',v:c.monsters,hot:c.monsters>0},{k:'BALLS FACED',v:c.balls}]),
card,board];
var el=panel('SIX SMASH',function(){m.menu();},body,resultFoot({label:'AGAIN',fn:function(){m.again();}},[shareB,hl]),{eyebrow:'RESULT',footRow:true,cls:'md-panel--result'});
el.__mounted=function(){countUp(score,c.score,1100);};
return el;
};


function dsmResult(d){
var c=d.card,m=M(),dv=d.dsm,counted= !!dv.counted,e=dv.entry,rec=dv.rec||null,score=h('b','md-res-score num',{text:'0'});
var medal=counted?c.medal:null;
var next= !counted?'':c.medal==='gold'?'Gold.':c.next?fmtInt(c.next)+' MORE FOR '+(c.medal==='silver'?'GOLD':c.medal==='bronze'?'SILVER':'BRONZE'):'';
var tags=h('div','md-tags',null,counted?[h('span','md-tag md-tag--lime',{text:'TODAY\'S TRY · COUNTED'}),
rec&&rec.newTop?h('span','md-tag md-tag--lime',{text:'YOUR BEST DAY'}):null,
c.pb?h('span','md-tag md-tag--lime',{text:'SIX SMASH BEST'}):null]:
[h('span','md-tag md-tag--amber',{text:'PRACTICE · NOT COUNTED'}),
e&&e.d?h('span','md-tag',{text:'TODAY\'S TRY '+fmtInt(e.s)}):null]);
var share=dv.share||'';
var shareB=share?btn('btn-secondary md-share',[svg('share'),h('span',null,{text:'SHARE'})],function(){if(m.dsmash&&m.dsmash.share)m.dsmash.share(share);else m.share(share,'Matchday Cricket');}):null;
var hl=d.highlights>0?hlBtn():null;

var body=[h('div','md-res-hero md-res-hero--'+(medal||'none'),null,[medal?medalEl(medal,true):null,h('div','md-res-main',null,[
h('span','md-eyebrow',{text:glued('20 BALLS · SAME FOR ALL')}),
score,h('span','md-res-medal',{text: !counted?'PRACTICE':medal?upper(medal):'NO MEDAL'}),next?h('span','md-res-next',{text:next}):null])]),
tags,counted?qpCoinsEl(d.coins):null,counted?doubleEl(c.cab,c.medal):null,
statGrid([{k:'SIXES',v:c.sixes},{k:'LONGEST',v:c.longest?c.longest+' M':'\u2013'},{k:'AVERAGE',v:c.avgDist?c.avgDist+' M':'\u2013'},
{k:'BEST STREAK',v:c.bestStreak,hot:c.bestStreak>=3},{k:'90 M+ SIXES',v:c.monsters,hot:c.monsters>0},{k:'BALLS FACED',v:c.balls}]),
dsmDayEl(dv),
share?h('div','md-share-card md-dsm-share',null,[h('span','md-share-k',{text:'MATCHDAY CRICKET DAILY SMASH · '+dv.label}),h('b','num',{text:fmtInt(e?e.s:0)+' PTS'}),
e&&e.b?h('span','md-dsm-balls num',{text:e.b}):null]):null];
var el=panel('DAILY SMASH',function(){m.menu();},body,
resultFoot({label:'PRACTISE',fn:function(){if(m.dsmash&&m.dsmash.go)m.dsmash.go({again:true,day:dv.day});else m.again();}},[shareB,hl]),
{eyebrow:counted?'RESULT · '+dv.label:'PRACTICE · '+dv.label,footRow:true,cls:'md-panel--result md-panel--dsm'});
el.__mounted=function(){countUp(score,c.score,1100);};
return el;
}
function chipRow(chips){
return h('span','md-chiprow',null,(chips||[]).map(function(c){
return h('span','md-ball md-ball--sm '+(c==='W'||c==='wdW'?'is-w':c==='6'?'is-6':c==='4'?'is-4':c==='\u2022'?'is-dot':''),{text:c==='wdW'?'W':c});
}));
}
function inARow(n){return n>0?String(n):'\u2013';}
BUILDERS.super_result=function(d){
var r=d.result||{winner:null,text:''},so=d.so,m=M(),won=r.winner==='player',ch=d.chips||{};
var rounds=h('div','md-rounds',null,so.rounds.map(function(x,i){
var c=ch[i]||{},order=x.first==='ai'?['ai','player']:['player','ai'];
return h('div','md-round md-round--over',null,[h('span','md-round-k',{text:i?'SUPER OVER '+(i+1):'SUPER OVER'})].concat(order.map(function(side){
var line=x[side],team=side==='player'?so.team:so.opp;
return h('div','md-round-side',null,[h('b','md-round-team',{text:upper(team.short)}),chipRow(c[side]),h('b','md-round-v num',{text:line?line.runs+'/'+line.wickets:'\u2013'})]);
})));
}));
var rec=m.store().superover;
if(d.tie){


var wn=r.winner==='player'?so.team:r.winner==='ai'?so.opp:null;
var tb=[h('div','md-res-banner md-res-banner--'+(won?'won':r.winner?'lost':'tie'),null,[h('b',null,{text:won?'YOU WIN':r.winner?'THEY WIN':'TIED'}),
h('span',null,{text:wn?upper(wn.short||wn.name)+' WON THE SUPER OVER':r.text})]),rounds,
d.tie.line?h('p','md-tip',{text:'The match: '+d.tie.line.replace(/\. A Super Over decides it\.$/,'.')}):null,

d.tie.potm&&d.tie.potm.name?h('p','md-tip md-tip--potm',null,[h('b',null,{text:'PLAYER OF THE MATCH '}),

h('span','md-potm-n',{text:upper(d.tie.potm.name)}),d.tie.potm.line?' · ':null,
d.tie.potm.line?h('span','md-potm-l',{text:upper(d.tie.potm.line)}):null]):null];
return panel(upper(d.tie.head),function(){m.menu();},tb,resultFoot({fn:function(){if(d.tie.again)d.tie.again();else m.again();}},[hlBtn()]),
{eyebrow:'MATCH TIED · RESULT',footRow:true,cls:'md-panel--result'});
}
var body=[h('div','md-res-banner md-res-banner--'+(won?'won':r.winner?'lost':'tie'),null,[h('b',null,{text:won?'YOU WIN':r.winner?'THEY WIN':'SHARED'}),h('span',null,{text:r.text})]),
rounds,qpCoinsEl(d.coins)].concat(recEls(d.rec),[
statGrid([{k:'WON',v:rec.won+' OF '+rec.played},{k:'TIED',v:rec.tied},{k:'BEST WIN STREAK',v:inARow(rec.top),hot:rec.top>=3}]),
d.rec&&d.rec.share?shareCardEl('MATCHDAY CRICKET SUPER OVER',(function(){var l=d.rec.share.text.split('\n');return l[1]||'';})(),(d.rec.share.text.split('\n')[2]||'')):null]);
return panel('SUPER OVER',function(){m.menu();},body,resultFoot({fn:function(){m.again();}},[recShareBtn(d.rec),hlBtn()]),{eyebrow:'RESULT',footRow:true,cls:'md-panel--result'});
};
BUILDERS.last_result=function(d){
var r=d.result,m=M(),cv=d.code||null,chal=chalParts(d.challenge);

var body=[h('div','md-res-banner md-res-banner--'+(r.won?'won':r.tied?'tie':'lost'),null,[h('b',null,{text:r.won?'DONE IT':r.tied?'TIED':'SHORT'}),h('span',null,{text:r.text})]),
vsEl(d.vs),
h('div','md-res-stars',{'aria-label':r.stars+' stars'},[0,1,2].map(function(i){return h('span','md-res-star'+(i<r.stars?' is-on':''),null,svg('star'));})),
doubleEl(r.cab,m.cabinet?m.cabinet.medalOf(r.stars):''),
chal?chal.strip:null,
d.chips&&d.chips.length?h('div','md-round md-round--over',null,[h('span','md-round-k',{text:'THE OVER'}),h('div','md-round-side',null,[chipRow(d.chips)])]):null,
statGrid([{k:'NEEDED',v:r.need},{k:'SCORED',v:r.runs},{k:'BALLS LEFT',v:r.ballsLeft}]),
cv?null:h('div','md-ladder md-ladder--res',null,[h('span','md-ladder-k',{text:r.won?'NEXT: LEVEL':'LEVEL'}),h('b','md-ladder-v num',{text:String(r.nextLevel+1)}),
h('span','md-ladder-n',{text:r.won?'About '+r.nextNeed+' off 6. It gets worse.':'Same level. Same bowler. Different you.'})]),

cv|| !(r.best>0)?null:h('div','md-tags md-tags--ladder',null,h('span','md-tag'+(r.newBest?' md-tag--lime':''),
{text:glued((r.newBest?'NEW BEST · LEVEL ':'YOUR BEST · LEVEL ')+r.best+' WON'+(d.setup&&d.setup.difficultyId?' · '+m.diffName(d.setup.difficultyId):''))}))];
var again=cv?{label:'TRY AGAIN',fn:function(){gateGo(cv.gate,function(){m.again();});}}:
r.won?{label:'NEXT LEVEL',fn:function(){m.lastOverNext();}}:{label:'TRY AGAIN',fn:function(){m.lastOverNext();}};
return panel('LAST OVER',function(){m.menu();},body,resultFoot(again,[chal?chal.btn:null,hlBtn()]),
{eyebrow:cv?'A FRIEND\'S CODE · RESULT':'RESULT · LEVEL '+(r.level+1),footRow:true,cls:'md-panel--result md-panel--lastres'});
};
function dots(list,n){
var out=[];
for(var i=0;i<Math.max(n,list.length);i++)out.push(h('span','md-dot'+(i<list.length?(list[i]?' is-hit':' is-miss'):'')+(i>=n?' is-sd':'')));
return out;
}
BUILDERS.bowlout_result=function(d){
var r=d.result||{},m=M(),sc=d.score,won=r.winner==='player',N=TC.Party.bowlOut.TUNING.bowlers;
var bo=M()._run()&&M()._run().data?M()._run().data.bo:null;
var body=[h('div','md-res-banner md-res-banner--'+(won?'won':r.winner?'lost':'tie'),null,[h('b',null,{text:won?'YOU WIN':r.winner?'THEY WIN':'SHARED'}),h('span',null,{text:r.text||''})])]
.concat(recEls(d.rec,true),[
h('div','md-bo-board md-bo-board--res',null,[
h('div','md-bo-row',null,[h('span','md-bo-name',{text:upper(m.teamName(d.setup.team))}),h('span','md-dots',null,dots(bo?bo.player:[],N)),h('b','num',{text:String(sc.player)})]),
h('div','md-bo-row',null,[h('span','md-bo-name',{text:upper(m.teamName(d.setup.opponent))}),h('span','md-dots',null,dots(bo?bo.ai:[],N)),h('b','num',{text:String(sc.ai)})])]),
statGrid([{k:'YOUR HITS',v:sc.player+'/'+sc.playerBalls},{k:'PERFECT',v:d.rec?d.rec.perfects:0,hot: !!(d.rec&&d.rec.perfects>0)},{k:'ALL-TIME',v:m.store().bowlout.won+'-'+(m.store().bowlout.played-m.store().bowlout.won)}]),
d.rec&&d.rec.hook?h('p','md-hook',{text:d.rec.hook}):null,
(d.log||[]).length?section('BALL BY BALL',[h('div','md-bo-log',null,(d.log||[]).map(function(x,i){
var why=x.hit?'HIT':x.miss==='over'?'OVER THE TOP':x.miss==='short'?'SHORT':x.miss==='wide_off'?'WIDE OF OFF':x.miss==='wide_leg'?'DOWN LEG':'MISSED';
var by= !x.hit&&typeof x.margin==='number'&&x.margin<0&&x.margin> -0.6?' · '+Math.max(1,Math.round(-x.margin*100))+' CM':'';
return h('div','md-bo-log-r'+(x.hit?' is-hit':''),null,[h('b','num',{text:String(i+1)}),h('span','md-bo-log-w',{text:x.who==='player'?'YOU':'THEM'}),h('span','md-bo-log-t',{text:why+by}),x.grade?h('span','md-bo-log-g',{text:x.grade}):null]);
}))]):null]);
return panel('BOWL-OUT',function(){m.menu();},body,resultFoot({fn:function(){m.again();}},[recShareBtn(d.rec)]),{eyebrow:'RESULT',footRow:true,cls:'md-panel--result'});
};
BUILDERS.nets_result=function(d){
var res=d.res,s=res.summary,dr=res.drill,m=M(),N=TC.Nets;
var body=[];
if(dr){
body.push(h('div','md-res-banner md-res-banner--'+(dr.passed?'won':'lost'),null,[h('b',null,{text:dr.complete?(dr.passed?'PASSED':'NOT YET'):'UNFINISHED'}),h('span',null,{text:dr.name})]));
body.push(h('div','md-res-stars',{'aria-label':dr.stars+' stars'},[0,1,2].map(function(i){return h('span','md-res-star'+(i<dr.stars?' is-on':''),null,svg('star'));})));
if(res.newBest)body.push(h('div','md-tags',null,h('span','md-tag md-tag--lime',{text:'NEW BEST'})));
body.push(statGrid([{k:'SCORE',v:Math.round(dr.score)+'/'+dr.max},{k:'SHARE',v:Math.round(dr.pct*100)+'%'},{k:'PERFECT',v:s.perfectPct+'%'},{k:'RIGHT SHOT',v:s.shotPct+'%'}]));
}else{
body.push(h('div','md-grade',null,[h('b','md-grade-v',{text:s.grade}),h('div','md-grade-txt',null,[h('span','md-eyebrow',{text:'SESSION GRADE'}),h('p',null,{text:s.balls+' balls · '+Math.round(s.points)+'/'+s.max+' points'})])]));
body.push(statGrid([{k:'PERFECT',v:s.perfectPct+'%'},{k:'RIGHT SHOT',v:s.shotPct+'%'},{k:'RUNS',v:s.runs},{k:'SIXES',v:s.sixes},{k:'OUT',v:s.outs},{k:'BEST RUN',v:s.bestStreak}]));
}
var by=Object.keys(s.byShot||{}).map(function(k){var b=s.byShot[k];return{k:k,n:b.n,avg:b.n?b.points/b.n:0};}).sort(function(a,b){return b.n-a.n;});
if(by.length){
body.push(section('BY SHOT',[h('div','md-byshot',null,by.slice(0,6).map(function(x){
var name=x.k==='leave'?'LEAVE':upper(x.k.replace('^',''))+(x.k.indexOf('^')>0?' + LOFT':'');
return h('div','md-byshot-r',null,[h('span','md-byshot-n',{text:name}),h('span','md-bar',null,h('i',null,{style:'transform:scaleX('+clamp(x.avg/10,0.02,1).toFixed(3)+')'})),h('b','num',{text:x.avg.toFixed(1)}),h('small','num',{text:'×'+x.n})]);
}))]));
}
body.push(section('THE COACH SAYS',s.tips.map(function(t){return h('p','md-tip',{text:t});})));
var nextDrill=null;
if(dr){
var ix=0;
N.DRILLS.forEach(function(x,i){if(x.id===dr.drill)ix=i;});
var nd=N.DRILLS[(ix+1)%N.DRILLS.length];
nextDrill=btn('btn-ghost',[h('span',null,{text:'NEXT DRILL'})],function(){var st=M().setup('nets');st.tab='drills';st.drill=nd.id;M().start('nets',st);});
}
return panel(dr?'DRILL':'NETS',function(){m.menu();},body,resultFoot({label:dr?'RETRY':'AGAIN',fn:function(){m.again();}},[nextDrill]),
{eyebrow:dr?'NETS · RESULT':'NETS · SESSION',footRow:true,cls:'md-panel--result'});
};



BUILDERS.catch_result=function(d){
var res=d.res||{},dr=res.drill||{stars:0,score:0,max:100,pct:0,complete:false,passed:false,name:'CATCH PRACTICE'},s=res.summary||{caught:0,chances:0,perfect:0,bestStreak:0,tips:[]},m=M();
var body=[h('div','md-res-banner md-res-banner--'+(dr.passed?'won':'lost'),null,[h('b',null,{text:dr.complete?(dr.passed?'PASSED':'NOT YET'):'UNFINISHED'}),h('span',null,{text:dr.name})]),
h('div','md-res-stars',{'aria-label':dr.stars+' stars'},[0,1,2].map(function(i){return h('span','md-res-star'+(i<dr.stars?' is-on':''),null,svg('star'));}))];
if(res.newBest)body.push(h('div','md-tags',null,h('span','md-tag md-tag--lime',{text:'NEW BEST'})));
body.push(statGrid([{k:'SCORE',v:Math.round(dr.score)+'/'+dr.max},{k:res.keeper?'TAKEN':'HELD',v:s.caught+'/'+s.chances},{k:res.keeper?'CLEAN':'PERFECT',v:s.perfect},{k:'BEST RUN',v:s.bestStreak}]));
var log=res.log||[];
if(log.length){
body.push(section(res.keeper?'THE BALLS':'THE CHANCES',[h('div','md-prac-balls md-catch-log'+(res.keeper?' md-catch-log--keeper':''),{role:'list'},log.map(function(x){
return h('div','md-prac-ball is-'+(x.caught?'middled':'beaten'),{role:'listitem'},[h('b','num',{text:String(x.n)}),svg(x.caught?'check':'close','md-prac-mk'),h('span',null,{text:String(x.text).replace(/ · /g,' · ')})]);
}))]));
}
body.push(section('THE COACH SAYS',(s.tips||[]).map(function(t){return h('p','md-tip',{text:t});})));
return panel('DRILL',function(){m.menu();},body,resultFoot({label:'RETRY',fn:function(){m.again();}},[]),
{eyebrow:res.keeper?'NETS · THE KEEPER\'S NETS':'NETS · CATCH PRACTICE',footRow:true,cls:'md-panel--result'});
};



var PRAC_WORD={middled:'MIDDLED',edged:'EDGED',mistimed:'MISTIMED',beaten:'BEATEN',left:'LEFT',out:'OUT'};
BUILDERS.practise_result=function(d){
var v=d.verdict||{big:'',line:''},log=d.log||[],b=d.ball,n=log.filter(function(x){return x==='middled';}).length;
var body=[h('div','md-res-banner md-res-banner--'+(log.length&&n===log.length?'won':n?'tie':'lost'),null,[h('b','num',{text:v.big}),h('span',null,{text:v.line})]),
log.length?h('div','md-prac-balls',{role:'list'},log.map(function(x,i){
return h('div','md-prac-ball is-'+x,{role:'listitem'},[h('b','num',{text:'BALL '+(i+1)}),svg(x==='middled'?'check':'close','md-prac-mk'),h('span',null,{text:PRAC_WORD[x]||upper(x)})]);
})):null,
b?section('THE BALL',[h('p','md-prac-desc',{text:glued(b.text)}),d.why?h('p','md-prac-why',{text:d.why}):null]):null];
var back=function(){if(typeof d.back==='function')d.back();};
return panel('PRACTISE THIS BALL',back,body,[btn('btn-ghost md-prac-again',[svg('replay'),h('span',null,{text:'AGAIN'})],function(){if(typeof d.again==='function')d.again();},{label:'Again: three more'}),
btn('btn-primary md-prac-back',[svg('back'),h('span',null,{text:'BACK'})],back,{primary:true})],
{eyebrow:'IN THE NETS',footRow:true,cls:'md-panel--result md-panel--prac'});
};

BUILDERS.custom_result=function(d){
var m=M(),r=d.reply,c=d.cfg,mine=d.mine,won=r.winner==='player';
var fo=function(b){return U.formatOvers?U.formatOvers(b):String(b);};
var line=function(name,x,note){

return h('div','md-round md-round--line',null,[h('span','md-round-k',{text:upper(name)}),h('b','md-round-v num',{text:x.runs+'/'+x.wickets}),
h('span','md-round-l',{text:fo(x.balls)+' OV'+(note?'\u00a0· '+note:'')})]);
};
var body=[h('div','md-res-banner md-res-banner--'+(won?'won':r.winner?'lost':'tie'),null,[h('b',null,{text:won?'YOU WIN':r.winner?'THEY WIN':'TIED'}),h('span',null,{text:r.text})]),
h('div','md-rounds',null,[line(d.team,mine,'BATTED FIRST'),line(d.opp,r,'CHASED '+(mine.runs+1))]),
statGrid([{k:'OVERS',v:c.overs},{k:'WICKETS',v:c.wickets},{k:'MARGIN',v:r.so?'SUPER OVER':won?(mine.runs-r.runs)+' R':r.winner?(c.wickets-r.wickets)+' W':'0'}]),

h('p','md-tip',{text:d.toss?(d.toss.mine?'You won the toss and chose to bat.':d.opp+' won the toss and chose to bowl.'):won?'Your total was enough.':r.winner?'They chased it down.':'Scores level.'})];
return panel('CUSTOM MATCH',function(){m.menu();},body,resultFoot({label:'PLAY AGAIN',fn:function(){m.again();}}),{eyebrow:'RESULT',footRow:true,cls:'md-panel--result'});
};



BUILDERS.bb_break=function(d){
var mine=d.mine||{},fo=function(b){return U.formatOvers?U.formatOvers(b):String(b);};
var go=btn('btn-primary md-again-b',[svg('play'),h('span',null,{text:d.cta||'START BOWLING'})],function(){if(typeof d.go==='function')d.go();},{primary:true});
var body=[
h('div','rc-qmb-grid',null,[
h('div','rc-qmb-col rc-qmb-col--score',null,[
h('span','rc-sec-k',{text:'FIRST INNINGS'}),
h('div','md-rounds md-qm-rounds',null,[h('div','md-round md-round--line is-mine',null,[h('span','md-round-k',{text:upper(d.team)}),h('b','md-round-v num',{text:(mine.runs|0)+'/'+(mine.wickets|0)}),
h('span','md-round-l',{text:fo(mine.balls|0)+' OV\u00a0\u00b7 '+(mine.allOut?'ALL OUT':'BATTED FIRST')})])]),
d.top?h('p','md-tip rc-qmb-top',{text:d.top}):null
]),
h('div','md-res-banner md-bb-need rc-qmb-target',null,[
h('span','md-bb-opp rc-res-eyebrow',{text:upper(d.opp),translate:'no'}),
h('b',null,{text:'NEED '+d.need+' OFF '+d.ballsLeft}),
h('span',null,{text:d.keep||''})
])
])
];
return panel('INNINGS BREAK',null,body,[go],{eyebrow:d.eyebrow||('BAT AND BOWL \u00b7 '+(d.overs|0)+' OVERS A SIDE'),footRow:true,cls:'md-panel--result md-panel--bb-break rc-qmb-panel'});
};



BUILDERS.bb_result=function(d){
var m=M(),won= !!d.won,lost= !!d.lost,mine=d.mine||{},th=d.theirs||{},rec=m.store().batbowl||{};
var fo=function(b){return U.formatOvers?U.formatOvers(b):String(b);};
var line=function(name,x,note){
return h('div','md-round md-round--line',null,[h('span','md-round-k',{text:upper(name)}),h('b','md-round-v num',{text:x.runs+'/'+x.wickets}),
h('span','md-round-l',{text:fo(x.balls)+' OV'+(note?'\u00a0· '+note:'')})]);
};
var go=function(fn){return function(){if(typeof fn==='function')fn();};};
var body=[
h('div','md-res-banner rc-res-hero md-res-banner--'+(won?'won':lost?'lost':'tie'),null,[
h('span','rc-res-eyebrow',{text:'BAT & BOWL · '+(d.overs|0)+' OVERS'}),
h('b',null,{text:won?'YOU WIN':lost?'THEY WIN':'TIED'}),
h('span',null,{text:d.text||''})
]),
h('div','rc-qmr-grid',null,[
h('div','rc-qmr-col rc-qmr-col--score',null,[
h('span','rc-sec-k',{text:'SCORES'}),
h('div','md-rounds md-qm-rounds',null,[line(d.team,mine,'BATTED FIRST'),line(d.opp,th,th.allOut?'ALL OUT':'CHASED '+(mine.runs+1))]),
d.line?h('p','md-tip rc-res-so',{text:d.line}):null,
qpCoinsEl(d.coins)
].concat(recEls(d.rec))),
h('div','rc-qmr-col rc-qmr-col--meta',null,[
bbChase(d),
typeof d.card==='function'?tap(h('button','rs-more md-bb-card rc-res-cardbtn',{type:'button','data-fid':'bb-card'},[
h('span','rs-more-txt',null,[h('span','rs-more-t',{text:'VIEW FULL SCORECARD'}),h('small','rs-more-sub',{text:'BOTH INNINGS · PARTNERSHIPS · RUN RATES'})]),svg('next','rs-more-chev')
]),function(){d.card();}):null,
statGrid([{k:'WON',v:(rec.won|0)+' OF '+(rec.played|0)},{k:'BEST WIN STREAK',v:inARow(rec.top|0),hot:rec.top>=3},{k:'HIGHEST',v:rec.best|0}])
])
])
];

var nx=d.next&&typeof d.next.go==='function'?d.next:null;
var foot=[btn('btn-ghost md-menu',[svg('home'),h('span',null,{text:'MENU'})],go(d.menu),{label:'Menu'}),recShareBtn(d.rec),hlBtn(),
btn((nx?'btn-secondary':'btn-primary')+' md-again-b',[svg('replay'),h('span',null,{text:'PLAY AGAIN'})],go(d.again),nx?{label:'Play again'}:{primary:true}),
nx?btn('btn-primary btn-2l md-next-b',[h('span','btn-2l-t',null,[h('span',null,{text:'NEXT MATCH'}),h('small',null,{text:nx.sub||''})]),svg('play')],go(nx.go),{primary:true,label:'Next match'}):null].filter(Boolean);
return panel('MATCH SUMMARY',go(d.menu),body,foot,{eyebrow:'BAT AND BOWL · '+(d.overs|0)+' OVERS A SIDE',footRow:true,cls:'md-panel--result md-panel--bb-result rc-post-panel rc-qmr-panel'+(nx?' md-panel--bb-next':'')});
};

function bbChase(d){
var UI0=TC.UI,kids=[],tm=d.timing&&typeof d.timing==='object'?d.timing:null;
if(!UI0)return null;
try{
var tl=[['FOURS',d.fours|0],['SIXES',d.sixes|0]];
if(tm&&typeof tm.perfectPct==='number')tl.push(['PERFECT ONLY',tm.perfectPct,'%']);
if(typeof UI0.resultTiles==='function')kids.push(UI0.resultTiles(tl));
if(tm&&typeof UI0.timingRow==='function')kids.push(UI0.timingRow({timing:tm,mode:'batbowl'}));

}catch(e){}
kids=kids.filter(Boolean);
return kids.length?h('div','md-bb-chase',null,kids):null;
}





function h2hEl(names,cols,rec,title){
if(!rec|| !rec.n)return null;
var tot=Math.max(1,rec.a+rec.b);
return h('div','md-h2h',{'aria-label':rec.text},[
h('span','md-h2h-k',{text:title||'THE HEAD-TO-HEAD'}),
h('div','md-h2h-row',null,[plate(names[0],cols[0],'md-np--sm'),h('b','md-h2h-s num',{text:rec.a+'\u2013'+rec.b}),plate(names[1],cols[1],'md-np--sm')]),
h('div','md-h2h-bar',{'aria-hidden':'true'},[h('i',null,{style:'flex:'+(rec.a||0.001)+';background:'+cols[0]}),h('i',null,{style:'flex:'+(rec.b||0.001)+';background:'+cols[1]})]),
h('span','md-h2h-l',{text:rec.text+(rec.t?' · '+plural(rec.t,'tie').toUpperCase():'')})
]);
}

function pnpTable(rows,max){
var head=h('div','md-tr md-tr--h',null,[h('span','md-tc md-tc--n',{text:'PLAYER'}),h('span','md-tc',{text:'P'}),h('span','md-tc',{text:'W'}),h('span','md-tc',{text:'L'}),
h('span','md-tc',{text:'PTS'}),h('span','md-tc md-tc--nrr',{text:'+/-'})]);
return h('div','md-table md-table--pnp',{role:'table','aria-label':'The table'},[head].concat(rows.slice(0,max||rows.length).map(function(r,i){
return h('div','md-tr'+(i===0?' is-you':''),{role:'row'},[
h('span','md-tc md-tc--n',null,[h('b','num',{text:String(i+1)}),dot(r.col),nameEl('span',null,upper(r.name))]),
h('span','md-tc num',{text:String(r.p)}),h('span','md-tc num',{text:String(r.w)}),h('span','md-tc num',{text:String(r.l)}),h('b','md-tc num',{text:String(r.pts)}),
h('span','md-tc md-tc--nrr num',{text:(r.rd>0?'+':'')+r.rd})]);
})));
}

function pnpBracket(rounds){
return h('div','md-brk',null,rounds.map(function(rd){
var size=rd.length*2,t=size===2?'THE FINAL':size===4?'THE SEMI-FINALS':size===8?'THE QUARTER-FINALS':'ROUND ONE';
return h('div','md-brk-rd',null,[h('span','md-brk-k',{text:t})].concat(rd.map(function(p){
var side=function(pl,x){
if(!pl)return h('span','md-brk-s is-bye',{text:'A BYE'});
return h('span','md-brk-s'+(p.w&&p.w.id===pl.id?' is-w':p.w?' is-l':''),null,[dot(pl.col),nameEl('span',null,upper(pl.name)),p.res&& !p.res.replayed&&p.a&&p.b?h('b','num',{text:String(p.res.r[x])}):null]);
};
return h('div','md-brk-m',null,[side(p.a,0),side(p.b,1)]);
})));
}));
}
function champEl(pl,titles){
return h('div','md-pnp-champ',{style:'--pc:'+pl.col},[h('span','md-pnp-stamp',{text:'CHAMPION'}),nameEl('b','md-pnp-hero-n',upper(pl.name)),
h('span','md-pnp-hero-l',{text:titles>1?plural(titles,'title').toUpperCase()+' NOW. UNBEARABLE.':'THE FIRST TITLE. FRAME IT.'})]);
}
BUILDERS.pnp_result=function(d){
var pp=d.pp,r=pp.result,m=M(),cols=pp.cols||['#C8F03C','#FF5A66'],w=r.winner,tv=d.tour,rec=d.rec||{};
var lines=pp.innings.map(function(x){
return h('div','md-round md-round--pnp',{style:'--pc:'+cols[x.bat]},[h('span','md-round-k',null,nameEl('span',null,upper(pp.names[x.bat]))),h('b','md-round-v num',{text:x.runs+'/'+x.wickets}),
h('span','md-round-l',{text:(U.formatOvers?U.formatOvers(x.balls):x.balls)+' OV · '+x.fours+(x.fours===1?' FOUR · ':' FOURS · ')+x.sixes+(x.sixes===1?' SIX':' SIXES')})]);
});
var margin=w===null?((pp.innings[0]||{runs:0}).runs+' EACH'):String(r.text||'').replace(upper(pp.names[w])+' ','');
var hero=h('div','md-pnp-hero'+(w===null?' is-tie':''),{style:'--pc:'+(w===null?'#F5A524':cols[w])},[
h('span','md-pnp-stamp',{text:w===null?'TIED':tv?(pp.tour&&pp.tour.label?pp.tour.label:'MATCH')+' · WON':'WINNER'}),
w===null?h('b','md-pnp-hero-n',{text:'LEVEL'}):nameEl('b','md-pnp-hero-n',upper(pp.names[w])),
h('span','md-pnp-hero-l',{text:margin})
]);
var body=[hero,h('div','md-rounds',null,lines)].concat(recEls(d.frame,true)),foot;
var champ=tv&&tv.done&&tv.champion;


var gate=function(fn){if(m.pnpGate)m.pnpGate(fn);else fn();};
var gated=function(fn){return function(){gate(fn);};};

var gateFoot=function(row){row[0]=btn('btn-ghost md-menu',[svg('home'),h('span',null,{text:'MENU'})],gated(function(){m.menu();}),{label:'Menu'});return row;};
if(champ)body.unshift(champEl(champ,m.pnp.titles?m.pnp.titles(champ.id):1));
if(tv){
if(rec.replay)body.push(h('p','md-tip',{text:'A tie in a knockout: the same two go again.'}));
body.push(section(tv.kind==='ko'?'THE BRACKET':'THE TABLE',[tv.kind==='ko'?pnpBracket(tv.rounds):pnpTable(tv.table,8)],'md-sec--pnptab',
tv.next?'NEXT: '+tv.next.label+' · '+upper(tv.next.pa.name)+' V '+upper(tv.next.pb.name):null));
foot=gateFoot(resultFoot(champ?{label:'NEW TOURNAMENT',fn:gated(function(){m.pnpTourAgain();})}:{label:'NEXT MATCH',fn:gated(function(){m.pnpTourPlay();})},
[recShareBtn(d.frame),btn('btn-ghost md-pnp-tab',[h('span',null,{text:tv.kind==='ko'?'BRACKET':'TABLE'})],gated(function(){m.pnpTourShow();}))]));
}else{
body.push(h2hEl(pp.names,cols,d.h2h));
if(d.frame&&d.frame.hook)body.push(h('p','md-hook',{text:d.frame.hook}));
foot=gateFoot(resultFoot({label:'REMATCH',fn:gated(function(){m.pnpRematch();})},[recShareBtn(d.frame),btn('btn-ghost md-pnp-who',[h('span',null,{text:'PLAYERS'})],gated(function(){show('setup',{id:'pnp'});}),{label:'Change the players'})]));
}
return panel('PASS & PLAY',gated(function(){m.menu();}),body,foot,{eyebrow:tv?tv.label+' · RESULT':'RESULT',footRow:true,cls:'md-panel--result md-panel--pnpres'});
};


BUILDERS.pnp_tour=function(d){
var v=d.view,m=M(),nx=v.next,T=d.T;
var body=[];
if(v.done&&v.champion)body.push(champEl(v.champion,m.pnp.titles?m.pnp.titles(v.champion.id):1));
else if(nx)body.push(h('div','md-pnp-next',null,[h('span','md-eyebrow',{text:'NEXT · '+(v.kind==='ko'?nx.label+' · ':'')+'MATCH '+Math.min(v.total,v.played+1)+' OF '+v.total}),
h('div','md-vs2',null,[plate(nx.pa.name,nx.pa.col),h('b','md-vs2-v',{text:'V'}),plate(nx.pb.name,nx.pb.col)]),
h('p','md-pnp-next-l',{text:plural(v.overs,'over').toUpperCase()+' EACH · THE TOSS DECIDES WHO BATS'})]));
body.push(section(v.kind==='ko'?'THE BRACKET':'THE TABLE',[v.kind==='ko'?pnpBracket(v.rounds):pnpTable(v.table)],'md-sec--pnptab'));
var done=(T.fixtures||[]).filter(function(f){return f.res;});
if(done.length){
body.push(section('RESULTS',[h('div','md-pnp-res',null,done.map(function(f){
var A=T.players[f.a],B=T.players[f.b],wn=f.res.w===null?null:T.players[f.res.w];
return h('div','md-pnp-res-r',null,[h('span','md-pnp-res-k',{text:f.label}),dot(A.col),nameEl('span',null,upper(A.name)),h('b','num',{text:f.res.r[0]+'\u2013'+f.res.r[1]}),nameEl('span',null,upper(B.name)),dot(B.col),
h('span','md-pnp-res-w',{text:wn?upper(wn.name)+' WON':'TIED'})]);
}))]));
}
body.push(tap(h('button','md-link md-pnp-abandon',{type:'button'},v.done?'CLEAR IT':'ABANDON THE TOURNAMENT'),function(){
confirmBox(v.done?'CLEAR THE TOURNAMENT?':'ABANDON IT?',v.done?'The table goes. The titles stay.':'The table goes, and no one wins it.',v.done?'CLEAR':'ABANDON',function(){m.pnpTourAbandon();m.menu();});
}));
var foot=[btn('btn-ghost md-menu',[svg('home'),h('span',null,{text:'MENU'})],function(){m.menu();},{label:'Menu'}),
v.done?btn('btn-primary md-again-b',[svg('replay'),h('span',null,{text:'NEW TOURNAMENT'})],function(){m.pnpTourAgain();},{primary:true})
:btn('btn-primary md-again-b',[h('span',null,{text:'PLAY MATCH '+Math.min(v.total,v.played+1)}),svg('play','btn-play-ic')],function(){m.pnpTourPlay();},{primary:true})];
return panel('TOURNAMENT',function(){m.menu();},body,foot,{eyebrow:'PASS & PLAY · '+v.label+' · '+plural(v.players.length,'player').toUpperCase(),footRow:true,cls:'md-panel--result md-panel--pnptour'});
};


function tableEl(g,nation){
var head=h('div','md-tr md-tr--h',null,[h('span','md-tc md-tc--n',{text:g.label}),h('span','md-tc',{text:'P'}),h('span','md-tc',{text:'W'}),h('span','md-tc',{text:'L'}),h('span','md-tc',{text:'PTS'}),h('span','md-tc md-tc--nrr',{text:'NRR'})]);
var cut=g.adv||(g.stage==='group'&&g.rows.length>4?4:2);
return h('div','md-table'+(g.mine?' is-mine':''),{role:'table','aria-label':g.label},[head].concat(g.rows.map(function(r,i){
return h('div','md-tr'+(r.you?' is-you':'')+(i===cut-1?' is-cut':''),{role:'row'},[
h('span','md-tc md-tc--n',null,[h('b','num',{text:String(r.rank)}),cupBadge(r.code,22),h('span',null,{text:r.abbr||cupAbbr(r.code)}),
r.mark?h('i','rc-mark rc-mark--'+(r.mark==='E'?'e':'q'),{text:r.mark,title:r.mark==='E'?'Out':'Through'}):null]),
h('span','md-tc num',{text:String(r.p)}),h('span','md-tc num',{text:String(r.w)}),h('span','md-tc num',{text:String(r.l)}),h('b','md-tc num',{text:String(r.pts)}),
h('span','md-tc md-tc--nrr num',{text:(r.nrr>=0?'+':'')+r.nrr.toFixed(2)})]);
})));
}

var RACE_TONE={through:'is-good',winIn:'is-good',tieIn:'is-good',out:'is-out',decider:'is-must',mustWin:'is-must',winAndHelp:'is-must',nrr:'is-must'};
function raceEl(r){
if(!r|| !r.line)return null;
return h('p','md-race '+(RACE_TONE[r.status]||''),{role:'note','data-fid':'cup-race'},[h('span',null,{text:r.line})]);
}


function rollEl(hist,m){
return h('div','md-rh',null,hist.map(function(x,i){
var won=x.finish==='Champions',go=x.e?function(){show('cup_past',{entry:x,n:hist.length-i});}:null;
var kids=[cupBadge(x.champion,24),h('span','md-rh-t',null,[h('b',null,{text:upper(m.nationName(x.champion)||x.champion||'?')+(x.ru?' BEAT '+upper(m.nationName(x.ru)||x.ru):'')}),
h('small',null,{text:upper(x.name)+' · YOU: '+upper(m.nationName(x.nation)||x.nation)+(x.at?' · '+x.at:'')})]),
h('span','md-rh-f',{text:upper(x.finish||'')})];
if(!go)return h('div','md-rh-r'+(won?' is-won':''),null,kids);
return tap(h('button','md-rh-r'+(won?' is-won':''),{type:'button','aria-label':upper(x.name)+': '+(m.nationName(x.champion)||'')+'. Open its tables'},kids),go);
}));
}

BUILDERS.cup_past=function(d){
var x=d.entry||{},e=x.e||{g:[],k:[],tm:[]},m=M(),run=0;
var code=function(i){return typeof i==='number'&&i>=0?e.tm[i]:null;};
var tables=(e.g||[]).map(function(g){
var rows=(g[2]||[]).map(function(r,i){
var c=code(run++),full=r.length>=5,w=r[0]|0,l=r[1]|0,t=full?r[2]|0:0;
return{rank:i+1,code:c,p:w+l+t,w:w,l:l,t:t,pts:2*w+t,nrr:(full?r[4]:r[2])/100,you:c===x.nation,mark:g[1]&&i<g[1]?'Q':''};
});
return tableEl({label:g[0]||'THE TABLE',stage:'group',adv:g[1],rows:rows,mine:rows.some(function(r){return r.you;})},x.nation);
});
function koStageTitle(st){
return({q1:'QUALIFIER 1',elim:'ELIMINATOR',elim1:'ELIMINATOR 1',elim2:'ELIMINATOR 2',q2:'QUALIFIER 2',ko:'KNOCKOUT',challenger:'CHALLENGER',semi:'SEMI-FINAL',final:'FINAL'})[st]||upper(st||'PLAYOFF');
}
var ko=(e.k||[]).length?section('PLAYOFFS & KNOCKOUTS',[h('div','md-ko',null,e.k.map(function(k){
var a=code(k[1]),b=code(k[2]),w=code(k[3]);
return h('div','md-ko-r'+(a===x.nation||b===x.nation?' is-mine':''),null,[h('span','md-ko-k',{text:koStageTitle(k[0])}),
h('span','md-ko-m',null,[cupBadge(a,18),' '+(cupAbbr(a)||'?')+' v '+(cupAbbr(b)||'?')+' ',cupBadge(b,18)]),h('span','md-ko-t',{text:w?upper(m.nationName(w)||w)+' WON':''})]);
}))]):null;
var body=[h('div','md-champ-other',null,[h('span','md-eyebrow',{text:'CHAMPIONS'}),cupBadge(x.champion,36),h('b',null,{text:upper(m.nationName(x.champion)||x.champion||'')})]),
h('p','sec-note',{text:'You played as '+(m.nationName(x.nation)||x.nation)+': '+(x.finish||'unfinished').toLowerCase()+', won '+(x.won|0)+', lost '+(x.lost|0)+'.'}),
section('THE TABLES',tables),ko];
return panel(upper(x.name||'WORLD CUP'),function(){show('setup',{id:'worldcup'});},body,null,{eyebrow:'ROLL OF HONOUR'+(x.at?' · '+x.at:''),cls:'md-panel--result'});
};
function cupEyebrow(v){return(v.label||(v.format==='ODI'?'WORLD CUP':'T20 WORLD CUP'))+' · '+v.overs+' OVERS · '+M().diffName(v.difficultyId);}


function leadersEl(v){
var L=v.lead,NC=TC.NameCard;
if(!L||(!L.runs.length&& !L.wkts.length))return null;
function row(r,i,val,lines){
var ref={id:r.id,name:r.name||r.short,short:r.short,lines:lines,linesTitle:'THIS WORLD CUP'};
var nm=fitName('md-ld-n',upper(r.short||r.name));
return h('li','md-ld-r',null,[h('b','md-ld-i num',{text:String(i+1)}),cupBadge(r.code,16),NC?NC.btn(ref,nm,'tc-nbtn--block md-ld-b'):nm,h('b','md-ld-v num',{text:val})]);
}
var runs=L.runs.length?h('div','md-ld-col',null,[h('span','md-eyebrow',{text:'MOST RUNS'}),h('ol','md-ld',null,L.runs.map(function(r,i){
var outs=r.inns-r.notOuts;
return row(r,i,String(r.runs),[['RUNS',String(r.runs)],['INNINGS',String(r.inns)],['HIGHEST',String(r.hs)],['AVERAGE',outs?(r.runs/outs).toFixed(1):'-'],['STRIKE RATE',r.balls?String(Math.round(r.runs*100/r.balls)):'-']]);
}))]):null;
var wkts=L.wkts.length?h('div','md-ld-col',null,[h('span','md-eyebrow',{text:'MOST WICKETS'}),h('ol','md-ld',null,L.wkts.map(function(r,i){
return row(r,i,String(r.wkts),[['WICKETS',String(r.wkts)],['RUNS',String(r.runs)],['OVERS',U.formatOvers?U.formatOvers(r.balls):String(r.balls)],['ECONOMY',r.balls?(r.runs*6/r.balls).toFixed(1):'-']]);
}))]):null;
return section('THE LEADERS',[h('div','md-ld-cols',null,[runs,wkts])],null,'From your matches.');
}

function soDueLine(nx){
var mine=nx.soDue&&nx.soDue.mine,runs=mine&&isFinite(mine.runs)?mine.runs|0:null;
return(runs!==null?'Tied on '+runs+'. ':'Tied. ')+'The Super Over is next. Tap '+(nx.stage==='final'?'THE FINAL':'PLAY')+' to play it.';
}
MU.soDueLine=soDueLine;
BUILDERS.cup_hub=function(d){
var v=d.view,nx=d.next,m=M();
var myAbbr=v.nationAbbr||cupAbbr(v.nation);
var oppAbbr=nx?(nx.opp.abbr||cupAbbr(nx.opp.code)):'';
var playLbl=nx&&nx.stage==='final'?'PLAY THE FINAL':'PLAY MATCH';
function doPlay(){
if(typeof d.play!=='function')return;
if(nx&&!nx.soDue&&!v.hasLive&&TC.SquadXI&&typeof TC.SquadXI.openMatchXI==='function'){
var myId=v.women&&TC.Data&&TC.Data.womenId&&TC.Data.womenId(v.nation)?TC.Data.womenId(v.nation):v.nation;
TC.SquadXI.openMatchXI({
teamId:myId,
label:upper(myAbbr),
oppLabel:upper(oppAbbr),
poolNames:v.squadPool||null,
current:v.matchXI||null,
title:(nx.stage==='final'?'FINAL':'PRE-MATCH')+' PLAYING XI',
startLabel:nx.stage==='final'?'PLAY FINAL':'START MATCH',
onConfirm:function(xiData){d.play(xiData);}
});
return;
}
d.play();
}
function openCupXI(){
if(!TC.SquadXI)return;
var myId=v.women&&TC.Data&&TC.Data.womenId&&TC.Data.womenId(v.nation)?TC.Data.womenId(v.nation):v.nation;
if(typeof TC.SquadXI.openPoolEditor==='function'){
TC.SquadXI.openPoolEditor({
teamId:myId,
label:upper(myAbbr)+' SQUAD',
min:15,max:18,
selected:v.squadPool||null,
onSave:function(poolNames){
v.squadPool=poolNames;
if(typeof d.savePool==='function')d.savePool(poolNames);
}
});
return;
}
if(typeof TC.SquadXI.openEditor==='function'){
var opId=nx&&v.women&&TC.Data&&TC.Data.womenId&&TC.Data.womenId(nx.opp.code)?TC.Data.womenId(nx.opp.code):nx?nx.opp.code:myId;
TC.SquadXI.openEditor({teams:[{id:myId,label:upper(myAbbr)},nx?{id:opId,label:upper(oppAbbr)}:null].filter(Boolean)});
}
}

var tables=v.groups.filter(function(g){return g.rows.length;}).sort(function(a,b){return(b.mine?1:0)-(a.mine?1:0)||(a.stage==='super8'||a.stage==='super10'||a.stage==='super6'?-1:0);}).map(function(g){return tableEl(g,v.nation);});
var koEl=v.knockouts.length?h('div','md-ko',null,v.knockouts.map(function(k){
return h('div','md-ko-r'+(k.mine?' is-mine':''),null,[h('span','md-ko-k',{text:k.label}),h('span','md-ko-m',null,[cupBadge(k.a,18),' '+(k.aAbbr||cupAbbr(k.a)||'?')+' v '+(k.bAbbr||cupAbbr(k.b)||'?')+' ',cupBadge(k.b,18)]),
h('span','md-ko-t',{text:k.played?k.text:'TO PLAY'})]);
})):null;
var schedEl=Array.isArray(v.schedule)&&v.schedule.length?h('div','md-sched-list',null,v.schedule.map(function(s){
var isKo=/SEMI|FINAL|ELIMINATOR/i.test(s.label);
return h('div','md-sched-r'+(isKo?' is-ko':''),null,[h('span','md-sched-d',{text:s.date}),h('span','md-sched-l',{text:s.label})]);
})):null;
var leadEl=leadersEl(v);
var resEl=v.results.length?h('div','md-results',null,v.results.slice(0,8).map(function(r){
return h('div','md-result'+(r.mine?' is-mine':''),null,[h('span','md-result-m',null,[cupBadge(r.a,16),' '+(r.aAbbr||cupAbbr(r.a))+' '+r.sa+' v '+(r.bAbbr||cupAbbr(r.b))+' '+r.sb+' ',cupBadge(r.b,16)]),h('span','md-result-t',{text:r.text})]);
})):null;

var tblLegend=h('div','rc-tbl-legend',null,[
h('span','rc-tbl-leg-item',null,[h('i','rc-tbl-dot rc-tbl-dot--q'),h('span',null,{text:'QUALIFICATION ZONE'})]),
h('span','rc-tbl-leg-item',null,[h('i','rc-tbl-dot rc-tbl-dot--you'),h('span',null,{text:'YOUR TEAM'})]),
h('span','rc-tbl-leg-item',null,[h('span',null,{text:'W = 2 PTS · T = 1 PT · SORTED BY NRR'})])
]);
var tabs=[];
if(tables.length)tabs.push({id:'table',label:v.isLeague?'POINTS TABLE':'STANDINGS',el:h('div','rc-ch-pane-in',null,tables.concat([tblLegend]))});
if(koEl)tabs.push({id:'ko',label:v.isLeague?'PLAYOFFS':'KNOCKOUTS',el:koEl});
if(schedEl)tabs.push({id:'sched',label:'SCHEDULE',el:schedEl});
if(leadEl)tabs.push({id:'lead',label:'LEADERS',el:leadEl});
if(resEl)tabs.push({id:'res',label:'RESULTS',el:resEl});
var activeTab=tabs.length?tabs[0].id:'table';

var rootEl=h('div','rc-full-screen rc-cup-hub',{role:'dialog','aria-label':upper(v.name)});
rootEl.appendChild(h('div','rc-bg rc-bg--stadium',{'aria-hidden':'true'}));

var header=h('header','rc-hdr-bar',null,[
h('div','rc-hdr-left',null,[
tap(h('button','rc-back-pill rc-back-pill--sm',{type:'button','aria-label':'Back'},[svg('back'),h('span',null,{text:'MENU'})]),function(){m.menu(S.cupFrom||'tournaments');},'ui_back'),
h('h2','rc-hdr-title',{text:upper(v.name)})
]),
h('div','rc-ch-hright',null,[
h('span','rc-hdr-pill',{text:v.stageLabel}),
tap(h('button','rc-ts-xibtn rc-ts-xibtn--sm',{type:'button'},[svg('sliders'),h('span',null,{text:'SQUAD XI'})]),openCupXI)
])
]);

var vsCard=h('div','rc-ch-vscard',null,[
h('div','rc-ch-vsk',{text:nx?(nx.pos?nx.pos.label:nx.label):'TOURNAMENT COMPLETE'}),
nx?h('div','rc-ch-vsrow',null,[
h('div','rc-ch-side',null,[cupLogoNode(v.nation,64),h('b',null,{text:upper(myAbbr)})]),
h('div','rc-ch-vsbadge',{text:'VS'}),
h('div','rc-ch-side',null,[cupLogoNode(nx.opp.code,64),h('b',null,{text:upper(oppAbbr)})])
]):null,
nx?h('p','rc-ch-line',{text:nx.soDue?soDueLine(nx):nx.toss&&nx.toss.battingFirst==='ai'?'Full match \u00b7 '+upper(nx.opp.name)+' bat first. You bowl, then chase.':'Full match \u00b7 You bat first, then bowl to defend it.'}):null,
nx?h('div','rc-ch-venue',{text:upper(nx.venueName||(M().custom.venue(nx.venue)||{}).name||'')}):null,
v.race?raceEl(v.race):null,
v.formatDesc?h('div','rc-ch-fmt',{text:v.formatDesc}):null,
tap(h('button','rc-ch-playbtn',{type:'button'},[svg('play'),h('span',null,{text:playLbl})]),doPlay)
]);

var tabBar=h('div','rc-ch-tabs',{role:'tablist'});
var tabBody=h('div','rc-ch-tabbody');
function paintTabs(){
tabBar.innerHTML='';
tabBody.innerHTML='';
tabs.forEach(function(t){
var on=t.id===activeTab;
tabBar.appendChild(tap(h('button','rc-ch-tab'+(on?' is-on':''),{type:'button',role:'tab','aria-selected':on?'true':'false'},[h('span',null,{text:t.label})]),function(){
activeTab=t.id;paintTabs();
}));
if(on)tabBody.appendChild(t.el);
});
}
paintTabs();

var rightCol=h('div','rc-ch-right',null,[tabBar,tabBody]);
var stage=h('div','rc-ch-grid',null,[vsCard,rightCol]);
var foot=h('footer','rc-step-foot',null,[
tap(h('button','rc-nav-arrow rc-nav-arrow--back',{type:'button','aria-label':'Menu'},[h('span',null,{text:'\u00ab'})]),function(){m.menu(S.cupFrom||'tournaments');},'ui_back'),
h('div','rc-ch-sum num',{text:glued(upper(v.nationName)+' \u00b7 WON '+v.summary.won+' \u00b7 LOST '+v.summary.lost+' \u00b7 '+v.played+' OF '+v.total+' PLAYED')}),
tap(h('button','rc-nav-arrow rc-nav-arrow--next rc-nav-arrow--go',{type:'button','aria-label':playLbl},[
h('span','rc-nav-lbl',{text:nx&&nx.stage==='final'?'THE FINAL':'PLAY'}),
h('span',null,{text:'\u00bb'})
]),doPlay)
]);

rootEl.appendChild(header);
rootEl.appendChild(stage);
rootEl.appendChild(foot);
return rootEl;
};
BUILDERS.cup_post=function(d){
var r=d.result,v=d.view,inn=d.innings;
var mine=r.mine,theirs=r.theirs;
var myOv=mine?(U.formatOvers?U.formatOvers(mine.balls):mine.balls):inn.overs;
var thOv=theirs?(U.formatOvers?U.formatOvers(theirs.balls):theirs.balls):'';
var potmCard=d.potm?h('div','rc-motm-card',null,[
h('div','rc-motm-badge',{'aria-hidden':'true'},svg('trophy')),
h('div','rc-motm-info',null,[
h('span','rc-motm-k',{text:'PLAYER OF THE MATCH'}),
h('b','rc-motm-name',{text:upper(d.potm.name||'')}),
d.potm.line?h('span','rc-motm-line num',{text:d.potm.line}):null
])
]):null;
var body=[h('div','md-res-banner rc-res-hero md-res-banner--'+(r.won?'won':r.tied?'tie':'lost'),null,[
h('span','rc-res-eyebrow',{text:upper((d.match&&d.match.label)||v.stageLabel||v.name)}),
h('b',null,{text:r.won?'VICTORY':r.tied?'MATCH TIED':'DEFEAT'}),
h('span',null,{text:(r.result&&r.result.text)||''})
])].concat(recEls(d.rec),[
v.done?null:raceEl(v.race),
h('div','md-rounds rc-post-versus',null,[
h('div','md-round rc-post-side'+(r.won?' is-win':''),null,[cupLogoNode(v.nation,42),h('span','md-round-k',{text:upper(v.nationAbbr||cupAbbr(v.nation))}),h('b','md-round-v num',{text:mine?mine.runs+'/'+mine.wickets:inn.runs+'/'+inn.wickets}),h('span','md-round-l num',{text:myOv+' OV'})]),
h('div','rc-post-vs',{text:'VS'}),
h('div','md-round rc-post-side'+(!r.won&&!r.tied?' is-win':''),null,[cupLogoNode(r.opp,42),h('span','md-round-k',{text:upper(cupAbbr(r.opp))}),h('b','md-round-v num',{text:theirs?theirs.runs+'/'+theirs.wickets:'\u2013'}),h('span','md-round-l num',{text:theirs?thOv+' OV':''})])
]),
potmCard,
typeof d.card==='function'?tap(h('button','rs-more md-qm-card rc-res-cardbtn',{type:'button','data-fid':'cup-card'},[
h('span','rs-more-txt',null,[h('span','rs-more-t',{text:'VIEW FULL SCORECARD'}),h('small','rs-more-sub',{text:'EVERY INNINGS · PARTNERSHIPS · RUN RATES'})]),svg('next','rs-more-chev')
]),function(){d.card();}):null,
section(v.done?'FINAL STANDINGS':v.stageLabel+' TABLE',v.groups.filter(function(g){return g.mine&&g.rows.length;}).map(function(g){return tableEl(g,v.nation);}))]);
var go=function(){if(d.__went)return;d.__went=true;d.go();};
return panel('MATCH SUMMARY',function(){go();},body,[startBtn(v.done||(r.won&&d.match&&d.match.stage==='final')?'CONTINUE':'NEXT MATCH',go)],{eyebrow:upper(v.name)+(d.match?' · '+d.match.label:''),cls:'md-panel--result rc-post-panel rc-qmr-panel'});
};
BUILDERS.cup_end=function(d){
var s=d.summary,m=M(),v=d.view;
var path=h('div','md-path',null,(s.path||[]).map(function(p){
var stLbl=p.stage==='group'?(v.isLeague?'LEAGUE':'GROUP'):p.stage==='super10'?'SUPER 10':p.stage==='super8'?'SUPER 8':p.stage==='super6'?'SUPER 6':({q1:'QUAL 1',elim:'ELIM',elim1:'ELIM 1',elim2:'ELIM 2',q2:'QUAL 2',ko:'KNOCKOUT',challenger:'CHALL',semi:'SEMI',final:'FINAL'})[p.stage]||upper(p.stage);
return h('div','md-path-r'+(p.won?' is-won':' is-lost'),null,[h('span','md-path-k',{text:stLbl}),
h('span','md-path-o',null,[cupBadge(p.opp,18),' '+cupAbbr(p.opp)]),h('span','md-path-t',{text:p.text})]);
}));
if(d.champion){
var card=h('div','md-champ-card',null,[
h('span','md-eyebrow',{text:d.title}),h('h1','md-champ-t',{text:'CHAMPIONS'}),
h('div','md-champ-n',null,[cupBadge(d.nation,42),h('b',null,{text:upper(d.nationName)})]),
h('p','md-champ-l',{text:'Won '+s.won+', lost '+s.lost+'. '+(v.isLeague?'The '+upper(v.name)+' trophy is yours.':d.trophy==='urn'?'The Golden Urn is yours.':'The Three Bats are yours.')}),
d.frame&&d.frame.tags&&d.frame.tags.length?recEls({tags:d.frame.tags})[0]:null,
path,
h('div','md-champ-row',null,[recShareBtn(d.frame)]),
h('div','md-champ-row',null,[btn('btn-ghost','MENU',function(){m.menu(S.cupFrom||'title');}),btn('btn-primary md-go',[h('span',null,{text:'ANOTHER CUP'})],function(){show('tournaments',{});},{primary:true})])
]);
return h('div','md-screen--champ',{role:'dialog','aria-label':'Champions'},[h('div','md-champ-scrim'),card]);
}
var body=[h('div','md-res-banner md-res-banner--lost',null,[h('b',null,{text:upper(s.finish||'OUT')}),h('span',null,{text:'The '+upper(d.title)+' went to '+upper(m.nationName(v.champion))+'.'})]),
h('div','md-champ-other',null,[h('span','md-eyebrow',{text:'CHAMPIONS'}),cupBadge(v.champion,40),h('b',null,{text:upper(m.nationName(v.champion))})]),
section('YOUR RUN',[path])].concat(recEls(d.frame));
return panel(upper(d.title),function(){m.menu(S.cupFrom||'title');},body,[btn('btn-ghost','MENU',function(){m.menu(S.cupFrom||'title');}),recShareBtn(d.frame),btn('btn-primary',[h('span',null,{text:'TOURNAMENTS'})],function(){show('tournaments',{});},{primary:true})],
{eyebrow:v.isLeague?'LEAGUE':'WORLD CUP',footRow:true,cls:'md-panel--result'});
};






var HOLD_MS=600;
BUILDERS.pass=function(d){
var role=d.role==='BAT'?'BAT':'BOWL',col=d.col||(role==='BAT'?'#F5A524':'#C8F03C');
var go=function(){if(d.__went)return;d.__went=true;sfx('ui_confirm');d.go();};
var hint=h('p','md-pass-hint',{'aria-live':'polite'});


var F=TC.UI&&TC.UI.fx,noHold= !!(F&&typeof F.noHolds==='function'&&typeof F.ask==='function'&&F.noHolds());
var hold=h('button','btn btn-primary btn-block md-go md-hold',{type:'button','data-primary':'','aria-label':(noHold?'Start, asks to confirm: I am ':'Hold to start: I am ')+d.name},
[h('i','md-hold-fill',{'aria-hidden':'true'}),h('span','md-hold-t',null,[noHold?'I\'M ':'HOLD: I\'M ',nameEl('span',null,upper(d.name))])]);
var t=0,held=false;
var stop=function(said){window.clearTimeout(t);t=0;if(!held){hold.classList.remove('is-holding');if(said)hint.textContent='Hold it down. It is the only rule.';}};
hold.addEventListener('pointerdown',function(ev){
if(d.__went||noHold)return;
try{hold.setPointerCapture(ev.pointerId);}catch(e){}
hold.classList.add('is-holding');hint.textContent='';
sfx('ui_tap',{volume:0.4});
t=window.setTimeout(function(){held=true;hold.classList.add('is-held');go();},HOLD_MS);
});
hold.addEventListener('pointerup',function(){if(t)stop(true);});
hold.addEventListener('pointercancel',function(){stop(false);});
hold.addEventListener('lostpointercapture',function(){if(t)stop(true);});

hold.addEventListener('click',function(ev){
ev.stopPropagation();
if(d.__went)return;
if(noHold){F.ask({from:hold,title:'I\'M '+upper(d.name)+'?',yes:'START',no:'NOT YET',onYes:go,alive:function(){return hold.isConnected&& !d.__went;}});return;}
if(!ev.detail)go();
});
hold.addEventListener('contextmenu',function(ev){ev.preventDefault();});

var line=d.line?d.line:d.score?(d.extra?'ONE MORE BALL · ':'END OF THE OVER · ')+d.score+(d.overs?' ('+d.overs+(d.of>=10?' OF '+d.of:'')+' OV)':'')+(d.chase?' · '+d.chase:d.need!==null&&d.need!==undefined?' · NEED '+d.need:''):null;
var card=h('div','md-pass-card md-pass--'+role.toLowerCase(),null,[
h('span','md-pass-ic',null,svg(role==='BAT'?'bat':'stumps')),
line?h('p','md-pass-line',{text:glued(line)}):null,
h('span','md-eyebrow',{text:'PASS THE PHONE TO'}),
h('h1','md-pass-name tc-fit',null,nameEl('span',null,upper(d.name))),
h('span','md-pass-role',{text:d.roleLine||(role==='BAT'?'BATTING · LIVE IN 3D':'BOWLING · PICK & RELEASE')}),
h('p','md-pass-other',null,[d.otherCol?dot(d.otherCol):null,h('span',null,{text:upper(d.other)+(role==='BAT'?': HAND IT OVER. NO HINTS.':': LOOK AWAY. NO PEEKING.')})]),
hold,hint,

typeof d.stop==='function'?h('div','md-pass-links',null,[
tap(h('button','md-link md-pass-stop',{type:'button','aria-label':'Save the game and stop. Continue it later from Pass and Play'},'SAVE AND STOP'),function(){if(d.__went)return;d.__went=true;d.stop();}),
tap(h('button','md-link md-pass-quit',{type:'button'},'QUIT GAME'),function(){askQuit();})])
:tap(h('button','md-link md-pass-quit',{type:'button'},'QUIT GAME'),function(){askQuit();})
]);
var el=h('div','md-screen--full md-screen--pass',{role:'dialog','aria-label':'Pass the phone to '+d.name,style:'--pc:'+col},card);
el.__unmount=function(){window.clearTimeout(t);};
return el;
};

BUILDERS.planner=function(d){
var BM=TC.BowlMode,m=M(),bw=d.bowler,n=d.n,made=0;
var vars=[];
try{vars=BM.variations(bw.style,bw.ratings).filter(function(v){return!v.locked;}).slice(0,6);}catch(e){vars=[{id:'stock',name:'STOCK',short:'STOCK'}];}
var cur={variation:'stock',target:null};
function defT(id){try{return BM.defaultTarget(bw.style,id);}catch(e){return{x:0.1,dist:4};}}
cur.target=defT('stock');

if(d.last&&d.last.target&&vars.some(function(v){return v.id===d.last.variation;})){
cur.variation=d.last.variation;
cur.target={x:clamp(+d.last.target.x||0,-1.3,1.3),dist:clamp(+d.last.target.dist||4,0.4,11)};
}
function keep(){if(typeof d.keep==='function'){try{d.keep({variation:cur.variation,target:cur.target});}catch(e){}}}
var W=220,Hh=380,PX=W/3.2,PZ=Hh/12.5;
function sx(x){return W/2-x*PX;}
function sy(dist){return 18+dist*PZ;}
var svgNs='http://www.w3.org/2000/svg';
function S2(tag,a){var el=document.createElementNS(svgNs,tag);for(var k in a)if(Object.prototype.hasOwnProperty.call(a,k))el.setAttribute(k,a[k]);return el;}
var map=S2('svg',{viewBox:'0 0 '+W+' '+Hh,class:'md-pitch',role:'img','aria-label':'Pitch map'});
map.appendChild(S2('rect',{x:sx(1.525),y:6,width:3.05*PX,height:Hh-6,rx:4,class:'md-pitch-strip'}));
[[0,1.8,'YORKER'],[1.8,4,'FULL'],[4,7,'GOOD'],[7,9.5,'SHORT'],[9.5,11.4,'BOUNCER']].forEach(function(z,i){
map.appendChild(S2('rect',{x:sx(1.525),y:sy(z[0]),width:3.05*PX,height:(z[1]-z[0])*PZ,class:'md-pitch-band md-pitch-band--'+i}));
var t=S2('text',{x:sx(-1.45),y:sy((z[0]+z[1])/2)+4,class:'md-pitch-lbl','text-anchor':'end'});
t.textContent=z[2];
map.appendChild(t);
});
map.appendChild(S2('line',{x1:sx(1.32),y1:sy(1.22),x2:sx(-1.32),y2:sy(1.22),class:'md-pitch-crease'}));
[-0.1143,0,0.1143].forEach(function(x){map.appendChild(S2('rect',{x:sx(x)-2,y:6,width:4,height:13,rx:1.5,class:'md-pitch-stump'}));});
var lblOff=S2('text',{x:sx(1.2),y:Hh-10,class:'md-pitch-side','text-anchor':'middle'});lblOff.textContent='OFF';
var lblLeg=S2('text',{x:sx(-1.2),y:Hh-10,class:'md-pitch-side','text-anchor':'middle'});lblLeg.textContent='LEG';
map.appendChild(lblOff);map.appendChild(lblLeg);
var ghost=S2('line',{class:'md-pitch-ghost'});
var spot=S2('circle',{r:9,class:'md-pitch-spot'});
var marks=S2('g',{class:'md-pitch-marks'});
map.appendChild(marks);map.appendChild(ghost);map.appendChild(spot);
var readout=h('p','md-plan-read num');
function draw(){
var t=cur.target,lx=t.x;
try{lx=BM.engineTarget(bw.style,cur.variation,t,bw.ratings).lineX;}catch(e){lx=t.x;}
spot.setAttribute('cx',sx(t.x));spot.setAttribute('cy',sy(t.dist));
ghost.setAttribute('x1',sx(t.x));ghost.setAttribute('y1',sy(t.dist));ghost.setAttribute('x2',sx(lx));ghost.setAttribute('y2',12);
var hw=C.PITCH.WICKET_HALF_WIDTH+C.BALL_RADIUS;
readout.textContent=m.lengthOf(t.dist)+' · '+(Math.abs(lx)<hw?'AT THE STUMPS':lx>0?(lx>0.8?'WIDE OF OFF':'OUTSIDE OFF'):(lx< -0.6?'WIDE DOWN LEG':'DOWN LEG'));
}
function pick(ev){
var r=map.getBoundingClientRect();
if(!r.width)return;
var x=(ev.clientX-r.left)/r.width*W,y=(ev.clientY-r.top)/r.height*Hh;
var t={x:(W/2-x)/PX,dist:(y-18)/PZ};
try{t=BM.clampTarget(bw.style,cur.variation,t);}catch(e){}
cur.target={x:clamp(t.x,-1.3,1.3),dist:clamp(t.dist,0.4,11)};
draw();
}
var dragging=false;
map.addEventListener('pointerdown',function(ev){if(phase!=='aim')return;dragging=true;try{map.setPointerCapture(ev.pointerId);}catch(e){}pick(ev);ev.preventDefault();});
map.addEventListener('pointermove',function(ev){if(dragging)pick(ev);});
map.addEventListener('pointerup',function(){dragging=false;});
map.addEventListener('pointercancel',function(){dragging=false;});
var varRow=h('div','md-vars');
vars.forEach(function(v){
var b=tap(h('button','md-var'+(v.id===cur.variation?' is-on':''),{type:'button','data-id':v.id},v.short||v.name),function(){
if(phase!=='aim')return;
cur.variation=v.id;
cur.target=defT(v.id);
Array.prototype.forEach.call(varRow.children,function(x){x.classList.toggle('is-on',x.getAttribute('data-id')===v.id);});
draw();
});
varRow.appendChild(b);
});

var meterM=null,phase='aim',t0=0,raf=0,u=0;
var bar=h('div','md-meter'),needle=h('i','md-meter-needle');
function buildMeter(){
meterM=BM.meter(bw.ratings,{total:m.bowlOut.meterSecs(bw.style),energy:1});
bar.innerHTML='';
var z=meterM.zones;
[['ok',z.ok],['good',z.good],['perfect',z.perfect],['effort',z.effort],['max',z.max],['over',z.over]].forEach(function(p){
bar.appendChild(h('span','md-mz md-mz--'+p[0],{style:'left:'+(p[1][0]/1.02*100).toFixed(2)+'%;width:'+((p[1][1]-p[1][0])/1.02*100).toFixed(2)+'%'}));
});
bar.appendChild(needle);
}
buildMeter();
var chipsRow=h('div','md-plan-balls');
function chip(ball,i){
return h('span','md-plan-ball'+(ball.noBall?' is-nb':ball.wide?' is-wd':''),{title:ball.label},[h('b','num',{text:String(i+1)}),h('span',null,{text:ball.noBall?'NO BALL':ball.wide?'WIDE':upper(ball.variation)})]);
}
for(var k=0;k<n;k++)chipsRow.appendChild(h('span','md-plan-ball is-todo',null,h('b','num',{text:String(k+1)})));
var status=h('p','md-plan-status',{text:'Drag the spot. Tap BOWL IT, then LET GO in the lime groove.'});
var action=btn('btn-primary btn-block md-go md-plan-go',[h('span',null,{text:'BOWL IT'})],function(){
if(phase==='end'){if(d.__went)return;d.__went=true;d.done();return;}
press();
},{primary:true});
function press(){
if(phase==='aim'){
phase='run';t0=0;u=0;
action.firstChild.textContent='LET GO';
status.textContent='LET GO in the lime groove. Later = more effort, less control.';
sfx('footstep',{volume:0.4});
var step=function(now){
if(phase!=='run')return;
if(!t0)t0=now;
u=(now-t0)/1000/meterM.total;
needle.style.transform='translateX('+(clamp(u,0,1.02)/1.02*100).toFixed(2)+'%)';
if(u>=1.08){release(null);return;}
raf=window.requestAnimationFrame(step);
};
raf=window.requestAnimationFrame(step);
}else if(phase==='run')release(u);
}
function release(uu){
phase='done';
window.cancelAnimationFrame(raf);
var ball=m.pnp.planBall({bowler:bw,variation:cur.variation,target:cur.target,u:uu,rng:d.rng});
d.add(ball);
keep();
chipsRow.replaceChild(chip(ball,made),chipsRow.children[made]);
marks.appendChild(S2('circle',{cx:sx(ball.delivery.lineX*0.6+cur.target.x*0.4),cy:sy(Math.max(0.3,10.06-ball.delivery.bounceZ)),r:4,class:'md-pitch-mark'}));
made++;
var g=ball.grade||{};
status.textContent=(g.label||'')+' · '+(ball.noBall?'NO BALL: A FREE HIT FOR THEM':ball.wide?'THAT WILL BE A WIDE':ball.label+(ball.kmh?' · '+ball.kmh+' KM/H':''));
sfx(g.grade==='perfect'?'star_pop':'ui_tap',{volume:0.5});
if(made>=n){
action.firstChild.textContent='DONE: PASS THE PHONE';
phase='end';
action.classList.add('is-done');
return;
}
later(function(){phase='aim';action.firstChild.textContent='BOWL IT';needle.style.transform='translateX(0%)';},650);
}
draw();
var head=h('div','md-plan-head',null,[h('span','md-eyebrow',null,[nameEl('span',null,upper(d.name)),' BOWLING · ',nameEl('span',null,upper(d.batter)),' FACES IT']),
h('h2','md-plan-t',{text:n===1?'ONE MORE BALL':'PLAN THE OVER'}),
h('p','md-plan-b',null,[bw.name?nameEl('span',null,upper(bw.name)):'YOUR BOWLER',' · '+styleText(bw)])]);
var el=h('div','md-screen--full md-screen--planner',{role:'dialog','aria-label':'Plan the over',style:'--pc:'+(d.col||'#C8F03C')},h('div','md-plan',null,[
head,chipsRow,h('div','md-plan-mid',null,[h('div','md-plan-map',null,[map,readout]),h('div','md-plan-ctl',null,[varRow,bar,status,action])])
]));
el.__unmount=function(){window.cancelAnimationFrame(raf);};
return el;
};


var hudKey='';
MU.hud=function(model){
init();
if(!model){S.hudOn=false;S.hudEl.hidden=true;S.hudEl.classList.remove('is-in');hudKey='';MU.pop(null);stripMark(false);drillMark(false);return null;}
var key=model.title+'|'+(model.titleOpt?1:0)+'|'+(model.drill?1:0)+'|'+(model.items||[]).map(function(i){return i.k;}).join(',');
if(key!==hudKey){
hudKey=key;
S.hudEl.innerHTML='';
var title=h('span','md-hud-t'+(model.titleOpt?' is-opt':''),{text:model.title});
var items=h('span','md-hud-items');
(model.items||[]).forEach(function(it){
items.appendChild(h('span','md-hud-i',{'data-k':it.k},[h('span','md-hud-k',{text:it.k}),it.flag?flag(it.flag,18):null,h('b','md-hud-v num')]));
});
var best=h('span','md-hud-best');

var race=h('span','md-hud-race');

append(S.hudEl,h('div','md-hud-slab',null,[title,items,best,race,model.drill?h('span','md-hud-goal'):null]));
}
drillMark(!!model.drill);
var gl=S.hudEl.querySelector('.md-hud-goal');
if(gl&&gl.textContent!==(model.goal||'')){gl.textContent=model.goal||'';if(S.hudOn)later(placeHud,0);}
var rc=S.hudEl.querySelector('.md-hud-race');
if(rc&&rc.textContent!==(model.race||'')){rc.textContent=model.race||'';if(S.hudOn)later(placeHud,0);}
(model.items||[]).forEach(function(it){
var el=S.hudEl.querySelector('.md-hud-i[data-k="'+it.k+'"]');
if(!el)return;
var v=el.querySelector('.md-hud-v');
if(v.textContent!==String(it.v)){v.textContent=String(it.v);if(it.big)bump(v);}
el.classList.toggle('is-warn',!!it.warn);
el.classList.toggle('is-hot',!!it.hot);
el.classList.toggle('is-big',!!it.big);
});
var b=S.hudEl.querySelector('.md-hud-best');
if(b)b.textContent=model.best||'';


S.hudEl.classList.toggle('is-bare',!(model.items||[]).length&& !model.race&& !model.goal);
if(!S.hudOn){S.hudOn=true;S.hudEl.hidden=false;placeHud();void S.hudEl.offsetWidth;S.hudEl.classList.add('is-in');later(placeHud,450);}
else if(key!==S.hudPlacedKey)placeHud();
S.hudPlacedKey=key;
return S.hudEl;
};

MU.place=function(){if(S.hudOn)placeHud();};



var BUMPQ=[];
function bump(el){
if(reduced()|| !el)return;
if(TC.UI&&typeof TC.UI.restartAnim==='function'){TC.UI.restartAnim(el,'is-bump');return;}
if(BUMPQ.indexOf(el)>=0)return;
BUMPQ.push(el);
if(BUMPQ.length===1)Promise.resolve().then(bumpFlush);
}
function bumpFlush(){
var q=BUMPQ,i;
BUMPQ=[];
for(i=0;i<q.length;i++)q[i].classList.remove('is-bump');
for(i=0;i<q.length;i++){if(typeof q[i].getAnimations==='function')q[i].getAnimations();else void q[i].offsetWidth;}
for(i=0;i<q.length;i++)q[i].classList.add('is-bump');
}


var hudObs=null,tbObs=null,tbWait=0,tbRo=null,tbSized=null;
var bwObs=null,bwWatched=null;

function shownRect(el,fading){
if(!el)return null;
for(var n=el;n&&n.nodeType===1;n=n.parentElement){
var cs=window.getComputedStyle(n);


if(cs.display==='none'||(n!==fading&&(cs.visibility==='hidden'|| +cs.opacity<0.05)))return null;
}
var r=el.getBoundingClientRect();
return r.width>0&&r.height>0?r:null;
}
function placeHud(){
var top=58,left=8;
try{
var hd=document.querySelector('.tc-play .tc-hud'),bar=document.querySelector('.tc-play .hud-bar');



['.tc-play .tc-hud','.tc-play .hb-main','.tc-play .hb-sub','.tc-play .hb-bowl.is-on'].forEach(function(q){
var el=document.querySelector(q),r=el?el.getBoundingClientRect():null;
if(r&&r.height>0&&r.bottom+5>top)top=Math.round(r.bottom+5);
});
var hbw=document.querySelector('.tc-play .hb-bowl');
if(hbw&&hbw!==bwWatched&&typeof MutationObserver==='function'){
bwWatched=hbw;
if(!bwObs)bwObs=new MutationObserver(function(){
if(!S.hudOn||tbWait)return;
tbWait=later(function(){tbWait=0;if(S.hudOn)placeHud();},60);
});
bwObs.observe(hbw,{attributes:true,attributeFilter:['class','hidden']});
}


var tb=document.querySelector('.tb'),rt=shownRect(tb&&tb.querySelector('.tb-top'),tb&&tb.classList.contains('is-open')?tb:null);
if(rt&&rt.bottom+5>top)top=Math.round(rt.bottom+5);
if(tb&& !tbObs&&typeof MutationObserver==='function'){
tbObs=new MutationObserver(function(){
if(!S.hudOn||tbWait)return;
tbWait=later(function(){tbWait=0;if(S.hudOn)placeHud();},120);
});
tbObs.observe(tb,{attributes:true,attributeFilter:['class','hidden']});
}



var tt=tb&&tb.querySelector('.tb-top');
if(tt&&tt!==tbSized&&typeof ResizeObserver==='function'){
tbSized=tt;
if(!tbRo)tbRo=new ResizeObserver(function(){
if(!S.hudOn||tbWait)return;
tbWait=later(function(){tbWait=0;if(S.hudOn)placeHud();},60);
});
tbRo.observe(tt);
}
if(bar){var rb=bar.getBoundingClientRect();if(rb.width>0)left=Math.round(rb.left+2);if(S.drill&&rb.height>0)top=Math.round(rb.top);}

if(hd&&bar&& !(bar.getBoundingClientRect().width>0)&&document.documentElement.classList.contains('tc-garden')){
var rh=hd.getBoundingClientRect(),cs=window.getComputedStyle(hd);
left=Math.round(rh.left+(parseFloat(cs.paddingLeft)||8)+2);top=Math.round(rh.top+(parseFloat(cs.paddingTop)||6));
}
if(hd&& !hudObs&&typeof MutationObserver==='function'){
hudObs=new MutationObserver(function(){S.hudEl.classList.toggle('is-under',hd.classList.contains('is-cards')||hd.classList.contains('is-hidden'));});
hudObs.observe(hd,{attributes:true,attributeFilter:['class']});
}
}catch(e){}
var moved=S.hudEl.style.top!==top+'px'||S.hudEl.style.left!==left+'px';
S.hudEl.style.top=top+'px';
S.hudEl.style.left=left+'px';
pauseClear(left);
stripMark(true);

try{if(TC.UI&&typeof TC.UI.toastsMoved==='function')TC.UI.toastsMoved();}catch(e3){}

if(moved){try{if(TC.Game&&TC.Game.refreshSafeArea)TC.Game.refreshSafeArea();}catch(e2){}}
}



function pauseClear(left){
var pb=document.querySelector('.tc-play .hud-pause'),r=null;
try{r=pb&&pb.getClientRects().length?pb.getBoundingClientRect():null;}catch(e){r=null;}
var top=parseInt(S.hudEl.style.top,10)||0;


var tl=document.querySelector('.tc-play .hud-eyetile.is-on'),tr=null;
try{tr=tl&&tl.getClientRects().length?tl.getBoundingClientRect():null;}catch(e2){tr=null;}
if(tr&&tr.width>0&&tr.bottom>top&&tr.left>left+120&&(!r|| !(r.width>0)||tr.left<r.left))r=tr;
var by= !!(r&&r.width>0&&r.bottom>top&&r.left>left+120);
S.hudEl.classList.toggle('is-by-pause',by);
if(by)S.hudEl.style.setProperty('--md-hud-pause',Math.round(r.left-8-left)+'px');
else S.hudEl.style.removeProperty('--md-hud-pause');
}




function drillMark(on){
var play=document.querySelector('.tc-play');
if(play&&play.classList.contains('is-drill')!== !!on){play.classList.toggle('is-drill',!!on);S.drill= !!on;if(S.hudOn)later(placeHud,0);}
S.drill= !!on;
}
function stripMark(on){
var play=document.querySelector('.tc-play');
if(!play)return;
play.classList.toggle('has-md-strip',!!on);
if(!on){play.style.removeProperty('--md-ticker-top');return;}
try{
var tk=play.querySelector('.tc-ticker'),host=tk&&tk.offsetParent?tk.offsetParent.getBoundingClientRect():null;
var r=S.hudEl.getBoundingClientRect();
if(host&&r.height>0)play.style.setProperty('--md-ticker-top',Math.max(0,Math.round(r.bottom+4-host.top))+'px');
}catch(e){}
}
MU.flash=function(text){
if(!S.hudOn)return;
var t=S.hudEl.querySelector('.md-hud-best');
if(!t)return;
t.textContent=text;
t.classList.remove('is-flash');void t.offsetWidth;t.classList.add('is-flash');
};
var coachShown=false;
MU.coach=function(fb){
init();
if(!fb){if(coachShown){coachShown=false;S.coachEl.classList.remove('is-in');later(function(){if(!coachShown)S.coachEl.hidden=true;},200);}return;}
coachShown=true;
S.coachEl.innerHTML='';
var ok=fb.shotOk==='best'||fb.shotOk==='fine'||fb.shotOk==='leave_ok';
var rows=[
h('div','md-coach-top',null,[h('span','md-coach-pts num',{text:fb.points.toFixed(fb.points%1?1:0)}),h('span','md-coach-st',{text:stars(fb.stars)}),
fb.drill?h('span','md-coach-n num',{text:fb.drill.done+'/'+fb.drill.of}):h('span','md-coach-n num',{text:'BALL '+fb.n})]),
h('div','md-coach-r',null,[h('span','md-coach-k',{text:'THAT BALL'}),h('b',null,{text:fb.ideal.label})]),
h('div','md-coach-r'+(ok?' is-ok':' is-bad'),null,[h('span','md-coach-k',{text:'YOU'}),h('b',null,{text:fb.played?fb.played.label:'LEAVE'}),svg(ok?'check':'close','md-coach-mk')]),
fb.timing?h('div','md-coach-r md-coach-r--t md-t--'+fb.timing.grade,null,[h('span','md-coach-k',{text:'TIMING'}),h('b','num',{text:fb.timing.text})]):null,
fb.placement?h('div','md-coach-r',null,[h('span','md-coach-k',{text:'WHERE'}),h('b',null,{text:fb.placement.label+(fb.placement.runs?' · '+(fb.placement.boundary?(fb.placement.boundary===6?'SIX':'FOUR'):fb.placement.runs+(fb.placement.runs===1?' RUN':' RUNS')):'')+(fb.placement.target?' · TARGET':'')})]):null,
fb.lines&&fb.lines.length?h('p','md-coach-line',{text:fb.lines[0]}):null
];
append(S.coachEl,h('div','md-coach-card',null,rows));
S.coachEl.hidden=false;
S.coachEl.style.top=(S.hudOn?(parseInt(S.hudEl.style.top,10)||52)+(S.hudEl.offsetHeight||30)+6:60)+'px';
void S.coachEl.offsetWidth;
S.coachEl.classList.add('is-in');
};


MU.pop=function(o){
init();
var el=S.popEl;
window.clearTimeout(S.popT);
if(!o|| !S.hudOn){el.classList.remove('is-in');el.hidden=true;return;}
var r=S.hudEl.getBoundingClientRect(),lr=S.layer.getBoundingClientRect();
var land=(window.innerWidth||0)>(window.innerHeight||0);
el.style.left=Math.round((land?r.right+8:r.left)-lr.left)+'px';
el.style.top=Math.round((land?r.top:r.bottom+6)-lr.top)+'px';
el.className='md-pop md-pop--'+(o.tone||'lime');
el.innerHTML='';
append(el,h('div','md-pop-in',null,[h('b','num',{text:o.text||''}),o.sub?h('span',null,{text:o.sub}):null]));
el.hidden=false;
void el.offsetWidth;


if(land){
var pz=document.querySelector('.tc-play .hud-pause'),pr=pz?pz.getBoundingClientRect():null,sp=el.querySelector('.md-pop-in > span');
if(sp&&pr&&pr.width>0&&r.right+8+el.offsetWidth>pr.left-6)sp.parentNode.removeChild(sp);
}
el.classList.add('is-in');
S.popT=window.setTimeout(function(){el.classList.remove('is-in');S.popT=window.setTimeout(function(){el.hidden=true;},240);},o.ms||1700);
};


MU.toast=function(text){
init();
if(!text)return;
if(S.toastOn&&S.toastEl.textContent===String(text))return;
var tries=0;
var other=function(){
try{
if(TC.UI&&typeof TC.UI.toastBusy==='function'&&TC.UI.toastBusy())return true;
if(TC.ProUI&&typeof TC.ProUI.toastBusy==='function'&&TC.ProUI.toastBusy())return true;
}catch(e){}
return false;
};
var go=function(){
if(other()&&tries++ <12){S.toastWait=window.setTimeout(go,180);return;}

var foot=S.el&&S.el.querySelector('.panel-foot'),H=window.innerHeight||0;
var fr=foot&&foot.getClientRects().length?foot.getBoundingClientRect():null;
S.toastEl.style.bottom=fr&&fr.top>H*0.5?Math.round(H-fr.top+10)+'px':'';
S.toastAt=Date.now();
S.toastEl.textContent=String(text);
S.toastEl.classList.remove('is-in');void S.toastEl.offsetWidth;S.toastEl.classList.add('is-in');
S.toastOn=true;
window.clearTimeout(S.toastT);
S.toastT=window.setTimeout(function(){S.toastEl.classList.remove('is-in');S.toastOn=false;},2800);
};
window.clearTimeout(S.toastWait);
go();
};
MU.toastBusy=function(){return!!S.toastOn;};


var BO={on:false,els:null,state:{}};
function boBuild(){
var E=BO.els={};
S.boEl.innerHTML='';
E.board=h('div','md-bo-board');
E.title=h('div','md-bo-title');
E.flashEl=h('div','md-bo-flash',{'aria-live':'assertive'});
E.aimRead=h('div','md-bo-read num');
E.vars=h('div','md-vars md-vars--bo');
E.meter=h('div','md-meter md-meter--bo');
E.needle=h('i','md-meter-needle');
E.go=btn('btn-primary md-go md-bo-go',[h('span',null,{text:'RUN IN'})],function(){if(M())M().bowlout3d.runIn();},{primary:true});
E.tapZone=h('div','md-bo-tap',{role:'button','aria-label':'Let go'});
E.tapZone.addEventListener('pointerdown',function(ev){ev.preventDefault();if(M())M().bowlout3d.release();});
E.aimZone=h('div','md-bo-aimzone',{'aria-label':'Drag to aim'});
var dragging=false;
E.aimZone.addEventListener('pointerdown',function(ev){dragging=true;try{E.aimZone.setPointerCapture(ev.pointerId);}catch(e){}if(M())M().bowlout3d.pick(ev.clientX,ev.clientY);});
E.aimZone.addEventListener('pointermove',function(ev){if(dragging&&M())M().bowlout3d.pick(ev.clientX,ev.clientY);});
E.aimZone.addEventListener('pointerup',function(){dragging=false;});
E.aimZone.addEventListener('pointercancel',function(){dragging=false;});
E.skipZone=h('div','md-bo-skip',{'aria-label':'Skip'});
E.skipZone.addEventListener('pointerdown',function(ev){ev.preventDefault();if(M())M().bowlout3d.skip();});
E.quit=tap(h('button','btn btn-icon md-bo-quit',{type:'button','aria-label':'Quit the bowl-out'},svg('close')),function(){askQuit();},'ui_back');
E.hint=h('p','md-bo-hint',{text:'TAP ANYWHERE IN THE LIME GROOVE',hidden:''});
E.foot=h('div','md-bo-foot',null,[E.aimRead,E.vars,E.hint,E.meter,E.go]);
append(S.boEl,[E.skipZone,E.aimZone,E.tapZone,h('div','md-bo-top',null,[E.board,E.title]),E.flashEl,E.foot,E.quit]);
}


function boSide(t){
var wl=String(t||'').split(/\s+/).reduce(function(m,w){return Math.max(m,w.length);},0);
return h('span','md-bo-name',{text:t,style:'--wl:'+Math.max(4,wl)});
}
function boBoard(sc,names){
var E=BO.els;
if(!sc)return;
E.board.innerHTML='';
var n=sc.n||5;
append(E.board,[
h('div','md-bo-row'+(sc.first==='player'?' is-first':''),null,[boSide(names?names[0]:'YOU'),h('span','md-dots',null,dots(sc.player,n)),h('b','num',{text:String(sc.player.filter(Boolean).length)})]),
h('div','md-bo-row'+(sc.first==='ai'?' is-first':''),null,[boSide(names?names[1]:'THEM'),h('span','md-dots',null,dots(sc.ai,n)),h('b','num',{text:String(sc.ai.filter(Boolean).length)})])
]);
if(sc.sudden)E.board.appendChild(h('span','md-bo-sd',{text:'SUDDEN DEATH'}));
}
function boFlash(text,tone,sub){
var E=BO.els;
E.flashEl.innerHTML='';
append(E.flashEl,h('div','md-bo-flash-in md-bo-flash--'+(tone||'cream'),null,[h('b',null,{text:text}),sub?h('span',null,{text:sub}):null]));
E.flashEl.classList.remove('is-in');void E.flashEl.offsetWidth;E.flashEl.classList.add('is-in');
}
MU.bowlout=function(o){
init();
o=o||{};
if(o.on===false){BO.on=false;S.boEl.hidden=true;S.boEl.innerHTML='';BO.els=null;return;}
if(!BO.on|| !BO.els){BO.on=true;boBuild();S.boEl.hidden=false;}
var E=BO.els;
if(o.names)BO.names=o.names;
if(o.score)boBoard(o.score,BO.names);
var ph=o.phase;
if(!ph)return;
S.boEl.setAttribute('data-phase',ph);
if(ph==='aim'||ph==='ai'){
E.flashEl.classList.remove('is-in');
var bw=o.bowler||{};
E.title.innerHTML='';
append(E.title,[h('span','md-eyebrow',{text:(o.who==='player'?'YOUR BALL ':'THEIR BALL ')+o.n+(o.sudden?' · SUDDEN DEATH':'')}),
nameEl('b',null,upper(bw.short||bw.name||'')),h('span','md-bo-style',{text:styleText(bw)})]);
E.vars.innerHTML='';
if(o.who==='player'){
(o.variations||[]).forEach(function(v){
E.vars.appendChild(tap(h('button','md-var'+(v.id===(o.variation||'stock')?' is-on':''),{type:'button','data-id':v.id},v.name),function(){
if(M())M().bowlout3d.variation(v.id);
Array.prototype.forEach.call(E.vars.children,function(x){x.classList.toggle('is-on',x.getAttribute('data-id')===v.id);});
}));
});
}
E.meter.innerHTML='';
E.go.hidden=o.who!=='player';
E.aimRead.hidden=o.who!=='player';
E.aimZone.hidden=o.who!=='player';
E.tapZone.hidden=true;
if(E.hint)E.hint.hidden=true;
}else if(ph==='run'||ph==='airun'){
var mt=o.meter,z=mt?mt.zones:null;
E.meter.innerHTML='';
if(z)[['ok',z.ok],['good',z.good],['perfect',z.perfect],['effort',z.effort],['max',z.max],['over',z.over]].forEach(function(p){
E.meter.appendChild(h('span','md-mz md-mz--'+p[0],{style:'left:'+(p[1][0]/1.02*100).toFixed(2)+'%;width:'+((p[1][1]-p[1][0])/1.02*100).toFixed(2)+'%'}));
});
E.meter.appendChild(E.needle);
E.needle.style.transform='translateX(0%)';
E.go.hidden=true;E.aimZone.hidden=true;E.vars.innerHTML='';
E.tapZone.hidden=ph!=='run';
E.hint.hidden=ph!=='run';
E.meter.classList.remove('is-perfect');
}else if(ph==='released'){
E.tapZone.hidden=true;
E.hint.hidden=true;
var g=o.grade||{};
E.meter.classList.toggle('is-perfect',g.grade==='perfect');
boFlash(g.label||'RELEASED',g.grade==='perfect'?'lime':g.zone==='overstep'?'red':'cream');
}else if(ph==='ball'){
E.tapZone.hidden=true;
E.flashEl.classList.remove('is-in');
}else if(ph==='hit'){
boFlash(o.who==='player'?'HIT!':'THEY HIT',o.who==='player'?'lime':'red',o.who==='player'?'Off stump is cartwheeling.':'Straight on the stumps.');
}else if(ph==='miss'){
boFlash(o.who==='player'?o.why:'THEY MISSED',o.who==='player'?'red':'lime',o.by?'By '+o.by.toLowerCase()+'.':'');
}else if(ph==='done'){
E.go.hidden=true;E.aimZone.hidden=true;E.tapZone.hidden=true;E.vars.innerHTML='';
}
};
MU.bowloutAim=function(a){
if(!BO.els|| !a)return;
BO.els.aimRead.textContent=a.length+' · '+(a.onStumps?'ON THE STUMPS':a.lineX>0?'MISSING OFF':'MISSING LEG');
BO.els.aimRead.classList.toggle('is-on',!!a.onStumps);
};
MU.bowloutNeedle=function(u){if(BO.els)BO.els.needle.style.transform='translateX('+(clamp(u,0,1.02)/1.02*100).toFixed(2)+'%)';};


function qaMem(){var o={};return{getItem:function(k){return Object.prototype.hasOwnProperty.call(o,k)?o[k]:null;},setItem:function(k,v){o[k]=String(v);},removeItem:function(k){delete o[k];}};}
function dsmQa(name){
var m=M(),D=m.dsmash,S4=TC.Scenarios,arg=name.split(':')[1]||'';
closeConfirm();
m.useStorage(qaMem());
if(S4&&S4.useStorage)S4.useStorage(qaMem());
var dn=D.day(),now4=scnNow(),st=m.store().dsm;

[[1,1240,4,'bronze'],[2,0,0,''],[3,1960,6,'silver'],[5,860,3,'']].forEach(function(x){st.days[String(dn-x[0])]={s:x[1],x:x[2],l:88,m:x[3],b:'66\u20226\u2022\u2022 \u2022W6\u20224\u2022 6\u2022\u2022\u20226\u2022 \u2022\u2022',d:x[1]>0?1:0};});
st.top=arg==='best'?1240:2410;st.topDay=arg==='best'?dn-1:dn-9;
var mkCard=function(counted){
var ss=TC.Party.sixSmash.create({seed:D.seed(dn),difficultyId:'easy',kind:'balls'});
[[84,6],[91,6],[0,4],[77,6],[0,0],[88,6],[96,6],[0,0],[82,6]].forEach(function(x){TC.Party.sixSmash.record(ss,{boundary:x[1]||null,distance:x[0],played:true});});
var card=TC.Party.sixSmash.summary(ss);
card.board=[];card.boardMine=[];card.boardRank= -1;card.kind='balls';card.difficultyId='easy';card.pb=counted&&arg==='best';
if(counted&&card.medal)card.cab='qa-cab';
return{card:card,ss:ss};
};
if(name.indexOf('dsmash_hub')===0){
if(arg==='done'||arg==='best'){D.take(dn);var r0=mkCard(true);D.record(dn,r0.card,r0.ss.shots);}
else if(arg==='early')D.take(dn);
MU.openHub('title');
return true;
}
if(name.indexOf('dsmash_intro')===0){
if(arg==='practice'){D.take(dn);var r1=mkCard(true);D.record(dn,r1.card,r1.ss.shots);}
var card4=D.intro(dn);
card4.go=function(){};
show('intro',card4);
return true;
}
if(name.indexOf('dsmash_result')===0){
var counted=arg!=='practice'&&arg!=='early',r2=mkCard(counted),rec=null;
D.take(dn);
if(arg!=='early')rec=D.record(dn,counted?r2.card:mkCard(true).card,r2.ss.shots);
var T5=D.today();
show('smash_result',{card:r2.card,highlights:0,dsm:{day:dn,label:D.label(dn),counted:counted,rec:counted?rec:null,entry:D.entry(dn),best:T5.best,history:T5.history,share:D.shareText(dn)}});
return true;
}
if(name.indexOf('cab_week')===0){
var ids=S4.featured(now4),stars=[3,2,2];
if(arg!=='none')ids.forEach(function(id,i){if(arg!=='progress'||i===0)S4.record(id,{stars:stars[i],done:true,line:''},now4);});
m.cabinet.add('dsmash','silver','THE DAILY SMASH · '+D.label(dn-1));
if(!arg)m.week.check(now4);
MU.openHub('title');
cabinetSheet();
return true;
}
if(name.indexOf('scn_result:week')===0){
var sc=S4.get(S4.featured(now4)[0]),out=sc.kind==='bowl'?{done:true,conceded:4,took:1,balls:6,left:0,runs:4,lost:0}:{done:true,runs:25,left:1,lost:0,balls:5,need:0};
var vd=S4.verdict(sc,out,3),up=name==='scn_result:weekup';
show('scn_result',{scn:sc,card:S4.card(sc.id,now4),out:out,v:vd,rec:{newBest:true,best:vd.stars,prev:0,stars:vd.stars},share:S4.shareText(sc,vd,out,now4),next:null,
week:{medal:up?'gold':'silver',prev:up?'silver':null,fresh: !up,up:up,stars:up?9:7,max:9,label:S4.weekLabel(now4)}});
return true;
}
return false;
}

MU.debugShow=function(name){
var m=M();
if(!m)return false;
if(name.indexOf('setup:')===0){show('setup',{id:name.slice(6)});return true;}
if(XS[name]){show(name,XS[name]());return true;}
if(/^qm_/.test(name))return qmQa(name);
if(name==='intro'){show('intro',{mode:'sixsmash',eyebrow:'QUICK MODES · HARD',title:'SIX SMASH',big:'20 BALLS',lines:['Only sixes count: the metres it carried\u00a0×\u00a0your streak.','A MONSTER (90 m+) earns a bonus ball.'],medals:m.smash.cuts('balls','normal'),best:1520,cta:'SMASH IT',go:function(){}});return true;}
if(name==='reveal'){show('reveal',{title:'SUPER OVER',team:'Constabulary',balls:[{runs:1,text:'1'},{runs:4,text:'4'},{runs:0,out:true,text:'W'},{runs:6,text:'6'},{runs:0,text:'\u2022'},{runs:2,text:'2'}],runs:13,wickets:1,tone:'set',after:'You need 14 off 6 balls.',cta:'CHASE 14',go:function(){}});return true;}
if(name==='smash_result'){
var ss=TC.Party.sixSmash.create({seed:3});
[[84,6],[91,6],[0,4],[77,6],[88,6],[96,6]].forEach(function(x){TC.Party.sixSmash.record(ss,{boundary:x[1],distance:x[0]});});
var card=TC.Party.sixSmash.summary(ss);
card.board=[{d:104,at:'2026-10-02',t:'WESTVILLE'},{d:96,at:'2026-10-02'},{d:91,at:'2026-10-01'}];
card.boardRank=1;card.pb=true;card.kind='balls';card.difficultyId='normal';
if(card.medal)card.cab='qa-cab';
show('smash_result',{card:card,highlights:0});
return true;
}



if(/^(dsmash_|cab_week)/.test(name)|| /^scn_result:week/.test(name))return dsmQa(name);


if(/^(season_|cab_season)/.test(name)|| /^scn_result:season/.test(name))return!!(TC.SeasonsUI&&TC.SeasonsUI._qa&&TC.SeasonsUI._qa(name)==='ok');



if(name==='super_result'){
show('super_result',{result:{winner:'player',text:'Westville win the second Super Over by 2 runs.'},
so:{team:{short:'Westville'},opp:{short:'Constabulary'},rounds:[{first:'ai',ai:{runs:11,wickets:1},player:{runs:11,wickets:2}},{first:'player',player:{runs:14,wickets:0},ai:{runs:12,wickets:1}}]},
chips:{0:{ai:['1','4','W','2','4','\u2022'],player:['2','\u2022','6','W','1','2']},1:{player:['4','1','6','\u2022','2','1'],ai:['\u2022','6','1','W','4','1']}},
rec:{tags:[{t:'FIRST WIN',k:'lime'},{t:'2 IN A ROW',k:'lime'},{t:'PERSONAL BEST',k:'lime'},{t:'NEEDED 2 SUPER OVERS',k:'amber'}],hook:'Win the next one for 3 in a row.',
mission:'MISSION DONE: Win a Super Over (+40 coins)',share:{text:'MATCHDAY CRICKET SUPER OVER\nWESTVILLE 14/0 v CONSTABULARY 12/1\nI won it. Beat that.',title:'Matchday Cricket'}}});
return true;
}
if(name==='bowlout_result'){
show('bowlout_result',{result:{winner:'player',text:'Westville win the bowl-out 4-3 in sudden death.',sudden:true},score:{player:4,ai:3,playerBalls:6},
setup:{team:'WST',opponent:'SCX'},log:[{who:'player',hit:true,grade:'PERFECT'},{who:'ai',hit:true},{who:'player',hit:false,miss:'wide_off',margin: -0.12},{who:'ai',hit:false,miss:'over'},
{who:'player',hit:true,grade:'GOOD'},{who:'ai',hit:true}],
rec:{tags:[{t:'PERSONAL BEST 4 OF 6',k:'lime'},{t:'2 IN A ROW',k:''},{t:'1 PERFECT RELEASE',k:'amber'}],hook:'Win again for 3 in a row.',mission:'MISSION DONE: Win a Bowl-Out (+40 coins)',perfects:1,
share:{text:'MATCHDAY CRICKET BOWL-OUT\nWST 4 v SCX 3\n4 OF 6 HIT, 1 PERFECT.',title:'Matchday Cricket'}}});
return true;
}
if(name==='nets_result'){
show('nets_result',{res:{drill:null,newBest:false,summary:{grade:'B+',balls:24,points:166,max:240,perfectPct:38,shotPct:71,runs:41,sixes:3,outs:1,bestStreak:7,
byShot:{drive:{n:9,points:74},pull:{n:6,points:41},'cut^':{n:4,points:22},leave:{n:5,points:29}},tips:['Late on the short ones: get back and across sooner.','The drive is your friend. Keep the head over it.']}}});
return true;
}
if(name==='catch_result'){
var CNq=TC.CatchNets,cnNs=CNq.create({}),cnQs=[['perfect',0],['good',-40],['good',30],['early',-260],['perfect',0],['good',20],['wrong_way',null],['missed',null],['rope',null],['good',10]];
cnQs.forEach(function(q,i){CNq.score(cnNs,{caught:q[0]==='perfect'||q[0]==='good',quality:q[0],deltaMs:q[1],windowMs:120,kind:CNq.LADDER[i].kind,rope:q[0]==='rope',
stay:q[0]==='rope'?{zone:[0.36,0.62],plantS:null}:null});});
show('catch_result',{res:{drill:CNq.drillResult(cnNs),summary:CNq.summary(cnNs),log:cnNs.log,newBest:true}});
return true;
}
if(name==='practise_result'){
show('practise_result',{verdict:{big:'2 OF 3 MIDDLED',line:'Nearly there. One more look?'},log:['edged','middled','middled'],
ball:{text:'FAST · 143 KM/H · GOOD LENGTH · OUTSIDE OFF · SWINGS AWAY'},why:'Far too early on a good-length ball well outside off: top-edged to deep midwicket.',
again:function(){MU.toast('Again.');},back:function(){goHub();}});
return true;
}


if(name.indexOf('pnp_')===0){
var arg6=name.split(':')[1]||'',P6=m.pnp,C6=P6.COLOURS;
var qaPeople=['Josue','Sam','Alex','Thandi','Max','Kim','Ray','Jo'];
var tourOf=function(n,kind,played){
var T=P6.tour.create({players:qaPeople.slice(0,n).map(function(x,i){return{id:'qa'+i,name:x,col:C6[i]};}),kind:kind,overs:1},41);
for(var g=0;g<played;g++){
var nx=P6.tour.next(T);
if(!nx)break;
var pp=P6.begin(P6.tour.matchSetup(T,nx.fi),100+g);
pp.innings=[{bat:0,runs:14+(g*5)%9,wickets:1,balls:6,fours:1,sixes:1},{bat:1,runs:9+(g*7)%11,wickets:2,balls:6,fours:1,sixes:0}];
var a6=pp.innings[0].runs,b6=pp.innings[1].runs,w6=a6>b6?0:b6>a6?1:0;
if(a6===b6)pp.innings[1].runs-=1;
pp.result={winner:w6,text:upper(pp.names[w6])+' WINS BY '+(w6===0?(a6-pp.innings[1].runs)+' RUNS':'1 WICKET'),lines:pp.innings};
P6.tour.record(T,nx.fi,pp);
}
return T;
};
if(name.indexOf('pnp_result')===0){
var ppR={names:['Josue','Sam'],cols:[C6[0],C6[1]],seed:7,ids:null,result:{winner:arg6==='tie'?null:0,text:arg6==='tie'?'TIED. REMATCH, OBVIOUSLY.':'JOSUE WINS BY 6 RUNS'},
innings:[{bat:0,runs:38,wickets:1,balls:12,fours:3,sixes:2},{bat:1,runs:arg6==='tie'?38:32,wickets:2,balls:12,fours:4,sixes:1}]};
if(!arg6||arg6==='tie'){
show('pnp_result',{pp:ppR,h2h:{a:8,b:4,t:1,n:13,text:'JOSUE LEADS SAM 8-4'},
frame:{tags:[{t:'JOSUE 3 IN A ROW',k:'amber'},{t:'HIGHEST SCORE AT 2 OVERS: 38',k:'lime'}],hook:arg6==='tie'?'Tied. Settle it: the other one bats first.':'REMATCH: SAM bats first this time.',
share:{text:'MATCHDAY CRICKET PASS & PLAY\nJOSUE 38/1 v SAM 32/2\nJosue wins by 6 runs. JOSUE LEADS SAM 8-4.\nPass the phone. Beat that.',title:'Matchday Cricket'}}});
return true;
}
var T6=tourOf(arg6==='ko'?6:5,arg6==='ko'?'ko':'rr',arg6==='champ'?99:3),v6=P6.tour.view(T6);
ppR.tour={id:T6.id,fi:2,label:arg6==='champ'?(T6.kind==='ko'?'THE FINAL':'MATCH 10'):'MATCH 3'};
show('pnp_result',{pp:ppR,tour:v6,rec:{done:v6.done}});
return true;
}
if(name.indexOf('pnp_tour')===0){
var T7=tourOf(arg6==='big'?8:arg6==='ko'?6:5,arg6==='ko'?'ko':'rr',arg6==='done'?99:arg6==='ko'?3:4);
show('pnp_tour',{T:T7,view:P6.tour.view(T7)});
return true;
}
if(name.indexOf('pnp_setup')===0){

var mem6={};
m.useStorage({getItem:function(k){return k in mem6?mem6[k]:null;},setItem:function(k,v){mem6[k]=String(v);},removeItem:function(k){delete mem6[k];}});
if(arg6!=='new'){
var fs6=qaPeople.slice(0,5).map(function(x){return P6.friends.add(x);});
for(var k6=0;k6<11;k6++)P6.recordH2H(fs6[0].id,fs6[1].id,k6%3===2?fs6[1].id:fs6[0].id);
P6.rememberGroup([fs6[0].id,fs6[1].id,fs6[2].id],'rr',1);
P6.rememberGroup([fs6[0].id,fs6[1].id],'h2h',2);
m.remember('pnp',U.shallowMerge({},m.setup('pnp'),{players:[fs6[0],fs6[1]].map(function(f){return{id:f.id,name:f.name,col:f.col};})}));
}
show('setup',{id:'pnp'});
return true;
}
}
if(name==='pass'||name==='pass:bat'||name==='pass:t20'){

var nop=function(){};
show('pass',name==='pass'?{name:'Josue',role:'BOWL',other:'Sam',col:'#C8F03C',otherCol:'#FF5A66',score:'23/1',overs:'2.0',need:18,go:nop,stop:nop}
:name==='pass:t20'?{name:'Josue',role:'BOWL',other:'Sam',col:'#C8F03C',otherCol:'#FF5A66',score:'154/7',overs:'17.0',of:20,need:21,chase:'NEED 21 OFF 18',go:nop,stop:nop}
:{name:'Sam',role:'BAT',other:'Josue',col:'#FF5A66',otherCol:'#C8F03C',go:nop,stop:nop});
return true;
}
if(name==='custom_result'){
var cc=m.custom.config(m.setup('custom'),5),mn={runs:61,wickets:3,balls:30};
show('custom_result',{cfg:cc,mine:mn,reply:m.custom.reply(U.shallowMerge({},cc,{teamName:'Westville',oppName:'Constabulary'}),mn,5),team:'Westville',opp:'Constabulary',
toss:{mine:true,decision:'bat',batFirst:true}});
return true;
}

if(name==='bb_break'){
show('bb_break',{team:'Westville',opp:'Constabulary',overs:2,mine:{runs:15,wickets:1,balls:12},need:16,ballsLeft:12,
top:'Top score: PETTIGREW 13* (8)',keep:'Bowl them out or keep them to 15 or fewer.',go:function(){}});
return true;
}
if(name==='bb_result'||name==='bb_result:tie'){
var tie7=name==='bb_result:tie';
show('bb_result',{won:true,lost:false,tied:false,so:tie7,text:tie7?'TIED. WESTVILLE WON THE SUPER OVER':'WON BY 9 RUNS',line:'Top score: OAKES 17* (9). Best bowling: BRAMBLE 2/6.',
team:'Westville',opp:'Constabulary',overs:2,wickets:3,mine:{runs:24,wickets:1,balls:12},theirs:tie7?{runs:24,wickets:2,balls:12,allOut:false}:{runs:15,wickets:3,balls:11,allOut:true},
rec:{tags:tie7?[{t:'2 IN A ROW',k:'lime'}]:[{t:'FIRST WIN',k:'lime'},{t:'BOWLED THEM OUT',k:'lime'}],hook:'Win the next one for 2 in a row.',mission:tie7?'':'MISSION DONE: Win a Quick Match (+40 coins)',
share:{text:'MATCHDAY CRICKET BAT AND BOWL\nWESTVILLE 24/1 v CONSTABULARY 15/3\nWon by 9 runs.',title:'Matchday Cricket'}},
card:function(){return false;},

fours:2,sixes:1,timing:{kicker:'YOUR TIMING',text:'GOOD OR PERFECT: 8 OUT OF 10 · USUALLY A TOUCH EARLY',perfectPct:42,offer:null,n:12},
__ach:tie7?[]:[{id:'tonk',name:'Middle!'},{id:'off_the_mark',name:'Off the mark'}],
next:{sub:'V DOCKLANDS',go:function(){}},
again:function(){},menu:function(){}});
return true;
}
if(name==='planner'){show('planner',{bowler:m.pnp.bowlerOf({name:'Kagiso Rapid',short:'RAPID',bowl:'fast'}),n:6,name:'Josue',batter:'Sam',rng:Math.random,add:function(){},done:function(){}});return true;}



if(name==='cup_race'||name==='cup_roll'||name==='cup_past'){
if(m.cupInProgress&&m.cupInProgress())return false;
var wc2=m.cup.create({format:'T20',nation:'NAM',overs:5,shape:'short',difficultyId:'normal'},11);
if(name==='cup_race'){
for(var g2=0;g2<2;g2++){var n2=m.cup.next(wc2);if(!n2)break;m.cup.record(wc2,{runs:70+g2*9,wickets:2,balls:30});}
var nx2=m.cup.next(wc2);
show('cup_hub',{view:m.cup.view(wc2),next:nx2,play:function(){}});
m.cup.clear();
return true;
}
var S2=m.store(),keep=JSON.stringify(S2.cup);
[['T20','NAM','short',11],['ODI','ENG','short',12],['T20','IND','full',13]].forEach(function(c){
var w3=m.cup.create({format:c[0],nation:c[1],overs:c[0]==='ODI'?10:5,shape:c[2],difficultyId:'normal'},c[3]);
for(var g3=0;g3<20;g3++){if(!m.cup.next(w3))break;m.cup.record(w3,{runs:55+g3*6,wickets:3,balls:30});}
m.cup.finish(w3);
});
var hist2=S2.cup.history.slice();
S2.cup=JSON.parse(keep);
if(name==='cup_past'){show('cup_past',{entry:hist2[0],n:3});return true;}
S2.cup.history=hist2.concat(S2.cup.history).slice(0,40);
show('setup',{id:'worldcup'});
S2.cup=JSON.parse(keep);
var b2=document.querySelector('.md-rh');
if(b2)b2.scrollIntoView({block:'center'});
return true;
}

if(name==='cup_leaders'){
if(m.cupInProgress&&m.cupInProgress())return false;
var wc4=m.cup.create({format:'T20',nation:'NAM',overs:5,shape:'short',difficultyId:'normal'},7),RD=TC.RealData;
for(var g4=0;g4<2;g4++){
var n4=m.cup.next(wc4);if(!n4)break;
var mine4=(RD&&RD.squad?RD.squad('NAM','T20'):[])||[],opp4=(RD&&RD.squad?RD.squad(n4.opp.code,'T20'):[])||[];
var bat4=mine4.slice(0,5).map(function(pl,i){return{name:pl.name,short:pl.short,player:pl,runs:[34,21,9,15,4][i]+g4*(7-i),balls:[22,18,8,11,5][i],out:i!==1};});
var bowl4=opp4.slice(6,9).map(function(pl,i){return{name:pl.name,short:pl.short,player:pl,wickets:[2,1,1][i]+(g4&& !i?1:0),runs:[18,24,15][i],balls:12};});
m.cup.record(wc4,{runs:83+g4*9,wickets:4,balls:30,batters:bat4,bowlers:bowl4,bowlingTeam:{id:n4.opp.code}});
}
show('cup_hub',{view:m.cup.view(wc4),next:m.cup.next(wc4),play:function(){}});
m.cup.clear();
return true;
}
if(name==='cup_hub'||name==='cup_hub:so'||name==='cup_end'||name==='cup_post'){
var wc=m.cup.create({format:'T20',nation:'NAM',overs:5,shape:'short',difficultyId:'normal'},7);
var nx=m.cup.next(wc);
if(name==='cup_hub'){show('cup_hub',{view:m.cup.view(wc),next:nx,play:function(){}});return true;}
if(name==='cup_hub:so'){
nx.soDue={playerFirst: !!nx.aiInnings,mine:{runs:41,wickets:3,balls:30},ai:{runs:41,wickets:5,balls:30}};
show('cup_hub',{view:m.cup.view(wc),next:nx,play:function(){}});return true;
}
var r=m.cup.record(wc,nx.aiInnings?{runs:nx.aiInnings.runs+4,wickets:3,balls:28}:{runs:61,wickets:2,balls:30});

if(name==='cup_post'){var nx2=m.cup.next(wc),cms='MISSION DONE: Win a World Cup match (+40 coins)';
show('cup_post',{rec:m._cupPostRec?m._cupPostRec(r,m.cup.view(wc),nx2,cms,wc):{tags:[],hook:'',mission:cms},result:r,match:nx,view:m.cup.view(wc),innings:{runs:61,wickets:2,balls:30,overs:'5.0'},go:function(){}});return true;}
wc.champion='NAM';wc.stage='done';
show('cup_end',{summary:TC.Party.worldCup.summary(wc),view:m.cup.view(wc),champion:true,trophy:'bats',title:'T20 WORLD CUP',nation:'NAM',nationName:'Namibia',
frame:{tags:[{t:'FIRST TITLE',k:'lime'}],hook:'Another cup means a new draw.',share:{text:'MATCHDAY CRICKET T20 WORLD CUP\nNAMIBIA: CHAMPIONS. Won 6, lost 0.\nBeat that.',title:'Matchday Cricket'}}});
m.cup.clear();
return true;
}
if(name==='coach'){
MU.hud({title:'THE COVER DRIVE',titleOpt:true,items:[{k:'POINTS',v:'34',big:true},{k:'BALL',v:'5/12'},{k:'PERFECT',v:'40%'}]});
MU.coach({n:5,ideal:{label:'OFF'},played:{label:'OFF'},shotOk:'best',timing:{grade:'good',text:'GOOD · A TOUCH LATE'},placement:{label:'COVER',runs:2,target:true},points:7.5,stars:2,lines:['A touch late: pick it up sooner.'],drill:{done:5,of:12}});
return true;
}
if(name==='smash_hud'){MU.hud({title:'SIX SMASH',titleOpt:true,items:[{k:'SCORE',v:'1,240',big:true},{k:'BALLS',v:'12'},{k:'NEXT SIX',v:'×2',hot:true}],best:'LONGEST 96 M'});return true;}

var S3=TC.Scenarios;
if(S3&&name.indexOf('scn_intro')===0){show('scn_intro',{card:S3.card(name.split(':')[1]||'death-24',scnNow()),go:function(){}});return true;}
if(S3&&name.indexOf('scn_result')===0){
var rid=name.split(':')[1]||'death-24',sc=S3.get(rid)||S3.get('death-24');
var out=sc.kind==='bowl'?{done:true,conceded:4,took:1,balls:6,left:0,runs:4,lost:0}:{done:true,runs:25,left:1,lost:0,balls:5,need:0};
var vd=S3.verdict(sc,out,3);
show('scn_result',{scn:sc,card:S3.card(sc.id,scnNow()),out:out,v:vd,rec:{newBest:true,best:vd.stars,prev:0,stars:vd.stars},
share:S3.shareText(sc,vd,out,scnNow()),next:{id:'no-11',title:S3.get('no-11').title},cab:vd.stars>0?'qa-cab':null});
return true;
}
if(name==='scn_hud'){MU.hud({title:'24 OFF 6',items:[{k:'NEED',v:'24',big:true},{k:'BALLS',v:'6'}],best:'\u2605 SCORE 12 OR MORE'});return true;}


var K3=S3&&S3.code;
if(S3&&S3.daily&&K3&&(name.indexOf('daily_')===0||name.indexOf('code_')===0||name==='last_result'||name.indexOf('code')===0)){
var arg=name.split(':').slice(1).join(':'),now3=scnNow(),dn3=S3.daily.day(now3);
var outOf=function(sc){
var at=sc.at||{},B=sc.overs*6-(at.balls|0),g=sc.goal.type;
if(g==='chase')return{done:true,runs:sc.target-at.runs+1,left:1,lost:1,balls:B-1,need:0};
if(g==='survive')return{done:true,runs:14,balls:B,lost:0,left:0};
if(g==='score')return{done:true,runs:sc.goal.runs+4,balls:B,lost:1,left:0};
return{done:true,conceded:Math.max(0,sc.target-at.runs-4),took:1,balls:6,left:0,runs:3,lost:0};
};
var chalOf=function(sc,out,vd,code){return{code:code,shown:K3.format(code),text:K3.text({code:code,scn:sc,out:out,v:vd})};};
if(name.indexOf('daily_')===0){
if(arg)for(var k3=0;k3<14;k3++)if(S3.daily.scenario(dn3+k3).goal.type===arg){dn3+=k3;break;}
var dsc=S3.daily.scenario(dn3),dcard=S3.card(dsc.id,now3),mock=[{s:2},null,{s:3},{s:1},{s:0},{s:2},{s:3}];
var hist=S3.daily.history(now3,7).map(function(x,i){x.e=mock[i];return x;});
var dv0={day:dn3,label:S3.daily.label(dn3),today:true,entry:{s:2,r:0},streak:4,top:6,history:hist,rec:{first:false,newBest:true,best:{s:3},streak:4}};

if(name.indexOf('daily_intro')===0){show('scn_intro',{card:dcard,go:function(){},daily:dv0,career:arg==='career'});return true;}
var dout=outOf(dsc),dvd=S3.verdict(dsc,dout,3),dsco=K3.score(dsc,dout,dvd);
show('scn_result',{scn:dsc,card:dcard,out:dout,v:dvd,rec:null,daily:dv0,home:true,career:arg==='career',
challenge:chalOf(dsc,dout,dvd,K3.make({kind:'daily',day:dn3,stars:dsco.stars,r:dsco.r}))});
return true;
}
if(name==='code'||name.indexOf('code:')===0){show('code',{text:arg});return true;}
if(name==='last_result'||arg==='last'){
var lr={won:true,tied:false,runs:16,need:15,ballsLeft:1,stars:2,text:'Done with 1 ball to spare.',level:2,nextLevel:3,nextNeed:20,cab:'qa-cab',best:3,prevBest:2,newBest:true};
var lcode=K3.make({kind:'last',need:15,diff:'normal',team:'WST',opp:'SCX',venue:'grand',seed:7,r:16});
var lch={code:lcode,shown:K3.format(lcode),text:K3.text({code:lcode,last:{runs:16,balls:5,need:15,stars:2,level:3}})};
var lc=m.code.read(K3.make({kind:'last',need:15,diff:'normal',team:'WST',opp:'SCX',venue:'grand',seed:7,r:17}));
if(name==='code_intro:last'){
var lo3=TC.Party.lastOver.create({seed:S3.seedOf('last',lc.seed),difficultyId:lc.diff,need:lc.need,team:lc.team,opp:lc.opp});
show('intro',{mode:'lastover',eyebrow:'A FRIEND\'S CODE · HARD',title:'LAST OVER TO WIN',big:lo3.need+' OFF 6',sub:'2 WICKETS LEFT',lines:[lo3.scenario.text],
beat:{stars:lc.theirs.stars,words:lc.view.words},gate:lc.view.gate,codeText:lc.code,cta:'TAKE GUARD',go:function(){}});
return true;
}
var lvs=name==='last_result'?null:{theirs:lc.theirs,mine:K3.lastScore(lr),cmp:K3.compare(K3.lastScore(lr),lc.theirs),tw:lc.view.words,mw:K3.words(lc,K3.lastScore(lr))};
show('last_result',{result:name==='last_result'?lr:U.shallowMerge({},lr,{level:0,nextLevel:0}),setup:{},need:15,chips:['1','4','\u2022','6','4'],
vs:lvs,code:lvs?lc.view:null,challenge:lch});
return true;
}

var cid=arg==='daily'?S3.daily.id(dn3):arg&&S3.get(arg)?arg:'death-24',csc=S3.get(cid),ccard=S3.card(cid,now3),cout=outOf(csc),cvd=S3.verdict(csc,cout,3);
var theirs={stars:Math.max(0,cvd.stars-1),r:Math.max(0,K3.score(csc,cout,cvd).r-1)};
var ccode=arg==='daily'?K3.make({kind:'daily',day:dn3,stars:theirs.stars,r:theirs.r}):K3.make({kind:'scn',id:cid,seed:77,stars:theirs.stars,r:theirs.r});
var cr=m.code.read(ccode);
if(name.indexOf('code_intro')===0){show('scn_intro',{card:ccard,go:function(){},code:cr.view});return true;}
var cmine=K3.score(csc,cout,cvd);
show('scn_result',{scn:csc,card:ccard,out:cout,v:cvd,rec:{newBest:false,best:cvd.stars,prev:cvd.stars,stars:cvd.stars},home:true,code:cr.view,
vs:{theirs:cr.theirs,mine:cmine,cmp:K3.compare(cmine,cr.theirs),tw:cr.view.words,mw:K3.words(csc,cmine)},
challenge:chalOf(csc,cout,cvd,arg==='daily'?K3.make({kind:'daily',day:dn3,stars:cmine.stars,r:cmine.r}):K3.make({kind:'scn',id:cid,seed:77,stars:cmine.stars,r:cmine.r}))});
return true;
}
show(name,{});
return true;
};






var WARM={done:false,tries:0,cards:0};
function idleDo(fn){
if(typeof window.requestIdleCallback==='function')window.requestIdleCallback(fn,{timeout:3000});
else window.setTimeout(fn,60);
}
function onTitleIdle(){
try{return!!(TC.UI&&TC.UI.currentScreen&&TC.UI.currentScreen()==='title'&& !S.screen&& !(TC.Game&&TC.Game.inMatch&&TC.Game.inMatch()));}catch(e){return false;}
}
function warmHub(){
if(WARM.done||WARM.tries>=24)return;
WARM.tries++;
if(!onTitleIdle()){window.setTimeout(warmHub,5000);return;}
var S0=SCN();
if(!S0||typeof S0.card!=='function'){WARM.done=true;return;}
var ids=[];
try{
var now=scnNow();
if(S0.daily&&S0.daily.today)ids.push(S0.daily.today(now).id);
if(S0.weekStars)ids=ids.concat(S0.weekStars(now).ids||[]);
}catch(e){ids=[];}
WARM.done=true;
var next=function(){
if(!ids.length)return;

if(!onTitleIdle())return;
var id=ids.shift();
try{if(S0.card(id,scnNow()))WARM.cards++;}catch(e){}
idleDo(next);
};
idleDo(next);
}
window.setTimeout(warmHub,4000);
MU.warmState=function(){return{done:WARM.done,tries:WARM.tries,cards:WARM.cards};};




var HUB_ROWS=[];

MU.addSetup=function(id,fn){if(typeof fn==='function')SETUPS[id]=fn;};
MU.addHubRow=function(fn){if(typeof fn==='function'&&HUB_ROWS.indexOf(fn)<0)HUB_ROWS.push(fn);};
function hubRows(){var out=[];HUB_ROWS.forEach(function(fn){var el=null;try{el=fn();}catch(e){warn(e);el=null;}if(el)out.push(el);});return out;}
MU.kit={h:h,append:append,tap:tap,btn:btn,svg:svg,flag:flag,panel:panel,section:section,seg:seg,chips:chips,startBtn:startBtn,statGrid:statGrid,
diffSection:diffSection,recEls:recEls,recShareBtn:recShareBtn,resultFoot:resultFoot,raceEl:raceEl,nameEl:nameEl,fitName:fitName,glued:glued,
marks:marks,keepNums:keepNums,confirmBox:confirmBox,goHub:goHub,medalEl:medalEl,cabinetSheet:function(){cabinetSheet();},qaMem:qaMem,scnNow:scnNow,scnOpen:scnOpen,hlBtn:hlBtn,upper:upper,later:later,achInto:achInto,
setNav:function(dir){S.navDir=dir;},venueName:function(id){var m=M();return upper(((m&&m.custom&&m.custom.venue(id))||{}).name||'');}};
})(window.TC=window.TC||{});
