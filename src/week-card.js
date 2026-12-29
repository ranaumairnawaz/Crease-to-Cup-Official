





























(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var KEY='tonk.week.v1';
var RULE={day:7,lastDay:14,settleMs:2500,tickMs:1000,freshDays:2,minMatches:1};

function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:(d===undefined?0:d);}
function int(v){return Math.max(0,Math.floor(num(v,0)));}
function safe(f,d){try{var v=f();return v===undefined?d:v;}catch(e){return d;}}
function fn(o,k){return!!o&&typeof o[k]==='function';}
function pad(n){return(n<10?'0':'')+n;}
function dayKey(d){d=d||new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
function dayNum(k){var m= /^(\d{4})-(\d\d)-(\d\d)$/.exec(String(k||''));return m?Math.round(Date.UTC(+m[1],+m[2]-1,+m[3])/86400000):NaN;}


function storage(){try{var S=TC.Saves;return S&&typeof S.getItem==='function'?S:(root.localStorage||null);}catch(e){return null;}}
function blank(){return{v:1,fresh:false,d0:'',last:'',days:0,m:0,r:0,w:0,s:0,six:0,hs:null,bb:null,cur:null,shown:''};}
function fix(o){
var b=blank();
if(!isObj(o)||o.v!==1)return null;
b.fresh= !!o.fresh;b.d0=typeof o.d0==='string'?o.d0:'';b.last=typeof o.last==='string'?o.last:'';
['days','m','r','w','s','six'].forEach(function(k){b[k]=int(o[k]);});
if(isObj(o.hs)&&int(o.hs.r)>0)b.hs={r:int(o.hs.r),at:typeof o.hs.at==='string'?o.hs.at:''};
if(isObj(o.bb)&&int(o.bb.w)>0)b.bb={w:int(o.bb.w),rr:int(o.bb.rr),at:typeof o.bb.at==='string'?o.bb.at:''};
if(isObj(o.cur))b.cur={r:int(o.cur.r),w:int(o.cur.w),rr:int(o.cur.rr)};
b.shown=typeof o.shown==='string'?o.shown:'';
return b;
}
var REC=null,CLOCK=null;
function now(){return CLOCK?CLOCK():Date.now();}
function today(){return dayKey(new Date(now()));}
function load(){
if(REC)return REC;
var s=storage(),t=null;
try{t=s?s.getItem(KEY):null;}catch(e){t=null;}
try{REC=fix(t?JSON.parse(t):null);}catch(e2){REC=null;}
if(!REC){
REC=blank();
REC.d0=today();
REC.fresh=isFresh();
}
return REC;
}
function save(){var s=storage();try{if(s&&REC)s.setItem(KEY,JSON.stringify(REC));}catch(e){}}

function isFresh(){
var C=TC.Calm;
if(!C|| !fn(C,'boot'))return true;
if(safe(function(){return C.pre();},true))return false;
return safe(function(){return C.day(new Date(now()));},99)<=RULE.freshDays;
}



function stamp(rec,day){
if(!rec|| !day||rec.last===day)return false;
rec.last=day;
rec.days=int(rec.days)+1;
return true;
}

function note(rec,ev,newMatch,at){
if(!rec|| !ev||ev.bot)return false;
var br=ev.ballResult||{};
if(newMatch|| !rec.cur){rec.m=int(rec.m)+1;rec.cur={r:0,w:0,rr:0};}
var c=rec.cur;
if(ev.batting){
var runs=int(br.runs);
rec.r=int(rec.r)+runs;c.r+=runs;
if(br.boundary===6){rec.s=int(rec.s)+1;if(num(br.sixM,0)>rec.six)rec.six=Math.round(num(br.sixM,0));}
if(c.r>0&&(!rec.hs||c.r>rec.hs.r))rec.hs={r:c.r,at:at||''};
}else if(ev.bowling){
c.rr+=int(br.runs)+int(br.extras);
var how=br.dismissal&&br.dismissal.how;
if(how&&how!=='run_out'&&how!=='retired'){rec.w=int(rec.w)+1;c.w++;}
if(c.w>0&&(!rec.bb||c.w>rec.bb.w||(c.w===rec.bb.w&&c.rr<rec.bb.rr)))rec.bb={w:c.w,rr:c.rr,at:at||''};
}
return true;
}

function due(rec){
if(!rec)return'none';
if(rec.shown)return'shown';
if(!rec.fresh)return'old';
if(rec.days>RULE.lastDay)return'late';
if(rec.days<RULE.day)return'days';
if(rec.m<RULE.minMatches)return'matches';
return'';
}
function plural(n,one,many){return n+' '+(n===1?one:many||one+'s');}
function sideNow(){
var id=safe(function(){return TC.Game.getSettings().team;},null),t=id?safe(function(){return TC.Data.getTeam(id);},null):null;
return t?{id:t.id,name:t.name,short:t.short||t.name,kit:t.kit||null,national: !!t.national}:null;
}

function card(rec){
rec=rec||load();
var m=int(rec.m),r=int(rec.r),w=int(rec.w),s=int(rec.s),six=int(rec.six);
var moment=null;
var hs=rec.hs?rec.hs.r:0,bw=rec.bb?rec.bb.w:0;

if(hs>=50)moment={k:'THE BEST MOMENT',t:hs+' RUNS IN ONE MATCH',id:'bat'};
else if(bw>=3)moment={k:'THE BEST MOMENT',t:bw+' WICKETS FOR '+rec.bb.rr,id:'bowl'};
else if(hs>=20&&hs>=bw*15)moment={k:'THE BEST MOMENT',t:hs+' RUNS IN ONE MATCH',id:'bat'};
else if(bw>0)moment={k:'THE BEST MOMENT',t:plural(bw,'WICKET')+' FOR '+rec.bb.rr,id:'bowl'};
else if(hs>0)moment={k:'THE BEST MOMENT',t:hs+(hs===1?' RUN':' RUNS')+' IN ONE MATCH',id:'bat'};

var label='ONE WEEK IN';
if(r>=100&&w>=5)label='ALL-ROUNDER';
else if(s>=5&&s*6*10>=r*4)label='BIG HITTER';
else if(w>=8)label='STRIKE BOWLER';
else if(r>=150)label='RUN MACHINE';
return{
title:'YOUR FIRST WEEK',days:Math.max(RULE.day,int(rec.days)),side:sideNow(),
nums:[{k:m===1?'MATCH':'MATCHES',v:String(m)},{k:'RUNS',v:String(r)},{k:w===1?'WICKET':'WICKETS',v:String(w)},{k:s===1?'SIX':'SIXES',v:String(s)}],
moment:moment,six:six>0?six+' M':'',label:label,
line:m===1?'One match in seven days. A careful start.':'Seven days of cricket. You turned up every time.'
};
}
function shareText(c){
var t='My first week of Matchday Cricket: '+c.nums.map(function(x){return x.v+' '+x.k.toLowerCase();}).join(', ')+'.'+
(c.six?' Longest six: '+c.six.toLowerCase().replace(' m',' metres')+'.':'')+(c.moment?' Best: '+c.moment.t.toLowerCase()+'.':'');
var Sh=TC.Share;
return Sh&&fn(Sh,'withLink')?Sh.withLink(t,'week'):t;
}


var MEM={obj:null,key:'',at:0};
function matchObj(ev){
var G=TC.Game;
if(ev&&ev.full)return safe(function(){return G.fullMatch();},null);
return MEM.qp||null;
}
function onBall(ev){
if(!ev||ev.bot||ev.mode==='nets'|| !(ev.batting||ev.bowling))return;
if(ev.full==='pro'&&safe(function(){return TC.Cheat.active();},false))return;
var rec=load();
if(rec.shown|| !rec.fresh||rec.days>RULE.lastDay)return;
var obj=matchObj(ev),key=(ev.full||ev.mode||'q'),t=now();
var fresh=obj?obj!==MEM.obj:(key!==MEM.key||t-MEM.at>30*60000);
MEM.obj=obj;MEM.key=key;MEM.at=t;
note(rec,ev,fresh,today());
save();
}
function onStart(e){MEM.qp=e&&e.match?e.match:null;}
function stampToday(){var rec=load();if(stamp(rec,today()))save();}


var doc=root.document;
function layerOpen(L){return safe(function(){return fn(L,'isOpen')&& !!L.isOpen();},false);}
function titleUp(){
if(safe(function(){return TC.Game.getState();},null)!=='title')return false;
if(safe(function(){return TC.UI.currentScreen();},null)!=='title')return false;
if(safe(function(){return TC.Game.inMatch();},false))return false;
var L=['ModesUI','ProUI','ManagerUI','CareerUI','LeaderboardsUI','RecordBookUI','BoardUI','ShareXI'];
for(var i=0;i<L.length;i++)if(layerOpen(TC[L[i]]))return false;
if(safe(function(){return TC.Main.savesScreen.isOpen();},false))return false;
return true;
}
var CARDS=['.bc-ftue:not(.is-leaving)','.tc-resume.is-in','.st-modal','.pui-modal.is-in','.pf-moment','.pst-moment',
'[role="dialog"]:not(.is-leaving):not(.tc-screen)','[role="alertdialog"]','[aria-modal="true"]'].join(', ');
function shown(el){
if(!el||el.hidden||(el.classList&&el.classList.contains('is-leaving')))return false;
if(!safe(function(){return el.getClientRects().length>0;},true))return false;
var cs=safe(function(){return root.getComputedStyle?root.getComputedStyle(el):null;},null);
return!(cs&&cs.visibility==='hidden');
}
function cardUp(){
if(safe(function(){return TC.BugReport.isOpen();},false))return'bug_report';
if(safe(function(){return TC.BatAdvUI.cardUp();},false))return'bat_choice';
if(!doc|| !fn(doc,'querySelectorAll'))return'';
var list=safe(function(){return doc.querySelectorAll(CARDS);},null)||[];
for(var i=0;i<list.length;i++)if(shown(list[i]))return String(list[i].className||'card').slice(0,40)||'card';
return'';
}
function friendWaits(){var r=safe(function(){return TC.Referrer.state();},null);return!!(r&&r.state==='queued');}
function ftueDone(){try{return!!(root.localStorage&&root.localStorage.getItem('tonk.ftue.v1'));}catch(e){return true;}}
var ARR=null;

function tick(){
var rec=load(),why=due(rec);
if(why){if(why!=='days'&&why!=='matches')unwatch();return why;}
if(doc&&doc.hidden){ARR=null;return'hidden';}
if(!titleUp()){ARR=null;return'screen';}
if(!ARR)ARR={at:now(),used:false};
var up=cardUp();
if(up){ARR.used=true;ARR.by=up;return'card';}
if(ARR.used)return'return_used';
if(!ftueDone())return'ftue';
if(friendWaits())return'friend';
if(now()-ARR.at<RULE.settleMs)return'settle';
if(!calmClaim()){unwatch();return'calm';}
return open()?'':'failed';
}


function calmClaim(){
var C=TC.Calm;
if(!C|| !fn(C,'claim'))return true;
return safe(function(){return C.claim('week',new Date(now()));},true);
}
var WATCH={t:0};
function watch(){if(!WATCH.t&&typeof setInterval==='function')WATCH.t=setInterval(tick,RULE.tickMs);}
function unwatch(){if(WATCH.t){clearInterval(WATCH.t);WATCH.t=0;}ARR=null;}


var CW=1080,CH=1350;
function fontsReady(){
try{if(doc&&doc.fonts&&doc.fonts.load)return Promise.all([doc.fonts.load('400 80px "Lilita One"'),doc.fonts.load('800 30px "Barlow Condensed"')]).then(function(){return true;},function(){return true;});}catch(e){}
return Promise.resolve(true);
}
function loadImg(src){
return new Promise(function(res){
if(!src){res(null);return;}
var im=new Image();
im.onload=function(){res(im);};
im.onerror=function(){res(null);};
try{im.src=src;}catch(e){res(null);}
setTimeout(function(){res(null);},3000);
});
}
function crestUrl(side){
if(!side)return'';
if(side.national){var F=TC.Flags;var u=F&&fn(F,'dataUrl')?safe(function(){return F.dataUrl(side.id);},''):'';if(u)return u;}
var C=TC.Crests,mk=C&&fn(C,'markup')?safe(function(){return C.markup({name:side.name,code:side.id,kit:side.kit},'lg');},''):'';
if(!mk)return'';
mk=mk.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="400" height="460" ');
return'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(mk);
}
function fit(ctx,text,maxW,size,font,min){var s=size;ctx.font=font.replace('{s}',s);while(s>(min||20)&&ctx.measureText(text).width>maxW){s-=2;ctx.font=font.replace('{s}',s);}return s;}
var LIL='400 {s}px "Lilita One", "Arial Black", sans-serif',BAR='800 {s}px "Barlow Condensed", "Arial Narrow", sans-serif';
function slab(ctx,x,y,text,color){
ctx.save();
ctx.font=BAR.replace('{s}',30);
var w=ctx.measureText(text).width+40;
ctx.translate(x,y);ctx.transform(1,0,-0.21,1,0,0);
ctx.fillStyle=color;ctx.fillRect(0,0,w,42);
ctx.fillStyle='rgba(0,0,0,0.25)';ctx.fillRect(0,38,w,4);
ctx.restore();
ctx.fillStyle=color==='#C8F03C'||color==='#F2C230'?'#0E1210':'#F4ECD8';ctx.textBaseline='middle';ctx.textAlign='left';
ctx.font=BAR.replace('{s}',30);
ctx.fillText(text,x+16,y+22);
ctx.textBaseline='alphabetic';
return w;
}

function render(c){
if(!doc)return Promise.reject(new Error('no document'));
var cv=doc.createElement('canvas');
cv.width=CW;cv.height=CH;
var ctx=fn(cv,'getContext')?cv.getContext('2d'):null;
if(!ctx|| !c)return Promise.reject(new Error('no canvas'));
return fontsReady().then(function(){return loadImg(crestUrl(c.side));}).then(function(crest){
var g=ctx.createLinearGradient(0,0,0,CH);g.addColorStop(0,'#16294F');g.addColorStop(1,'#0B1733');
ctx.fillStyle=g;ctx.fillRect(0,0,CW,CH);
ctx.strokeStyle='rgba(244,236,216,0.07)';ctx.lineWidth=3;
for(var yy=560;yy<820;yy+=220){ctx.beginPath();ctx.moveTo(60,yy);ctx.lineTo(CW-60,yy);ctx.stroke();}
ctx.fillStyle='#C8F03C';ctx.fillRect(0,0,26,CH);
ctx.fillStyle='#1E3563';ctx.fillRect(26,0,10,CH);
ctx.strokeStyle='#0E1210';ctx.lineWidth=10;ctx.strokeRect(5,5,CW-10,CH-10);

if(crest){var cw=250,chh=Math.round(cw*(crest.height&&crest.width?crest.height/crest.width:1.15));ctx.drawImage(crest,CW-80-cw,70,cw,chh);}
ctx.textAlign='left';
ctx.fillStyle='#CFC6B0';ctx.font=BAR.replace('{s}',32);
ctx.fillText('MATCHDAY CRICKET · '+c.days+' DAYS PLAYED',80,110,CW-460);
ctx.fillStyle='#C8F03C';
fit(ctx,'YOUR FIRST',CW-470,112,LIL,60);ctx.fillText('YOUR FIRST',80,230);
fit(ctx,'WEEK',CW-470,112,LIL,60);ctx.fillText('WEEK',80,340);

var sideName=c.side?String(c.side.name).toUpperCase():'MATCHDAY CRICKET';
ctx.fillStyle='#F4ECD8';
fit(ctx,sideName,CW-160,64,LIL,34);ctx.fillText(sideName,80,450);
slab(ctx,80,478,c.label,'#C8F03C');

var by=600,n=c.nums.length,gap=22,bw=(CW-160-gap*(n-1))/n,bh=220;
c.nums.forEach(function(x,i){
var bx=80+i*(bw+gap);
ctx.fillStyle='#0E1A36';ctx.fillRect(bx,by,bw,bh);
ctx.strokeStyle='#0E1210';ctx.lineWidth=6;ctx.strokeRect(bx,by,bw,bh);
ctx.fillStyle=i===0?'#F4ECD8':'#C8F03C';ctx.textAlign='center';
fit(ctx,x.v,bw-24,112,LIL,40);ctx.fillText(x.v,bx+bw/2,by+138);
ctx.fillStyle='#CFC6B0';ctx.font=BAR.replace('{s}',30);ctx.fillText(x.k,bx+bw/2,by+190,bw-16);
});
ctx.textAlign='left';

var my=890;
if(c.moment){
slab(ctx,80,my,c.moment.k,'#2E7D4F');
ctx.fillStyle='#F4ECD8';fit(ctx,c.moment.t,CW-160,58,LIL,30);ctx.fillText(c.moment.t,80,my+100);
my+=150;
}
if(c.six){
slab(ctx,80,my,'THE LONGEST SIX','#B8860B');
ctx.fillStyle='#F2C230';fit(ctx,c.six,CW-160,58,LIL,30);ctx.fillText(c.six,80,my+100);
my+=150;
}
ctx.fillStyle='#CFC6B0';ctx.font='italic 600 36px "Barlow", "Arial Narrow", sans-serif';
ctx.fillText(c.line,80,Math.min(my+40,CH-110),CW-160);
ctx.fillStyle='#CFC6B0';ctx.font=BAR.replace('{s}',30);
ctx.fillText('WEEK ONE',80,CH-40);
ctx.textAlign='right';ctx.fillStyle='#C8F03C';ctx.font=LIL.replace('{s}',40);
ctx.fillText('#CREASETOCAP',CW-70,CH-38);
ctx.textAlign='left';
return cv;
});
}


var UI={el:null,cv:null,c:null};
function h(tag,cls,attrs,kids){
var e=doc.createElement(tag);
if(cls)e.className=cls;
if(attrs)for(var k in attrs)if(Object.prototype.hasOwnProperty.call(attrs,k)&&attrs[k]!==null&&attrs[k]!==undefined){
if(k==='text')e.textContent=attrs[k];else e.setAttribute(k,attrs[k]);
}
(kids||[]).forEach(function(x){if(x)e.appendChild(x);});
return e;
}
function onTap(el,f){el.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();try{f();}catch(e){if(root.console)root.console.warn('[TC.WeekCard]',e);}});return el;}
function sfx(id){try{if(TC.Audio&&fn(TC.Audio,'play'))TC.Audio.play(id);}catch(e){}}
function isOpen(){return!!(UI.el&&UI.el.parentNode);}
function close(){var el=UI.el;UI.el=null;if(el&&el.parentNode)el.parentNode.removeChild(el);}
function share(){
var c=UI.c,cv=UI.cv,Sh=TC.Share,text=shareText(c);
var words=function(){if(Sh&&fn(Sh,'message'))Sh.message(text,'Matchday Cricket','week');};
if(!Sh|| !fn(Sh,'file')|| !cv|| !fn(cv,'toBlob')){words();return;}
try{
cv.toBlob(function(blob){
if(!blob){words();return;}
Sh.file(blob,'tonk-first-week.png','image/png',text).then(function(how){if(how==='failed')words();},function(){words();});
},'image/png');
}catch(e){words();}
}

function open(force){
if(!doc)return false;
var rec=load();
if(!force&&due(rec))return false;
if(!force){rec.shown=today();save();unwatch();}
close();
var c=UI.c=card(rec);
var img=h('img','wk-img',{alt:shareText(c).split('\n')[0]}),hold=h('div','wk-pic',null,[img]);
var shareB=onTap(h('button','btn btn-primary btn-block wk-share',{type:'button','data-fid':'wk-share','data-primary':''},[h('span',null,{text:'SHARE IT'})]),function(){sfx('ui_tap');share();});
var later=onTap(h('button','btn btn-ghost btn-block wk-later',{type:'button','data-fid':'wk-close'},[h('span',null,{text:'NOT NOW'})]),function(){sfx('ui_back');close();});
var cardEl=h('div','wk-card',{role:'dialog','aria-modal':'true','aria-label':'Your first week'},[
h('p','wk-eyebrow',{text:'SEVEN DAYS IN'}),h('h3','wk-title',{text:'YOUR FIRST WEEK'}),hold,
h('p','wk-fine',{text:'Your numbers since day one, in one picture. Send it to someone who doubted you.'}),
h('div','wk-row',null,[later,shareB]),

h('p','wk-once',{'data-fid':'wk-once',text:'This card shows once.'})
]);
UI.el=h('div','tc-ui wk',{'data-wk':''},[onTap(h('div','wk-scrim'),function(){close();}),cardEl]);
(doc.getElementById('ui-root')||doc.body).appendChild(UI.el);
render(c).then(function(cv){UI.cv=cv;try{img.src=cv.toDataURL('image/png');hold.classList.add('is-in');}catch(e){}},function(){});
return true;
}



var READY={on:false,n:0};
function ready(){
if(READY.on)return;
var st=safe(function(){return TC.Game.getState();},null);
if(!st||st==='loading'||st==='boot'){if(++READY.n<120)setTimeout(ready,1000);return;}
READY.on=true;
stampToday();
if(!due(load()))watch();
}
function boot(){
try{
var G=TC.Game;
if(G&&fn(G,'on')){G.on('ball_live',function(e){if(READY.on){try{onBall(e);}catch(x){}}});G.on('match_start',function(e){onStart(e);});}
}catch(e){}
try{doc.addEventListener('visibilitychange',function(){if(!doc.hidden&&READY.on){stampToday();if(!due(load()))watch();}});}catch(e2){}
setTimeout(ready,1500);
}
if(doc&&fn(doc,'addEventListener')){
if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',function(){setTimeout(boot,0);},false);
else setTimeout(boot,0);
}

TC.WeekCard={
KEY:KEY,RULE:RULE,note:note,stamp:stamp,due:due,card:card,shareText:shareText,render:render,tick:tick,
open:open,close:close,isOpen:isOpen,
record:function(){return JSON.parse(JSON.stringify(load()));},

_set:function(o){REC=fix(o)||null;save();ARR=null;return!!REC;},
_clock:function(f){CLOCK=typeof f==='function'?f:null;return true;},
_reset:function(){unwatch();REC=null;MEM={obj:null,key:'',at:0};return true;},
_onBall:onBall
};
})(typeof window!=='undefined'?window:globalThis);
