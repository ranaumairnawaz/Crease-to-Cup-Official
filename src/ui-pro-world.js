




































(function(TC){
'use strict';
var PUI=TC.ProUI;
if(!PUI|| !PUI.kit||typeof PUI.define!=='function')return;
var K=PUI.kit,h=K.h,append=K.append,icon=K.icon,btn=K.btn,tap=K.tap,label=K.label,upper=K.upper,str=K.str;


var num=K.num,isNum=K.isNum,arr=K.arr,clamp=K.clamp,fmtInt=K.fmtInt,plural=K.plural;
var WU={};


var SK=' fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"';
K.ICONS.armband=K.svg('<path d="M3 8.5c6-2 12-2 18 0v7c-6-2-12-2-18 0z"'+SK+' stroke-width="2.2"/><path d="M13.6 9.4a3.2 3.2 0 1 0 0 5.2"'+SK+' stroke-width="2.4"/>');
K.ICONS.feed=K.svg('<path d="M4 5h16v10H10l-5 4v-4H4z"'+SK+' stroke-width="2.2"/><path d="M8 9h8M8 12h5"'+SK+' stroke-width="2"/>');
K.ICONS.search=K.svg('<circle cx="10.5" cy="10.5" r="6"'+SK+' stroke-width="2.4"/><path d="M15 15l5 5"'+SK+' stroke-width="2.6"/>');
K.ICONS.compare=K.svg('<path d="M5 20V9M10 20V4M14 20v-8M19 20V7"'+SK+' stroke-width="2.6"/>');
K.ICONS.save=K.svg('<path d="M4 4h12l4 4v12H4z"'+SK+' stroke-width="2.2"/><path d="M8 4v5h7V4M8 20v-6h8v6"'+SK+' stroke-width="2"/>');
K.ICONS.restore=K.svg('<path d="M4 12a8 8 0 1 0 2.4-5.7"'+SK+' stroke-width="2.4"/><path d="M4 4v4.5h4.5"'+SK+' stroke-width="2.4"/><path d="M12 8v4l3 2"'+SK+' stroke-width="2.2"/>');
K.ICONS.trash=K.svg('<path d="M5 7h14M10 4h4M7 7l1 13h8l1-13"'+SK+' stroke-width="2.2"/>');
K.ICONS.heart=K.svg('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>');
K.ICONS.repost=K.svg('<path d="M6 9l3-3 3 3M9 6v9h7M18 15l-3 3-3-3M15 18V9H8"'+SK+' stroke-width="2"/>');
K.ICONS.tick=K.svg('<circle cx="12" cy="12" r="9"/><path d="M8 12.4l2.7 2.6L16.4 9" fill="none" stroke="#0E1210" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>');
K.ICONS.bracket=K.svg('<path d="M3 5h5v6h4M3 19h5v-6M12 12h4v-7h5M16 12v7h5"'+SK+' stroke-width="2.2"/>');
K.ICONS.cupicon=K.svg('<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"'+SK+' stroke-width="2"/><path d="M10 14h4v3h3v3H7v-3h3z"/>');


function Pro(){return TC.Pro||null;}
function Tr(){var T=TC.Tourney;return T&&typeof T.view==='function'?T:null;}
function Wd(){var W=TC.World;return W&&typeof W.isActive==='function'&&W.isActive()?W:null;}
function Cp(){return TC.ProCaptain||null;}
function Fd(){return TC.ProFeed||null;}
function S(){return K.state();}
function ui(name,init){var st=S();return st.ui[name]||(st.ui[name]=init||{});}
function call(obj,fn,args,d){
if(!obj||typeof obj[fn]!=='function')return d;
try{return obj[fn].apply(obj,args||[]);}catch(e){if(window.console)console.warn('[TC.ProWorldUI] '+fn,e);return d;}
}

function natName(code){var n=code?K.nationOf(String(code).replace(/^(nat|u19):/,'')):null;return n?n.name:str(code);}
function codeOf(ref){return String(ref||'').replace(/^(natA?|u19):/,'');}

function flagEl(code,cls){return code?K.flag(/^(natA?|u19):[A-Z]{3}$/.test(String(code))?String(code):codeOf(code),'pw-flag '+(cls||'')):h('span','pw-flag pw-flag--none '+(cls||''));}


function Bk(){var B=TC.ProBook;return B&&typeof B.history==='function'?B:null;}
function natOrNull(code){return/^[A-Z]{3}$/.test(String(code||''))?code:null;}
function sideEl(ref,cls){
if(!ref|| /^(natA?|u19):/.test(String(ref))|| /^[A-Z]{3}$/.test(String(ref)))return flagEl(ref,cls);
var info=call(Pro(),'teamInfo',[String(ref)],null);
return info?K.crest(info,'pw-crest '+(cls||''),info.level):h('span','pw-flag pw-flag--none '+(cls||''));
}
function plainText(s){return str(s).replace(/\s+/g,' ').trim();}

function ago(ms){return agoText(ms).replace(/ /g,'\u00a0');}
function agoText(ms){
if(!isNum(ms)||ms<=0)return'NEVER';
var d=(Date.now()-ms)/1000;
if(d<90)return'JUST NOW';
if(d<3600)return Math.round(d/60)+' MIN AGO';
if(d<86400)return Math.round(d/3600)+' HOURS AGO';
var days=Math.round(d/86400);
return days===1?'YESTERDAY':days+' DAYS AGO';
}

function doAct(name,args,fallback){
K.act(name,args,function(){if(fallback)fallback();K.refresh();});
}


var METAL={gold:['#FFF1B0','#F2C230','#B07A0E'],silver:['#FFFFFF','#CBD2DA','#7D8692']};
var CUP_SEQ=0;
function cupSvg(shape,metal){
var m=METAL[metal]||METAL.gold,g='pwcup'+(++CUP_SEQ),s='pwcus'+CUP_SEQ;
var defs='<defs><linearGradient id="'+g+'" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="'+m[2]+'"/><stop offset=".35" stop-color="'+m[0]+'"/><stop offset=".6" stop-color="'+m[1]+'"/><stop offset="1" stop-color="'+m[2]+'"/></linearGradient>'+
'<linearGradient id="'+s+'" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#7D8692"/><stop offset=".4" stop-color="#FFFFFF"/><stop offset="1" stop-color="#9AA3AE"/></linearGradient></defs>';
var F='fill="url(#'+g+')" stroke="#0E1210" stroke-width="2.2" stroke-linejoin="round"',red='fill="#C8283A" stroke="#0E1210" stroke-width="2"';
var base='<path d="M20 80h40l3 8H17z" fill="#2A211B" stroke="#0E1210" stroke-width="2.2" stroke-linejoin="round"/><path d="M24 74h32v6H24z" fill="#3A2C22" stroke="#0E1210" stroke-width="2"/>';
var body={
urn:'<path d="M33 16h14l-1 6c9 3 15 11 15 21 0 11-7 18-15 21v10H34V64c-8-3-15-10-15-21 0-10 6-18 15-21z" '+F+'/><path d="M19 34c-8 0-8 15 2 15M61 34c8 0 8 15-2 15" fill="none" stroke="#0E1210" stroke-width="3"/><path d="M30 23h20" stroke="#0E1210" stroke-width="2" opacity=".6"/><circle cx="40" cy="10" r="6" '+red+'/><path d="M36 9c2 1.6 6 1.6 8 0" stroke="#F4ECD8" stroke-width="1.2" fill="none"/>',
bats:'<g transform="rotate(-18 40 74)"><path d="M36 30h8v34h-8z" '+F+'/><path d="M39 64h2v10h-2z" fill="#3A2C22"/></g><path d="M36 26h8v38h-8z" '+F+'/><path d="M39 64h2v10h-2z" fill="#3A2C22"/><g transform="rotate(18 40 74)"><path d="M36 30h8v34h-8z" '+F+'/><path d="M39 64h2v10h-2z" fill="#3A2C22"/></g><circle cx="40" cy="17" r="9" fill="url(#'+s+')" stroke="#0E1210" stroke-width="2.2"/>',
bowl:'<path d="M9 26h62c-3 16-15 24-31 24S12 42 9 26z" '+F+'/><ellipse cx="40" cy="26" rx="31" ry="4.4" fill="#0E1210" fill-opacity=".25" stroke="#0E1210" stroke-width="2"/><path d="M36 50h8v14h-8z" '+F+'/><path d="M28 64h24v10H28z" '+F+'/>',

ticket:'<path d="M12 26h56v10a6 6 0 0 0 0 12v10H12V48a6 6 0 0 0 0-12z" fill="url(#'+s+')" stroke="#0E1210" stroke-width="2.2" stroke-linejoin="round"/><path d="M50 28v28" stroke="#0E1210" stroke-width="2" stroke-dasharray="3 3"/><path d="M20 36h22M20 42h16M20 48h20" stroke="#0E1210" stroke-width="2.4" stroke-linecap="round"/><circle cx="59" cy="42" r="4" fill="#C8283A" stroke="#0E1210" stroke-width="1.6"/>',
plate:'<circle cx="40" cy="36" r="24" fill="url(#'+s+')" stroke="#0E1210" stroke-width="2.4"/><circle cx="40" cy="36" r="18" fill="none" stroke="#0E1210" stroke-opacity=".4" stroke-width="1.6"/><circle cx="40" cy="36" r="24" fill="none" stroke="'+METAL.gold[1]+'" stroke-width="2.2"/><circle cx="40" cy="36" r="6" '+red+'/><path d="M37 60h6v14h-6z" '+F+'/>'
}[shape]||'<path d="M26 12h28v18a14 14 0 0 1-28 0z" '+F+'/><path d="M36 44h8v30h-8z" '+F+'/>';
return'<svg viewBox="0 0 80 92" aria-hidden="true" focusable="false">'+defs+body+base+'</svg>';
}

var TICKET={name:'No trophy',shape:'ticket',metal:'silver'};
function trophyOf(id){var R=Tr(),t=R?R.trophy(id):null;return t||(id==='wcq'||id==='u19q'?TICKET:null);}
function trophyEl(t,cls){
var tr=t||{};
return h('span','pw-cup '+(cls||''),{html:cupSvg(tr.shape,tr.metal),title:tr.name||''});
}






function recCard(cd){
return(cd||[]).filter(Array.isArray).map(function(a){
return{side:a[0],sideName:str(a[1]),sideShort:str(a[1]),runs:a[2]|0,wk:a[3]|0,balls:a[4]|0,
bats:(a[5]||[]).map(function(b){return{name:str(b[0]),runs:b[1]|0,balls:b[2]|0,out: !!b[3]};}),
bowls:(a[6]||[]).map(function(b){return{name:str(b[0]),wkts:b[1]|0,runs:b[2]|0,balls:b[3]|0};})};
});
}


function recOpen(li,r,o){
var card=Array.isArray(r.cd)&&r.cd.length?recCard(r.cd):null;
var go=function(){
if(card)K.open('tmatch',{fx:{cd:card,text:str(r.label)+': '+str(r.value)},view:{format:o.format,season:r.season,name:o.book,short:o.book},
context:[r.year,o.book,r.vsName?'v '+r.vsName:''].filter(Boolean).join(' '+'· '),record:true});
else K.open('recdetail',{row:r,book:o.book,format:o.format});
};
li.classList.add('is-open',card?'has-card':'has-detail');
li.setAttribute('role','button');li.setAttribute('tabindex','0');
li.setAttribute('aria-label',str(r.label)+' '+str(r.value)+(card?': open the scorecard':': open the details'));
li.addEventListener('click',function(ev){ev.stopPropagation();K.sfx&&K.sfx('ui_tap');go();});
li.addEventListener('keydown',function(ev){if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();go();}});
li.appendChild(h('small','pw-rec-open',{text:card?'SCORECARD \u203a':'DETAILS \u203a'}));
return li;
}
PUI.define('recdetail',function(d){
var r=d.row||{},hd=r.holder||{},fact=function(l,v){return v?h('li',null,[h('span',null,{text:l}),h('b',null,{text:upper(str(v))})]):null;};
var played=num(r.season,0)>0,edition= /^(er|ew|e6|ec)$/.test(str(r.key));
return K.panelScreen({title:'RECORD',cls:'pui-panel--recdetail',scrollKey:'recdetail',body:[
h('p','pw-recd-k',{text:str(d.book)}),
h('h3','pw-recd-t',{text:str(r.label)}),
h('p','pw-recd-v num',null,[h('span',null,{text:str(r.value)}),r.unit?h('small',null,{text:' '+str(r.unit)}):null]),
h('ul','pw-recfacts',null,[
fact(hd.name2?'HOLDERS':'HOLDER',hd.name),fact(hd.name2?'WITH':'',hd.name2),fact('FOR',hd.code?natName(hd.code):''),fact('AGAINST',r.vsName||(r.vs?natName(r.vs):'')),
fact('YEAR',r.year),fact('BOOK',d.book)].filter(Boolean)),
h('p','sec-note pw-recd-n',{text:edition?'A WHOLE TOURNAMENT\u2019S TOTAL, NOT ONE MATCH. THERE IS NO SINGLE CARD.':played?'SET IN SEASON '+r.season+'. THE SCORER DID NOT KEEP THAT DAY\u2019S CARD.':'SET BEFORE YOUR CAREER. NO CARD SURVIVES.'})
]});
},'Record');





function bookRows(view,p){
if(!view|| !view.rows|| !view.rows.length)return null;
return h('ul','pw-recs pw-evbook',null,view.rows.map(function(r,i){
var hold=r.holder||{},team=r.key==='tt';
var when=(r.vs?'v '+(r.vsName||natName(r.vs))+' · ':'')+r.year+
(r.prev?' · WAS '+r.prev.value+' ('+r.prev.name+')':'');
var li=h('li','pw-rec tx-item'+(r.you?' is-you':'')+(r.old?' is-old':''),{style:{'--i':String(Math.min(i,12))}},[
h('small','pw-rec-l',{text:r.label}),
h('b','pw-rec-v num',null,[h('span',null,{text:r.value}),r.unit?h('small',null,{text:' '+r.unit}):null]),
h('span','pw-rec-who',null,[hold.code?sideEl(hold.code,'pw-flag--sm'):null,
team?h('span',null,{text:upper(hold.name||'')}):h('span',null,[r.you?'YOU: ':null,K.nameEl('span',null,fitWho(hold.name))])]),
h('small','pw-rec-when',null,[when,r.difName?h('i','pw-rec-dif pw-rec-dif--'+r.dif,{text:r.difName,title:'Set on '+r.difName}):null])
]);
return recOpen(li,r,{format:view.format,book:upper(view.short||view.name)});
}));
}

function fitWho(n){n=str(n);return n.length>15?K.shortName(n):n;}
function bookLog(view,n){
var L=view&&view.log?view.log.slice(0,n||6):[];
if(!L.length)return null;
return h('ul','pui-newslist pw-reclog',null,L.map(function(x,i){return K.newsItem({kind:'world',tag:'record',text:x.text,season:x.season,read:true},i,false);}));
}


function recWatch(rows,n){
var list=(rows||[]).slice(0,n||2);
if(!list.length)return null;


var aim=list.length===1&&list[0].aim;
return h('div','pui-recs pw-recwatch'+(aim?' is-aim':''),{role:'note'},[h('span','pui-job-t',{text:aim?'TOURNAMENT RECORD':'RECORD WATCH'})].concat(list.map(function(r){
var who=r.holder?K.shortName(r.holder):'';
if(r.aim)return h('div','pui-rec',null,[icon('rank'),h('small',null,{text:r.long+':'}),
h('b','num',null,[r.value+(who?' · ':''),who?K.nameEl('span',null,upper(who)):null,r.year?' ('+r.year+')':''])]);
return h('div','pui-rec'+(r.need<=0?' is-gold':''),null,[icon('rank'),h('small',null,{text:r.long}),

h('b','num',null,['RECORD '+r.value+(who?', ':''),who?K.nameEl('span',null,upper(who)):null,r.year?' ('+r.year+')':'',
' · YOU '+r.cur+(r.need>0?' · '+r.need+' TO GO':' · YOURS')])]);
})));
}
WU.bookRows=bookRows;
WU.recOpen=recOpen;
WU.bookLog=bookLog;
WU.recWatch=recWatch;


function evStatusLine(ev){
var v=ev.view;
if(!v)return ev.note||'DRAWN UP IN ITS WEEK';
if(v.done)return'CHAMPIONS: '+upper(v.championName||'');
if(ev.status==='live')return'LIVE · '+v.stage.label;
return'COMING UP · '+(v.hostName?'HOSTS '+upper(v.hostName):'A NEUTRAL GROUND');
}

function youthIn(p){var Y=TC.ProU19,c=null;try{c=Y&&typeof Y.caseOf==='function'&&Y.eligible(p)?Y.caseOf(p):null;}catch(e){c=null;}return!!(c&&c.in);}
function evYouLine(ev,p){
var v=ev.view,mine=ev.mine||'nat:'+p.nation,yth= !!ev.youth;
if(v&&v.past)return pastYou(v);
if(ev.direct)return{t:upper(natName(p.nation))+(yth?' U19 ARE IN ALREADY':' ARE IN THE WORLD CUP ALREADY'),c:'is-in'};
if(ev.qualified===false)return{t:upper(natName(p.nation))+' DID NOT QUALIFY',c:'is-out'};
if(!v)return null;
if(v.done)return v.champion===mine?{t:ev.involved?'CHAMPIONS. YOU WERE THERE.':upper(natName(p.nation))+' WON IT',c:'is-gold'}:{t:ev.involved?'YOU PLAYED':'WATCHED FROM THE SOFA',c:''};
if(ev.involved)return v.alive===false?{t:'KNOCKED OUT',c:'is-out'}:{t:'IN THE SQUAD',c:'is-in'};

if(ev.status==='upcoming')return{t:yth?(youthIn(p)?'SQUAD TO BE NAMED':'NEEDS AN UNDER-19 CALL-UP'):p.intl&&p.intl.status==='squad'?'SQUAD TO BE NAMED':'NEEDS A NATIONAL CALL-UP',c:''};
return{t:'NOT SELECTED',c:'is-out'};
}
function evCard(ev,p){
var you=evYouLine(ev,p),v=ev.view;
return tap('pw-evcard tx-press'+(ev.status==='live'?' is-live':'')+(v&&v.done?' is-done':''),{'data-fid':'ev-'+ev.key,'aria-label':ev.name},[
trophyEl(ev.trophy,'pw-evcard-cup'),
h('span','pw-evcard-txt',null,[
h('small',null,{text:'SEASON '+ev.season+' · '+(ev.format==='TEST'?'TEST':ev.format==='ODI'?'ODI':'T20')}),
h('b',null,{text:upper(ev.name)}),
h('span','pw-evcard-st',null,[v&&v.done&&v.champion?flagEl(v.champion,'pw-flag--sm'):v&&v.host?flagEl(v.host,'pw-flag--sm'):null,h('span',null,{text:evStatusLine(ev)})]),
you?h('span','pw-evcard-you '+you.c,{text:you.t}):null
]),
icon('next','pw-go')
],function(){K.open('event',{key:ev.key});});
}


function tcRule(p){
var natP=TC.ProData&&TC.ProData.nation?TC.ProData.nation(p.nation):null,W=Wd();
var tests=W&&typeof W.hasTests==='function'?call(W,'hasTests',[p.nation],true): !!(natP&&natP.testNation);
return'12 points a win, 4 a draw; ranked by the share of the points. The Test nations only: the top two meet in the final at a neutral ground.'+
(natP&& !tests?' '+natP.name+' are an associate: no Tests until the governing council grants Test status. Win against the Test sides and climb the rankings.':'');
}
function tcTable(tc){
if(!tc|| !tc.table|| !tc.table.length)return K.empty('No Tests in this cycle yet.','rank');
return K.table([
{t:'#',v:function(r){return r.rank;}},
{t:'NATION',cls:'is-name',v:function(r){return h('span','pw-tname',null,[flagEl(r.nation,'pw-flag--sm'),h('b','pw-tn-l',{text:upper(r.name)}),h('b','pw-tn-s',{text:r.nation}),r.finalist?h('i','pw-q',{text:'FINAL'}):null]);}},
{t:'P',v:function(r){return r.played;}},{t:'W',v:function(r){return r.won;}},{t:'L',v:function(r){return r.lost;}},
{t:'D',v:function(r){return r.drawn;}},{t:'PTS',v:function(r){return r.points;}},{t:'%',cls:'is-key',v:function(r){return r.pct.toFixed(1);}}
],tc.table,{key:'tc',hi:function(r){return r.you;},label:'Test Championship',compact:true});
}


var EVS_TABS=[{id:'now',label:'THIS SEASON'},{id:'past',label:'HISTORY'},{id:'honours',label:'HONOURS'}];
PUI.define('events',function(d){
var est=ui('events',{tab:'now',open:{}});
var sub=Bk()?K.segmented(EVS_TABS,est.tab,function(id){est.tab=id;K.refresh();},'Tournaments','pui-tabs'):null;
if(sub&&est.tab==='past')return K.panelScreen({title:'TOURNAMENTS',cls:'pui-panel--events pui-panel--history panel--wide',scrollKey:'events-past',sub:sub,body:historyBody(K.player(d),est)});
if(sub&&est.tab==='honours')return K.panelScreen({title:'TOURNAMENTS',cls:'pui-panel--events pui-panel--honours panel--wide',scrollKey:'events-honours',sub:sub,body:rollBody(K.player(d),est)});
var p=K.player(d),R=Pro(),evs=call(R,'events',[p],[])||[],hist=call(R,'eventHistory',[p],{history:[],next:[]})||{history:[],next:[]};
var body=[];

var nwc=call(R,'nextWorldCup',[p],null);
if(nwc&&nwc.text)body.push(h('p','pw-nextwc pw-nextwc--'+nwc.status,{role:'note'},[icon('cupicon','pw-nextwc-ic'),h('span',null,{text:nwc.text})]));

var nu=call(R,'nextU19',[p],null);

if(nu&&nu.text)body.push(h('p','pw-nextwc pw-nextwc--u19 pw-nextwc--'+nu.status,{role:'note'},[icon('cupicon','pw-nextwc-ic'),h('span',null,{text:nu.text.replace(/ · /g,' · ')})]));
if(evs.length){
body.push(label('THIS SEASON'));
body.push(h('div','pw-evcards',null,evs.map(function(ev){return evCard(ev,p);})));
}else body.push(K.empty('No global event this season.','trophy'));

var lgB=TC.LeagueTablesUI&&typeof TC.LeagueTablesUI.button==='function'?TC.LeagueTablesUI.button(p):null;
if(lgB)body.push(lgB);
var W=Wd();
if(W&& !call(W,'isWomen',[],false)){
var tc=call(W,'testChampionship',[],null);
if(tc){
tc.table.forEach(function(r){r.you=r.nation===p.nation;});
body.push(label('TEST CHAMPIONSHIP',h('span','pui-label-note num',{text:'SEASONS '+tc.seasons.join('\u2013')})));
body.push(tcTable(tc));
body.push(h('p','pui-fine',{text:tcRule(p)}));
}
}
if(hist.history.length&& !sub){
body.push(label('ROLL OF HONOUR'));
body.push(h('ul','pw-honours',null,hist.history.slice(0,24).map(function(x,i){
var t=trophyOf(x.id);
return h('li','pw-honour tx-item'+(x.champion===p.nation?' is-you':''),{style:{'--i':String(Math.min(i,12))}},[
h('span','pw-honour-s num',{text:'S'+x.season}),trophyEl(t,'pw-cup--xs'),
h('span','pw-honour-t',null,[h('small',null,{text:upper(x.name)}),h('b',null,[flagEl(x.champion,'pw-flag--sm'),h('span',null,{text:upper(natName(x.champion))})]),
h('span',null,{text:'beat '+natName(x.runnerUp)+(x.pot?' · Player of the Tournament: '+x.pot.name:'')})])
]);
})));
}

if(TC.ProU19UI&&typeof TC.ProU19UI.honours==='function'){var yh=null;try{yh=TC.ProU19UI.honours(p);}catch(eY){yh=null;}if(yh)body=body.concat(yh);}
if(hist.next.length){
body.push(label('COMING UP'));
body.push(h('ul','pw-next',null,hist.next.map(function(x){return h('li',null,[h('b','num',{text:'S'+x.season}),trophyEl(x.trophy,'pw-cup--xs'),h('span',null,{text:x.name})]);})));
}
return K.panelScreen({title:'TOURNAMENTS',cls:'pui-panel--events panel--wide',scrollKey:'events',sub:sub,body:body});
},'Tournaments');


var EV_TABS=[{id:'groups',label:'GROUPS'},{id:'bracket',label:'BRACKET'},{id:'fixtures',label:'FIXTURES'},{id:'stats',label:'STATS'},{id:'awards',label:'AWARDS'}];

function oddPoints(v){
return v.groups.some(function(g){return(g.rows||[]).some(function(r){return r.p>0&&r.pts!==2*r.w+(r.t|0)+(r.nr|0);});});
}
function groupTable(g,ev){
var rows=g.rows;
if(!g.known){
return h('div','pw-gtbd',null,rows.map(function(r){return h('span','pw-slot',{text:r.name});}));
}
return K.table([
{t:'#',v:function(r){return h('span','pw-rank'+(r.q?' is-q':r.out?' is-out':''),{text:String(r.rank)});}},
{t:'TEAM',cls:'is-name',v:function(r){return h('span','pw-tname',null,[sideEl(r.ref,'pw-flag--sm'),h('b',null,{text:upper(r.short||r.name)}),r.q?h('i','pw-q',{text:'Q'}):null]);}},
{t:'P',v:function(r){return r.p;}},{t:'W',v:function(r){return r.w;}},{t:'L',v:function(r){return r.l;}},
{t:'PTS',cls:'is-key',v:function(r){return r.pts;}},{t:'NRR',v:function(r){return(r.nrr>0?'+':'')+r.nrr.toFixed(2);}}
],rows,{key:'g'+g.key,hi:function(r){return r.you;},label:g.label,compact:true});
}
function matchCard(m,mine,open){
var side=function(which){

var ref=which==='a'?m.a:m.b,won=m.played&&m.winner===ref&& !!ref;
return h('div','pw-mc-side'+(won?' is-won':m.played&&m.winner?' is-lost':'')+(ref&&ref===mine?' is-you':''),null,[
ref?sideEl(ref,'pw-flag--sm'):h('span','pw-flag pw-flag--sm pw-flag--none'),
h('b',null,{text:upper(which==='a'?m.aShort:m.bShort)}),h('span','pw-mc-sc num',{text:which==='a'?m.aScore:m.bScore})]);
};
var kids=[h('small','pw-mc-l',{text:m.label}),side('a'),side('b'),
m.played?h('small','pw-mc-r',{text:(m.superOver&& !/super over/i.test(m.text)?'SUPER OVER · ':'')+upper(m.text)}):h('small','pw-mc-r',{text:'WEEK '+m.week})];

var go=open?open(m):null,cls='pw-mc'+(m.yours?' is-yours':'')+(m.stage==='final'?' is-final':'');
return go?tap(cls+' is-tap tx-press',{'data-fid':'mc-'+m.k,'aria-label':m.label+': '+m.aName+' v '+m.bName+'. Open the match'},kids.concat([icon('next','pw-mc-go')]),go):h('div',cls,null,kids);
}
function bracket(v,mine,open){
var cols=[];
v.groups.filter(function(g){return g.stage==='super8';}).forEach(function(g){
cols.push(h('div','pw-bk-col pw-bk-col--grp',null,[h('small','pw-bk-h',{text:g.label}),h('ol','pw-bk-grp',null,g.rows.map(function(r){
return h('li',(r.q?'is-q':r.out?'is-out':'')+(r.you?' is-you':''),null,[h('b','num',{text:String(r.rank)}),r.ref?sideEl(r.ref,'pw-flag--sm'):null,
h('span',null,{text:upper(r.short||r.name)}),g.known?h('i','num',{text:String(r.pts)}):null]);
}))]));
});
v.knockouts.forEach(function(k){
cols.push(h('div','pw-bk-col pw-bk-col--'+k.stage,null,[h('small','pw-bk-h',{text:k.label}),h('div','pw-bk-ms',null,k.matches.map(function(m){return matchCard(m,mine,open);}))]));
});
if(v.done)cols.push(h('div','pw-bk-col pw-bk-col--champ',null,[h('small','pw-bk-h',{text:'CHAMPIONS'}),trophyEl(v.trophy||trophyOf(v.id),'pw-cup--lg'),
h('b','pw-bk-champ',null,[sideEl(v.champion),h('span',null,{text:upper(v.championName)})])]));
return h('div','pw-bracket',{'data-scroll':'bracket'},cols);
}
function leaderList(title,rows,d){
return h('div','pw-lead',null,[h('small','pw-lead-t',{text:title}),rows.length?h('ol',null,null,rows.map(function(r){
return h('li',null,K.nameBtn({id:r.id,name:r.name,nation:natOrNull(r.code),world:true},d,[h('b','num',{text:String(r.rank)}),sideEl(r.code,'pw-flag--sm'),
K.fitName('pw-lead-n',K.shortName(r.name)),h('i','num',{text:r.text})],'pw-lead-btn'));
})):h('p','pui-fine',{text:'Nothing yet.'})]);
}
PUI.define('event',function(d){
var p=K.player(d),ev=d.view?{view:d.view,name:d.view.name,key:d.key||d.view.id,trophy:d.view.trophy,season:d.view.season,involved:false}:call(Pro(),'event',[p,d.key],null);
if(!ev|| !ev.view){

var tcNow=Wd()?call(Wd(),'testChampionship',[],null):null,eb=[K.empty('Not drawn up yet: the top two of the Test Championship table meet in the final.','trophy')];
if(tcNow&&tcNow.table&&tcNow.table.length){
tcNow.table.forEach(function(r){r.you=r.nation===p.nation;});
eb.push(label('THE RACE TO THE FINAL',h('span','pui-label-note num',{text:'SEASONS '+tcNow.seasons.join('\u2013')})));
eb.push(tcTable(tcNow));
eb.push(h('p','pui-fine',{text:tcRule(p)}));
}
return K.panelScreen({title:'TOURNAMENT',body:eb});
}
var v=ev.view,mine=v.past&&v.mine?v.mine:ev.mine||'nat:'+p.nation,st=ui('event:'+ev.key,{tab:v.done?(v.kind==='league'?'groups':'awards'):'groups'});
var you=evYouLine(ev,p),open=matchOpener(p,v);
var head=h('div','pw-evhead',null,[trophyEl(v.trophy||trophyOf(v.id),'pw-cup--lg'),h('div','pw-evhead-txt',null,[
h('small',null,{text:'SEASON '+v.season+' · '+(v.format==='TEST'?'TEST':v.format)+(v.hostName?' · HOSTS '+upper(v.hostName):v.kind==='league'?' · '+upper(v.level||''):' · NEUTRAL')}),
h('b',upper(v.name).length>16?'is-long':null,{text:upper(v.name)}),
h('span','pw-evhead-st',null,[K.pill(h('b',null,{text:v.done?'COMPLETE':v.stage.label}),'pui-pill--fmt'),you?h('span','pw-evcard-you '+you.c,null,v.past?nbHyphens(you.t):you.t):null]),
v.trophy?h('p','pui-fine',{text:v.trophy.name+'. '+(v.trophy.line||'')}):v.prize?h('p','pui-fine',{text:'The prize: '+v.prize+'.'}):null])]);
var tabs=EV_TABS.filter(function(t){return t.id!=='awards'||v.done;}).filter(function(t){return t.id!=='groups'||v.groups.length||v.tc;});
if(v.past)tabs=tabs.filter(function(t){return(t.id!=='bracket'||v.knockouts.length)&&(t.id!=='fixtures'||v.fixtures.length)&&(t.id!=='stats'||hasLeaders(v)||v.ed);});
if(!tabs.some(function(t){return t.id===st.tab;}))st.tab=tabs[0].id;
var sub=K.segmented(tabs,st.tab,function(id){st.tab=id;K.refresh();},'Event','pui-tabs'+(tabs.length>4?' pw-evtabs--5':''));
var body=[head];

var erec=call(Pro(),'eventRecords',[p,v.past?v.id:ev.key],null);
if(erec&& !v.past&&erec.watch&&erec.watch.length)body.push(recWatch(erec.watch,2));
if(st.tab==='groups'){

if(v.tc){
body.push(label('TEST CHAMPIONSHIP',v.tc.seasons.length?h('span','pui-label-note num',{text:'SEASONS '+v.tc.seasons.join('\u2013')}):null));
body.push(tcTable(v.tc));
}
var ord=v.groups.slice().sort(function(a,b){var A=a.stage===v.stage.id?0:1,B=b.stage===v.stage.id?0:1;return A-B;});

ord.forEach(function(g){body.push(h('div','pls-col pw-grp',null,[label(g.label,g.done?h('span','pui-label-note',{text:'COMPLETE'}):null),groupTable(g,ev)]));});
if(v.groups.length)body.push(h('p','pui-fine',{text:v.id==='fc'&&oddPoints(v)?'A win is 6 points, or 7 by an innings or ten wickets. A draw is 3 for the side ahead on first innings, else 1.':v.id==='fc'?(v.knockouts&&v.knockouts.length?'Two points a win, one a draw or a tie. The top two meet in the final: five days, and a draw goes to the side ahead on first innings.':'Two points a win, one a draw or a tie. The top of the table takes the shield.'):'Two points a win, one a tie. Level on points: net run rate (an all-out side faced its full quota), then wins.'}));
else body.push(h('p','pui-fine',{text:'12 points a win, 4 a draw; ranked by the share of the points. The top two Test nations met in the final.'}));
}else if(st.tab==='bracket'){
body.push(bracket(v,mine,open));
}else if(st.tab==='fixtures'){
var byStage={},order=[];
v.fixtures.forEach(function(f){var k=f.stage;if(!byStage[k]){byStage[k]=[];order.push(k);}byStage[k].push(f);});
order.forEach(function(k){
var list=byStage[k];
body.push(label(upper(Tr()&&Tr().STAGE[k]?Tr().STAGE[k]:k),h('span','pui-label-note num',{text:list.filter(function(f){return f.played;}).length+'/'+list.length})));
body.push(h('ul','pw-fxs',null,list.map(function(f){
var kids=[
h('small','num',{text:'#'+f.n}),


h('span','pw-fx-t',null,[h('span','pw-fx-teams',null,[f.a?sideEl(f.a,'pw-flag--sm'):null,h('b',null,{text:upper(f.aShort)}),
h('span','pw-fx-side',null,[h('i',null,{text:'v'}),f.b?sideEl(f.b,'pw-flag--sm'):null,h('b',null,{text:upper(f.bShort)})])]),
h('small',null,{text:f.played?(f.superOver&& !/super over/i.test(f.text)?'Super Over: ':'')+f.text:f.label+' · week '+f.week})])
];

var go=open(f),cls='pw-fx'+(f.yours?' is-yours':'')+(f.played?' is-played':'')+(go?' is-tap':'');
return h('li',cls,null,go?tap('pw-fx-btn tx-press',{'data-fid':'fx-'+f.k,'aria-label':f.label+': '+f.aName+' v '+f.bName+'. Open the match'},kids.concat([icon('next','pw-go')]),go):kids);
})));
});
if(v.past)body.push(h('p','pui-fine',{text:fixturesNote(v)}));
}else if(st.tab==='stats'){
var L=v.leaders,lists=[['MOST RUNS',L.runs],['MOST WICKETS',L.wkts],['HIGHEST SCORE',L.hs],['BEST BOWLING',L.best],['MOST SIXES',L.sixes]];
if(v.past)lists=lists.filter(function(x){return x[1]&&x[1].length;});
body.push(h('div','pw-leads',null,lists.map(function(x){return leaderList(x[0],x[1]||[],d);})));

if(erec&&erec.book){
body.push(label('THE RECORDS',h('span','pui-label-note',{text:'EVERY '+upper(v.kind==='league'?'SEASON':'EDITION')})));
body.push(bookRows(erec.book,p));
var lg=bookLog(erec.book,4);
if(lg){body.push(label('RECENTLY BROKEN'));body.push(lg);}
}
}else if(st.tab==='awards'&&v.awards){
var A=v.awards;

if(v.honours&&v.honours.length)body.push(h('div','th-hon',{'aria-label':'Your honours'},[icon('star','th-hon-ic'),
h('span','th-hon-t',null,[h('small',null,{text:'YOU'}),h('b',null,nbHyphens(marks(v.honours.map(function(x){return x.title;}).join(' · '))))])]));
body.push(h('div','pw-champ',null,[trophyEl(v.trophy||trophyOf(v.id),'pw-cup--xl'),h('div',null,[h('small',null,{text:'CHAMPIONS'}),h('b',null,[sideEl(v.champion),h('span',null,{text:upper(v.championName)})]),
v.runnerUpName?h('span',null,{text:(v.id==='fc'?'Second: ':'Runners-up: ')+v.runnerUpName}):null])]));
if(v.finalText)body.push(h('p','pui-fine',{text:'The final: '+v.finalText+'.'}));
var aw=[['PLAYER OF THE TOURNAMENT',A.pot],['LEADING RUN-SCORER',A.topBat],['LEADING WICKET-TAKER',A.topBowl],['HIGHEST SCORE',A.hs],['BEST BOWLING',A.best]];
body.push(h('ul','pw-awards',null,aw.filter(function(x){return x[1];}).map(function(x){
return h('li',x[1].id===p.id?'is-you':'',null,K.nameBtn({id:x[1].id,name:x[1].name,nation:natOrNull(x[1].code),world:true},d,[h('small',null,{text:x[0]}),
h('b',null,[sideEl(x[1].code,'pw-flag--sm'),K.fitName('pw-award-n',upper(x[1].name)+(x[1].id===p.id?' (YOU)':''))]),h('i','num',{text:x[1].line})],'pw-award-btn'));
})));

if(v.xi&&v.xi.length){
body.push(label('TEAM OF THE TOURNAMENT'));
body.push(h('ol','th-xi',null,v.xi.map(function(x,i){
return h('li',x.you?'is-you':'',null,K.nameBtn({id:x.id,name:x.name,nation:natOrNull(x.code),world:true},d,[h('b','th-xi-n num',{text:String(i+1)}),
h('span','th-xi-s',{text:x.slot}),sideEl(x.code,'pw-flag--sm th-xi-f'),K.fitName('th-xi-name',K.shortName(upper(x.name))+(x.you?' (YOU)':'')),
h('i','th-xi-l num',{text:x.line})],'th-xi-btn'));
})));
}
if(v.old)body.push(h('p','bk-since',null,[h('b',null,{text:'FROM BEFORE THE FULL RECORDS. '}),'The scorer kept the winners and the awards from back then, not the tables or the scorecards.']));
}
return K.panelScreen({title:upper(v.short||v.name),cls:'pui-panel--event panel--wide',scrollKey:'event-'+ev.key+'-'+st.tab,sub:sub,body:body});
},'Tournament');







function has(o,k){return!!o&&Object.prototype.hasOwnProperty.call(o,k);}
function hasLeaders(v){var L=v.leaders;return!!(L&&['runs','wkts','hs','best','sixes'].some(function(k){return L[k]&&L[k].length;}));}
function marks(t){return K.marks?K.marks(t):t;}

function nbHyphens(t){
var out=[];
str(t).split(/(\S*-\S*)/).forEach(function(part,i){if(part)out.push(i%2?h('span','th-nw',{text:part}):part);});
return out;
}

function pastYou(v){
if(!v.mine|| !v.finishText)return null;
var side=upper(v.mineShort||v.mineName||''),n=num(v.hisMatches,0);
if(v.finish==='DNQ')return{t:side+(v.id==='tcfinal'?': NOT IN THE FINAL':' DID NOT QUALIFY'),c:'is-out'};
var part=n?' · YOU PLAYED '+n:v.squad?' · IN THE SQUAD':v.kind==='event'&& !v.old?' · WATCHED FROM THE SOFA':'';
return{t:marks(side+': '+v.finishText+part),c:v.finish==='W'?'is-gold':v.finish==='F'||v.finish==='SF'?'is-in':''};
}
function fixturesNote(v){
var t='Tap a match for its card. Yours open the full scorecard.';
if(v.trimmed)t+=' Five seasons on, the scorer keeps only your matches\u2019 cards and the finals\u2019.';
if(v.partial)t+=' A few results from before this update were never written down.';
return t;
}

function matchOpener(p,v){
return function(f){
if(!f|| !f.played)return null;
var card=f.card||(f.m?'m'+f.m:null),cd=Array.isArray(f.cd)&&f.cd.length?f.cd:null;
if(!card&& !cd)return null;
return function(){openMatch(p,v,f,card,cd);};
};
}
var OPENING=false;
function openMatch(p,v,f,card,cd){
var B=TC.ProBook,from=K.state().screen;
var ctx=function(ground){

return['SEASON '+v.season,upper(v.short||v.name),upper(f.label),ground?upper(ground):''].filter(Boolean).map(function(x,i){return i<2?x.replace(/ /g,'\u00a0'):x;}).join('\u00a0· ');
};
var compact=function(gone){
if(cd)K.open('tmatch',{fx:f,view:{season:v.season,name:v.name,short:v.short,format:v.format},gone: !!gone,context:ctx('')});
else K.toast({text:'No record of that match.'});
};
if(!card|| !B||typeof B.card!=='function'||B.hasCard(p,card)===false){compact(!!card);return;}
if(OPENING)return;
OPENING=true;
B.card(p,card).then(function(c){
OPENING=false;
if(K.state().screen!==from)return;
var x=c?B.expand(c):null;
if(!x){compact(true);return;}
K.open('scorecard',{scorecard:x.scorecard,teams:x.teams,result:x.result,level:x.level,context:ctx(x.meta&&x.meta.ground),innings:0});
},function(){OPENING=false;compact(true);});
}
function openTourney(p,r){
var B=Bk(),view=null;
if(B&&r.kind==='full')view=B.tourneyView(p,B.tourney(p,r.season,r.k));
else if(B&&r.kind==='old')view=B.tourneyView(p,r);
if(!view){K.toast({text:'No record of that match.'});return;}
K.open('event',{view:view,key:'h:'+(view.key||r.key)});
}

function rowYou(r){
if(r.kind==='mine')return{t:marks((r.mineShort?upper(r.mineShort)+': ':'')+'YOU PLAYED '+r.played+' (W'+num(r.won,0)+' L'+num(r.lost,0)+')'+(r.finishText?' · '+r.finishText:'')),c:r.finish==='F'||r.finish==='SF'?'is-in':''};
return pastYou({mine:r.mine||r.kind==='title',mineShort:r.mineShort||r.mineName,finish:r.finish,finishText:r.finishText,hisMatches:r.played,squad:r.squad,
kind:r.event?'event':'league',id:r.id,old:r.kind!=='full'});
}
function tourRow(p,r){
var T=Tr(),you=rowYou(r),win=null;
if(r.championName){

var also=r.id==='fc'&& !r.runnerUpName?' · TOP OF THE TABLE':r.runnerUpName?' beat '+upper(r.runnerUpShort||r.runnerUpName):'';
win=h('span','th-win',null,[sideEl(r.champion,'pw-flag--sm'),h('span',null,{text:marks(upper(r.championShort||r.championName)+also)})]);
}
var kids=[
r.event?trophyEl(T?trophyOf(r.id):null,'pw-cup--xs th-ic'):h('span','th-ic th-ic--crest',null,r.mine||r.champion?sideEl(r.mine||r.champion,'pw-flag--sm'):trophyEl(null,'pw-cup--xs')),
h('span','th-main',null,[h('b','th-name',null,nbHyphens(upper(r.name))),win,you?h('span','th-you '+you.c,null,nbHyphens(you.t)):null,

r.honours&&r.honours.length?h('span','th-honl',null,[icon('star','th-honl-ic'),h('span',null,nbHyphens(marks(r.honours.map(function(x){return x.title;}).join(' · '))))]):null])
];
var go=r.open&&(r.kind==='full'||r.kind==='old');
if(!go)return h('div','bk-row th-row',null,kids);
return tap('bk-row th-row is-card tx-press',{'data-fid':'th-'+r.key,'aria-label':'Season '+r.season+', '+r.name+'. Open it'},kids.concat([icon('next','bk-go')]),function(){openTourney(p,r);});
}
function seasonCard(p,x,open,toggle,i){
var T=Tr(),main=x.list.filter(function(r){return r.event&&r.championName;})[0],titles=x.list.filter(function(r){return r.finish==='W';}).length;
var sh=main?upper(main.short&&main.short!==main.name?main.short:T&&T.def(main.id)?T.def(main.id).short:main.name):'';
var sum=[main?sh+': '+upper(main.championName):'',titles?titles+' '+plural(titles,'TITLE'):''].filter(Boolean).join('\u00a0· ')||
x.list.length+' '+plural(x.list.length,'TOURNAMENT');
var head=tap('bk-shead th-shead'+(open?' is-open':'')+(x.current?' is-cur':''),{'aria-expanded':open?'true':'false','data-fid':'th-season-'+x.season},[
h('span','bk-shead-t',null,[h('b',null,{text:'SEASON '+x.season+(x.current?' · NOW':'')}),isNum(x.age)?h('small',null,{text:'AGE '+x.age}):null]),
h('span','bk-shead-s',{text:sum}),
icon(open?'close':'next','bk-shead-go')
],toggle);
return h('section','bk-card bk-card--season th-season tx-item'+(open?' is-open':''),{style:{'--i':String(Math.min(i,8))}},
[head,open?h('div','bk-rows th-rows',null,x.list.map(function(r){return tourRow(p,r);})):null]);
}

function historyBody(p,est){
var B=Bk(),H=B?B.history(p):null;
if(!H)return[K.empty('Something went wrong opening this screen. Go back and try again.','trophy')];
if(!est.open)est.open={};
if(!H.warmed&& !est.warming){
est.warming=true;
B.warmTours(p).then(function(){est.warming=false;if(K.state().screen==='events')K.refresh();},function(){est.warming=false;});
}
var body=[];
var list=H.seasons.filter(function(x){return x.list.length;}),first=list.length?list[0].season:null,noted=false;
if(!list.length)body.push(K.empty('Nothing finished yet.','trophy'));
list.forEach(function(x,i){
if(!x.full&& !noted){
noted=true;
body.push(h('p','bk-since th-from',null,[h('b',null,{text:H.from?'FULL RECORDS FROM SEASON '+H.from+'. ':'FULL RECORDS START THIS SEASON. '}),
'Before that the scorer kept the winners, your titles and your own matches, and not much else.']));
}
var key=String(x.season),isOpen=has(est.open,key)? !!est.open[key]:x.season===first;
body.push(seasonCard(p,x,isOpen,function(){est.open[key]= !isOpen;K.refresh();},i));
});
if(!H.warmed)body.push(h('p','bk-wait',{text:'Fetching the old scorebooks\u2026'}));
return[h('div','bk-grid th-grid',null,body)];
}





var FIN_CLS={W:'is-gold',F:'is-in',SF:'is-in',PO:'is-in',QF:'is-in'};
function openEdition(p,c,s){
var B=Bk();
if(!B||typeof B.editions!=='function')return;
B.editions(p,c).then(function(L){
var E=null;
arr(L).forEach(function(x){if(x.s===s)E=x;});
var v=E?B.pastView(p,c,E):null;
if(!v){K.toast({text:'Only the winners were kept from back then.'});return;}
K.open('event',{view:v,key:'h:'+(v.key||c+':'+s)});
},function(){K.toast({text:'No record of that season.'});});
}
function rollRow(p,c,r){
var fin=r.finText?marks(r.finText):'';
var kids=[h('span','rh-s num',{text:'S'+r.s}),
h('span','rh-w',null,[h('b',null,[r.ch?sideEl(r.ch,'pw-flag--sm'):null,h('span',null,{text:upper(r.chShort||r.chName||'?')})]),
r.ruName?h('small',null,{text:(c==='fc'?'Second: ':'Beat ')+r.ruName}):null]),
h('span','rh-fin '+(FIN_CLS[r.fin]||''),null,nbHyphens(fin))];
return tap('rh-row is-tap'+(r.won?' is-you':''),{'data-fid':'rh-'+c+'-'+r.s,'aria-label':'Season '+r.s+': '+(r.chName||'')+(fin?'. You: '+fin:'')+'. Open its table'},
kids,function(){openEdition(p,c,r.s);});
}
function rollCard(p,b,isOpen,toggle,i){
var T=Tr(),sum=[b.titles?b.titles+' '+plural(b.titles,'TITLE'):'',b.best?'YOUR BEST: '+b.best.finText+' (S'+b.best.s+')':''].filter(Boolean).join('\u00a0· ')
||b.rows.length+' '+plural(b.rows.length,'SEASON');
var head=tap('rh-head',{'aria-expanded':isOpen?'true':'false','data-fid':'rh-'+b.c},[
b.event?trophyEl(T?trophyOf(b.c):null,'pw-cup--xs'):trophyEl(null,'pw-cup--xs'),
h('span','rh-head-t',null,[h('b',null,nbHyphens(upper(b.name))),h('small',b.best&&b.best.fin==='W'?'rh-best':null,null,nbHyphens(marks(sum)))]),
icon(isOpen?'close':'next')],toggle);
return h('section','rh-comp tx-item',{style:{'--i':String(Math.min(i,8))}},[head,
isOpen?h('ol','rh-list',null,b.rows.map(function(r){return rollRow(p,b.c,r);})):null]);
}
function rollBody(p,est){
var B=Bk(),R=B&&typeof B.rollOfHonour==='function'?B.rollOfHonour(p):null;
if(!R)return[K.empty('Something went wrong opening this screen. Go back and try again.','trophy')];
if(B.toursWarmed&& !B.toursWarmed(p)&& !est.warmingR){
est.warmingR=true;
B.warmTours(p).then(function(){est.warmingR=false;},function(){est.warmingR=false;});
}
if(!est.rh)est.rh={};
var body=[h('p','rh-note',{text:'Every winner of every competition you have played in or watched. Tap a season for its table.'})];
if(!R.comps.length)body.push(K.empty('Nothing finished yet.','trophy'));
R.comps.forEach(function(b,i){
var isOpen=has(est.rh,b.c)? !!est.rh[b.c]:i===0;
body.push(rollCard(p,b,isOpen,function(){est.rh[b.c]= !isOpen;K.refresh();},i));
});
return[h('div','rh-grid',null,body)];
}

function oversText(b){b=Math.max(0,Math.round(num(b,0)));return Math.floor(b/6)+'.'+(b%6);}
PUI.define('tmatch',function(d){
var f=d.fx||{},cd=Array.isArray(f.cd)?f.cd:[],test= !!(d.view&&d.view.format==='TEST'),any=false,body=[];
if(d.context)body.push(h('p','pui-sc-ctx',{text:str(d.context)}));
if(f.text)body.push(h('div','pui-result-line',null,[icon('trophy'),h('b',null,{text:upper(f.text)})]));
var line=function(cls,name,v,x){

var nm0=K.shortName(upper(name)),pp=nm0.split(' ');
if(nm0.length>17&&pp.length>2)nm0=pp[0]+' '+pp[pp.length-1];
return h('div','th-r '+cls,null,[K.fitName('th-r-n',nm0),h('b','th-r-v num',{text:v}),h('small','th-r-x num',{text:x})]);
};
body.push(h('div','th-inns',null,cd.map(function(inn,i){
var total=inn.runs+(inn.wk>=10?' ALL OUT':'/'+inn.wk)+(test?'':' ('+oversText(inn.balls)+' OV)');
if(inn.bats.length||inn.bowls.length)any=true;
return h('section','bk-card th-inn tx-item',{style:{'--i':String(i)}},[
h('div','th-inn-h',null,[sideEl(inn.side,'pw-flag--sm'),h('b','th-inn-n',{text:upper(inn.sideName||inn.sideShort||'')}),h('span','th-inn-t num',{text:total})]),
inn.bats.length?h('small','th-cap',{text:'TOP SCORERS'}):null,
inn.bats.map(function(b){return line('th-r--bat',b.name,b.runs+(b.out?'':'*'),'('+b.balls+')');}),
inn.bowls.length?h('small','th-cap',{text:'BEST BOWLING'}):null,
inn.bowls.map(function(b){return line('th-r--bowl',b.name,b.wkts+'/'+b.runs,'('+oversText(b.balls)+')');})
]);
})));
body.push(h('p','bk-since th-note',{text:d.gone?'Your full scorecard from that day went to the recycling. The scorer kept the headlines.'
:any?'The scorer kept the headlines: the totals, the top scorers, the best bowling.':'The scorer kept the totals and the result. The rest blew away.'}));
return K.panelScreen({title:'MATCH CARD',cls:'pui-panel--tmatch',scrollKey:'tmatch',body:[h('div','bk-grid th-grid',null,body)]});
},'Match card');


var VERDICT_CLS={SECURE:'is-in','UNDER PRESSURE':'is-warn','ON THE BRINK':'is-out','IN THE FRAME':'is-in','ONE TO WATCH':'is-warn','NOT YET':'','TOO EARLY TO SAY':''};
function caseCard(cs,p){
var st=ui('captain'),open= !!(st.open&&st.open[cs.key]),frac=clamp(cs.score/100,0,1),bar=clamp(cs.bar/100,0,1);
var meter=h('span','pw-case-m',{role:'img','aria-label':'Case '+cs.score+' of the '+cs.bar+' needed'},[h('span','pw-case-fill',{style:{width:(frac*100).toFixed(1)+'%'}}),
h('span','pw-case-bar',{style:{left:(bar*100).toFixed(1)+'%'}})]);
return h('div','pw-case'+(cs.captain?' is-captain':''),null,[
tap('pw-case-top',{'data-fid':'case-'+cs.key,'aria-expanded':open?'true':'false'},[
h('span','pw-case-ic',null,icon(cs.captain?'armband':'rank')),
h('span','pw-case-id',null,[h('small',null,{text:(K.marks?K.marks:function(t){return t;})(cs.label+' · '+upper(cs.teamName))}),h('b',null,{text:cs.captain?'CAPTAIN':cs.verdict}),
cs.record?h('span','num',{text:'P'+cs.record.m+' W'+cs.record.w+' L'+cs.record.l+(cs.record.d?' D'+cs.record.d:'')+(cs.record.t?' T'+cs.record.t:'')+' · SINCE SEASON '+cs.record.since}):h('span',null,{text:cs.matches<cs.minGames?cs.matches+' of '+cs.minGames+' matches at this level':'Selectors\' case '+cs.score+' · needs '+cs.bar})]),
h('span','pw-case-v '+(VERDICT_CLS[cs.verdict]||''),{text:cs.captain?cs.verdict:''}),icon(open?'close':'next','pw-go')
],function(){st.open=st.open||{};st.open[cs.key]= !open;K.refresh();}),
meter,
open?h('ul','pw-case-parts',null,cs.parts.map(function(x){return h('li',x.value>0?'is-up':x.value<0?'is-down':'',null,[h('span',null,{text:x.label}),h('b','num',{text:(x.value>0?'+':'')+x.value})]);})
.concat([h('li','is-sum',null,[h('span',null,{text:'THE CASE (NEEDS '+cs.bar+')'}),h('b','num',{text:String(cs.score)})])])):null,
open&&cs.captain?K.confirmBtn('btn-secondary btn-sm pw-resign','STEP DOWN','TAP AGAIN: STEP DOWN',function(){
doAct('onResign',[cs.key],function(){call(Cp(),'resign',[p,cs.key]);});
},{fid:'resign-'+cs.key}):null
]);
}
var FIELD_PHASES=[{id:'pp',label:'POWERPLAY'},{id:'middle',label:'MIDDLE'},{id:'death',label:'DEATH'},{id:'test',label:'TESTS'}];
var POS_LABEL={slip2:'SECOND SLIP',gully:'GULLY',shortLeg:'SHORT LEG',thirdMan:'THIRD MAN',fineLeg:'FINE LEG',deepSquareLeg:'DEEP SQ LEG',
deepMidwicket:'DEEP MIDWKT',longOn:'LONG-ON',longOff:'LONG-OFF',deepCover:'DEEP COVER',deepPoint:'DEEP POINT'};

function fieldSvg(preset,tweaks){
var Fi=TC.Fielding,C=TC.Config,P=Fi&&Fi.PRESETS&&Fi.PRESETS[preset];
var pts=P?P.map(function(f){return{id:f.id,x:f.x,z:f.z};}):[];
var POS=Fi&&Fi.POSITIONS;
(tweaks||[]).forEach(function(id){
if(!POS|| !POS[id]||pts.some(function(f){return f.id===id;}))return;
var spot=POS[id](),best= -1,bd=1e9;
pts.forEach(function(f,i){if(f.tw||f.id==='slip')return;var d=Math.pow(f.x-spot.x,2)+Math.pow(f.z-spot.z,2);if(d<bd){bd=d;best=i;}});
if(best>=0)pts[best]={id:id,x:spot.x,z:spot.z,tw:true};
});
var R=C&&C.BOUNDARY_RADIUS?C.BOUNDARY_RADIUS:65,S0=C&&C.POS&&C.POS.STRIKER?C.POS.STRIKER:{x:0,z:10};

if(TC.FieldPlot&&TC.Util){
try{return TC.FieldPlot.svg({striker:S0,bat:'R',type:'pace',fielders:pts.map(function(f){return{id:f.id,label:f.id,x:f.x,z:f.z,out:TC.Util.outsideRing(f.x,f.z),moved: !!f.tw};})},{compact:true,cls:'pw-field',aria:'The field'}).outerHTML;}catch(eF){}
}
var sc=92/R,cx=100,cy=100;
var X=function(x){return(cx+x*sc).toFixed(1);},Y=function(z){return(cy-z*sc).toFixed(1);};
var dots=pts.map(function(f){return'<circle cx="'+X(f.x)+'" cy="'+Y(f.z)+'" r="'+(f.tw?6:5)+'" class="pw-fd'+(f.tw?' is-tw':'')+'"/>';}).join('');
return'<svg viewBox="0 0 200 200" class="pw-field" aria-hidden="true"><circle cx="100" cy="100" r="96" class="pw-field-grass"/><circle cx="100" cy="100" r="44" class="pw-field-ring"/>'+
'<rect x="96" y="'+Y(11)+'" width="8" height="'+(22*sc).toFixed(1)+'" class="pw-field-pitch"/>'+
'<circle cx="'+X(S0.x)+'" cy="'+Y(S0.z)+'" r="3.4" class="pw-field-bat"/>'+dots+'</svg>';
}
function bookRow(title,path,items,value,note){
return h('div','pw-book-row',null,[h('small','pw-book-l',{text:title}),
K.segmented(items.map(function(x){return{id:x[0],label:x[1]};}),value,function(v){setPlan(path,v);},'Captain '+path,'pw-book-seg'),
note?h('p','pui-fine',{text:note}):null]);
}
var CUR_P=null;
function setPlan(path,value){
var p=CUR_P;
if(path==='prompts')value=value==='true'||value===true;
doAct('onCaptainSet',[path,value],function(){call(Cp(),'setPlan',[p,path,value]);});
}
function bowlersForBook(p){

var ev=call(Pro(),'nextEvent',[p],null),cfg=ev&&ev.matchConfig;
if(!cfg|| !cfg.captain)return[];
return arr(cfg.teamA&&cfg.teamA.players).filter(function(x){return x.bowl||x.isPlayer&& /pace|spin|allrounder/.test(x.role);});
}
PUI.define('captain',function(d){
var p=K.player(d),C=Cp();
CUR_P=p;
if(!C)return K.panelScreen({title:'CAPTAINCY',body:[K.empty('Something went wrong opening this screen. Go back and try again.','armband')]});
C.ensure(p);
var cases=call(C,'cases',[p],[])||[],plan=call(C,'plan',[p],null)||C.PLAN,auto=call(C,'isAuto',[plan],true),st=ui('captain',{phase:'pp'});
var body=[h('p','sec-note',{text:'Selectors pick captains on form and leadership.'})];
body.push(label('THE SELECTORS\' VIEW'));
body.push(cases.length?h('div','pw-cases',null,cases.map(function(cs){return caseCard(cs,p);})):K.empty('Retired. The armband is framed.','armband'));

body.push(label('THE CAPTAIN\'S PLAN',h('span','pui-label-note',{text:auto?'AUTO-CAPTAIN':'YOUR CALLS'})));
body.push(h('div','pw-book-auto',null,[h('span',null,[h('b',null,{text:'AUTO-CAPTAIN'}),h('small',null,{text:'Your vice-captain makes every call. Your plan is kept for later.'})]),
K.segmented([{id:'on',label:'ON'},{id:'off',label:'OFF'}],auto?'on':'off',function(v){
doAct('onAutoCaptain',[v==='on'],function(){call(C,'autoCaptain',[p,v==='on']);});
},'Auto-captain','pw-book-seg')]));
var T3=[['auto','AUTO'],['bat','BAT'],['bowl','BOWL']];
body.push(h('div','pw-book',null,[
h('h4','pw-book-h',null,[icon('toss'),h('span',null,{text:'WIN THE TOSS AND \u2026'})]),
bookRow('T20','toss.T20',T3,plan.toss.T20),bookRow('ODI','toss.ODI',T3,plan.toss.ODI),bookRow('TEST','toss.TEST',T3,plan.toss.TEST)
]));

var ph=st.phase,presets=(ph==='test'?['auto','test','test_old','attacking','defensive']:['auto','attacking','standard','defensive'])
.map(function(k){return[k,k==='auto'?'AUTO':TC.Fielding.nameOf(k)];});
var cur=plan.field[ph],shown=cur!=='auto'?cur:ph==='pp'?'attacking':ph==='death'?'defensive':ph==='test'?'test':'standard';
body.push(h('div','pw-book',null,[
h('h4','pw-book-h',null,[icon('pin'),h('span',null,{text:'THE FIELD'})]),
K.chipRow(FIELD_PHASES,ph,function(id){st.phase=id;K.refresh();},'Field phase'),
h('div','pw-field-wrap',null,[h('span','pw-field-svg',{html:fieldSvg(shown,plan.field.tweak)}),h('div','pw-field-side',null,[
K.segmented(presets.map(function(x){return{id:x[0],label:x[1]};}),cur,function(v){setPlan('field.'+ph,v);},'Field '+ph,'pw-book-seg pw-book-seg--col'),
h('p','pui-fine',{text:cur==='auto'?'AUTO: your vice-captain sets it to suit the moment. Shown: the usual one.':(C.FIELD_SUB&&C.FIELD_SUB[cur])||''})])]),
h('small','pw-book-l',{text:'TWEAKS: TWO POSITIONS YOU ALWAYS WANT'}),
h('div','pui-chips pw-tweaks',null,C.OPTIONS.tweaks.map(function(id){
var on=plan.field.tweak.indexOf(id)>=0;
var b=h('button','pui-chipbtn'+(on?' is-on':''),{type:'button','aria-pressed':on?'true':'false','data-fid':'tweak-'+id},POS_LABEL[id]||id);
b.addEventListener('click',function(ev){
ev.stopPropagation();
var list=plan.field.tweak.slice();
if(on)list.splice(list.indexOf(id),1);else{list.push(id);if(list.length>2)list.shift();}
setPlan('field.tweak',list);
});
return b;
}))
]));

var bw=bowlersForBook(p);
var pickRow=function(title,path,list){
return h('div','pw-book-row',null,[h('small','pw-book-l',{text:title}),bw.length?h('div','pui-chips',null,bw.map(function(pl){
var id=String(pl.id),on=list.indexOf(id)>=0;
var b=h('button','pui-chipbtn'+(on?' is-on':''),{type:'button','aria-pressed':on?'true':'false'},K.nameEl('span',null,upper(pl.isPlayer?'YOU':pl.short||pl.name)));
b.addEventListener('click',function(ev){ev.stopPropagation();var l=list.slice();if(on)l.splice(l.indexOf(id),1);else{l.push(id);if(l.length>2)l.shift();}setPlan(path,l);});
return b;
})):h('p','pui-fine',{text:'Picked from the side you lead in your next match.'})]);
};
body.push(h('div','pw-book',null,[
h('h4','pw-book-h',null,[icon('ball'),h('span',null,{text:'THE BOWLING'})]),
pickRow('THE NEW BALL','bowl.newBall',plan.bowl.newBall),pickRow('AT THE DEATH','bowl.death',plan.bowl.death),
bookRow('THE SPINNERS','bowl.spin',[['early','EARLY'],['auto','AUTO'],['late','LATE']],plan.bowl.spin),
bookRow('YOUR OWN OVERS','bowl.self',[['less','LESS'],['auto','AUTO'],['more','MORE']],plan.bowl.self,'Your vice-captain still picks the matchups: a spinner turning away from the striker, a batter\'s weaker suit.')
]));
var selfItems=[['0','AUTO']].concat([1,2,3,4,5,6,7].map(function(n){return[String(n),String(n)];}));
body.push(h('div','pw-book',null,[
h('h4','pw-book-h',null,[icon('bat'),h('span',null,{text:'THE BATTING'})]),
bookRow('THE ORDER (WHITE BALL)','order.policy',[['auto','AUTO'],['aggressive','POWER UP'],['solid','SOLID']],plan.order.policy),
h('div','pw-book-row',null,[h('small','pw-book-l',{text:'YOU BAT AT'}),K.chipRow(selfItems.map(function(x){return{id:x[0],label:x[1]};}),String(plan.order.self),function(v){setPlan('order.self',Number(v));},'Bat at')]),
h('p','pui-fine',{text:'On Match Day you can also move anyone up or down for that match.'})
]));
body.push(h('div','pw-book',null,[
h('h4','pw-book-h',null,[icon('cap'),h('span',null,{text:'TESTS AND REVIEWS'})]),
bookRow('DECLARATIONS','declare',[['auto','AUTO'],['attacking','EARLY'],['safe','LATE']],plan.declare),
bookRow('THE FOLLOW-ON','followOn',[['auto','AUTO'],['enforce','ENFORCE'],['bat','BAT AGAIN']],plan.followOn),
bookRow('REVIEWS','review',[['auto','AUTO'],['bold','BOLD'],['careful','CAREFUL']],plan.review),
bookRow('IN THE MATCH','prompts',[[true,'ASK ME'],[false,'LEAVE IT TO ME']].map(function(x){return[String(x[0]),x[1]];}),String(plan.prompts!==false),
'ASK ME: the bowling changes, declarations, the follow-on and reviews come to you in the middle while you play.')
]));
var histL=p.captaincy&&p.captaincy.history||[];
if(histL.length){
body.push(label('PAST CAPTAINCIES'));
body.push(h('ul','pw-caphist',null,histL.map(function(x){
return h('li',null,[h('b',null,{text:upper(x.teamName)}),h('span','num',{text:'S'+x.from+'\u2013'+x.to+' · P'+x.m+' W'+x.w+' L'+x.l}),h('small',null,{text:{stripped:'RELIEVED',resigned:'STEPPED DOWN',moved:'MOVED ON',dropped:'DROPPED',retired:'RETIRED'}[x.why]||''})]);
})));
}
return K.panelScreen({title:'CAPTAINCY',cls:'pui-panel--captain panel--wide',scrollKey:'captain',body:body});
},'Captaincy');


var REC_FMTS=[{id:'Test',label:'TEST'},{id:'ODI',label:'ODI'},{id:'T20I',label:'T20I'}];

var REC_ALL=[{id:'FC',label:'FIRST-CLASS'},{id:'T20',label:'T20'}];
var REC_NOTE={Test:'INTERNATIONAL TEST',ODI:'INTERNATIONAL ODI',T20I:'INTERNATIONAL T20I',FC:'ALL FIRST-CLASS CRICKET',T20:'ALL SENIOR T20 CRICKET'};
var REC_LEVELS={FC:['international','domestic'],T20:['international','domestic','franchise']};
var CAREER_KINDS=[{id:'runs',label:'RUNS',unit:'RUNS'},{id:'wkts',label:'WICKETS',unit:'WKTS'},{id:'hundreds',label:'HUNDREDS',unit:'100s'},{id:'matches',label:'MATCHES',unit:'MATCHES'}];
function yourBest(p,fk,key){
var R=Pro(),f=fk==='Test'||fk==='FC'?'TEST':fk==='ODI'?'ODI':'T20';
if(REC_LEVELS[fk]){
var best=null;
REC_LEVELS[fk].forEach(function(lv){
var b=yourBestAt(p,f,lv,key);
if(b&&(!best||(key==='f50'||key==='f100'?b.v<best.v:b.v>best.v)))best=b;
});
return best;
}
return yourBestAt(p,f,'international',key);
}
function yourBestAt(p,f,level,key){
var R=Pro();
var st=call(R,'stats',[p,{format:f,level:level}],null),fst=call(R,'fastest',[p,f,level],{fifty:null,hundred:null});
if(key==='hs')return st&&st.batting&&st.batting.inns?{v:st.batting.hs,text:st.batting.hsText}:null;
if(key==='bb')return st&&st.bowling&&st.bowling.bbR!==null&&st.bowling.wkts?{v:st.bowling.bbW*1000-st.bowling.bbR,text:st.bowling.bbi}:null;
if(key==='f50')return fst&&fst.fifty?{v:fst.fifty.balls,text:fst.fifty.balls+(fst.fifty.balls===1?' BALL':' BALLS')}:null;
if(key==='f100')return fst&&fst.hundred?{v:fst.hundred.balls,text:fst.hundred.balls+(fst.hundred.balls===1?' BALL':' BALLS')}:null;
return null;
}
function chaseLine(r,mine,key){
if(!mine)return null;
if(key==='hs')return mine.v>r.v?'YOURS. IT IS YOURS.':(r.v+1-mine.v)+' RUNS SHORT';
if(key==='f50'||key==='f100')return mine.v<r.v?'YOURS.':'NEED '+(mine.v-r.v+1)+' FEWER';
if(key==='bb')return null;
return null;
}
PUI.define('records',function(d){
var p=K.player(d),W=Wd(),st=ui('records',{fmt:'ODI',kind:'runs',ev:null,oddG:'bat'});

var YU=TC.ProU19UI&&typeof TC.ProU19UI.records==='function'&&call(TC.ProU19UI,'hasRecords',[p],false)?TC.ProU19UI:null;
if(!YU&&st.fmt==='U19')st.fmt='ODI';

var pick=function(id){st.fmt=id;K.refresh();};
var sub=h('div','pw-rectabs',null,[K.segmented(REC_FMTS,st.fmt,pick,'Record format','pui-tabs'),
K.segmented(YU?REC_ALL.concat([{id:'U19',label:'U19'}]):REC_ALL,st.fmt,pick,'Record format','pui-tabs')]);
if(YU&&st.fmt==='U19')return K.panelScreen({title:'RECORDS',cls:'pui-panel--records pui-panel--u19rec',scrollKey:'records-u19',sub:sub,body:call(YU,'records',[p],[])||[]});
if(!W)return K.panelScreen({title:'RECORDS',sub:sub,body:[K.empty('Start a Pro Career to fill the record book.','rank')]});
var bk=call(W,'recordBook',[st.fmt],null),body=[];

if(PUI.has&&PUI.has('book'))body.push(btn('btn-secondary btn-block pw-mybook',[icon('book'),h('span',null,{text:'MY BOOK'}),icon('next')],function(){K.open('book',{});},{fid:'rec-mybook'}));
if(bk){
body.push(label('YOUR RECORDS',h('span','pui-label-note',{text:REC_NOTE[st.fmt]||''})));
body.push(h('ul','pw-recs',null,bk.rows.map(function(r,i){
var mine=yourBest(p,bk.fk,r.key),chase=chaseLine(r,mine,r.key);
var li=h('li','pw-rec tx-item'+(r.you?' is-you':'')+(r.old?' is-old':''),{style:{'--i':String(i)}},[
h('small','pw-rec-l',{text:r.label}),
h('b','pw-rec-v num',null,[h('span',null,{text:r.value}),r.unit?h('small',null,{text:' '+r.unit}):null]),
h('span','pw-rec-who',null,[r.holder.code?flagEl(r.holder.code,'pw-flag--sm'):null,h('span',null,{title:r.holder.name+(r.holder.name2?' & '+r.holder.name2:'')},[r.you?'YOU: ':null].concat(r.holder.name2?[K.nameEl('span',null,K.shortName(r.holder.name)),' & ',K.nameEl('span',null,K.shortName(r.holder.name2))]:[K.nameEl('span',null,fitWho(r.holder.name))]))]),
h('small','pw-rec-when',{text:(r.vsName?'v '+r.vsName+' · ':'')+r.year+(r.prev?' · WAS '+r.prev.value+' ('+r.prev.name+')':'')}),
mine?h('small','pw-rec-you'+(chase&& /^YOURS/.test(chase)?' is-gold':''),{text:'YOUR BEST: '+mine.text+(chase?' · '+chase:'')}):null
]);
return recOpen(li,r,{format:bk.fk==='Test'||bk.fk==='FC'?'TEST':bk.fk==='ODI'?'ODI':'T20',book:upper(REC_NOTE[st.fmt]||st.fmt)});
})));
if(bk.log.length){
body.push(label('RECENTLY BROKEN'));
body.push(h('ul','pui-newslist pw-reclog',null,bk.log.slice(0,8).map(function(x,i){return K.newsItem({kind:'world',tag:'record',text:x.text,season:x.season,read:true},i,false);})));
}


var R=Tr(),hist=(call(W,'events',[],{history:[]})||{history:[]}).history,books=call(W,'eventBooks',[st.fmt],[])||[];
if(books.length){
body.push(label('TOURNAMENT RECORDS'));
if(!books.some(function(b){return b.id===st.ev;}))st.ev=books[0].id;
if(books.length>1)body.push(K.chipRow(books.map(function(b){var d0=R&&R.DEFS[b.id];return{id:b.id,label:upper(d0?d0.short:b.short||b.name)};}),st.ev,function(id){st.ev=id;K.refresh();},'Tournament'));
var bv=books.filter(function(b){return b.id===st.ev;})[0],titles={},best=null;
hist.forEach(function(x){if(x.id===bv.id)titles[x.champion]=(titles[x.champion]||0)+1;});
Object.keys(titles).forEach(function(c){if(!best||titles[c]>best.n)best={code:c,n:titles[c]};});
body.push(h('div','pw-evrec',null,[trophyEl(trophyOf(bv.id),'pw-cup--xs'),h('span',null,[h('b',null,{text:upper(bv.name)}),
best?h('small',null,[h('span',null,{text:'MOST TITLES: '}),flagEl(best.code,'pw-flag--sm'),h('span',null,{text:upper(natName(best.code))+' ×'+best.n})])
:h('small',null,{text:bv.league?'A SEASON\u2019S RECORDS AND THE BEST EVER':'EVERY EDITION\u2019S BEST'})])]));
body.push(bookRows(bv,p));
var blog=bookLog(bv,4);
if(blog){body.push(label('RECENTLY BROKEN',h('span','pui-label-note',{text:upper(R&&R.DEFS[bv.id]?R.DEFS[bv.id].short:bv.name)})));body.push(blog);}
}
}

var ob=TC.OddballsUI&&TC.OddballsUI.ready()?call(W,'oddBook',[st.fmt],null):null;
if(ob&&ob.groups.length){
if(!ob.groups.some(function(g){return g.g===st.oddG;}))st.oddG=ob.groups[0].g;
body.push(label('THE ODDBALLS',h('span','pui-label-note',{text:'THE ODD RECORDS'})));
body.push(K.chipRow(ob.groups.map(function(g){return{id:g.g,label:g.title};}),st.oddG,function(id){st.oddG=id;K.refresh();},'Oddballs'));
body=body.concat(TC.OddballsUI.cards(ob.groups.filter(function(g){return g.g===st.oddG;}),{d:d,fid:'rec-odd-',cls:'pw-odd'}));
}

if(REC_LEVELS[st.fmt])return K.panelScreen({title:'RECORDS',cls:'pui-panel--records panel--wide',scrollKey:'records-'+st.fmt,sub:sub,body:body});
body.push(label('ALL-TIME LISTS',h('span','pui-label-note',{text:'THE RETIRED INCLUDED'})));
body.push(K.chipRow(CAREER_KINDS,st.kind,function(id){st.kind=id;K.refresh();},'Career record'));
var meta=CAREER_KINDS.filter(function(k){return k.id===st.kind;})[0],list=call(W,'records',[st.fmt,st.kind,10],[])||[];
body.push(list.length?h('ol','pui-wranks',null,list.map(function(r){
return h('li','pui-wrank pui-rec'+(r.rank<=3?' is-medal is-medal--'+r.rank:'')+(r.you?' is-you':'')+(r.retired?' is-retired':''),null,K.nameBtn({id:r.id,name:r.name,short:r.short,nation:r.nation,world:true},d,[
h('b','pui-wrank-n num',{text:String(r.rank)}),K.flag(r.nation,'pui-wrank-flag'),
h('span','pui-rec-id',null,[K.fitName('pui-wrank-name',r.you?upper(p.name)+' (YOU)':upper(r.name)),h('small',null,[r.retired?h('i','pui-rec-ret',{text:'RETIRED'}):null,fmtInt(r.matches)+' '+plural(r.matches,'MATCH','MATCHES')])]),
h('span','pui-rec-v num',null,[h('b',null,{text:fmtInt(r.value)}),h('small',null,{text:meta.unit})])],'pui-wrank-btn'));
})):K.empty('No '+st.fmt+' cricket on the books yet.','rank'));
return K.panelScreen({title:'RECORDS',cls:'pui-panel--records panel--wide',scrollKey:'records-'+st.fmt+st.kind,sub:sub,body:body});
},'Records');


var FEED_TABS=[{id:'all',label:'ALL'},{id:'fans',label:'FANS'},{id:'pundits',label:'PUNDITS'},{id:'team',label:'TEAM'},{id:'rival',label:'RIVAL'},{id:'world',label:'WORLD'}];
var MOOD={adored:'ADORED',liked:'LIKED',mixed:'MIXED',restless:'RESTLESS',hostile:'HOSTILE'};
function postEl(x,i){
var v=x.voice;
return h('li','pw-post tx-item pw-post--'+v.kind+(x.isNew?' is-new':'')+(x.replyTo?' is-reply':''),{style:{'--i':String(Math.min(i,12))}},[
h('span','pw-av',{style:{background:v.color},'aria-hidden':'true',text:v.initials}),
h('div','pw-post-b',null,[
h('div','pw-post-h',null,[h('b',null,{text:v.name}),v.verified?icon('tick','pw-tick'):null,h('small',null,{text:v.handle}),h('small','pw-post-when num',{text:x.when})]),
K.worldWords?K.worldWords('p','pw-post-t',x.text):h('p','pw-post-t',{text:x.text}),
h('div','pw-post-f num',null,[h('span',null,[icon('heart'),h('span',null,{text:TC.ProFeed&&TC.ProFeed.fmtNum?TC.ProFeed.fmtNum(x.likes):String(x.likes)})]),
h('span',null,[icon('repost'),h('span',null,{text:String(x.reposts)})]),x.callback?h('i','pw-post-cb',{text:'REMEMBERS'}):null])
])
]);
}
function sparkSvg(vals){
if(!vals||vals.length<2)return'';
var mx=Math.max.apply(null,vals.map(Math.abs).concat([1])),w=120,hh=32,n=vals.length;
var pts=vals.map(function(v,i){return(i*w/(n-1)).toFixed(1)+','+(hh/2-v/mx*(hh/2-2)).toFixed(1);}).join(' ');
return'<svg viewBox="0 0 '+w+' '+hh+'" class="pw-spark" aria-hidden="true"><path d="M0 '+hh/2+'H'+w+'" class="pw-spark-0"/><polyline points="'+pts+'" class="pw-spark-l"/></svg>';
}
PUI.define('feed',function(d){
var p=K.player(d),F=Fd(),st=ui('feed',{tab:'all',n:30});
if(!F)return K.panelScreen({title:'THE FEED',body:[K.empty('Something went wrong opening this screen. Go back and try again.','feed')]});
var s=F.stats(p),list=F.posts(p,{filter:st.tab,limit:st.n});


if(!d.__seen){
d.__seen=true;
K.later(function(){
K.act('onFeedSeen',[],function(){
F.markSeen(p);
var S=K.state();
if(S.screen!=='feed'|| !S.screenEl||S.data!==d){K.refresh();return;}
list.forEach(function(x){x.isNew=false;});
var marked=S.screenEl.querySelectorAll('.pw-post.is-new');
for(var i=0;i<marked.length;i++)marked[i].classList.remove('is-new');
});
},1200);
}
var head=h('div','pw-feedhead',null,[
h('div','pw-feedhead-n',null,[h('b','num',{text:s.followersText}),h('small',null,{text:'FOLLOWERS'})]),
h('div','pw-feedhead-d',null,[h('b','num '+(s.delta>=0?'is-up':'is-down'),{text:(s.delta>=0?'+':'')+fmtInt(s.delta)}),h('small',null,{text:'LAST MATCH'})]),
h('div','pw-feedhead-m',null,[h('b','pw-mood pw-mood--'+s.mood,{text:MOOD[s.mood]||'MIXED'}),h('small',null,{text:'THE MOOD'})]),
h('span','pw-feedhead-s',{html:sparkSvg(s.trend)})
]);


var posts=[list.length?K.lazyList('ul','pw-posts',list,postEl,8,6):K.empty(st.tab==='rival'?'Your rival hasn\u2019t posted yet.':'Nothing here yet. Play a match.','feed')];
if(list.length>=st.n)posts.push(btn('btn-secondary btn-block',[h('span',null,{text:'OLDER POSTS'})],function(){st.n+=30;K.refresh();},{fid:'feed-more'}));
var body=[h('div','pls-col pls-col--a',null,[head,K.chipRow(FEED_TABS,st.tab,function(id){st.tab=id;st.n=30;K.refresh();},'Feed filter')]),
h('div','pls-col pls-col--b',null,posts)];
return K.panelScreen({title:'THE FEED',cls:'pui-panel--feed',scrollKey:'feed-'+st.tab,body:body});
},'The feed');

WU.hubSide=function(p){
var F=Fd();
if(!F|| !p)return null;
var s=F.stats(p),list=F.posts(p,{filter:'all',limit:6});
var open=function(){K.open('feed',{});};
return h('section','pw-side',{'aria-label':'The feed'},[
label('THE FEED',h('span','pui-label-note num',{text:s.followersText+' FOLLOWERS'})),
list.length?h('ul','pw-posts pw-posts--mini pw-posts--side',null,list.map(postEl))
:K.empty('Nothing here yet. Play a match.','feed'),
btn('btn-secondary btn-block pw-side-go',[icon('feed'),h('span',null,{text:'OPEN THE FEED'})],open,{fid:'hub-feed'})
]);
};

WU.feedReacts=function(posts){
if(!posts|| !posts.length)return null;
return h('section','pw-reacts',null,[label('THE FEED REACTS'),h('ul','pw-posts pw-posts--mini',null,posts.slice(0,3).map(postEl)),
btn('btn-secondary btn-sm',[icon('feed'),h('span',null,{text:'OPEN THE FEED'})],function(){K.open('feed',{});},{fid:'pm-feed'})]);
};


var ROLE_F=[{id:'',label:'ALL ROLES'},{id:'batter',label:'BAT'},{id:'bowler',label:'BOWL'},{id:'allrounder',label:'AR'},{id:'keeper',label:'WK'}];
var AGE_F=[{id:'',label:'ANY AGE'},{id:'u21',label:'U21'},{id:'u25',label:'U25'},{id:'25-30',label:'25-30'},{id:'31+',label:'31+'}];
var OVR_F=[{id:'',label:'ANY RATING'},{id:'60',label:'RATED 60+'},{id:'70',label:'70+'},{id:'80',label:'80+'}];
var SORT_F=[{id:'ovr',label:'RATING'},{id:'potential',label:'POTENTIAL'},{id:'age',label:'AGE'},{id:'form',label:'FORM'},{id:'runs',label:'RUNS'},{id:'wkts',label:'WICKETS'}];
var ROLE_SHORT={batter:'BAT',pace:'PACE',spin:'SPIN',allrounder_pace:'AR',allrounder_spin:'AR'};
function playerRow(r,d,i){
var cmp=btn('btn-icon pw-cmpbtn',icon('compare'),function(){K.open('compare',{b:r.id});},{label:'Compare with you',fid:'cmp-'+r.id});
return h('li','pw-prow tx-item'+(r.you?' is-you':'')+(r.status==='retired'?' is-retired':''),{style:{'--i':String(Math.min(i,12))}},[
K.nameBtn({id:r.id,name:r.name,short:r.short,nation:r.nation,world:true},d,[
h('span','pw-prow-ovr num',{text:String(r.ovr)}),K.flag(r.nation,'pui-wrank-flag'),


h('span','pw-prow-id',null,[h('b',null,[K.fitName('pw-prow-n',r.you?upper(r.name)+' (YOU)':upper(r.name))]),
h('small',null,[r.star?icon('star','pw-star'):null,h('span',null,{text:[ROLE_SHORT[r.role]||'',r.keeper?'WK':'','AGE '+r.age,r.potential&&r.age<=24?'POT '+r.potential:'',r.caps?r.caps+' CAPS':'',r.status==='retired'?'RETIRED':r.teamName?upper(r.teamName):''].filter(Boolean).join('\u00a0· ')})])]),
r.value!==null&&r.value!==undefined?h('span','pw-prow-v num',{text:fmtInt(r.value)}):null],'pw-prow-btn'),
r.you?null:cmp
]);
}
PUI.define('players',function(d){
var p=K.player(d),W=Wd(),st=ui('players',{q:'',nation:'',role:'',age:'',ovr:'',sort:'ovr',status:'active',n:40,fmt:'T20I'});
if(!W)return K.panelScreen({title:'PLAYERS',body:[K.empty('Start a Pro Career to see the players.','search')]});
var age=st.age==='u21'?[0,21]:st.age==='u25'?[0,25]:st.age==='25-30'?[25,30]:st.age==='31+'?[31,99]:null;
var res=call(W,'list',[{q:st.q,nation:st.nation||undefined,role:st.role||undefined,ageMin:age?age[0]:undefined,ageMax:age?age[1]:undefined,
ovrMin:st.ovr?Number(st.ovr):undefined,status:st.status,sort:st.sort,format:st.fmt,limit:st.n}],{total:0,rows:[]});
var input=h('input','pw-search',{type:'search',placeholder:'Search a name\u2026',value:st.q,'aria-label':'Search players','data-fid':'pl-search',autocomplete:'off'});
var tmr=0;
input.addEventListener('input',function(){clearTimeout(tmr);tmr=setTimeout(function(){st.q=input.value;st.n=40;K.refresh();var el=document.querySelector('.pw-search');if(el){el.focus();try{el.setSelectionRange(el.value.length,el.value.length);}catch(e){}}},260);});
input.addEventListener('click',function(ev){ev.stopPropagation();});
var nations=[{id:'',label:'ALL NATIONS'}].concat((TC.ProData&&TC.ProData.NATIONS||[]).map(function(n){return{id:n.code,label:[K.flag(n.code,'pw-flag--chip'),h('span',null,{text:n.code})]};}));


var set=function(k){return function(id){st[k]=id;if(k!=='sort')st.n=40;K.refresh();};};
var pick=K.pickerRow?K.pickerRow([
{key:'sort',label:'SORT',items:SORT_F,value:st.sort,onChange:set('sort'),always:true},
{key:'nation',label:'NATION',items:nations,value:st.nation,onChange:set('nation')},
{key:'role',label:'ROLE',items:ROLE_F,value:st.role,onChange:set('role')},
{key:'age',label:'AGE',items:AGE_F,value:st.age,onChange:set('age')},
{key:'ovr',label:'RATING',items:OVR_F,value:st.ovr,onChange:set('ovr')},
{key:'status',label:'STATUS',items:[{id:'active',label:'PLAYING'},{id:'retired',label:'RETIRED'},{id:'all',label:'EVERYONE'}],value:st.status,onChange:set('status')}
],'Player filters'):null;
var body=[
h('div','pw-searchrow',null,[icon('search'),input]),
pick,
label(pick?'FOUND':'SORT BY',h('span','pui-label-note num',{text:fmtInt(res.total)+' '+plural(res.total,'PLAYER')})),
pick?null:K.chipRow(SORT_F,st.sort,function(id){st.sort=id;K.refresh();},'Sort')
];
if(st.sort==='runs'||st.sort==='wkts')body.push(K.segmented([{id:'Test',label:'TEST'},{id:'ODI',label:'ODI'},{id:'T20I',label:'T20I'}],st.fmt,function(id){st.fmt=id;K.refresh();},'List format','pui-tabs'));
var list=[res.rows.length?K.lazyList('ol','pw-plist',res.rows,function(r,i){return playerRow(r,d,i);},12,8):K.empty('No players match. Loosen a filter.','search')];
if(res.total>res.rows.length)list.push(btn('btn-secondary btn-block',[h('span',null,{text:'SHOW MORE ('+(res.total-res.rows.length)+')'})],function(){st.n+=40;K.refresh();},{fid:'pl-more'}));


body=[h('div','pls-col pls-col--a',{'data-scroll':'players-f'},body),h('div','pls-col pls-col--b',{'data-scroll':'players-l'},list)];
return K.panelScreen({title:'PLAYERS',cls:'pui-panel--players panel--wide',scrollKey:'players',body:body});
},'Players');


var CMP_FMTS=[{id:'Test',label:'TEST'},{id:'ODI',label:'ODI'},{id:'T20I',label:'T20I'},{id:'T20',label:'T20'},{id:'FC',label:'FC'}];
var RGROUPS=[['BATTING',['timing','power','placement','vsPace','vsSpin','temperament']],['BOWLING',['accuracy','pace','movement','variation','stamina']],['FIELDING',['catching']]];
var RNAME={timing:'TIMING',power:'POWER',placement:'PLACEMENT',vsPace:'V PACE',vsSpin:'V SPIN',temperament:'TEMPERAMENT',accuracy:'ACCURACY',pace:'PACE',
movement:'MOVEMENT',variation:'VARIATION',stamina:'STAMINA',catching:'CATCHING'};

function wheelSvg(r,cls){
r=r||{};
var pl=num(r.placement,40)/99,pw=num(r.power,40)/99,tm=num(r.timing,40)/99,out='';
var bias=[0.95,0.75,0.55,0.7,1,0.8,0.6,0.85];
for(var s=0;s<8;s++){
var a0=(s*45-90-20)*Math.PI/180,a1=(s*45-90+20)*Math.PI/180,len=20+35*clamp(pw*0.6+bias[s]*pl*0.5,0,1);
var op=(0.25+0.7*clamp(pl*bias[s]+0.1,0,1)).toFixed(2);
out+='<path d="M60 60L'+(60+len*Math.cos(a0)).toFixed(1)+' '+(60+len*Math.sin(a0)).toFixed(1)+'A'+len.toFixed(1)+' '+len.toFixed(1)+' 0 0 1 '+
(60+len*Math.cos(a1)).toFixed(1)+' '+(60+len*Math.sin(a1)).toFixed(1)+'Z" class="pw-wh-s" style="opacity:'+op+'"/>';
}
return'<svg viewBox="0 0 120 120" class="pw-wheel '+(cls||'')+'" aria-hidden="true"><circle cx="60" cy="60" r="57" class="pw-wh-g"/><circle cx="60" cy="60" r="30" class="pw-wh-r"/>'+out+
'<circle cx="60" cy="60" r="'+(6+10*tm).toFixed(1)+'" class="pw-wh-t"/></svg>';
}

function pitchSvg(r,style,seed,cls,arm){
r=r||{};
var bend=(style==='legspin'?12: -12)*(arm==='L'? -1:1);
var acc=num(r.accuracy,30)/99,mv=num(r.movement,30)/99,pace=num(r.pace,30)/99,spin=style==='offspin'||style==='legspin',out='';
var rnd=TC.Util&&TC.Util.makeRng?TC.Util.makeRng((seed||7)>>>0):Math.random;
for(var i=0;i<14;i++){
var sd=4+22*(1-acc),x=40+(rnd()-0.5)*sd*2,y=64+(rnd()-0.5)*sd*2.6;
out+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="2.6" class="pw-pm-d"/>';
}
var tr=spin?'M40 92Q'+(40+bend*mv)+' 70 40 30':'M40 104L'+(40+10*mv)+' 64L'+(40+16*mv)+' '+(30-10*pace);
return'<svg viewBox="0 0 80 120" class="pw-pmap '+(cls||'')+'" aria-hidden="true"><rect x="18" y="8" width="44" height="104" rx="3" class="pw-pm-p"/><path d="M18 28h44M18 92h44" class="pw-pm-c"/>'+
'<path d="'+tr+'" class="pw-pm-t"/>'+out+'</svg>';
}
function cmpPlayer(p,id){
var W=Wd();
if(id==='you'||id===p.id){
return{id:p.id,name:p.name,nation:p.nation,role:p.role,style:p.style,arm:p.arm,age:p.age,ovr:call(Pro(),'ovr',[p],0),ratings:p.ratings,you:true,look:K.lookOf(p)};
}
var v=W?call(W,'player',[id],null):null;
return v?{id:v.id,name:v.name,nation:v.nation,role:v.role,style:v.style,arm:v.arm,age:v.age,ovr:v.worth,ratings:v.ratings,you:v.you,look:v.look,star:v.star}:null;
}
function cmpHead(x,side){
return h('div','pw-cmp-head pw-cmp-head--'+side+(x.you?' is-you':''),null,[
K.lazyPortrait?K.lazyPortrait(x.look,K.kitOf(K.nationOf(x.nation)),'pw-cmp-img'):null,
h('b','tc-fit pw-cmp-n',null,K.nameEl('span',null,upper(x.you?'YOU':x.name))),h('small',null,[K.flag(x.nation,'pw-flag--sm'),h('span',null,{text:(ROLE_SHORT[x.role]||'')+' · AGE '+x.age})]),
h('span','pw-cmp-ovr num',{text:String(x.ovr)})]);
}
function fmtVal(k,v,s){
if(v===null||v===undefined)return'\u2014';
if(k==='best')return s&&s.best?s.best:'\u2014';
if(k==='hs')return s?s.hs+(s.hsNotOut?'*':''):String(v);
if(typeof v==='number'&&Math.round(v)!==v)return v.toFixed(k==='econ'?2:1);
return fmtInt(v);
}
PUI.define('compare',function(d){
var p=K.player(d),W=Wd(),st=ui('compare',{fmt:'T20I'}),a=cmpPlayer(p,d.a||'you'),b=cmpPlayer(p,d.b);
if(!a|| !b)return K.panelScreen({title:'COMPARE',body:[K.empty('Pick somebody to compare from the player list.','compare')]});
var sub=K.segmented(CMP_FMTS,st.fmt,function(id){st.fmt=id;K.refresh();},'Compare format','pui-tabs');
var cmp=W?call(W,'compare',[a.id,b.id,st.fmt],null):null;
var body=[h('div','pw-cmp-heads',null,[cmpHead(a,'a'),h('span','pw-cmp-vs',{text:'V'}),cmpHead(b,'b')])];
body.push(label('THE SKILL MAP'));
body.push(h('div','pw-cmp-maps',null,[
h('div','pw-cmp-map',null,[h('small','pw-cmp-cap pw-cmp-cap--a tc-fit',null,K.nameEl('span',null,a.you?'YOU':upper(a.name))),h('span',null,{html:wheelSvg(a.ratings,'is-a')}),h('span',null,{html:pitchSvg(a.ratings,a.style,3,'is-a',a.arm)})]),
h('div','pw-cmp-map',null,[h('small','pw-cmp-cap pw-cmp-cap--b tc-fit',null,K.nameEl('span',null,b.you?'YOU':upper(b.name))),h('span',null,{html:wheelSvg(b.ratings,'is-b')}),h('span',null,{html:pitchSvg(b.ratings,b.style,5,'is-b',b.arm)})])]));
body.push(h('p','pui-fine',{text:'The wagon wheel: placement spreads the shots, power lengthens them, timing is the ring. The pitch map: accuracy tightens the marks, movement bends the trail.'}));
RGROUPS.forEach(function(g){
body.push(label(g[0]));
body.push(h('ul','pw-bars',null,g[1].map(function(k){
var va=num(a.ratings&&a.ratings[k],0),vb=num(b.ratings&&b.ratings[k],0);
return h('li',null,[h('b','num'+(va>vb?' is-edge':''),{text:String(va)}),
h('span','pw-bar pw-bar--a',null,h('i',null,{style:{width:va+'%'}})),h('small',null,{text:RNAME[k]}),
h('span','pw-bar pw-bar--b',null,h('i',null,{style:{width:vb+'%'}})),h('b','num'+(vb>va?' is-edge':''),{text:String(vb)})]);
})));
});
if(cmp){
body.push(label('THE NUMBERS',h('span','pui-label-note',{text:st.fmt==='T20'?'DOMESTIC + FRANCHISE':st.fmt==='FC'?'FIRST-CLASS':'INTERNATIONAL'})));
var A=cmp.a.stats,B=cmp.b.stats;
if(!A&& !B)body.push(K.empty('Neither has played this format.','compare'));
else body.push(h('ul','pw-nums',null,cmp.edges.map(function(e){
return h('li',null,[h('b','num'+(e.better==='a'?' is-edge':''),{text:fmtVal(e.key,e.a,A)}),h('small',null,{text:e.label}),h('b','num'+(e.better==='b'?' is-edge':''),{text:fmtVal(e.key,e.b,B)})]);
})));
}
return K.panelScreen({title:'COMPARE',cls:'pui-panel--compare',scrollKey:'cmp-'+st.fmt,sub:sub,body:body});
},'Compare');


var LEVEL_WORD={club:'CLUB',domestic:'DOMESTIC',franchise:'FRANCHISE',international:'INTERNATIONAL'};
PUI.define('saves',function(d){
var R=Pro(),slots=call(R,'slots',[],[])||[];
var body=[h('p','sec-note',{text:'3 slots, with automatic backups.'}),
h('p','pui-fine pw-slots-kept',{text:'Delete a career and its numbers stay in your Record Book.'})];

var cl=null;
try{cl=TC.PlayGames&&typeof TC.PlayGames.cloudLine==='function'?TC.PlayGames.cloudLine():null;}catch(eC){cl=null;}
if(cl)body.push(h('p','pw-cloud pw-cloud--'+cl.kind,{role:'status'},[icon(cl.kind==='saved'?'check':'save','pw-cloud-ic'),h('span',null,{text:cl.text.replace(/ · /g,'\u00a0· ')})]));

if(TC.YourSaves&&typeof TC.YourSaves.open==='function'){
body.push(h('p','pw-slots-ys',null,btn('btn-secondary btn-sm',[h('span',null,{text:'YOUR SAVES'}),icon('next')],function(){TC.YourSaves.open('pro');},{fid:'slot-your-saves'})));
}
body.push(h('div','pw-slots',null,slots.map(function(s){
var c=s.card,kids=[h('small','pw-slot-n',null,[h('span',null,{text:'SLOT '+s.n+(s.active?' · PLAYING':'')}),
c&&c.custom&&TC.ProCustomUI?TC.ProCustomUI.chip('pcu-chip--slot'):null,
c&&c.cheat&&TC.CheatUI?TC.CheatUI.chip('pcu-chip--slot'):null])];
if(c){
kids.push(h('div','pw-slot-id',null,[K.lazyPortrait?K.lazyPortrait(K.lookOf(c),K.kitOf(K.nationOf(c.nation)),'pw-slot-img'):null,h('div',null,[
h('b','tc-fit pw-slot-name',null,K.nameEl('span',null,upper(c.name))),h('span',null,[K.flag(c.nation,'pw-flag--sm'),h('span',null,{text:upper(K.nationOf(c.nation).name)+' · '+(ROLE_SHORT[c.role]||c.role)})]),
h('span','num',{text:'SEASON '+c.season+' · AGE '+c.age+' · OVR '+c.ovr+(c.retired?' · RETIRED':'')}),
h('small',null,{text:K.marks((LEVEL_WORD[c.level]||'')+' · '+c.matches+' '+plural(c.matches,'MATCH','MATCHES')+' · SAVED '+ago(c.savedAt))})])]));
kids.push(h('div','pw-slot-act',null,[
s.active?K.pill(h('b',null,{text:'IN USE'}),'pui-pill--fmt'):btn('btn-primary btn-sm',[h('span',null,{text:'PLAY'}),icon('play')],function(){doAct('onSlotPlay',[s.n],function(){R.useSlot(s.n);});},{fid:'slot-play-'+s.n}),
K.confirmBtn('btn-secondary btn-sm','DELETE','TAP AGAIN: DELETE',function(){doAct('onSlotDelete',[s.n],function(){R.deleteSlot(s.n);});},{fid:'slot-del-'+s.n,icon:'trash'})]));
if(s.backups.length){
kids.push(h('ul','pw-bks',null,s.backups.map(function(b){
return h('li',null,[icon('restore'),h('span',null,[h('b',null,{text:b.label}),h('small','num',{text:b.matches+' '+plural(b.matches,'MATCH','MATCHES')+'\u00a0· OVR '+b.ovr+'\u00a0· '+ago(b.savedAt)})]),
K.confirmBtn('btn-secondary btn-sm','RESTORE','TAP AGAIN',function(){doAct('onRestore',[s.n,b.id],function(){R.restore(s.n,b.id);});},{fid:'slot-rs-'+s.n+'-'+b.id})]);
})));
}
}else if(s.damaged){
kids.push(h('p','pui-fine',{text:'This save could not be read. Its backups are below, if it has any.'}));
kids.push(K.confirmBtn('btn-secondary btn-sm','CLEAR IT','TAP AGAIN',function(){doAct('onSlotDelete',[s.n],function(){R.deleteSlot(s.n);});},{fid:'slot-del-'+s.n}));
}else{
kids.push(h('p','pw-slot-empty',{text:'EMPTY'}));
kids.push(btn('btn-primary btn-sm',[h('span',null,{text:'NEW CAREER'}),icon('next')],function(){doAct('onSlotNew',[s.n],function(){R.useSlot(s.n);});},{fid:'slot-new-'+s.n}));
}
return h('section','pw-slot'+(s.active?' is-active':'')+(c?'':' is-empty'),null,kids);
})));
return K.panelScreen({title:'SAVES',cls:'pui-panel--saves',scrollKey:'saves',body:body});
},'Saves');









var NEWS={
'1.0.1':{
sub:'Fixes and things you asked for.',
items:[


{ic:'bat',t:'THE DUCK',d:'Out for 0 and a duck hatches out of the 0. It is golden for a first-ball 0. A small one sits by his 0 on the scoreboard too.'},
{ic:'cap',t:'ADVERTS FOR TICKETS',d:'Out of tickets, watch 1 advert for 1 ticket, or 2 adverts for all 3 back. Both deals are always on the card.'},
{ic:'bat',t:'TUTORIAL',d:'Try AIM, SWIPE and TAP, 6 balls each, then pick the one you like. Find it on the title screen: TUTORIAL.'},
{ic:'glove',t:'THE CATCHING LESSON',d:'Three practice catches. A band shows when to tap, and each catch says PERFECT, A BIT EARLY or A BIT LATE. In TUTORIAL.'},
{ic:'ball',t:'EVERY SHOT HAS ITS OWN MISS',d:'Play and miss and you see the shot you picked: a scoop, a cut, a ramp or a drive.'},
{ic:'edit',t:'A TRAIL FOR SWIPE',d:'With SWIPE batting, a blue line follows your finger.'},
{ic:'globe',t:'SIX NEW NATIONS',d:'Nepal, Canada, the UAE, Oman, Italy and Papua New Guinea are full teams. International sides show their flag.'},
{ic:'clock',t:'A CALMER PACE',d:'A little more time between balls. For more still: Settings \u203a GAME \u203a GAME PACE \u203a RELAXED.'},
{ic:'skip',t:'SKIP AN ADVERT WITH COINS',d:'Any advert can be skipped with coins: tap SKIP ADVERT before it plays.'},
{ic:'trophy',t:'MANAGER SEASONS BY ADVERTS',d:'After the free first season, you can unlock each Manager season by watching adverts.'},
{ic:'contract',t:'THE SHOP SAYS WHICH IS WHICH',d:'Each buy says what it includes and what it does not. The Full Game does not include the Manager Career.'},
{ic:'feed',t:'A NEW FAN IN THE FEED',d:'A second fan now posts about your Pro Career in THE FEED.'},
{ic:'globe',t:'GULLS',d:'Now and then, gulls land on the outfield at Australian and New Zealand grounds. They fly off when the ball comes near.'}
],
fixes:[
'A field change while you bat keeps the field map up until the ball is bowled. Settings \u203a GAME \u203a FIELD CHANGE ALERTS turns it off.',
'SET FIELD is easier to find when you bowl. You can save your own fields and use them in any match, in the Manager too.',
'On phones that struggle with the 3D, the picture now gets a little softer instead of freezing.',
'Adverts now load ahead of time. One plays as soon as you tap.',
'Adverts now load on connections the phone has not fully checked. Before, some players online were told they were offline.',
'Settings \u203a MORE \u203a YOUR SAVES lists every career and its older copies. You can restore any of them, and nothing is deleted.',
'Punjab and Gujarat now play in the Premier T20 League. It has ten sides, like the real one.',
'Nepal, the UAE and Afghanistan now have their own franchise leagues.',
'Matches use less memory. On a phone that still runs very slowly, the picture gets softer so the game keeps up.',
'A Manager challenge missed in its last season now shows its card at that season\'s end.',
'A Pro Career save that could not be read now comes back from its backup. RESTORE FROM GOOGLE PLAY works for it too.',
'Fewer crashes in long sessions and after a Super Over.',
'A Super Over won in a chase no longer says CHAMPIONS unless it was a final.',
'Back on a tie\'s Super Over card now goes back to where you started the match.',
'The bowler runs straight in, not around the umpire.',
'When a player bends over, the grass no longer shows through the waist.',
'The batting buttons no longer disappear after CLIP IT.',
'A tutorial step moves on after 5 misses instead of starting again and again.',
'A full phone no longer loses career matches without telling you.',
'Restoring from Google Play no longer takes a career back to an older save.',
'A Pro match where you never batted, bowled or fielded now gives your ticket back.',
'The words after a wicket stay up long enough to read.',
'OVER DONE no longer gets in the way of SIM and SKIP.',
'The inbox, THE FEED and THE WORLD open much faster on slower phones.',
'Less stutter when the ball reaches a fielder.',
'The score bar no longer loses OV or the team\'s short name for a whole innings.',
'The guard of honour now plays when your last match is a final.',
'A career whose last season you sim now gets its farewell and its place in the Hall of Fame.',
'A no ball says FREE HIT only in limited-overs games.',
'A Test\'s match centre no longer shows an overs limit.',
'Two players in one franchise side no longer share a surname.',
'No one under 17 plays a franchise league match, except in THE CHOSEN PRODIGY challenge.',
'The selectors\' call no longer says the same line every time.',
'Inbox messages open when you tap them, in Pro and Manager.',
'The bowler\'s name, arm and type stay on the batting bar for the whole over.',
'Long names are no longer cut off in the nation picker and THE SELECTORS\' ORDER.',
'On small phones, a Manager player\'s name no longer runs under the Close button.',
'An early miss no longer gets a commentary line about being late.',
'The speed gun and the OUT line name the ball\'s line the same way.',
'The SIM TO END notice no longer comes back in the nets after the match.'
]
},

'1.0.4':{
sub:'New shots, THE CHARGE and the Flat Bat.',
items:[
{ic:'bat',t:'20 NEW SHOTS',d:'Twenty new batting shots, each with its own look.'},
{ic:'bat',t:'THE CHARGE',d:'CHEEKY with the stick straight up: a real double step down the pitch and a big hit. Miss and you can be stumped.'},
{ic:'ball',t:'THE FLAT BAT',d:'Hit a short ball straight and lofted to send it flat back over the bowler.'},
{ic:'clock',t:'FEWER FREEZES',d:'The game runs more smoothly on budget phones.'}
],
fixes:[
'When you bowl, the over card no longer flickers.',
'In the daily challenge, RETRY starts clean, with no RUN button left over.',
'The shop shows clearer prices. You can also try a payment again.',
'The speed gun fits on small phones.'
]
},


'1.0.3':{
sub:'Real grounds and more choices in your career.',
items:[
{ic:'globe',t:'REAL GROUNDS',d:'More than 70 grounds made to look like real ones, from big stadiums to local club grounds, in all 22 countries.'},
{ic:'trophy',t:'REAL HOME GROUNDS',d:'Countries, league sides and many domestic sides play at home where the real side does. Tours move from ground to ground.'},
{ic:'clock',t:'MORE EVENING MATCHES',d:'Nine more real grounds now play under floodlights, from Nottingham and Adelaide to Kandy.'},
{ic:'glove',t:'ONE BIG FIELDING BUTTON',d:'Catch, dive, stop and throw with the same button. For a dive, press DIVE, then CATCH.'},
{ic:'bat',t:'AN EASIER START',d:'Batting is a little easier in your first career seasons. The help fades as you improve and ends after season 5.'},
{ic:'glove',t:'SMOOTHER CATCHES',d:'Fielders and keepers land with the ball and bring it in before they celebrate.'},
{ic:'ball',t:'SET FIELD',d:'One big button when you bowl. Pick a ready-made field, like SLIP CORDON or YORKERS, or place every fielder yourself.'},
{ic:'cap',t:'SMARTER CAPTAINS',d:'The other captain sets a field for the bowler, the batter and the score. When it changes while you bat, one line tells you why.'},
{ic:'bat',t:'CALL YOUR OWN RUNS',d:'Settings > CONTROLS > RUNNING: MANUAL. You call every run, and you can be run out. AUTO stays as it was.'},
{ic:'ball',t:'A GENTLER START',d:'Your first ball waits until you are ready, and the career now tells you where the season is and why you did not bat.'},
{ic:'ball',t:'PICK THE BOWLER',d:'Quick Match and Play a Match: when a change is due, you choose who bowls the next over. PAUSE has CHANGE BOWLER for any over.'},
{ic:'ball',t:'MY OVERS AND DECLARE',d:'Captains choose when they bowl themselves: MY OVERS in the captain\'s plan. Test captains can declare from the pause card.'},
{ic:'glove',t:'MOVE YOUR BUTTONS',d:'Go to SETTINGS, then CONTROLS. Drag the batting, bowling and fielding buttons where you want them. Resize, fade or hide them too.'},
{ic:'contract',t:'SAY NO TO AN OFFER',d:'Turn down any contract in your Pro Career. The card tells you what happens next before you decide.'},
{ic:'trophy',t:'NICKNAMES',d:'Earn a nickname for the way you play, at every level of your career. There are 154 of them.'},
{ic:'cap',t:'CHANGE YOUR SIDE',d:'Ask another domestic side for a place. Go to CAREER PLANS, then YOUR SIDE.'},
{ic:'globe',t:'INDIANS CAN PLAY ABROAD',d:'Indian internationals can now join the franchise leagues in other countries.'},
{ic:'bat',t:'BAT FOR BOTH TEAMS',d:'In PLAY A MATCH, pick BOTH TEAMS to bat every ball for both sides. The computer bowls and fields.'},
{ic:'clock',t:'BAD SEASONS COUNT',d:'From season 3, two poor seasons in a row and your side lets you go. A good season brings you back.'},
{ic:'trophy',t:'REAL SUPER OVER RULES',d:'Each competition settles a tie the way the real one does.'},
{ic:'feed',t:'EASIER TO FOLLOW',d:'The pause card says which match you are in. The Player of the Match card says why, and an injury is explained in words.'},
{ic:'ball',t:'THE PITCH, AS YOU PLAY',d:'Tap INFO in a match to see what the pitch is doing now: turn, seam, bounce and how it has changed.'},
{ic:'rank',t:'SEE THE BEST SCORES',d:'When you are signed in to Google Play Games, RECORDS now opens on the leaderboards: the best any player has managed, with your own best under it.'},
{ic:'ball',t:'A CLEARER BALL',d:'FOCUS shows the ball you will get as soon as you press it, and a ball far away now sits on the grass.'},
{ic:'bat',t:'BETTER TIMING HELP',d:'GOOD now says if you were a touch early or a touch late.'}
],
fixes:[
'A season with a league abroad and a World Cup no longer starts again when you open the game. If yours did, you go back to the match you had reached.',
'The World Cup and MAKE A SERIES no longer get stuck after a Super Over.',
'WHAT\'S NEW opens after an update. Before, it never did.',
'A short leg no longer stops hard shots in Tests.',
'After a run out or a catch, a third batter no longer lies on the pitch.',
'A catch off a no ball now says NOT OUT.',
'A wicketkeeper who fetches the ball throws it in. He used to walk back with it.',
'India\'s four-day competition now gives the real number of points.',
'HOME now shows the house you bought.',
'The app no longer crashes when it restarts very quickly.',
'The long button on CONTRACTS is easier to read in LARGE TEXT.'
]
}
};

function newsFor(ver){
if(NEWS[ver])return NEWS[ver];
var keys=Object.keys(NEWS).sort();
return NEWS[keys[keys.length-1]];
}
WU.whatsNewList=newsFor;
PUI.define('whatsnew',function(d){
var ver=TC.VERSION?String(TC.VERSION).split('-')[0]:'1.0.1',news=newsFor(ver),fixes=news.fixes||[];
var body=[h('div','pw-wn-head',null,[h('small',null,{text:'VERSION '+ver}),h('b',null,{text:'WHAT\'S NEW'}),h('p',null,{text:news.sub})]),
h('ul','pw-wn',null,news.items.map(function(x,i){return h('li','tx-item',{style:{'--i':String(i)}},[h('span','pw-wn-ic',null,icon(x.ic)),h('span',null,[h('b',null,{text:x.t}),h('small',null,{text:x.d})])]);}))];


if(fixes.length){
var list=h('ul','pw-wn-fixlist',{id:'pw-wn-fixlist','data-fid':'wn-fixes-list'},fixes.map(function(f){return h('li',null,{text:f});}));
list.hidden=true;
var tg=tap('pw-wn-fixes tx-press',{'data-fid':'wn-fixes','aria-expanded':'false','aria-controls':'pw-wn-fixlist'},[
h('span','pw-wn-ic',null,icon('check')),h('b',null,{text:'BUG FIXES ('+fixes.length+')'}),h('span','pw-wn-chev',null,icon('next'))
],function(){
var open=tg.getAttribute('aria-expanded')!=='true';
tg.setAttribute('aria-expanded',open?'true':'false');
tg.classList.toggle('is-open',open);
list.hidden= !open;

if(open&&typeof tg.scrollIntoView==='function'){try{tg.scrollIntoView({block:'start',behavior:'smooth'});}catch(e){}}
});
body.push(h('div','pw-wn-fixbox',null,[tg,list]));
}
var go=btn('btn-primary btn-block',[h('span',null,{text:'LOVELY'}),icon('next')],function(){
if(typeof d.onDone==='function')d.onDone();else K.act('onWhatsNewDone',[],function(){PUI.hide();});
},{fid:'wn-ok'});
go.setAttribute('data-primary','');
return K.panelScreen({title:'WHAT\'S NEW',cls:'pui-panel--whatsnew',scrollKey:'wn',body:body,foot:[go],noBack:true});
},'What\'s new',true);




WU.simSheet=function(p){


var list=(call(Pro(),'simTargets',[p],[])||[]).filter(function(t){return t&&t.ok;});
var box=h('div','pw-simsheet',null,[h('h3','pui-celebs-t',{text:'SIM TO \u2026'}),h('p','sec-note',{text:'Stops before the match you pick, and before a World Cup semi-final or final.'}),
h('ul',null,null,list.map(function(t){
var go=function(){K.closeModal(true);K.act('onSimTo',[t.id],function(){});};


var held= !!(TC.UI&&TC.UI.fx&&typeof TC.UI.fx.hold==='function');
var b=btn('btn-secondary btn-block pw-simopt',[h('span',null,[h('b',null,{text:t.label}),h('small',null,{text:t.sub})]),icon('sim')],function(){
if(!held)go();
},{fid:'simto-'+t.id,disabled: !t.ok});
if(held)TC.UI.fx.hold(b,{onDone:go});
return h('li',null,b);
}))]);
K.openModal(box,{cls:'pui-modal-card--sim',label:'Sim to'});
};

WU.captainMoment=function(m,p,onDone){
if(!m){if(onDone)onDone();return;}
var big=m.kind==='appointed';

var go=btn('btn-primary btn-block',[h('span',null,{text:'CONTINUE'}),icon('next')],function(){K.closeModal(true);},{fid:'capmo-ok'});
go.setAttribute('data-primary','');
var box=h('div','pw-capmo pw-capmo--'+m.kind,null,[h('span','pw-capmo-ic',null,icon('toss')),
h('small',null,{text:big?'THE SELECTORS HAVE DECIDED':'A CHANGE OF CAPTAIN'}),h('b',null,{text:big?'CAPTAIN':m.kind==='stripped'?'RELIEVED':'A NEW CAPTAIN'}),
h('span','pw-capmo-team',null,[/^nat:/.test(m.team)?K.flag(codeOf(m.team),'pw-flag--sm'):null,h('span',null,{text:upper(m.teamName)})]),
h('p',null,{text:m.text}),
h('div','pw-capmo-foot',null,[go,
big?btn('btn-secondary btn-sm',[icon('toss'),h('span',null,{text:'THE CAPTAIN\'S PLAN'})],function(){K.closeModal(true);K.open('captain',{});},{fid:'capmo-book'}):null])]);
K.sfx(big?'ui_confirm':'ui_back');
K.openModal(box,{cls:'pui-modal-card--capmo',label:'Captaincy',onClose:function(){if(onDone)onDone();}});
};

WU.orderEditor=function(team,onSave){
var list=arr(team&&team.players).slice();
var box=h('div','pw-order');
var ol=h('ol','pw-order-l');
var syncRows=function(){
var rows=ol.children;
for(var i=0;i<rows.length;i++){
var li=rows[i];
li.setAttribute('data-ord-idx',String(i));
if(li.children[0])li.children[0].textContent=String(i+1);
var u=li.children[2],d=li.children[3];
if(u){
var uDis=i===0;
if(uDis){u.setAttribute('aria-disabled','true');u.classList.add('is-disabled');}
else{u.removeAttribute('aria-disabled');u.classList.remove('is-disabled');}
}
if(d){
var dDis=i===rows.length-1;
if(dDis){d.setAttribute('aria-disabled','true');d.classList.add('is-disabled');}
else{d.removeAttribute('aria-disabled');d.classList.remove('is-disabled');}
}
}
};
var move=function(from,delta){
var to=from+delta;
if(from<0||from>=list.length||to<0||to>=list.length)return;
var x=list[from];list[from]=list[to];list[to]=x;
var rows=ol.children;
var a=rows[from],b=rows[to];
if(a&&b){
if(delta<0)ol.insertBefore(a,b);
else ol.insertBefore(b,a);
syncRows();
}else{
paintRows();
}
};
var rowIndexOf=function(el){
var n=el;
while(n&&n!==ol){
if(n.hasAttribute&&n.hasAttribute('data-ord-idx')){
var v=parseInt(n.getAttribute('data-ord-idx'),10);
return isFinite(v)?v:-1;
}
n=n.parentNode;
}
return -1;
};
var paintRows=function(){
ol.innerHTML='';
list.forEach(function(pl,i){
var up=btn('btn-icon pw-ord-btn',icon('back'),function(ev,el){
var idx=rowIndexOf(el);
if(idx>0)move(idx,-1);
},{label:'Up',disabled:i===0});
var dn=btn('btn-icon pw-ord-btn pw-ord-btn--dn',icon('back'),function(ev,el){
var idx=rowIndexOf(el);
if(idx>=0&&idx<list.length-1)move(idx,1);
},{label:'Down',disabled:i===list.length-1});
var li=h('li',pl.isPlayer?'is-you':'',{'data-ord-idx':String(i)},[h('b','num',{text:String(i+1)}),h('span',null,[h('b','tc-fit pw-order-n',null,K.nameEl('span',null,upper(pl.isPlayer?'YOU':pl.short||pl.name))),h('small',null,{text:(ROLE_SHORT[pl.role]||'')+(pl.keeper?' · WK':'')+(pl.captain?' · (C)':'')})]),up,dn]);
ol.appendChild(li);
});
};
paintRows();
append(box,[h('h3','pui-celebs-t',{text:'BATTING ORDER'}),h('p','sec-note',{text:'This match only.'}),
ol,
btn('btn-primary btn-block',[h('span',null,{text:'SAVE THE ORDER'}),icon('next')],function(){K.closeModal(true);if(onSave)onSave(list.map(function(x){return x.id;}));},{fid:'order-save'})]);
K.openModal(box,{cls:'pui-modal-card--order',label:'Batting order'});
};
WU.sideEl=sideEl;
WU.openTourney=openTourney;
WU.trophySvg=cupSvg;
WU.trophyEl=trophyEl;

TC.ProWorldUI=WU;
})(window.TC=window.TC||{});
