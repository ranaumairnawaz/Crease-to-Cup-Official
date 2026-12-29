















(function(TC){
'use strict';
var PUI=TC.ProUI;
if(!PUI|| !PUI.kit||typeof PUI.define!=='function')return;
var K=PUI.kit,h=K.h,icon=K.icon,btn=K.btn,tap=K.tap,upper=K.upper,str=K.str,num=K.num,arr=K.arr;
var UI=TC.ProGoalsUI={};
var CW=1080,CH=1350;

if(K.ICONS&& !K.ICONS.letter&&typeof K.svg==='function'){
K.ICONS.letter=K.svg('<path d="M3.5 6.5h17v11h-17z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M4 7.2l8 6 8-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>');
}
function G(){return TC.ProGoals||null;}
function st(){var S=K.state();return S.ui.goals||(S.ui.goals={sel: -1});}


function cheat(p){var C=TC.Cheat;try{return!!(C&&typeof C.isCheat==='function'&&C.isCheat(p));}catch(e){return false;}}
UI._cheat=cheat;
function save(p){try{if(TC.Pro&&typeof TC.Pro.save==='function')TC.Pro.save(p);}catch(e){}}
function safe(fn,d){try{return fn();}catch(e){if(window.console)console.warn('[TC.ProGoalsUI]',e);return d;}}





function isRate(L){return!!(L&&L.goal&&(L.goal.k==='avg'||L.goal.k==='econ'));}
function rateOk(L){
var pr=L.prog||{};
if(!pr.haveText||pr.haveText==='-')return null;
return L.goal.k==='econ'?num(pr.have,0)<=num(pr.need,0):num(pr.have,0)>=num(pr.need,0);
}
function statusOf(L){
if(!L|| !L.goal)return null;
var pr=L.prog||{};
if(L.met===true||(pr.met&&pr.final))return{id:'done',word:'DONE'};
if(L.judged&&L.met===false)return{id:'missed',word:'MISSED'};
if(L.over)return pr.met?{id:'done',word:'DONE'}:{id:'missed',word:'MISSED'};
if(isRate(L)){var ok=rateOk(L);return ok===null?{id:'go',word:'NOT STARTED'}:ok?{id:'ontrack',word:'ON TRACK'}:{id:'behind',word:'BEHIND'};}
if(pr.met)return{id:'on',word:'ON COURSE'};
return{id:'go',word:'IN PROGRESS'};
}
function bar(L,cls){
var pr=L.prog||{pct:0,haveText:'-',needText:''},s=statusOf(L)||{id:'go'};
if(isRate(L)){
var econ=L.goal.k==='econ',need=econ?num(pr.need,0).toFixed(2):String(pr.need);
return h('div','gl-track gl-track--rate is-'+s.id+' '+(cls||''),null,[
h('div','gl-track-row',null,[h('b','gl-have num',{text:pr.haveText==='-'?(econ?'NO OVERS YET':'NO INNINGS YET'):pr.haveText}),
pr.haveText==='-'?null:h('small','gl-unit',{text:econ?'AN OVER':'AVERAGE'}),
h('small','gl-need num',{text:'NEED '+need+' OR BETTER'})]),

/gl-track--rep/.test(cls||'')?h('i','gl-word gl-rate-word',{text:s.word}):null
]);
}
return h('div','gl-track is-'+s.id+' '+(cls||''),null,[
h('div','gl-track-row',null,[h('b','gl-have num',{text:pr.haveText}),h('small','gl-need num',{text:(L.goal.k==='avg'||L.goal.k==='econ'?'':'/ ')+pr.needText})]),
K.meter(pr.pct,'gl-meter','Season goal')
]);
}
UI._statusOf=statusOf;UI._bar=bar;

UI.hubCard=function(p,o){
var Gs=G();
if(!Gs|| !p|| !p.stats)return null;
var open=function(){K.open('goals',{});};
if(p.retired){
return tap('gl-hub gl-hub--card',{'data-fid':'hub-goal','aria-label':'The career card: share your career'},[icon('share','gl-hub-ic'),
h('span','gl-hub-t',null,[h('b',null,{text:'THE CAREER CARD'}),h('small',null,{text:'YOUR CAREER IN ONE PICTURE · SHARE IT'})]),icon('next','gl-hub-go')],function(){K.open('sharecard',{kind:'career'});});
}
var L=safe(function(){return Gs.letter(p);},null);
if(L&&L.open&&L.quiet){
return tap('gl-hub gl-hub--letter is-quiet',{'data-fid':'hub-goal','aria-label':'The selectors\' letter: three goals to pick from'},[icon('letter','gl-hub-ic'),
h('span','gl-hub-t',null,[h('b',null,{text:'THE SELECTORS\' LETTER'}),h('small',null,{text:'THREE GOALS · YOUR COACH PICKS IF YOU DON\'T'})]),h('span','pui-badge-n num pui-badge-new',{text:'NEW'})],open);
}
if(L&&L.open){
return tap('gl-hub gl-hub--letter',{'data-fid':'hub-goal','aria-label':'The selectors\' letter: pick your goal for the season'},[icon('letter','gl-hub-ic'),
h('span','gl-hub-t',null,[h('b',null,{text:'THE SELECTORS\' LETTER'}),h('small',null,{text:'PICK YOUR SEASON GOAL BEFORE THE NEXT MATCH'})]),h('span','pui-badge-n num pui-badge-new',{text:'NEW'})],open);
}

if(L&&L.goal&& !L.school){


if(o&&o.done&& !L.over)L.over=true;
var s=statusOf(L);
return tap('gl-hub gl-hub--goal is-'+s.id,{'data-fid':'hub-goal','aria-label':'Season goal: '+L.goal.t+'. '+s.word},[
h('span','gl-hub-t',null,[h('small',null,[h('span',null,{text:'SEASON GOAL'}),h('i','gl-word',{text:s.word})]),h('b','gl-hub-goal',{text:upper(L.goal.t)})]),
bar(L,'gl-track--hub'),icon('next','gl-hub-go')],open);
}
if(cheat(p))return null;
var D=safe(function(){return Gs.dreams(p);},null);
if(!D)return null;
return tap('gl-hub gl-hub--dreams',{'data-fid':'hub-goal','aria-label':'The bucket list: '+D.n+' of '+D.of},[icon('star','gl-hub-ic'),
h('span','gl-hub-t',null,[h('b',null,{text:'THE BUCKET LIST'}),h('small','num',{text:D.n+' OF '+D.of+' DREAMS TICKED OFF'})]),icon('next','gl-hub-go')],open);
};


var NOD_WHY='The selectors rate you 1 higher when they pick sides, until the end of next season.';
UI.NOD_WHY=NOD_WHY;
function optCard(o,i,on,onTap){
return tap('gl-opt'+(on?' is-on':''),{'data-fid':'goal-opt-'+i,'aria-pressed':on?'true':'false','aria-label':o.t+'. Reward: '+o.rw.short},[
h('span','gl-opt-n num',{text:String(i+1)}),
h('span','gl-opt-t',null,[h('b',null,{text:upper(o.t)}),o.min?h('small','gl-opt-min',{text:o.k==='econ'?(o.min/6)+' OVERS AT LEAST':o.min+' INNINGS AT LEAST'}):null,
h('span','gl-reward gl-reward--'+o.rw.id,null,[icon(o.rw.id==='pt'?'skills':'eye'),h('span',null,{text:o.rw.short})]),

o.rw.id==='nod'?h('small','gl-reward-why',{text:NOD_WHY}):null]),
on?icon('check','gl-opt-ok'):null
],onTap);
}
function letterBody(p,L){
var u=st(),first=String(p.name||'').split(' ')[0]||'Player',chair='';
try{chair=TC.Pro&&typeof TC.Pro.chairman==='function'?TC.Pro.chairman(p):'';}catch(eC){chair='';}
var kids=[h('div','gl-letter',null,[
h('p','gl-letter-to',{text:'Dear '+first+','}),
h('p',null,{text:'Season '+L.season+' starts soon. Pick one goal from the three below. Reach it and we pay what it says. The season\'s numbers all count, played or simmed.'}),


h('p','gl-letter-from',null,chair?[h('span',null,{text:chair}),h('small','gl-letter-role',{text:'Chairman of selectors'})]:[h('span',null,{text:'The selectors'})])
])];
kids.push(h('div','gl-opts',{role:'group','aria-label':'Three season goals'},L.opts.map(function(o,i){
return optCard(o,i,u.sel===i,function(){u.sel=u.sel===i? -1:i;K.refresh();});
})));
kids.push(h('p','gl-fine',{text:'Play the season\'s first match without a pick and the coach picks goal 1.'}));
return kids;
}
function goalBody(p,L){
var s=statusOf(L),pr=L.prog||{};
return[h('section','gl-now is-'+s.id,{'aria-label':'This season\'s goal'},[
h('div','gl-now-h',null,[h('small',null,{text:'SEASON '+L.season+(L.school?' · YOUR COACH SET IT':L.by==='coach'?' · THE COACH PICKED':'')}),h('i','gl-word',{text:s.word})]),
h('b','gl-now-t',{text:upper(L.goal.t)}),
bar(L,'gl-track--big'),
pr.note?h('small','gl-now-note num',{text:pr.note}):null,
h('span','gl-reward gl-reward--'+L.goal.rw.id,null,[icon(L.goal.rw.id==='pt'?'skills':'eye'),h('span',null,{text:(L.paid?'PAID: ':'REWARD: ')+L.goal.rw.short})]),
L.goal.rw.id==='nod'&&isRate(L)?h('small','gl-reward-why',{text:NOD_WHY}):null,
h('p','gl-now-why',{text:L.goal.k==='avg'||L.goal.k==='econ'?'An average or an economy rate is judged at the end of the season.':L.paid?L.goal.rw.text:'Done the moment you reach it. '+L.goal.rw.text})
])];
}
function pastBody(p){
var list=safe(function(){return G().history(p);},[]);
if(!list.length)return[];
return[K.label('PAST LETTERS'),h('ul','gl-past',null,list.slice(0,12).map(function(L){
var s=statusOf(L)||{id:'missed',word:'MISSED'};
return h('li','is-'+s.id,null,[h('b','num',{text:'S'+L.season}),h('span',null,{text:L.goal?upper(L.goal.t):'NO GOAL PICKED'}),h('i','gl-word',{text:L.goal?s.word:'-'})]);
}))];
}


function dreamRow(x){
var sub=x.done?h('small',null,{text:'TICKED OFF AT '+x.done.age+' · SEASON '+x.done.s})
:x.lost?h('small','gl-dream-when',{text:'PASSED AT '+x.lost.age+' · SEASON '+x.lost.s}):h('small',null,{text:x.line});
return h('li',x.done?'is-done':x.lost?'is-lost':null,{'data-dream':x.id,'aria-label':x.t+(x.done?', ticked off':x.lost?', no longer possible. '+x.lost.line:'')},[

h('span','gl-dream-box',null,x.done?icon('check'):x.lost?icon('close'):null),
h('span','gl-dream-t',null,[h('b',x.lost?'gl-dream-x':null,{text:upper(x.t)}),sub,
x.lost?h('i','gl-dream-heir',{text:x.lost.line}):x.heir?h('i','gl-dream-heir gl-dream-heir--was',{text:x.heir}):null])]);
}
function dreamsBody(p){
var D=safe(function(){return G().dreams(p);},null);
if(!D)return[];
var kids=[K.label('THE BUCKET LIST',h('span','num',{text:D.n+' / '+D.of}))];
if(cheat(p))kids.push(h('p','gl-fine gl-fine--cheat',{text:'A cheat career: the bucket list is just for fun here. Nothing on it counts.'}));
D.bands.forEach(function(B){
if(!B.list.length)return;
kids.push(h('h4','gl-band',null,[h('span',null,{text:B.label}),h('small','num',{text:B.n+' / '+B.list.length})]));
kids.push(h('ul','gl-dreams',{'data-band':B.id},B.list.map(dreamRow)));
});
return kids;
}
function cardsBody(p){
return[K.label('THE CARDS'),h('div','gl-cards',null,[
btn('btn-secondary gl-card-b',[icon('share'),h('span',null,{text:'THE SEASON CARD'})],function(){K.open('sharecard',{kind:'season'});},{fid:'goal-card-season'}),
btn('btn-secondary gl-card-b',[icon('share'),h('span',null,{text:'THE CAREER CARD'})],function(){K.open('sharecard',{kind:'career'});},{fid:'goal-card-career'})
]),h('p','gl-fine',{text:'A picture of your numbers to send to a friend.'})];
}
PUI.define('goals',function(d){
var p=K.player(d),Gs=G(),u=st();
if(!Gs|| !p|| !p.stats)return K.panelScreen({title:'GOALS AND DREAMS',cls:'pui-panel--goals',body:[K.empty('Start a Pro Career and the selectors will write to you.','stats')]});
var L=safe(function(){return Gs.letter(p);},null),body=[],foot=null;
if(L&&L.open){
body=body.concat([K.label('THE SELECTORS\' LETTER')],letterBody(p,L));
foot=[btn('btn-primary btn-block gl-pick',[h('span',null,{text:u.sel>=0?'PICK THIS GOAL':'TAP A GOAL TO PICK IT'})],function(){
if(u.sel<0)return;
var r=Gs.choose(p,u.sel);
if(r&&r.ok){u.sel= -1;save(p);K.sfx&&K.sfx('ui_confirm');K.toast&&K.toast({title:'SEASON GOAL',text:upper(r.goal.t)});}
K.refresh();
},{fid:'goal-pick',disabled:u.sel<0})];
foot[0].setAttribute('data-primary','');
}else if(L&&L.goal){
body=body.concat([K.label('THIS SEASON')],goalBody(p,L));
if(L.school)body.push(h('p','gl-fine',{text:'From 17 the selectors write each season with three goals to pick from.'}));
}else if(!p.retired){
body.push(h('p','gl-fine gl-fine--top',{text:'The selectors write at the start of each season from 17, with three goals to pick from.'}));
}
body=body.concat(dreamsBody(p),pastBody(p),cardsBody(p));
return K.panelScreen({title:'GOALS AND DREAMS',cls:'pui-panel--goals',scrollKey:'goals',body:h('div','gl-wrap',null,body),foot:foot});
},'Goals and dreams');


function fontsReady(){
try{if(document.fonts&&document.fonts.load)return Promise.all([document.fonts.load('400 80px "Lilita One"'),document.fonts.load('800 30px "Barlow Condensed"')]).then(function(){return true;},function(){return true;});}catch(e){}
return Promise.resolve(true);
}
function loadImg(src){
return new Promise(function(res){
if(!src){res(null);return;}
var im=new Image();
im.onload=function(){res(im);};
im.onerror=function(){res(null);};
try{im.src=src;}catch(e){res(null);}
setTimeout(function(){res(null);},4000);
});
}
function faceUrl(p,team){
var look=K.lookOf?K.lookOf(p):p.appearance,kit=K.kitOf(team),url='';
if(look&&TC.Game&&typeof TC.Game.portraitFor==='function'){
try{url=TC.Game.portraitFor(look,{kit:{shirt:kit.shirt,trousers:kit.trousers,accent:kit.accent},size:256,headwear:'none'})||'';}catch(e){url='';}
}
if(!url){try{var im=K.portraitImg(look,kit);url=im?im.getAttribute('src'):'';}catch(e2){url='';}}
return url;
}
function fit(ctx,text,maxW,size,font,min){var s=size;ctx.font=font.replace('{s}',s);while(s>(min||20)&&ctx.measureText(text).width>maxW){s-=2;ctx.font=font.replace('{s}',s);}return s;}
function slab(ctx,x,y,text,color){
ctx.save();
ctx.font='800 30px "Barlow Condensed", "Arial Narrow", sans-serif';
var w=ctx.measureText(text).width+40;
ctx.translate(x,y);ctx.transform(1,0,-0.21,1,0,0);
ctx.fillStyle=color;ctx.fillRect(0,0,w,42);
ctx.fillStyle='rgba(0,0,0,0.25)';ctx.fillRect(0,38,w,4);
ctx.restore();
ctx.fillStyle=color==='#C8F03C'||color==='#F2C230'?'#0E1210':'#F4ECD8';ctx.textBaseline='middle';ctx.textAlign='left';
ctx.font='800 30px "Barlow Condensed", "Arial Narrow", sans-serif';
ctx.fillText(text,x+16,y+22);
ctx.textBaseline='alphabetic';
return w;
}
var TONE={good:'#2E7D4F',gold:'#B8860B',bad:'#B81E2A'};

function render(card,p){
var cv=document.createElement('canvas');
cv.width=CW;cv.height=CH;
var ctx=typeof cv.getContext==='function'?cv.getContext('2d'):null;
if(!ctx|| !card)return Promise.reject(new Error('no canvas'));
var kit=K.kitOf(card.team&&card.team.ref?{name:card.team.name}:null);
return fontsReady().then(function(){return loadImg(p?faceUrl(p,null):'');}).then(function(face){

var g=ctx.createLinearGradient(0,0,0,CH);g.addColorStop(0,'#16294F');g.addColorStop(1,'#0B1733');
ctx.fillStyle=g;ctx.fillRect(0,0,CW,CH);
ctx.strokeStyle='rgba(244,236,216,0.07)';ctx.lineWidth=3;


for(var yy=520;yy<800;yy+=200){ctx.beginPath();ctx.moveTo(60,yy);ctx.lineTo(CW-60,yy);ctx.stroke();}
ctx.fillStyle='#C8F03C';ctx.fillRect(0,0,26,CH);
ctx.fillStyle='#1E3563';ctx.fillRect(26,0,10,CH);
ctx.strokeStyle='#0E1210';ctx.lineWidth=10;ctx.strokeRect(5,5,CW-10,CH-10);

var fx=CW-250,fy=210,fr=170;
ctx.save();ctx.beginPath();ctx.arc(fx,fy,fr,0,Math.PI*2);ctx.closePath();ctx.fillStyle=kit.shirt||'#1E3563';ctx.fill();ctx.clip();
if(face)ctx.drawImage(face,fx-fr,fy-fr,fr*2,fr*2);
ctx.restore();
ctx.beginPath();ctx.arc(fx,fy,fr,0,Math.PI*2);ctx.lineWidth=12;ctx.strokeStyle='#C8F03C';ctx.stroke();
ctx.beginPath();ctx.arc(fx,fy,fr+8,0,Math.PI*2);ctx.lineWidth=5;ctx.strokeStyle='#0E1210';ctx.stroke();

ctx.textAlign='left';
ctx.fillStyle='#CFC6B0';ctx.font='800 32px "Barlow Condensed", "Arial Narrow", sans-serif';
ctx.fillText('MATCHDAY CRICKET · PRO CAREER',80,100);
ctx.fillStyle='#C8F03C';
fit(ctx,card.kind==='season'?'SEASON '+card.season:card.retired?'THE CAREER':'THE CAREER SO FAR',CW-520,96,'400 {s}px "Lilita One", "Arial Black", sans-serif');
ctx.fillText(card.kind==='season'?'SEASON '+card.season:card.retired?'THE CAREER':'THE CAREER SO FAR',80,200);
ctx.fillStyle='#F4ECD8';ctx.font='800 36px "Barlow Condensed", "Arial Narrow", sans-serif';
var sub=card.kind==='season'?'AGE '+card.age:card.seasons+(card.seasons===1?' SEASON':' SEASONS')+' · AGE '+card.age;
ctx.fillText(sub,80,256,CW-560);

ctx.fillStyle='#F4ECD8';
var ns=fit(ctx,upper(card.name),CW-160,104,'400 {s}px "Lilita One", "Arial Black", sans-serif',44);
ctx.fillText(upper(card.name),80,470);
ctx.fillStyle='#7FD8FF';ctx.font='800 38px "Barlow Condensed", "Arial Narrow", sans-serif';
ctx.fillText(upper((card.team&&card.team.name)||card.nationName)+(card.team&&card.team.name!==card.nationName?' · '+upper(card.nationName):''),80,470+Math.max(50,ns*0.55),CW-160);

var by=590,n=card.nums.length,gap=22,bw=(CW-160-gap*(n-1))/n,bh=220;
card.nums.forEach(function(x,i){
var bx=80+i*(bw+gap);
ctx.fillStyle='#0E1A36';ctx.fillRect(bx,by,bw,bh);
ctx.strokeStyle='#0E1210';ctx.lineWidth=6;ctx.strokeRect(bx,by,bw,bh);
ctx.fillStyle=i===0?'#F4ECD8':'#C8F03C';ctx.textAlign='center';
fit(ctx,x.v,bw-24,116,'400 {s}px "Lilita One", "Arial Black", sans-serif',40);
ctx.fillText(x.v,bx+bw/2,by+140);
ctx.fillStyle='#CFC6B0';ctx.font='800 30px "Barlow Condensed", "Arial Narrow", sans-serif';
ctx.fillText(x.k,bx+bw/2,by+190,bw-16);
});
ctx.textAlign='left';


var mlist=card.moments.slice(0,4),STEP=112,my=846+Math.max(0,Math.round((1250-846-mlist.length*STEP)/2));
mlist.forEach(function(m){
slab(ctx,80,my,m.k,TONE[m.tone]||'#1E3563');
ctx.fillStyle=m.tone==='gold'?'#F2C230':'#F4ECD8';
var t=upper(m.t)+(m.v?' · '+m.v:'');
fit(ctx,t,CW-160,46,'400 {s}px "Lilita One", "Arial Black", sans-serif',28);
ctx.fillText(t,80,my+90);
my+=STEP;
});
if(!card.moments.length){ctx.fillStyle='#CFC6B0';ctx.font='italic 600 38px "Barlow", "Arial Narrow", sans-serif';ctx.fillText('The first page of a long book.',80,my+60);}

ctx.fillStyle='#CFC6B0';ctx.font='800 30px "Barlow Condensed", "Arial Narrow", sans-serif';
ctx.fillText(card.kind==='career'&&card.dreams?'BUCKET LIST '+card.dreams.n+' OF '+card.dreams.of:'GOALS AND DREAMS',80,CH-40);
ctx.textAlign='right';ctx.fillStyle='#C8F03C';ctx.font='400 40px "Lilita One", "Arial Black", sans-serif';
ctx.fillText('#CREASETOCAP',CW-70,CH-38);
ctx.textAlign='left';
return cv;
});
}
function shareText(card){var Gs=G();return Gs?Gs.shareText(card):'';}
function share(card,cv){
var Sh=TC.Share,text=shareText(card),words=function(){var SU=TC.ProStoriesUI;if(SU&&typeof SU.share==='function')SU.share(text);else if(Sh&&Sh.message)Sh.message(text,'Matchday Cricket');};
if(!Sh||typeof Sh.file!=='function'|| !cv||typeof cv.toBlob!=='function'){words();return;}
try{
cv.toBlob(function(blob){
if(!blob){words();return;}
Sh.file(blob,'tonk-'+card.kind+(card.kind==='season'?'-'+card.season:'')+'.png','image/png',text).then(function(how){
if(how==='downloaded')K.toast({title:'SAVED',text:'The card is in your downloads.'});
else if(how==='failed')words();
},function(){words();});
},'image/png');
}catch(e){words();}
}
PUI.define('sharecard',function(d){
var p=K.player(d),Gs=G(),kind=d&&d.kind==='career'?'career':'season';
var card=Gs&&p&&p.stats?safe(function(){return kind==='career'?Gs.careerCard(p):Gs.seasonCard(p,d&&d.season);},null):null;
var title=kind==='career'?'THE CAREER CARD':'THE SEASON CARD';
if(!card)return K.panelScreen({title:title,cls:'pui-panel--sharecard',body:[K.empty('Play a match first. The card needs some numbers.','stats')]});
var img=h('img','gl-card-img',{alt:shareText(card)}),holder=h('div','gl-card',null,[img]),ref={cv:null};
render(card,p).then(function(cv){ref.cv=cv;try{img.src=cv.toDataURL('image/png');holder.classList.add('is-in');}catch(e){}},function(){});
var body=[holder,h('p','gl-fine',{text:kind==='season'?(card.done?'Your season in one picture.':'Your season so far in one picture. It fills in as the season goes.'):'Your career in one picture.'})];
var foot=[btn('btn-primary btn-block',[icon('share'),h('span',null,{text:'SHARE'})],function(){share(card,ref.cv);},{fid:'card-share'})];
foot[0].setAttribute('data-primary','');
return K.panelScreen({title:title,cls:'pui-panel--sharecard',scrollKey:'sharecard',body:h('div','gl-wrap gl-wrap--card',null,body),foot:foot});
},'The share card');


UI.reportBlock=function(p,d){
var Gs=G(),rep=(d&&d.report)||{},R=rep.goals;
if(!Gs|| !p|| !R)return null;
var kids=[];
if(R.goal){
var L=safe(function(){return Gs.letter(p);},null);
if(L&&L.goal){
var pr=L.prog||{},today=L.goal.k==='avg'||L.goal.k==='econ'||L.goal.k==='sel'?0:num(pr.have,0)-num(R.before,0);
kids.push(h('div','gl-rep',null,[
h('div','gl-rep-h',null,[h('b','gl-rep-t',{text:upper(L.goal.t)}),today>0&& !R.metNow?h('i','gl-rep-today num',{text:'+'+today+' TODAY'}):null]),
bar(L,'gl-track--rep'),
R.metNow?h('p','gl-rep-done',null,[icon('check'),h('b',null,{text:'GOAL MET · '+(R.reward?R.reward.short:L.goal.rw.short)})]):R.goal.by==='coach'&&L.by==='coach'&& !L.paid&&num(R.before,0)===0?h('p','gl-fine',{text:'The coach picked this goal for you.'}):null
]));
}
}
arr(R.dreams).forEach(function(x){kids.push(h('p','gl-rep-dream',null,[icon('star'),h('span',null,[h('small',null,{text:'THE BUCKET LIST'}),h('b',null,{text:upper(x.t)+' · TICKED OFF'})])]));});
if(!kids.length)return null;
return h('section','gl-repsec',{'aria-label':'Season goal','data-fid':'rep-goal'},[K.label('SEASON GOAL')].concat(kids));
};
UI.bookRow=function(p){
var Gs=G(),D=Gs&&p&&p.stats?safe(function(){return Gs.dreams(p);},null):null;
if(!D)return null;
return tap('gl-bookrow',{'data-fid':'book-dreams','aria-label':'The bucket list: '+D.n+' of '+D.of},[icon('star','gl-hub-ic'),h('span','gl-hub-t',null,[h('b',null,{text:'THE BUCKET LIST'}),
h('small','num',{text:D.n+' OF '+D.of+' · GOALS AND DREAMS'})]),icon('next','gl-hub-go')],function(){K.open('goals',{});});
};
UI.render=render;
UI.shareText=shareText;
UI.share=share;


function wait(ms){return new Promise(function(r){setTimeout(r,ms);});}

UI._qa=function(state){
var p=K.player({}),Gs=G();
if(!Gs|| !p|| !p.stats)return Promise.resolve('SKIP: no career');
var g=Gs.ensure(p);
if(!g.l[p.season]){
g.l[p.season]={s:p.season,o:[{k:'runs',f:'T20',n:350,rw:'pt'},{k:'avg',f:'TEST',n:40,min:6,rw:'nod'},{k:'sel',f:'',n:1,lv:'international',rw:'pt'}],pick: -1,by:'',done:0,met:null,paid:0};
g.l[p.season].o.forEach(function(o){o.t=Gs.makeOpts?'':'';});
var words=['Score 350 runs in the T20s','Average 40 in the four-day game','Win your first cap for '+(TC.ProData&&TC.ProData.nation(p.nation)?TC.ProData.nation(p.nation).name:'your country')];
g.l[p.season].o.forEach(function(o,i){o.t=words[i];});
}
var L=g.l[p.season];
if(state==='letter'){L.pick= -1;L.done=0;L.met=null;L.paid=0;st().sel=1;}
else if(L.pick<0){L.pick=0;L.by='you';}
if(state==='dreams'||state==='goal'){if(!g.b.potmfinal)g.b.potmfinal={s:Math.max(1,p.season-1),age:Math.max(17,num(p.age,20)-1),m:1};}
if(state==='hub'){K.open('hub',{});return wait(700).then(function(){return document.querySelector('[data-fid=hub-goal]')?'the hub card':'ERROR: no hub card';});}
if(state==='season-card'||state==='career-card'){K.open('sharecard',{kind:state==='career-card'?'career':'season'});return wait(2200).then(function(){return document.querySelector('.gl-card.is-in')?'the card drawn':'ERROR: the card did not draw';});}
K.open('goals',{});
return wait(700).then(function(){return document.querySelector('.pui-panel--goals')?'goals '+state:'ERROR: no goals screen';});
};
})(window.TC=window.TC||{});
