





























(function(TC){
'use strict';
var BU={};
var E={};
var S={open:false,tab:'now',want:null,inn:0,wmode:'worm',o:null,data:null,hintT:0,hintF:0,hintTok:0,flashT:0,flashTok:0,followT:0,release:null,rafId:0,closing:false,names:false,done:false};
var hasOwn=Object.prototype.hasOwnProperty;
var HINT_KEY='tonk.hint.board.v1';


function upper(s){return s===null||s===undefined?'':String(s).toUpperCase();}
function isNum(v){return typeof v==='number'&&isFinite(v);}
function h(tag,cls,attrs,kids){
var el=document.createElement(tag);
if(cls)el.className=cls;
if(attrs)for(var k in attrs){
if(!hasOwn.call(attrs,k))continue;
var v=attrs[k];
if(v===null||v===undefined||v===false)continue;
if(k==='text')el.textContent=v;
else if(k==='html')el.innerHTML=v;
else if(k==='style'){for(var sk in v)if(hasOwn.call(v,sk))el.style.setProperty(sk,v[sk]);}
else el.setAttribute(k,v===true?'':String(v));
}
if(kids!==undefined&&kids!==null)append(el,kids);
return el;
}
function append(el,kids){
if(!Array.isArray(kids))kids=[kids];
for(var i=0;i<kids.length;i++){
var k=kids[i];
if(k===null||k===undefined||k===false)continue;
el.appendChild(typeof k==='string'||typeof k==='number'?document.createTextNode(String(k)):k);
}
return el;
}
function removeEl(el){if(el&&el.parentNode)el.parentNode.removeChild(el);}
function clear(el){while(el.firstChild)el.removeChild(el.firstChild);}
function sfx(name,opts){try{if(TC.Audio&&TC.Audio.play)TC.Audio.play(name,opts);}catch(e){}}
function reduced(){try{return document.documentElement.classList.contains('tc-rm');}catch(e){return false;}}
function report(e,where){
try{if(TC.Game&&TC.Game.reportError)TC.Game.reportError(e,'board.'+where);else if(window.console)console.error(e);}catch(x){}
}

function nameText(s){
s=upper(s);
try{if(TC.ProUI&&TC.ProUI.kit&&typeof TC.ProUI.kit.nameText==='function')return TC.ProUI.kit.nameText(s);}catch(e){}
return s.replace(/ /g,String.fromCharCode(160));
}
function nameEl(tag,cls,name,extra){return h(tag,'tc-name'+(cls?' '+cls:''),{text:nameText(name)+(extra||'')});}


function fitNameEl(cls,name,extra){
var el=nameEl('span',cls,name,extra);
el.style.setProperty('--n',String(Math.max(6,el.textContent.length)));
return h('span','sbd-fit tc-fit',null,el);
}
var DOT=String.fromCharCode(160,183,32);



function namesOn(){return!!(S.names&&TC.NameCard);}
function samePerson(a,p){return!!a&&(p.id!==null&&p.id!==undefined?a.id===p.id: !!a.short&&a.short===p.short);}

function matchLines(p){
var d=S.data,out=[],nb=0,nw=0;
if(!d)return out;
d.innings.forEach(function(I){
(I.batting||[]).forEach(function(b){
if(!samePerson(b,p))return;
nb++;
out.push([nb>1?'BATTING · 2ND':'BATTING',b.runs+(b.notOut?'*':'')+' ('+b.balls+')'+(b.notOut|| !b.how?'':DOT+b.how)]);
});
(I.bowling||[]).forEach(function(w){
if(!samePerson(w,p))return;
nw++;
out.push([nw>1?'BOWLING · 2ND':'BOWLING',w.wickets+'-'+w.runs+' ('+w.overs+' OV)']);
});
});
return out;
}

function fieldSide(I){
var d=S.data,t=null;
(d&&d.innings||[]).forEach(function(J){if(!t&&J.team&&I&&I.team&&J.team.id!==I.team.id)t=J.team;});
return t||(d&&d.bowlTeam)||null;
}
function refOf(p,team){
var id=p.id!==undefined?p.id:null;
return{id:id,name:p.name||p.short,short:p.short,team:team||null,lines:matchLines(p),linesTitle:'THIS MATCH',oneOff:id===null};
}

function who(p,el,team,block){
if(!namesOn()|| !p|| !(p.short||p.name))return el;
return TC.NameCard.btn(refOf(p,team),el,block?'tc-nbtn--block':null);
}

function howEl(b,I){
var t=b.atCrease?'batting':b.notOut?'not out':b.how;
if(b.stayed>0)return h('span','sbd-how',{text:t+' · stayed in ×'+b.stayed});
if(!namesOn()||b.atCrease||b.notOut|| !t)return h('span','sbd-how',{text:t});
var side=fieldSide(I),NC=TC.NameCard;
return h('span','sbd-how tc-nlines',null,NC.link(t,NC.index((I.fielders||[]).map(function(p){return refOf(p,side);}),{single:true}),{}));
}
function ordinal(n){var s=['TH','ST','ND','RD'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0]);}

function press(el,fn){
el.setAttribute('data-noskip','');
var fired=0;
el.addEventListener('pointerdown',function(ev){
if(ev.button!==undefined&&ev.button>0)return;
ev.stopPropagation();
fired=Date.now();
try{fn(ev);}catch(e){report(e,'press');}
});
el.addEventListener('click',function(ev){if(Date.now()-fired>600){try{fn(ev);}catch(e){report(e,'press');}}});
return el;
}
function root(){return document.getElementById('ui-root')||document.body;}
var X_ICON='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
var CLOCK_ICON='<svg viewBox="0 0 24 24" focusable="false"><circle cx="12" cy="12" r="8.6" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M12 7.2V12l3.4 2.2" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';


var TABS=[
{id:'now',long:'NOW',short:'NOW'},
{id:'card',long:'SCORECARD',short:'CARD'},
{id:'stands',long:'PARTNERSHIPS',short:'STANDS'},
{id:'rates',long:'RUN RATES',short:'RATES'},
{id:'wagon',long:'WAGON WHEEL',short:'WAGON'},
{id:'field',long:'FIELD',short:'FIELD'}
];

function build(){
if(E.el)return E.el;
E.title=h('h2','panel-title sbd-title',{id:'sbd-t',text:'SCOREBOARD'});
E.subA=h('span','sbd-sub-a num');
E.subB=h('span','sbd-sub-b num');
E.sub=h('p','sbd-sub',null,[E.subA,E.subB]);
E.x=h('button','btn btn-icon sbd-x',{type:'button','aria-label':'Close the scoreboard',html:X_ICON});
press(E.x,function(){BU.close();});
E.head=h('header','panel-head sbd-head',null,[h('div','sbd-head-t',null,[E.title,E.sub]),E.x]);
E.tabs=h('div','seg sbd-tabs',{role:'tablist','aria-label':'Scoreboard'});
E.tabBtns={};
TABS.forEach(function(t){
var b=h('button','seg-btn sbd-tab',{type:'button',role:'tab','data-tab':t.id,'aria-selected':'false'},[h('span','sbd-tl',{text:t.long}),h('span','sbd-ts',{text:t.short})]);
press(b,function(){BU.tab(t.id);});
E.tabBtns[t.id]=b;
E.tabs.appendChild(b);
});
E.body=h('div','panel-body sbd-body',{role:'tabpanel',tabindex:'-1'});
E.back=h('button','btn btn-primary sbd-back',{type:'button'},h('span',null,{text:'BACK TO THE MATCH'}));
press(E.back,function(){BU.close();});
E.foot=h('div','panel-foot sbd-foot',null,E.back);
E.panel=h('div','panel sbd-panel',{role:'dialog','aria-modal':'true','aria-labelledby':'sbd-t'},[E.head,E.tabs,E.body,E.foot]);
E.scrim=h('div','sbd-scrim',{'data-noskip':''});
E.scrim.addEventListener('pointerdown',function(ev){ev.stopPropagation();if(ev.target===E.scrim)BU.close();});
E.el=h('div','tc-modal sbd',{'data-noskip':''},[E.scrim,E.panel]);
E.el.addEventListener('pointerdown',function(ev){ev.stopPropagation();});
return E.el;
}


function cur(){var d=S.data;return d?d.innings[Math.max(0,Math.min(S.inn,d.innings.length-1))]:null;}


function innSeg(d){
if(d.innings.length<2)return null;
var seg=h('div','seg sbd-innseg',{role:'tablist','aria-label':'Innings'});
d.innings.forEach(function(I,k){
var on=k===S.inn;
var lbl=I.team.short+(d.innings.length>2?' '+sideNo(d,k):'');
var b=h('button','seg-btn sbd-inn'+(on?' is-on':''),{type:'button',role:'tab','aria-selected':on?'true':'false'},
[h('b',null,{text:lbl}),h('small','num',{text:I.total.runs+'/'+I.total.wickets})]);
press(b,function(){S.inn=k;paint();});
seg.appendChild(b);
});
return seg;
}

function sideNo(d,k){
var n=0,i;
for(i=0;i<k;i++)if(d.innings[i].team.short===d.innings[k].team.short)n++;
return n?'2ND':'1ST';
}
function th(cls,t){return h('span',cls||null,{role:'columnheader',text:t});}
function cell(cls,t){return h('span',cls||'num',{role:'cell',text:t===null||t===undefined?'':String(t)});}



function typeWords(b){
try{if(TC.UI&&typeof TC.UI.bowlTypeText==='function')return TC.UI.bowlTypeText({type:b.type,style:b.style,arm:b.arm},true);}catch(e){}
return upper(b.type||'');
}

function faceEl(src,name,cls){
var img=h('img','sbd-face'+(cls?' '+cls:''),{alt:''});
var s=typeof src==='string'&&src?src:'';
if(!s){try{s=TC.UI&&typeof TC.UI.faceSVG==='function'?TC.UI.faceSVG(upper(name||'player'),{}):'';}catch(e){s='';}}
if(s)img.setAttribute('src',s);else img.className+=' is-off';
return img;
}

function overChips(list){
var box=h('span','sbd-chips',{role:'img'}),legal=0,words=[];
list=(list||[]).slice();
function kind(v){
var t=String(v===null||v===undefined?'':v).trim().toLowerCase();
if(t==='')return'empty';
if(t.indexOf('wd')>=0)return'wd';
if(t.indexOf('nb')>=0)return'nb';
if(t==='w'||t==='wkt'||t.charAt(0)==='w')return'wkt';
if(t==='6')return'six';
if(t==='4')return'four';
if(t==='\u2022'||t==='.'||t==='0'||t==='dot'||t==='·')return'dot';
return'run';
}
list.forEach(function(v){var k=kind(v);if(k!=='wd'&&k!=='nb')legal++;});
for(var i=legal;i<6;i++)list.push('');
if(list.length>9)list=list.slice(list.length-9);
list.forEach(function(v){
var k=kind(v),wdW=v==='wdW',lbl=k==='dot'||k==='empty'?'':k==='wkt'?'W':wdW?'wd W':String(v);
box.appendChild(h('span','chip chip--'+k+(wdW?' chip--wdw':''),{text:lbl,'aria-hidden':'true'}));
if(k!=='empty')words.push(k==='dot'?'dot':wdW?'wide, wicket':lbl);
});
box.setAttribute('aria-label',words.length?'This over: '+words.join(', '):'This over: no balls yet');
return box;
}
function plural(n,a,b){return n+' '+(n===1?a:(b||a+'S'));}

function viewNow(body,d){
var N=d.now||{},L=d.live||{},I=cur(),crease=N.crease||[],B=N.bowler;
var faces=L.faces||{};


var M=d.match;
if(M){
body.appendChild(h('div','sbd-match',{role:'group','aria-label':'The match: '+[M.kicker,M.teams[0]+' v '+M.teams[1],M.format].filter(Boolean).join(', ')},[
M.kicker?h('p','sbd-match-k',{text:M.kicker.replace(/ · /g,DOT)}):null,
h('p','sbd-match-t',null,[h('b',null,{text:M.teams[0]}),' ',h('span','sbd-match-tm',null,[h('i','sbd-match-v',{text:'v'}),String.fromCharCode(160),h('b',null,{text:M.teams[1]})]),
M.format?' ':null,M.format?h('small','sbd-match-f',{text:M.format}):null])
]));
}

if(d.clock)body.appendChild(h('p','sbd-clock num',{'aria-label':'The time: '+d.clock},[h('span','sbd-clock-ic',{'aria-hidden':'true',html:CLOCK_ICON}),h('span',null,{text:d.clock})]));

append(body,BU.winStrip(d.win,'sbd-win--now'));
if(!crease.length&& !B){
body.appendChild(h('p','sbd-empty',{text:d.result?'The match is over. The full story is on the CARD.':'No one is batting right now. The next innings is on its way.'}));
return;
}

if(crease.length){
var bt=h('section','sbd-nw sbd-nw--bat',{'aria-label':'At the crease'},h('h3','sbd-nw-k',null,[h('span',null,{text:'AT THE CREASE'}),
I&&I.team?h('small',null,{text:upper(I.team.name)}):null]));
crease.forEach(function(b,k){
var facts=[plural(b.fours,'FOUR'),plural(b.sixes,'SIX','SIXES'),'SR '+(b.sr===null?'-':b.sr)].join(DOT);
var str=b.strengths&&b.strengths.length?b.strengths.join(DOT):'';
var row=h('div','sbd-nb'+(b.onStrike?' is-strike':'')+(b.me?' is-me':''),{role:'group','aria-label':upper(b.short)+', '+b.runs+' off '+b.balls+(b.onStrike?', on strike':'')},[
faceEl(k===0?faces.striker:faces.nonStriker,b.short,'sbd-face--bat'),
h('div','sbd-nb-t',null,[
h('div','sbd-nb-top',null,[who(b,nameEl('b','sbd-nb-n',b.short,(b.me?' \u2605':'')+(b.onStrike?'*':'')),I&&I.team),
h('span','sbd-nb-s num',null,[h('b',null,{text:String(b.runs)}),h('small',null,{text:'('+b.balls+')'})])]),
h('div','sbd-nb-m num',null,[b.onStrike?h('span','sbd-pill sbd-pill--on',{text:'ON STRIKE'}):null,h('span',null,{text:facts})]),
h('div','sbd-nb-x',null,[h('span','sbd-nb-h',{text:b.hand==='L'?'LEFT-HANDED':'RIGHT-HANDED'}),
str?h('span','sbd-nb-str',null,[h('span','sbd-k',{text:'STRONG '}),h('b',null,{text:str})]):null]),

b.me&&L.hurt?h('div','sbd-nb-hurt',null,[h('i','hurt-x',{'aria-hidden':'true',text:'+'}),h('span',null,null,[h('b',null,{text:L.hurt.t}),
L.hurt.says?h('small',null,{text:L.hurt.says}):null,h('small',null,{text:L.hurt.fit})])]):null
])
]);
bt.appendChild(row);
});
var pt=N.partnership&&N.status==='in_progress'?N.partnership:null;
if(pt)bt.appendChild(h('p','sbd-nw-foot num',null,[h('span','sbd-k',{text:'PARTNERSHIP '}),h('b',null,{text:pt.runs+' ('+pt.balls+')'})]));
body.appendChild(bt);
}

if(B){
var ty=typeWords(B),quota=B.quota?B.overs+' OF '+B.quota:B.overs;
var stats=[['OVERS',quota],['MAIDENS',String(B.maidens)],['ECON',B.econ.toFixed(1)]];
if(B.spell)stats.push(['SPELL','OVER '+B.spell]);
var bw=h('section','sbd-nw sbd-nw--bowl'+(B.me?' is-me':''),{'aria-label':'Bowling'},[
h('h3','sbd-nw-k',null,[h('span',null,{text:'BOWLING'}),d.bowlTeam&&d.bowlTeam.name?h('small',null,{text:upper(d.bowlTeam.name)}):null]),
h('div','sbd-nbw',null,[
faceEl(faces.bowler,B.short,'sbd-face--bowl'),
h('div','sbd-nbw-t',null,[
who(B,nameEl('b','sbd-nbw-n',B.short,B.me?' \u2605':''),fieldSide(I)),
h('div','sbd-nbw-m',null,[ty?h('span','pill pill--'+(B.type||'none')+' sbd-nbw-ty',{text:ty}):null,
h('span','sbd-nbw-f num',null,[h('b',null,{text:B.wickets+'-'+B.runs}),h('small',null,{text:'('+B.overs+' OV)'})])])
])
]),
h('dl','sbd-nbw-st num',null,stats.map(function(x){return h('div',null,null,[h('dt',null,{text:x[0]}),h('dd',null,{text:x[1]})]);})),
h('div','sbd-nbw-ov',null,[h('span','sbd-k',{text:'THIS OVER'}),overChips(B.thisOver)])
]);
body.appendChild(bw);
}




var cap=M&&M.kicker?'':L.caption;
var words=(L.cond!==undefined||L.state!==undefined?[cap,L.cond,L.state]:[cap,L.status]).filter(function(x){return!!x;}).map(function(x){return String(x).replace(/ · /g,DOT);});

var ballEl=L.ball?h('p','sbd-ball',null,[h('span','sbd-k',{text:'THE BALL'}),' ',h('span','sbd-ball-t',{text:String(L.ball).replace(/ · /g,DOT)})]):null;
if(L.pitch){body.appendChild(pitchCard(L.pitch,ballEl));ballEl=null;}
if(words.length||ballEl)body.appendChild(h('div','sbd-nw-words',null,words.map(function(w){return h('p',null,{text:w});}).concat(ballEl?[ballEl]:[])));
}



function pitchCard(P,ballEl){
function tile(k,v,dir){
return h('div',null,null,[h('dt',null,{text:k}),h('dd',null,null,[h('span',null,{text:v}),
dir?h('i','sbd-pt-ar '+(dir>0?'is-up':'is-down'),{role:'img','aria-label':dir>0?'more than at the start':'less than at the start'}):null])]);
}
var odd=P.bounce.word==='UNEVEN'&&P.facts.some(function(f){return f.id==='O';});

var moved=P.facts.filter(function(f){return f.id==='T'||f.id==='S';}),lines=P.facts.filter(function(f){return f.id==='D'||f.id==='O';}).map(function(f){return f.text;});
if(P.same)lines.push(P.same);
if(P.ahead)lines.push(P.ahead);
return h('section','sbd-nw sbd-pitch',{'aria-label':'The pitch'},[
h('h3','sbd-nw-k',null,[h('span',null,{text:'THE PITCH'}),h('small','sbd-pt-tag is-'+P.verdict,{text:P.tag})]),
h('dl','sbd-nbw-st sbd-pt-st',null,[tile('TURN',P.turn.word,P.turn.dir),tile('SEAM',P.seam.word,P.seam.dir),tile('BOUNCE',P.bounce.word,odd?1:0)]),
moved.length?h('p','sbd-pt-l',null,[h('span','sbd-k',{text:P.since}),' '].concat(moved.map(function(f){return h('span',null,{text:f.text+' '});}))):null,
lines.length?h('p','sbd-pt-l',null,lines.map(function(t){return h('span',null,{text:t+' '});})):null,
P.tip?h('p','sbd-pt-l sbd-pt-tip',null,P.tip.map(function(t){return h('span',null,{text:t+' '});})):null,
ballEl]);
}


function winWhy(){var WP=TC.WinPredictor;return WP&&WP.WHY?WP.WHY:'';}






BU.winStrip=function(w,cls,o){
if(!w|| !w.teams||w.teams.length!==2)return null;
o=o||{};
var A=w.teams[0],B=w.teams[1];
var nm=function(t){return String(t.name||t.short||'').toUpperCase();};
var you=function(t){return o.you&&t.side===o.you?h('b','sbd-win-you',{text:'YOU'}):null;};
var said='The chance of winning: '+nm(A)+' '+A.pct+' percent, '+nm(B)+' '+B.pct+' percent'+(w.done?' (the result)':'')+
(o.you&&(A.side===o.you||B.side===o.you)?'. Your side: '+nm(A.side===o.you?A:B):'');
return h('section','sbd-win'+(cls?' '+cls:''),{role:'group','aria-label':said},[
h('p','sbd-win-k',{'aria-hidden':'true'},[h('span',null,{text:o.kick||'WIN PREDICTOR'})]),
h('div','sbd-win-names',{'aria-hidden':'true'},[
h('span','sbd-win-t sbd-win-ta',null,[you(A),h('span',null,{text:nm(A)})]),
h('span','sbd-win-t sbd-win-tb',null,[h('span',null,{text:nm(B)}),you(B)])
]),
h('div','sbd-win-row',{'aria-hidden':'true'},[
h('span','sbd-win-a',null,[h('b','sbd-win-n num',{text:A.pct+'%'})]),
h('span','sbd-win-bar',null,[h('i','sbd-win-ba',{style:{width:A.pct+'%'}}),h('i','sbd-win-bb',{style:{width:B.pct+'%'}})]),
h('span','sbd-win-b',null,[h('b','sbd-win-n num',{text:B.pct+'%'})])
]),
o.why===false?null:h('p','sbd-win-why',{text:winWhy()})
]);
};

function scEmblem(team,sz){
sz=sz||40;
try{
if(TC.Emblems&&typeof TC.Emblems.team==='function'&&team)return TC.Emblems.team({id:team.id,code:team.short,short:team.short,name:team.name,kit:team.kit||{},nation:team.nation},sz);
}catch(e){}
return h('span','rc-sc-em-fb',{text:upper((team&&team.short||'XI').slice(0,3))});
}

function splitDismissal(b,I){
if(b.atCrease)return{how:'NOT OUT',bwl:''};
if(b.notOut)return{how:'NOT OUT',bwl:''};
if(b.dnb)return{how:'',bwl:''};
var t=String(b.how||'').trim();
if(!t)return{how:'',bwl:''};
var m=t.match(/^(.*?)\s+(b\s+.+)$/i);
if(m)return{how:upper(m[1]),bwl:upper(m[2])};
if(/^b\s+/i.test(t))return{how:'',bwl:upper(t)};
return{how:upper(t),bwl:''};
}

function viewCard(body,d){
if(!S.scMode)S.scMode='bat';
var innCount=d.innings.length;
var I=cur();
var isBat=S.scMode!=='bowl';

// Build both-teams tab selector so both teams are ALWAYS accessible
var teamPills=[];
d.innings.forEach(function(J,k){
var on=k===S.inn;
var tp=h('button','rc-sc-tp'+(on?' is-on':''),{type:'button'},[
h('span',null,{text:upper(J.team.short+(innCount>2?' '+sideNo(d,k):''))}),
h('small','num',{text:J.total.runs+'-'+J.total.wickets})
]);
press(tp,function(){S.inn=k;paint();});
teamPills.push(tp);
});
// If only 1 innings started, still show the opposing team pill so user sees both sides
if(innCount===1&&d.bowlTeam){
var oppBtn=h('button','rc-sc-tp is-wait',{type:'button',disabled:true},[
h('span',null,{text:upper(d.bowlTeam.short||d.bowlTeam.name)}),
h('small',null,{text:'YET TO BAT'})
]);
teamPills.push(oppBtn);
}

var card=h('div','rc-sc-wrap');
card.appendChild(h('div','rc-sc-head',null,[
h('div','rc-sc-hl',null,[
h('span','rc-sc-tname',{text:upper(I.team.name||I.team.short)}),
h('div','rc-sc-teams',null,teamPills)
]),
h('div','rc-sc-badge',null,[scEmblem(I.team,32)])
]));

var batTab=h('button','rc-sc-tab rc-sc-tab--bat'+(isBat?' is-on':''),{type:'button',text:'BATTING SCORECARD'});
var bowlTab=h('button','rc-sc-tab rc-sc-tab--bowl'+(!isBat?' is-on':''),{type:'button',text:'BOWLING SCORECARD'});
press(batTab,function(){S.scMode='bat';paint();});
press(bowlTab,function(){S.scMode='bowl';paint();});
card.appendChild(h('div','rc-sc-tabs',null,[batTab,bowlTab]));

var rowsBox=h('div','rc-sc-rows');
if(isBat){
var batRows=(I.batting||[]).slice();
// Append yet-to-bat players so all 11 rows match broadcast style
(I.didNotBat||[]).forEach(function(p){batRows.push({id:p.id,short:p.short,name:p.name||p.short,dnb:true,runs:'',balls:''});});
if(!batRows.length){
rowsBox.appendChild(h('p','rc-sc-empty',{text:'NO ONE HAS BATTED YET.'}));
}else{
batRows.forEach(function(b,idx){
var dm=splitDismissal(b,I);
var nm=upper(b.short||b.name)+(b.wk?' \u2020':'')+(b.me?' \u2605':'')+(b.atCrease?'*':'');
var row=h('div','rc-sc-row rc-sc-row--bat'+(idx%2?' is-alt':'')+(b.atCrease?' is-in':'')+(b.dnb?' is-dnb':''),null,[
who(b,h('span','rc-sc-c-name',{text:nm}),I.team,true),
h('span','rc-sc-c-how',{text:dm.how}),
h('span','rc-sc-c-bwl',{text:dm.bwl}),
h('span','rc-sc-c-num num',{text:b.dnb?'':String(b.runs)}),
h('span','rc-sc-c-num rc-sc-c-b num',{text:b.dnb?'':String(b.balls)})
]);
rowsBox.appendChild(row);
});
}
}else{
var bRows=I.bowling||[];
if(!bRows.length){
rowsBox.appendChild(h('p','rc-sc-empty',{text:'NO ONE HAS BOWLED YET.'}));
}else{
rowsBox.appendChild(h('div','rc-sc-row rc-sc-row--bwl is-hdr',null,[
h('span','rc-sc-c-name',{text:'BOWLER'}),
h('span','rc-sc-c-num',{text:'O'}),
h('span','rc-sc-c-num',{text:'M'}),
h('span','rc-sc-c-num',{text:'R'}),
h('span','rc-sc-c-num',{text:'W'}),
h('span','rc-sc-c-num',{text:'ECON'})
]));
bRows.forEach(function(w,idx){
var nm=upper(w.short||w.name)+(w.me?' \u2605':'')+(w.now?' *':'');
rowsBox.appendChild(h('div','rc-sc-row rc-sc-row--bwl'+(idx%2?' is-alt':'')+(w.now?' is-in':''),null,[
who(w,h('span','rc-sc-c-name',{text:nm}),fieldSide(I),true),
h('span','rc-sc-c-num num',{text:String(w.overs)}),
h('span','rc-sc-c-num num',{text:String(w.maidens)}),
h('span','rc-sc-c-num num',{text:String(w.runs)}),
h('span','rc-sc-c-num rc-sc-c-w num',{text:String(w.wickets)}),
h('span','rc-sc-c-num num',{text:w.econ.toFixed(1)})
]));
});
}
}
card.appendChild(rowsBox);

var ex=I.extras||{total:0};
card.appendChild(h('div','rc-sc-foot',null,[
h('span','num',{text:'EXTRAS: '+ex.total}),
h('span','num',{text:'OVERS: '+I.total.overs}),
h('span','num rc-sc-tot',{text:'TOTAL: '+I.total.runs+'-'+I.total.wickets})
]));

// Bottom chevron cycle bar: cycles Batting <-> Bowling <-> Other Team
function cycle(dir){
var states=[];
d.innings.forEach(function(J,k){states.push({inn:k,mode:'bat'});states.push({inn:k,mode:'bowl'});});
var curIdx=0;
for(var i=0;i<states.length;i++)if(states[i].inn===S.inn&&states[i].mode===S.scMode)curIdx=i;
var nx=states[(curIdx+dir+states.length)%states.length];
S.inn=nx.inn;S.scMode=nx.mode;paint();
}
var prevB=h('button','rc-sc-nav-ar',{type:'button','aria-label':'Previous scorecard',text:'\u25C0'});
var nextB=h('button','rc-sc-nav-ar',{type:'button','aria-label':'Next scorecard',text:'\u25B6'});
press(prevB,function(){cycle(-1);});
press(nextB,function(){cycle(1);});
card.appendChild(h('div','rc-sc-nav',null,[
prevB,
h('span','rc-sc-nav-lbl',{text:isBat?'BATTING SCORECARD':'BOWLING SCORECARD'}),
nextB
]));

body.appendChild(card);
}

function viewStands(body,d){
var I=cur();
append(body,innSeg(d));
var list=I.stands.slice().reverse();
if(!list.length){body.appendChild(h('p','sbd-empty',{text:'No partnership yet.'}));return;}
var best=0;
list.forEach(function(s){if(s.runs>best)best=s.runs;});
list.forEach(function(s){
var tot=Math.max(1,s.a&&s.b?s.a.runs+s.b.runs+s.extras:s.runs),pa=s.a?Math.round(s.a.runs*100/tot):0,pb=s.b?Math.round(s.b.runs*100/tot):0;
var row=h('div','sbd-st'+(s.unbroken?' is-now':'')+(s.runs===best&&best>0?' is-best':''),{role:'group'});
row.appendChild(h('div','sbd-st-h',null,[h('span','sbd-st-k',null,[ordinal(s.k)+' WICKET',s.unbroken?h('em',null,{text:'  NOT OUT'}):null]),
h('b','sbd-st-n num',{text:s.runs+' ('+s.balls+')'})]));
if(s.a&&s.b&& !s.whole){
row.appendChild(h('div','sbd-st-m',null,[who(s.a,nameEl('span','sbd-st-a',s.a.short,' '+s.a.runs),I.team),who(s.b,nameEl('span','sbd-st-b',s.b.short,' '+s.b.runs),I.team)]));
row.appendChild(h('div','sbd-st-bar',{'aria-hidden':'true'},[h('i','a',{style:{width:pa+'%'}}),h('i','x',{style:{width:Math.max(0,100-pa-pb)+'%'}}),h('i','b',{style:{width:pb+'%'}})]));
}else if(s.a&&s.b){
row.appendChild(h('div','sbd-st-m',null,[who(s.a,nameEl('span','sbd-st-a',s.a.short,' '+s.a.runs),I.team),who(s.b,nameEl('span','sbd-st-b',s.b.short,' '+s.b.runs),I.team)]));
}
body.appendChild(row);
});
}

function viewRates(body,d){
var N=d.now,I=cur();
append(body,innSeg(d));

var tiles=[['RUN RATE',(I.current?N.crr:I.total.rr).toFixed(2)]];
if(N.rrr!==null&&I.current&&N.status==='in_progress')tiles.push(['REQUIRED',N.rrr.toFixed(2)]);
else if(N.projected!==null&&I.current)tiles.push(['PROJECTED',String(N.projected)]);
else tiles.push(['SCORE',I.total.runs+'/'+I.total.wickets]);
if(N.target!==null&&I.current)tiles.push(['TO WIN',N.need===null?String(N.target):String(N.need)]);
else tiles.push(['OVERS',I.total.overs]);
body.appendChild(h('div','sbd-tiles',{role:'list'},tiles.map(function(t){
return h('div','sbd-tile',{role:'listitem'},[h('b','sbd-tile-n num',{text:t[1]}),h('span','sbd-tile-k',{text:t[0]})]);
})));
var kv=h('dl','sbd-kv');
function row(k,v){if(v){kv.appendChild(h('dt',null,{text:k}));kv.appendChild(h('dd','num',{text:v}));}}
if(I.current){
if(N.target!==null&&N.ballsLeft!==null)row('THE CHASE','NEED '+N.need+' OFF '+N.ballsLeft+' BALLS');
if(N.partnership&&N.status==='in_progress')row('PARTNERSHIP',N.partnership.runs+' ('+N.partnership.balls+')');
if(N.lastWicket)row('LAST WICKET',N.lastWicket.batter+' '+N.lastWicket.runs+'-'+N.lastWicket.wicket+' ('+N.lastWicket.over+' ov)');
if(N.test)row('THE DAY',upper(N.test));
}
body.appendChild(kv);

var seg=h('div','seg sbd-chartseg',{role:'radiogroup','aria-label':'Chart'});

var modes=[['worm','WORM'],['bars','MANHATTAN']],wl=d.winLine&&d.winLine.pts&&d.winLine.pts.length?d.winLine:null;
if(wl)modes.push(['win','WIN']);
else if(S.wmode==='win')S.wmode='worm';

modes.forEach(function(x){
var b=h('button','seg-btn'+(S.wmode===x[0]?' is-on':''),{type:'button',role:'radio','aria-checked':S.wmode===x[0]?'true':'false','data-tl':'chart',text:x[1]});
press(b,function(){S.wmode=x[0];paint(true);});
seg.appendChild(b);
});
body.appendChild(seg);
var cv=h('canvas','mmc-chart-cv sbd-chart-cv',{role:'img','aria-label':S.wmode==='worm'?'The worm: runs over by over':S.wmode==='win'?'The chance of winning, over by over':'The Manhattan: runs in each over'});
body.appendChild(h('div','mmc-chart sbd-chart',null,cv));
var series=[],legend=h('div','mmc-legend sbd-legend');
var MC=TC.ManagerCentre;
d.innings.forEach(function(J,k){
series.push({w:J.worm.slice(),team:J.team.short});
var col=k%2===0?'#3FD0E8':'#C8F03C';
legend.appendChild(h('span','mmc-leg',null,[h('i',null,{style:{background:col}}),h('span',null,{text:J.team.short+(d.innings.length>2?' '+sideNo(d,k):'')})]));
});
if(S.wmode==='win'){

clear(legend);
wl.teams.forEach(function(t,k){legend.appendChild(h('span','mmc-leg',null,[h('i',null,{style:{background:k?'#C8F03C':'#3FD0E8'}}),h('span',null,{text:t})]));});
series=[{win:wl,w:[]}];
}
body.appendChild(legend);

if(S.wmode==='win'){}
else if(!series.some(function(s){return s.w.some(function(p){return!!p;});})){
cv.parentNode.classList.add('is-empty');
cv.parentNode.appendChild(h('p','sbd-empty sbd-chart-note',{text:'The first over has not been bowled.'}));
}
var draw=function(){try{if(MC&&typeof MC.drawChart==='function')MC.drawChart(cv,series,S.wmode);}catch(e){report(e,'chart');}};
S.rafId=window.requestAnimationFrame(function(){S.rafId=0;draw();});
}

function viewWagon(body,d){
var shots=d.wagon||[],runs=0,fours=0,sixes=0;
shots.forEach(function(w){runs+=w.runs|0;if(w.boundary===4)fours++;if(w.boundary===6)sixes++;});
var box=h('section','sbd-wagon');
body.appendChild(h('p','sbd-note num',{text:shots.length?shots.length+(shots.length===1?' SCORING SHOT':' SCORING SHOTS')+DOT+runs+(runs===1?' RUN':' RUNS')+DOT+fours+(fours===1?' FOUR':' FOURS')+DOT+sixes+(sixes===1?' SIX':' SIXES'):'WHERE YOUR RUNS WENT'}));
if(shots.length&&TC.UI&&typeof TC.UI.wagonWheel==='function'){
try{box.appendChild(TC.UI.wagonWheel(shots));}catch(e){report(e,'wagon');}
body.appendChild(box);
}else{
body.appendChild(h('p','sbd-empty',{text:'No scoring shots yet. The wheel fills in as you hit them.'}));
}
}



function fieldNow(d){
var N=d.now||{},crease=N.crease||[],B=N.bowler,I=cur();
if(!crease.length&& !B)return null;
var kids=[];
if(crease.length){
kids.push(h('p','sbd-fn-k',null,[h('span',null,{text:'AT THE CREASE'}),I&&I.team?h('small',null,{text:upper(I.team.short||I.team.name)}):null]));
crease.forEach(function(b){
kids.push(h('div','sbd-fn-r'+(b.onStrike?' is-strike':'')+(b.me?' is-me':''),{role:'group','aria-label':upper(b.short)+', '+b.runs+' off '+b.balls+(b.onStrike?', on strike':'')},[
who(b,nameEl('b','sbd-fn-n',b.short,(b.me?' \u2605':'')+(b.onStrike?'*':'')),I&&I.team),
h('span','sbd-fn-s num',null,[h('b',null,{text:String(b.runs)}),h('small',null,{text:'('+b.balls+')'})])]));
});
}
if(B){
kids.push(h('p','sbd-fn-k',null,[h('span',null,{text:'BOWLING'}),d.bowlTeam&&d.bowlTeam.short?h('small',null,{text:upper(d.bowlTeam.short)}):null]));
kids.push(h('div','sbd-fn-r'+(B.me?' is-me':''),{role:'group','aria-label':upper(B.short)+', '+B.wickets+' for '+B.runs+' off '+B.overs+' overs'},[
who(B,nameEl('b','sbd-fn-n',B.short,B.me?' \u2605':''),fieldSide(I)),
h('span','sbd-fn-s num',null,[h('b',null,{text:B.wickets+'-'+B.runs}),h('small',null,{text:'('+B.overs+' OV)'})])]));
kids.push(h('div','sbd-fn-ov',null,[h('span','sbd-k',{text:'THIS OVER'}),overChips(B.thisOver)]));
}
return h('section','sbd-fnow',{'aria-label':'At the crease and bowling'},kids);
}


function viewField(body,d){
var m=d.field;
if(!m|| !m.fielders|| !m.fielders.length|| !TC.CaptainUI||typeof TC.CaptainUI.fieldMap!=='function'){
body.appendChild(h('p','sbd-empty',{text:'The field is not set yet.'}));
return;
}
var wrap=h('div','sbd-field');
var map=h('div','sbd-fmap');
var side=h('div','sbd-fside');
side.appendChild(h('p','sbd-note num',{text:(m.type?upper(m.type)+' BOWLER · ':'')+m.fielders.length+' FIELDERS · '+m.fielders.filter(function(f){return f.out;}).length+' OUT'}));
side.appendChild(h('p','sbd-key',{'aria-hidden':'true'},[h('span','k-bat',{text:'BATTER'}),h('span','k-in',{text:'IN THE RING'}),h('span','k-out',{text:'DEEP'}),
m.fielders.some(function(f){return f.moved;})?h('span','k-moved',{text:'MOVED'}):null]));


var nowEl=fieldNow(d);
if(nowEl)side.appendChild(nowEl);
append(wrap,[side,map]);
body.appendChild(wrap);

try{map.appendChild(TC.CaptainUI.fieldMap(m,{px:map.clientWidth||null}));}catch(e){report(e,'fieldMap');}
}

var VIEWS={now:viewNow,card:viewCard,stands:viewStands,rates:viewRates,wagon:viewWagon,field:viewField};

function paint(keepScroll){
if(!S.open|| !E.el)return;
var d=S.data;
if(!d)return;
S.inn=Math.max(0,Math.min(S.inn,d.innings.length-1));
if(S.rafId){window.cancelAnimationFrame(S.rafId);S.rafId=0;}
E.subA.textContent=d.title;
E.subB.textContent=d.line||'';
TABS.forEach(function(t){var on=t.id===S.tab;E.tabBtns[t.id].classList.toggle('is-on',on);E.tabBtns[t.id].setAttribute('aria-selected',on?'true':'false');});
var top=E.body.scrollTop;
clear(E.body);
E.body.setAttribute('data-tab',S.tab);
try{VIEWS[S.tab](E.body,d);}catch(e){report(e,'view.'+S.tab);E.body.appendChild(h('p','sbd-empty',{text:'This page did not load. The match is safe.'}));}
E.body.scrollTop=keepScroll?top:0;
}


BU.open=function(o){
if(S.open|| !o||typeof o.build!=='function')return false;
var d=null;
try{d=o.build();}catch(e){report(e,'build');d=null;}
if(!d)return false;
build();
BU.hideFlash();BU.hideHint(true);
S.o=o;S.data=d;S.open=true;S.closing=false;
S.names= !!o.names;


S.done= !!o.done;
TABS.forEach(function(t){E.tabBtns[t.id].hidden= !!(S.done&&(t.id==='now'||t.id==='field'||(t.id==='wagon'&& !(d.wagon&&d.wagon.length))));});
E.back.firstChild.textContent=S.done?'BACK TO THE RESULT':'BACK TO THE MATCH';
if(S.done&&(o.tab==='now'||o.tab==='field'|| !o.tab))o=merge1(o,{tab:'card'});
S.o=o;
S.inn=S.done?0:d.cur;

S.tab=o.tab&&VIEWS[o.tab]?o.tab:S.want&&VIEWS[S.want]?S.want:'field';
S.want=null;
root().appendChild(E.el);
E.el.setAttribute('data-names',S.names?'tap':'plain');
E.el.classList.remove('is-leaving');
paint();
void E.el.offsetWidth;
E.el.classList.add('is-in');
sfx('ui_tap',{volume:0.5});

try{if(TC.UI&&typeof TC.UI.holdBack==='function')S.release=TC.UI.holdBack(function(){BU.close();});}catch(e2){S.release=null;}
try{E.back.focus({preventScroll:true});}catch(e3){}
return true;
};
function merge1(a,b){var o={},k;for(k in a)if(hasOwn.call(a,k))o[k]=a[k];for(k in b)if(hasOwn.call(b,k))o[k]=b[k];return o;}
BU.close=function(silent){
if(!S.open)return false;
var o=S.o;
S.open=false;S.o=null;
try{if(TC.NameCard&&TC.NameCard.isOpen())TC.NameCard.close(true);}catch(e0){}
if(S.rafId){window.cancelAnimationFrame(S.rafId);S.rafId=0;}
if(S.release){try{S.release();}catch(e){}S.release=null;}
var el=E.el;
if(el){
el.classList.remove('is-in');
el.classList.add('is-leaving');
if(reduced()||silent)removeEl(el);else setTimeout(function(){if(!S.open)removeEl(el);},200);
}
if(!silent)sfx('ui_back',{volume:0.5});
if(!silent&&o&&typeof o.onClose==='function'){try{o.onClose();}catch(e2){report(e2,'onClose');}}
return true;
};
BU.isOpen=function(){return S.open;};
BU.tab=function(id){
if(!VIEWS[id])return S.tab;
if(S.open&&S.done&&(id==='now'||id==='field'))return S.tab;
if(!S.open){S.want=id;return id;}
S.tab=id;
sfx('ui_tap',{volume:0.4});
paint();
return S.tab;
};
BU.inn=function(k){S.inn=k|0;paint();return S.inn;};
BU.chart=function(m){S.wmode=m==='bars'||m==='win'?m:'worm';paint(true);return S.wmode;};









function landscape(){try{return window.matchMedia('(orientation: landscape) and (max-height: 560px)').matches;}catch(e){return false;}}






function placeFlash(){
var el=E.flash;
if(!el|| !el.parentNode)return false;
var host=el.parentNode,hr=host.getBoundingClientRect(),ob=null,read=el.classList.contains('is-read');

try{ob=TC.Game&&typeof TC.Game.boardObstacles==='function'?TC.Game.boardObstacles(el,read):null;}catch(e){ob=null;}
var rects=ob?ob.rects:[],base=Math.min(118,Math.max(88,Math.round(Math.min(window.innerWidth,window.innerHeight)*0.24)));
var sizes=[base,Math.min(base,80),Math.min(base,66)];



if(el.classList.contains('is-held')){
base=Math.min(156,Math.max(66,Math.round(Math.min(window.innerWidth,window.innerHeight)*0.38)));
sizes=[base,136,120,112,104,96,88,80,72,66].map(function(v){return Math.min(base,v);});
}


if(read){
base=Math.min(236,Math.max(120,Math.round(Math.min(window.innerWidth,window.innerHeight)*0.62)));
sizes=[];
for(var rv=base;rv>=104;rv-=8)sizes.push(rv);
}
sizes=sizes.filter(function(v,k,a){return a.indexOf(v)===k;});


var gap=read?12:4,lastTop=6,found=null;
var held=el.classList.contains('is-held'),kk=held?el.querySelector('.sbf-k'):null,kw=read?el.querySelector('.sbf-who'):null;
var kn=el.querySelector('.sbf-n');
for(var si=0;si<sizes.length&& !found;si++){
el.style.width=sizes[si]+'px';

if(kk){kk.style.fontSize='';for(var fs=10.5;fs>8&&kk.scrollWidth>kk.clientWidth+0.5;fs-=0.5)kk.style.fontSize=(fs-0.5)+'px';}
if(kw){kw.style.fontSize='';for(var fw=12;fw>9&&kw.scrollWidth>kw.clientWidth+0.5;fw-=0.5)kw.style.fontSize=(fw-0.5)+'px';}
if(kn){kn.style.fontSize='';for(var fn=10;fn>7.5&&kn.scrollWidth>kn.clientWidth+0.5;fn-=0.5)kn.style.fontSize=(fn-0.5)+'px';}
var w=el.offsetWidth,h=el.offsetHeight,sides=['r','l'];
for(var ci=0;ci<sides.length&& !found;ci++){
var left=sides[ci]==='r'?hr.width-w-6:6;
var top=6;
for(var step=0;step<8;step++){
var box={l:hr.left+left,t:hr.top+top,r:hr.left+left+w,b:hr.top+top+h};
if(box.b>hr.bottom-2)break;
var hit=null;
for(var k=0;k<rects.length;k++){
var r=rects[k];
if(r.l<box.r+gap&&r.r>box.l-gap&&r.t<box.b+gap&&r.b>box.t-gap){if(!hit||r.b>hit.b)hit=r;}
}
if(hit){top=Math.max(top+1,Math.round(hit.b-hr.top+gap+2));continue;}
if(ob&&ob.corridor(box))break;
found={side:sides[ci],left:left,top:top,w:w};break;
}
}
}
if(!found&&read){el.classList.remove('is-read');el.classList.remove('has-who');removeEl(kw);return placeFlash();}
if(!found){el.style.visibility='hidden';readOn(false);return false;}
el.style.visibility='';
readOn(el.classList.contains('is-read'));
el.style.top=found.top+'px';
el.style.right='auto';
el.style.left=found.left+'px';
if(!el.classList.contains('is-shrink'))el.style.transformOrigin=found.side==='r'?'top right':'top left';
return true;
}



function readOn(on){var pl=playEl();if(pl&&pl.classList.contains('has-sbd-read')!== !!on)pl.classList.toggle('has-sbd-read',!!on);}

function ballLive(){var p=playEl();return!!(p&&p.classList.contains('is-ball-live'));}

function movedNames(m){
var out=[];
(m.fielders||[]).forEach(function(f){
if(!f.moved||out.length>=2)return;
var t='';
try{t=TC.FieldPlot&&typeof TC.FieldPlot.short==='function'?TC.FieldPlot.short(f):'';}catch(e){t='';}
t=upper(t||f.label||'');
if(t&&out.indexOf(t)<0)out.push(t);
});
return out.join(' \u00b7 ');
}





function flashShrink(hard){
var el=E.flash;
if(!el)return false;
if(el.classList.contains('is-shrink')){
if(!hard)return true;
clearTimeout(S.shrinkT);shrinkEnd(el);return true;
}
if(!el.classList.contains('is-read'))return false;
var r0=el.getBoundingClientRect();
el.classList.remove('is-read');
readOn(false);
removeEl(el.querySelector('.sbf-who'));
var pl=playEl();
if(!placeFlash()){if(pl)pl.classList.remove('has-sbd-flash');return true;}
if(hard||reduced()|| !(r0.width>2))return true;
var r1=el.getBoundingClientRect();
if(!(r1.width>2))return true;
el.classList.add('is-shrink');
el.style.transition='none';
el.style.transformOrigin='top left';
el.style.transform='translate('+Math.round(r0.left-r1.left)+'px, '+Math.round(r0.top-r1.top)+'px) scale('+(r0.width/r1.width).toFixed(3)+')';
void el.offsetWidth;
el.style.transition='transform 0.2s cubic-bezier(0.2, 0.7, 0.2, 1)';
el.style.transform='';
clearTimeout(S.shrinkT);
S.shrinkT=setTimeout(function(){shrinkEnd(el);},230);
return true;
}
function shrinkEnd(el){
el.classList.remove('is-shrink');
el.style.transition='';el.style.transform='';
if(el===E.flash)placeFlash();
}
function playEl(){var m=null;try{m=TC.UI.midEl();}catch(e){m=null;}return m&&m.parentNode?m.parentNode:null;}
function cardsSoon(){try{return!!(TC.UI&&typeof TC.UI.cardsSoon==='function'&&TC.UI.cardsSoon());}catch(e){return false;}}
BU.flash=function(m,opts){
if(!m|| !m.fielders|| !m.fielders.length|| !TC.CaptainUI||typeof TC.CaptainUI.fieldMap!=='function')return false;
var host=null;
try{host=TC.UI&&typeof TC.UI.midEl==='function'?TC.UI.midEl():null;}catch(e){host=null;}
if(!host)return false;
BU.hideFlash(true);
opts=opts||{};
var tok= ++S.flashTok,t0=Date.now();
function show(){
if(tok!==S.flashTok)return;
var map=h('div','sbf-map',{'aria-hidden':'true'});
try{map.appendChild(TC.CaptainUI.fieldMap(m,{compact:true,halo:true}));}catch(e2){report(e2,'flash.map');return;}



var cnt=opts.count>0?opts.count:0;
var read= !!opts.hold&& !landscape()&& !ballLive(),who=read&& !(cnt>2)?movedNames(m):'';
var kids=[h('span','sbf-k',{text:opts.title||'NEW FIELD'}),map];
if(cnt)kids.push(h('span','sbf-n',{text:cnt===1?'1 MAN MOVED':cnt+' MEN MOVED'}));
if(who)kids.push(h('span','sbf-who',{text:who}));
var el=h('div','sbd-flash'+(opts.moved?' is-moved':'')+(opts.hold?' is-held':'')+(read?' is-read':'')+(opts.turn?' is-turned':'')+(who?' has-who':''),
{role:'img','aria-label':'The field has changed. Where the fielders stand'+(who?': '+who.toLowerCase():'')+'.'},kids);
host.appendChild(el);
E.flash=el;
var pl=playEl();
if(pl){pl.classList.add('has-sbd-flash');pl.classList.toggle('has-sbd-hold',!!opts.hold);}
if(!placeFlash()&&pl)pl.classList.remove('has-sbd-flash');
S.flashAt=Date.now();

try{if(TC.UI&&typeof TC.UI.fitCards==='function')TC.UI.fitCards();}catch(eF){}
void el.offsetWidth;
el.classList.add('is-in');


var life=Date.now(),ms=opts.ms||2000;
S.followT=setInterval(function(){
if(tok!==S.flashTok|| !E.flash){clearInterval(S.followT);return;}
if(!placeFlash()&&pl)pl.classList.remove('has-sbd-flash');
if(!opts.hold&&Date.now()-life>ms)clearInterval(S.followT);
},200);
if(!opts.hold)S.flashT=setTimeout(function(){BU.hideFlash();},ms);
}
function start(){
if(tok!==S.flashTok)return;
if(cardsSoon()&&Date.now()-t0<1100){S.flashT=setTimeout(start,120);return;}
show();
}
S.flashRead=opts.read>0? +opts.read:0;
S.flashHeld= !!opts.hold;
S.flashAt=0;
S.flashAsked=Date.now();
if(opts.now){show();return!!E.flash;}
S.flashT=setTimeout(start,360);
return true;
};


BU.flashRead=function(){
if(!S.flashRead)return 0;
if(E.flash&&S.flashAt){if(E.flash.style.visibility==='hidden')return 0;return Math.max(0,S.flashRead-(Date.now()-S.flashAt));}
return Date.now()-(S.flashAsked||0)<1600?S.flashRead+400:0;
};


BU.hideFlash=function(hard,gate){
if(gate&&S.flashHeld){
if(flashShrink(hard))return;
if(!hard)return;
}
S.flashTok++;
S.flashRead=0;
S.flashHeld=false;
clearTimeout(S.flashT);
clearTimeout(S.shrinkT);
clearInterval(S.followT);
var pl=playEl();
if(pl){pl.classList.remove('has-sbd-flash');pl.classList.remove('has-sbd-hold');pl.classList.remove('has-sbd-read');}
var el=E.flash;
if(!el)return;
E.flash=null;
if(hard||reduced()){removeEl(el);return;}
el.classList.remove('is-in');
el.classList.add('is-leaving');
setTimeout(function(){removeEl(el);},260);
};
BU.flashUp=function(){return!!E.flash;};


BU.reflow=function(){
if(!E.flash|| !E.flash.parentNode)return;
var pl=playEl();
if(!placeFlash()&&pl)pl.classList.remove('has-sbd-flash');
};

BU.flashHeld=function(){return!!S.flashHeld;};

BU.flashPhase=function(){var el=E.flash;return!el?'':el.classList.contains('is-read')?'read':el.classList.contains('is-shrink')?'shrink':'';};
BU.flashShrink=function(hard){return flashShrink(!!hard);};


function bar(){try{return TC.UI&&typeof TC.UI.hudBar==='function'?TC.UI.hudBar():null;}catch(e){return null;}}
BU.hintSeen=function(){
try{return!!(TC.Util&&TC.Util.store?TC.Util.store.get(HINT_KEY,false):window.localStorage.getItem(HINT_KEY));}catch(e){return false;}
};
BU.hintMark=function(){
try{if(TC.Util&&TC.Util.store)TC.Util.store.set(HINT_KEY,true);else window.localStorage.setItem(HINT_KEY,'1');}catch(e){}
};
BU.hint=function(text,opts){
opts=opts||{};
var host=null,b=bar();
try{host=TC.UI&&typeof TC.UI.midEl==='function'?TC.UI.midEl():null;}catch(e){host=null;}
if(!host|| !b)return false;



if(document.querySelector('.tb-coach.is-on, .tc-coach.is-on, .tro-tv.is-on')){
var tries=opts.tries|0;
clearTimeout(S.hintWait);
if(tries<120)S.hintWait=setTimeout(function(){BU.hint(text,{ms:opts.ms,tries:tries+1});},500);
return true;
}
BU.hideHint(true);
S.hintKind='bar';
var el=h('div','sbd-hint',{role:'status'},[h('i','sbh-arrow',{'aria-hidden':'true',html:'<svg viewBox="0 0 24 24" focusable="false"><path d="M12 4l8 9h-5.2v7H9.2v-7H4z" fill="currentColor" stroke="#0E1210" stroke-width="1.6" stroke-linejoin="round"/></svg>'}),
h('span','sbh-t',{text:text||'Tap the scoreboard: batters, bowler, the full card'})]);
host.appendChild(el);
E.hint=el;
b.classList.add('is-hint');
placeHint();
void el.offsetWidth;
el.classList.add('is-in');
BU.hintMark();
var ms=opts.ms||4200,t0=Date.now(),tok= ++S.hintTok;

S.hintF=setInterval(function(){if(tok!==S.hintTok|| !E.hint){clearInterval(S.hintF);return;}placeHint();if(Date.now()-t0>ms)clearInterval(S.hintF);},250);
clearTimeout(S.hintT);
S.hintT=setTimeout(function(){BU.hideHint();},ms);
return true;
};
function placeHint(){
var el=E.hint;
if(!el|| !el.parentNode)return;
var host=el.parentNode,hr=host.getBoundingClientRect(),top=6,tk=host.querySelector('.tc-ticker.is-on');

if(tk&&tk.offsetHeight>0){var tr=tk.getBoundingClientRect();if(tr.top-hr.top<hr.height*0.3)top=Math.max(top,Math.round(tr.bottom-hr.top+6));}




var er=el.getBoundingClientRect(),others=[document.querySelector('.tc-hud .hud-freehit.is-on'),document.querySelector('.tb-top .tb-strip'),document.querySelector('.tb-top .tb-over')];
for(var i=0;i<others.length;i++){
var o=others[i];
if(!o|| !o.offsetHeight)continue;
var r=o.getBoundingClientRect();
if(r.right>er.left&&r.left<er.right&&r.top-hr.top<hr.height*0.3)top=Math.max(top,Math.round(r.bottom-hr.top+6));
}
el.style.top=top+'px';


var left='',fc=document.querySelector('.tc-focus');
if(fc&&fc.offsetHeight){
var cs=window.getComputedStyle(fc),fr=fc.getBoundingClientRect();
if(cs.visibility!=='hidden'&& +cs.opacity>0.05&&fr.left-hr.left<hr.width*0.3&&fr.top-hr.top<top+er.height&&fr.bottom-hr.top>top){
left=Math.round(fr.right-hr.left+8)+'px';
}
}
if(el.style.left!==left)el.style.left=left;
}





var INFO_KEY='tonk.hint.info.v1',INFO_SEEN_MS=1800,INFO_TEXT='INFO: the scoreboard and your field';


function infoBtn(){var b=document.querySelector('.tc-fieldbtn');return b&& !b.hidden&&b.offsetHeight>0&& !b.classList.contains('is-live')?b:null;}
function inSight(el){if(!el)return false;var cs=window.getComputedStyle(el);return cs.visibility!=='hidden'&& +cs.opacity>0.5;}





function deadBall(){
var s=null;
try{s=TC.Game&&typeof TC.Game.getState==='function'?TC.Game.getState():null;}catch(e){s=null;}
if(document.body&&document.body.classList.contains('tc-closeup'))return false;
if(document.querySelector('.tc-play.is-ball-live'))return false;
return s==='PRE_BALL';
}
BU.infoSeen=function(){
try{return!!(TC.Util&&TC.Util.store?TC.Util.store.get(INFO_KEY,false):window.localStorage.getItem(INFO_KEY));}catch(e){return false;}
};
BU.infoMark=function(){
try{if(TC.Util&&TC.Util.store)TC.Util.store.set(INFO_KEY,true);else window.localStorage.setItem(INFO_KEY,'1');}catch(e){}
};

BU.infoHint=function(o){
o=o||{};
if(!o.force){
var Pm=TC.Params||{};
if(BU.infoSeen()||(!o.tries&&(Pm.autoplay||window.__oa)))return false;
}
if(S.open||(E.hint&&S.hintKind==='info'))return false;
var host=null,b=infoBtn();
try{host=TC.UI&&typeof TC.UI.midEl==='function'?TC.UI.midEl():null;}catch(e){host=null;}
if(!host|| !b)return false;


if(!o.force&&TC.FirstBall&& !TC.FirstBall.infoOk())return false;

var firstUp=false;
try{firstUp= !!(TC.UI&&typeof TC.UI.firstNotice==='function'&&TC.UI.firstNotice());}catch(eN){firstUp=false;}
if(!inSight(b)|| !deadBall()||firstUp||document.querySelector('.tb-coach.is-on, .tc-coach.is-on, .tro-tv.is-on')){
var tries=o.tries|0;
clearTimeout(S.hintWait);
if(tries<120)S.hintWait=setTimeout(function(){BU.infoHint({force:o.force,ms:o.ms,tries:tries+1});},500);
return true;
}
BU.hideHint(true);
var el=h('div','sbd-hint sbd-hint--info',{role:'status'},[h('span','sbh-t',{text:o.text||INFO_TEXT}),
h('i','sbh-arrow',{'aria-hidden':'true',html:'<svg viewBox="0 0 24 24" focusable="false"><path d="M12 4l8 9h-5.2v7H9.2v-7H4z" fill="currentColor" stroke="#0E1210" stroke-width="1.6" stroke-linejoin="round"/></svg>'})]);
host.appendChild(el);
E.hint=el;S.hintKind='info';
placeInfo();
void el.offsetWidth;
el.classList.add('is-in');


var ms=o.ms||4600,t0=Date.now(),last=t0,shown=0,tok= ++S.hintTok;
S.hintF=setInterval(function(){
if(tok!==S.hintTok|| !E.hint){clearInterval(S.hintF);return;}
var ib=infoBtn();
if(!ib|| !deadBall()){BU.hideHint(true);return;}

var fu=false;
try{fu= !!(TC.UI&&typeof TC.UI.firstNotice==='function'&&TC.UI.firstNotice());}catch(eF){fu=false;}
if(fu){BU.hideHint(true);if(!o.force)BU.infoHint({tries:1});return;}
el.classList.toggle('is-wait',!inSight(ib));
placeInfo();
var now=Date.now();
if(inSight(el)){shown+=now-last;S.infoShown=(S.infoShown||0)+(now-last);}
last=now;

if(!o.force&& !S.infoMarked&&S.infoShown>=INFO_SEEN_MS){S.infoMarked=true;BU.infoMark();}
if(shown>=ms||now-t0>30000)BU.hideHint();
},200);
clearTimeout(S.hintT);
return true;
};

var INFO_LEAD=900;
BU.infoRead=function(){
if(!E.hint||S.hintKind!=='info'||S.infoMarked||E.hint.classList.contains('is-wait'))return 0;
var left=INFO_SEEN_MS-(S.infoShown||0);
return left>0?left+INFO_LEAD:0;
};


function placeInfo(){
var el=E.hint,b=infoBtn();
if(!el|| !el.parentNode|| !b)return;
var host=el.parentNode,hr=host.getBoundingClientRect(),br=b.getBoundingClientRect();
el.style.left='auto';



var bat=null;
try{bat=TC.Game&&typeof TC.Game.batterRect==='function'?TC.Game.batterRect():null;}catch(eB){bat=null;}
var onBat=function(r){
if(!bat)return 0;
var w=Math.min(r.right,bat.r)-Math.max(r.left,bat.l),hh=Math.min(r.bottom,bat.b)-Math.max(r.top,bat.t);
return w>2&&hh>2?w*hh:0;
};



underHint(false);
var others=[].slice.call(host.querySelectorAll('button')).filter(function(x){return x!==b&&x.offsetWidth>0&& !x.closest('.sbd-hint');});
var hitOf=function(r,o){o=o.getBoundingClientRect();var w=Math.min(r.right,o.right)-Math.max(r.left,o.left),hh=Math.min(r.bottom,o.bottom)-Math.max(r.top,o.top);return w>1&&hh>1?w*hh:0;};

var play=host.closest('.tc-play')||host,fixed=[].slice.call(play.querySelectorAll('button, .adv-stick, .bsw-pad')).filter(function(x){return!host.contains(x)&&x.offsetWidth>0;});
var onOthers=function(r){var c=0;others.forEach(function(o){c+=hitOf(r,o);});fixed.forEach(function(o){c+=10*hitOf(r,o);});return c;};
var PLACES=[
function(){el.classList.add('is-above');el.style.right=Math.max(6,Math.round(hr.right-br.right))+'px';el.style.top=Math.round(br.top-hr.top-el.offsetHeight-8)+'px';},
function(){el.style.right=Math.round(hr.right-br.left+6)+'px';el.style.top=Math.round(br.top-hr.top+(br.height-el.offsetHeight)/2)+'px';},
function(){el.classList.add('is-below');el.style.right=Math.max(6,Math.round(hr.right-br.right))+'px';el.style.top=Math.round(br.bottom-hr.top+8)+'px';}
];
var best= -1,bestCost=Infinity;
for(var i=0;i<PLACES.length;i++){
el.classList.remove('is-above','is-below');
PLACES[i]();
var r=el.getBoundingClientRect();
if(r.top<hr.top+6||r.left<hr.left+6||r.bottom>hr.bottom-6)continue;
var cost=onBat(r)*10+onOthers(r);
if(cost<bestCost){best=i;bestCost=cost;}
if(!cost)break;
}
el.classList.remove('is-above','is-below');
PLACES[best>=0?best:0]();
var er,fr=el.getBoundingClientRect();
others.forEach(function(o){if(hitOf(fr,o))o.classList.add('sbd-under-hint');});

var vw=document.documentElement.clientWidth||window.innerWidth,edge=Math.min(hr.right,vw)-6;
er=el.getBoundingClientRect();
if(er.right>edge)el.style.right=Math.round((parseFloat(el.style.right)||0)+(er.right-edge))+'px';
}
function underHint(){[].slice.call(document.querySelectorAll('.sbd-under-hint')).forEach(function(x){x.classList.remove('sbd-under-hint');});}
BU.hideHint=function(hard){
underHint();
if(hard)clearTimeout(S.hintWait);
clearTimeout(S.hintT);
clearInterval(S.hintF);
S.hintTok++;
S.hintKind=null;
var b=bar();
if(b)b.classList.remove('is-hint');
var el=E.hint;
if(!el)return;
E.hint=null;
if(hard||reduced()){removeEl(el);return;}
el.classList.remove('is-in');
el.classList.add('is-leaving');
setTimeout(function(){removeEl(el);},260);
};
BU.hintUp=function(){return!!E.hint;};


BU.debugSet=function(d){if(!S.open|| !d)return false;S.data=d;S.inn=d.cur;paint();return true;};
BU.debug=function(){
return{open:S.open,tab:S.tab,inn:S.inn,flash: !!E.flash,flashPending: !E.flash&& !!S.flashT,hint: !!E.hint,seen:BU.hintSeen(),title:S.data?S.data.title:null};
};
TC.BoardUI=BU;
})(window.TC=window.TC||{});
