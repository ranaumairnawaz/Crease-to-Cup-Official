












(function(TC){
'use strict';
var PUI=TC.ProUI;
var UI={};
var St={open:false,from:null,tab:'shots',entry:null,stage:null};
function SB(){return TC.ShotBook;}


function bowledOf(ev){
var BM=TC.BowlMode,lb=null;
try{lb=BM&&typeof BM.lastBall==='function'?BM.lastBall():null;}catch(e){lb=null;}
if(!lb|| !lb.variation||(ev.delivery&&lb.delivery&&lb.delivery!==ev.delivery))return null;
var kind='pace';
try{kind=lb.style&&typeof BM.spinKind==='function'?BM.spinKind(lb.style):(lb.delivery&&lb.delivery.bowlerType==='spin'?'finger':'pace');}catch(e2){kind='pace';}
return{kind:kind,variation:lb.variation};
}
function onBall(ev){
if(!ev|| !SB())return;
var e={bot:ev.bot,batting:ev.batting,bowling:ev.bowling,contact:ev.contact||null,bowled:ev.bowling?bowledOf(ev):null};
SB().record(e);
}
(function wire(){
var G=TC.Game;
if(G&&typeof G.on==='function'){G.on('ball_live',function(ev){try{onBall(ev);}catch(e){}});return;}
window.setTimeout(wire,500);
})();
UI._onBall=onBall;

if(!PUI|| !PUI.kit||typeof PUI.define!=='function'){TC.ShotBookUI=UI;return;}
var K=PUI.kit,h=K.h,icon=K.icon,btn=K.btn;

function scheme(){
try{var s=TC.Game&&TC.Game.getSettings?TC.Game.getSettings():null;return s&&(s.batControls==='swipe'||s.batControls==='advanced')?s.batControls:'normal';}catch(e){return'normal';}
}
function countWords(e,n){
if(e.kind==='ball')return n?'BOWLED '+n+(n===1?' TIME':' TIMES'):'NOT BOWLED YET';
return n?'PLAYED '+n+(n===1?' TIME':' TIMES'):'NOT PLAYED YET';
}


var NS='http://www.w3.org/2000/svg';
function el(tag,at){var e=document.createElementNS(NS,tag);for(var k in at)if(Object.prototype.hasOwnProperty.call(at,k))e.setAttribute(k,String(at[k]));return e;}
function r1(v){return Math.round(v*10)/10;}

function shotGlyph(e,big){
var sv=el('svg',{viewBox:'0 0 48 48','class':'sb-glyph'+(big?' sb-glyph--big':''),'aria-hidden':'true',focusable:'false'});
sv.appendChild(el('circle',{cx:24,cy:24,r:22,'class':'sb-g-field'}));
sv.appendChild(el('rect',{x:22,y:14,width:4,height:14,rx:1,'class':'sb-g-pitch'}));
var cx=24,cy=26;
if(e.dir===null||e.dir===undefined){

sv.appendChild(el('path',{d:'M 25 6 Q 29 18 31 40','class':'sb-g-line sb-g-line--past'}));
sv.appendChild(el('circle',{cx:31,cy:40,r:2.2,'class':'sb-g-ball'}));
return sv;
}
var a=e.dir*Math.PI/180,len=e.id==='block'?7:e.id==='dig_out'?11:19;
var x=cx+Math.sin(a)*len,y=cy-Math.cos(a)*len;
var mx=cx+Math.sin(a)*len*0.5+(e.air?Math.cos(a)*3:0),my=cy-Math.cos(a)*len*0.5+(e.air?Math.sin(a)*3:0);
sv.appendChild(el('path',{d:'M '+cx+' '+cy+' Q '+r1(mx)+' '+r1(my)+' '+r1(x)+' '+r1(y),'class':'sb-g-line'+(e.air?' sb-g-line--air':'')}));
sv.appendChild(el('circle',{cx:r1(x),cy:r1(y),r:2.6,'class':'sb-g-ball'}));
sv.appendChild(el('circle',{cx:cx,cy:cy,r:1.6,'class':'sb-g-bat'}));
return sv;
}


function ballGlyph(e,big){
var sv=el('svg',{viewBox:'0 0 48 48','class':'sb-glyph sb-glyph--ball'+(big?' sb-glyph--big':''),'aria-hidden':'true',focusable:'false'});
sv.appendChild(el('rect',{x:14,y:2,width:20,height:44,rx:3,'class':'sb-g-pitch'}));
sv.appendChild(el('line',{x1:14,y1:41,x2:34,y2:41,'class':'sb-g-crease'}));
sv.appendChild(el('line',{x1:14,y1:7,x2:34,y2:7,'class':'sb-g-crease'}));
var m=e.move||{},top=6,bot=43,x0=24+(e.group==='pace'?2:1);
var by=r1(bot-Math.max(1.2,Math.min(10.5,m.len||5))/20.12*(bot-top)*1.9);
if(by<10)by=10;
var lean=(m.wide?5:0),sw=(m.swing||0)*5,bx=x0+sw+lean;
var after=m.turn?m.turn*6:m.seam&&m.seam!==2?m.seam*4:0,ex=bx+after;
var cls='sb-g-line'+(m.slow?' sb-g-line--slow':'');
sv.appendChild(el('path',{d:'M '+x0+' '+top+' Q '+r1(x0+sw*0.15+lean*0.5)+' '+r1((top+by)/2)+' '+r1(bx)+' '+by+' L '+r1(ex)+' '+bot,'class':cls}));
if(m.seam===2){

sv.appendChild(el('path',{d:'M '+r1(bx)+' '+by+' L '+r1(bx+4)+' '+bot,'class':'sb-g-line sb-g-line--maybe'}));
sv.appendChild(el('path',{d:'M '+r1(bx)+' '+by+' L '+r1(bx-4)+' '+bot,'class':'sb-g-line sb-g-line--maybe'}));
}
sv.appendChild(el('circle',{cx:r1(bx),cy:by,r:2.6,'class':'sb-g-ball'}));
return sv;
}
function glyph(e,big){return e.kind==='ball'?ballGlyph(e,big):shotGlyph(e,big);}


function tabsEl(){
var bar=h('div','bk-tabs sb-tabs',{role:'tablist','aria-label':'The Shot Book'});
[{id:'shots',label:'SHOTS'},{id:'balls',label:'BALLS'}].forEach(function(tb){
var on=tb.id===St.tab;
var b=h('button','bk-tab'+(on?' is-on':''),{type:'button',role:'tab','aria-selected':on?'true':'false','data-fid':'sb-tab-'+tb.id},tb.label);
b.addEventListener('click',function(ev){
ev.stopPropagation();
if(St.tab===tb.id)return;
K.sfx('page_flip');
St.tab=tb.id;
K.refresh();
});
bar.appendChild(b);
});
return bar;
}
function rowEl(e,counts,sch){
var n=(e.kind==='ball'?counts.b:counts.s)[e.id]||0;
var none=e.kind==='shot'&& !(e.how&&e.how[sch]);
var meta=h('span','sb-row-m',null,[
h('span','sb-count'+(n?' is-on':''),{text:countWords(e,n)}),
none?h('span','sb-tag',{text:'SWIPE · AIM'}):null
]);
return K.tap('sb-row'+(n?' is-played':''),{'data-fid':'sb-row-'+e.id,'aria-label':e.name+'. '+countWords(e,n)},[
glyph(e,false),
h('span','sb-row-t',null,[h('span','sb-row-n',{text:e.name}),meta]),
icon('next','sb-row-go')
],function(){UI.openEntry(e.id);});
}
function listBody(){
var B=SB(),counts=B.counts(),sch=scheme(),pl=B.played(),shots=St.tab==='shots';
var lede=shots
?'YOU BAT WITH '+B.LABELS[sch]+' · '+pl.shots+' OF '+pl.ofShots+' PLAYED'
:'YOU BOWL WITH '+B.LABELS[sch]+' · '+pl.balls+' OF '+pl.ofBalls+' BOWLED';
var out=[h('p','sb-lede num',{text:lede}),
h('p','sb-intro',{text:shots?'Every shot in the game: how you play it, which ball it suits, and the risk. Tap one to watch it.'
:'Every ball the game\'s bowlers bowl: what it does, when to bowl it, and how. Tap one to watch it.'})];
(shots?B.GROUPS.shots:B.GROUPS.balls).forEach(function(g){
out.push(h('h3','sb-group',{text:g.label}));
if(g.id==='cheeky'||g.id==='fine')out.push(h('p','sb-group-note',{text:g.id==='cheeky'?'SWIPE and AIM only: CHEEKY on, for one ball.':'SWIPE and AIM only: aim it fine.'}));
out.push(h('div','sb-rows',{role:'list'},g.ids.map(function(id){var r=rowEl(B.get(id),counts,sch);r.setAttribute('role','listitem');return r;})));
});
return out;
}
function backBtn(){return btn('btn-icon panel-back',icon('back'),function(){UI.close();},{label:'Back',back:true});}
PUI.define('shotbook',function(){
stopStage();
var el=K.panelScreen({title:'THE SHOT BOOK',noBack:true,cls:'pui-panel--book pui-panel--shotbook',scrollKey:'sb-'+St.tab,sub:tabsEl(),subCls:'bk-sub',body:h('div','sb-list',null,listBody())});
var head=el.querySelector('.pui-head');
if(head)head.insertBefore(backBtn(),head.firstChild);
return el;
},'The Shot Book',true);


function stopStage(){if(St.stage){try{St.stage.stop();}catch(e){}St.stage=null;}}
function section(label,kids,cls){
return h('section','sb-sec '+(cls||''),null,[h('h3','sb-sec-t',null,label),kids]);
}
function entryBody(e){
var B=SB(),sch=scheme(),how=B.howTo(e,sch),n=B.count(e.id),ball=e.kind==='ball';
var cv=h('canvas','sb-canvas',{'aria-hidden':'true'});
var stage=h('div','sb-stage',{'data-kind':e.kind},[cv]);

var cueWord=how.none||e.id==='leave'?'':ball?(sch==='swipe'?'FLICK NOW':'TAP NOW'):sch==='swipe'?'SWIPE NOW':sch==='advanced'?'PLAY NOW':'TAP NOW';
var cueEl=cueWord?h('span','sb-cue',{text:cueWord,'aria-hidden':'true'}):null;
var strip=h('div','sb-strip',null,[
glyph(e,true),
h('div','sb-strip-t',null,[
cueEl,
h('span','sb-count'+(n?' is-on':''),{text:countWords(e,n)}),
h('span','sb-strip-l',{text:ball?(e.group==='pace'?'PACE BOWLERS':e.group==='finger'?'FINGER SPINNERS':'WRIST SPINNERS')
:e.cheeky?'CHEEKY · ONE BALL':e.air?'IN THE AIR':'ALONG THE GROUND'}),
ball&&e.unlock?h('span','sb-strip-l',{text:'PRO CAREER: AT VARIATION '+e.unlock}):null
])
]);
var info=[];
if(ball)info.push(section('WHAT IT DOES',h('p','sb-p',{text:e.what})));
info.push(section([h('span',null,{text:ball?'HOW YOU BOWL IT':'HOW YOU PLAY IT'}),h('span','sb-scheme',{text:how.label})],
[h('p','sb-p'+(how.none?' sb-p--none':''),{text:how.text}),how.note?h('p','sb-note',{text:how.note}):null],'sb-sec--how'));
info.push(section('WHEN IT WORKS',h('p','sb-p',{text:e.when})));
info.push(section('THE RISK',h('p','sb-p',{text:e.risk})));
var col=h('div','sb-entry',null,[h('div','sb-look',null,[stage,strip]),h('div','sb-info',null,info)]);
K.raf(function(){K.raf(function(){
if(!cv.isConnected|| !TC.ShotBookStage)return;
stopStage();
St.stage=TC.ShotBookStage.start(cv,{kind:e.kind,clip:TC.ShotBookStage.clipFor(e),cheeky: !!e.cheeky,spin:e.clip==='bowl_spin',
onCue:cueEl?function(on){cueEl.classList.toggle('is-on',!!on);}:null});
});});
return col;
}
PUI.define('shotbook_entry',function(d){
var e=SB().get(d&&d.id)||SB().get(St.entry);
if(!e)return K.panelScreen({title:'THE SHOT BOOK',body:[K.empty('That page is missing. Go back and pick another.','ball')]});
St.entry=e.id;
var go=btn('btn-primary btn-block sb-try',[h('span',null,{text:'TRY IT IN THE NETS'}),icon('next')],function(){UI.tryIt(e.id);},
{fid:'sb-try',label:'Try it in the nets: '+(e.kind==='ball'?'face it 12 times':'12 balls that suit it')});
go.setAttribute('data-primary','');
return K.panelScreen({title:e.name,cls:'pui-panel--book pui-panel--shotbook pui-panel--sbentry',scrollKey:'sbe-'+e.id,body:entryBody(e),
foot:[h('p','sb-foot-l',{text:e.kind==='ball'?'In the nets you face it, 12 times.':'In the nets: 12 balls that suit it.'}),go],footCls:'sb-foot'});
},'The Shot Book');


function onScreen(){var c=PUI.current?PUI.current():null;return c==='shotbook'||c==='shotbook_entry';}
function inMatchNow(){
try{return!!(TC.Game&&typeof TC.Game.inMatch==='function'&&TC.Game.inMatch()&&TC.UI&&TC.UI.currentScreen&&TC.UI.currentScreen()==='none');}catch(e){return false;}
}

UI.open=function(from,o){
o=o||{};
if(!SB()||inMatchNow())return false;
St.from=from||'title';
St.tab=o.tab==='balls'?'balls':'shots';
St.open=true;
try{if(TC.UI&&TC.UI.showScreen&&TC.UI.currentScreen&&TC.UI.currentScreen()!=='none')TC.UI.showScreen('none');}catch(e){}
try{if(TC.ModesUI&&TC.ModesUI.isOpen&&TC.ModesUI.isOpen())TC.ModesUI.hideAll();}catch(e2){}
PUI.show('shotbook',{});
if(o.entry&&SB().get(o.entry))UI.openEntry(o.entry);
return true;
};
UI.openEntry=function(id){
var e=SB()&&SB().get(id);
if(!e)return false;
if(!St.open)return UI.open('title',{tab:e.kind==='ball'?'balls':'shots',entry:id});
St.tab=e.kind==='ball'?'balls':'shots';
St.entry=id;
if(PUI.current&&PUI.current()==='shotbook_entry'&&typeof PUI.replace==='function')PUI.replace('shotbook_entry',{id:id});
else PUI.show('shotbook_entry',{id:id});
return true;
};
UI.isOpen=function(){return St.open&&onScreen();};
function leave(){
stopStage();
try{if(TC.ShotBookStage)TC.ShotBookStage.dispose();}catch(e){}
St.open=false;St.entry=null;
try{PUI.hide();}catch(e2){}
}
UI.close=function(){
var from=St.from;
leave();
try{
if(from==='nets'&&TC.ModesUI&&typeof TC.ModesUI.openSetup==='function')TC.ModesUI.openSetup('nets');
else if(from==='play'&&TC.ModesUI&&typeof TC.ModesUI.openHub==='function')TC.ModesUI.openHub('back');
else if(from==='settings'&&TC.UI&&TC.UI.showScreen)TC.UI.showScreen('settings',TC.Game&&TC.Game.getSettings?TC.Game.getSettings():undefined);
else if(TC.UI&&TC.UI.showScreen)TC.UI.showScreen('title',{records:TC.Game&&TC.Game.getRecords?TC.Game.getRecords():undefined});
}catch(e){try{if(TC.Game&&TC.Game.quitToMenu)TC.Game.quitToMenu();}catch(e3){}}
};

UI.backFirst=function(){
if(!St.open|| !onScreen())return false;
K.sfx('ui_back');
if(PUI.current()==='shotbook_entry'){stopStage();K.goBack();return true;}
UI.close();
return true;
};

UI.tryIt=function(id){
var e=SB()&&SB().get(id),M=TC.Modes;
if(!e|| !M||typeof M.start!=='function')return false;
var base=null;
try{base=typeof M.setup==='function'?M.setup('nets'):null;}catch(er){base=null;}
var s=SB().netsSetup(e,base);
if(!s)return false;
leave();
var ok=false;
try{ok=M.start('nets',s,{})!==false;}catch(er2){ok=false;}
if(!ok)UI.open(St.from||'title',{tab:St.tab,entry:id});
return ok;
};
UI.state=function(){return{open:St.open,from:St.from,tab:St.tab,entry:St.entry,screen:PUI.current?PUI.current():null};};
TC.ShotBookUI=UI;
})(window.TC=window.TC||{});
