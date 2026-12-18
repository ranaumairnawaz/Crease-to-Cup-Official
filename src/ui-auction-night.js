

















(function(TC){
'use strict';
var AN=function(){return TC.AuctionNight;};
var S={el:null,show:null,steps:null,i: -1,t:0,speed:'normal',onDone:null,mode:'intro',player:null,refs:null,shield:0};
var SPEED_KEY='tonk.auctionNight.speed';
try{var sv=window.localStorage&&window.localStorage.getItem(SPEED_KEY);if(sv==='fast')S.speed='fast';}catch(e){}

function K(){return TC.ProUI&&TC.ProUI.kit;}
function h(a,b,c,d){return K().h(a,b,c,d);}
function upper(s){return String(s===null||s===undefined?'':s).toUpperCase();}
function money(n){return AN().money(n);}
function rm(){try{return K().reducedMotion();}catch(e){return false;}}
function sound(s){
var A=TC.Audio;
if(!A||typeof A.play!=='function')return;
var map={paddle:['ui_toggle',{volume:0.45}],hammer:['bat_block',{volume:0.9,pitch:0.8}],thud:['bat_pad',{volume:0.8,pitch:0.7}],bell:['pa_chime',{volume:0.7}]}[s];
if(map){try{A.play(map[0],map[1]);}catch(e){}}
}
function teamOf(ref){var T=S.show?S.show.teams:[];for(var i=0;i<T.length;i++)if(T[i].ref===ref)return T[i];return null;}
function kitCol(t,k){return t&&t.kit&&t.kit[k]?t.kit[k]:k==='shirt'?'#1E3563':'#F4ECD8';}
function crestOf(t,cls){
try{return K().crest({ref:t.ref,name:t.name,short:t.code||t.short,kit:{shirt:kitCol(t,'shirt'),accent:kitCol(t,'accent'),trousers:'#F4ECD8'}},cls);}
catch(e){return h('span',cls,{text:t.code||''});}
}
function faceOf(lot){
var look=lot.look;
if(lot.his&&S.player){try{look=K().lookOf(S.player);}catch(e){look=null;}}
var kit=null;
try{kit=K().kitOf(K().nationOf(lot.nation));}catch(e){kit=null;}
try{return K().lazyPortrait(look,kit,'anx-face-img');}catch(e){return h('span','anx-face-img');}
}
var GAVEL='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="9.2" y="2.4" width="9.6" height="5.6" rx="1.4" transform="rotate(45 14 5.2)"/><path d="M11.2 10.6L3.4 18.4" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2.8"/><rect x="11.6" y="18.2" width="10" height="3.2" rx="1"/></svg>';
function gavel(cls){return h('span','ic pui-ic anx-gavel '+(cls||''),{html:GAVEL,'aria-hidden':'true'});}
function speedK(){return S.speed==='fast'?AN().FAST:1;}


function layer(){
var root=document.getElementById('ui-root')||document.body;
var el=h('div','anx',{role:'dialog','aria-modal':'true','aria-label':'Auction night'});
root.appendChild(el);
return el;
}


function speedCtl(){return UI.speedBtn(S.speed==='fast',function(){setSpeed(S.speed==='fast'?'normal':'fast');return S.speed==='fast';},'anx-speed');}
function setSpeed(id){
S.speed=id==='fast'?'fast':'normal';
try{window.localStorage.setItem(SPEED_KEY,S.speed);}catch(e){}
if(!S.el)return;
try{UI.speedSync(S.el,S.speed==='fast');}catch(e){}
if(S.mode==='show'&&S.t){clearTimeout(S.t);S.t=setTimeout(next,300);}
}
function head(sub){
return h('div','anx-top',null,[
h('div','anx-top-t',null,[gavel(),h('b',null,{text:'AUCTION NIGHT'})]),
h('small','anx-top-s',{text:sub||''})
]);
}
function frame(kids,foot){
var el=S.el;
el.innerHTML='';
el.appendChild(h('div','anx-bg',{'aria-hidden':'true'}));
el.appendChild(h('div','anx-wrap anx-wrap--'+S.mode,null,kids.concat([h('div','anx-ctl',null,foot)])));
}


function intro(){
S.mode='intro';
var sh=S.show,n=sh.lots.length,his=sh.his>=0?sh.lots[sh.his]:null;
var nT=sh.teams.length,nW=['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten'][nT]||String(nT);
var line=his&&sh.kind==='league'?'Your name is in the auction: lot '+his.n+' of '+n+', the last of the night. Gordon Lott has the gavel. '+nW+' sides have the paddles.'
:his?'Your name is in the draft: lot '+his.n+' of '+n+', the last of the night. Gordon Lott has the gavel. '+nW+' franchises have the paddles.'
:sh.highlights?'The ten dearest lots of the day, cheapest first, and the big name left unsold.'
:n+(n===1?' lot':' lots')+' went under the hammer while you were not bidding. Gordon Lott has the gavel.';
frame([
h('div','anx-intro',null,[
h('div','anx-intro-gavel',null,gavel()),
h('h2','anx-intro-t',{text:'AUCTION NIGHT'}),
h('p','anx-intro-s',{text:sh.sub||''}),
h('p','anx-intro-l',{text:line}),

sh.kind==='league'?h('p','anx-intro-n',{text:'CAPPED players have played for their country. UNCAPPED players have not, yet.'}):null,

h('ul','anx-intro-crests',{'aria-hidden':'true'},sh.teams.map(function(t){return h('li',null,[crestOf(t,'anx-crest'),h('small','anx-intro-code',{text:t.code||upper(t.short||'')})]);}))
])
],[
speedCtl(),
h('div','anx-btns',null,[skipHisBtn(),K().btn('btn-secondary anx-skip','SKIP TO THE RESULTS',function(){showResults();},{fid:'anx-skip'})]),
K().btn('btn-primary anx-watch',[h('span',null,{text:'WATCH IT'}),K().icon('next')],function(){startShow();},{fid:'anx-watch'})
]);
var w=S.el.querySelector('.anx-watch');
if(w)w.setAttribute('data-primary','');
}




function skipTarget(){
var A=AN();
if(!S.show|| !S.steps|| !A.skipTo)return-1;
var t=A.skipTo(S.show,S.steps),hs=A.hisStart(S.show,S.steps);
return t>=0&&S.i<hs?t: -1;
}
function skipHisBtn(){
S.skipEl=null;
if(skipTarget()<0)return null;
return(S.skipEl=K().btn('btn-secondary anx-skip anx-skip-his','SKIP TO YOUR LOT',function(){skipToHis();},{fid:'anx-skip-his',label:'Skip to your lot'}));
}
function skipToHis(){
var t=skipTarget();
if(t<0)return;
if(S.mode!=='show'){startShow(t);return;}
clearTimeout(S.t);S.t=0;
S.i=t-1;S.lastLot= -1;
next();
}
function syncSkip(){if(S.skipEl)S.skipEl.hidden=skipTarget()<0;}
function startShow(from){
S.mode='show';
var r={};
r.prog=h('small','anx-prog num');
r.lotBox=h('div','anx-lotbox');
r.stamp=h('div','anx-stamp',{role:'status','aria-live':'polite'});
r.price=h('b','anx-price num');
r.holder=h('small','anx-holder');
r.clock=h('i','anx-clock-fg');


r.bidCrest=h('span','anx-bid-crest',{'aria-hidden':'true'});
r.bid=h('div','anx-bid',null,[r.bidCrest,h('span','anx-bid-t',null,[r.price,r.holder]),h('span','anx-clock',{'aria-hidden':'true'},r.clock)]);
r.line=h('p','anx-line');


var nT=S.show.teams.length;
r.room=h('ol','anx-room',{'aria-label':'The sides: purse left',style:{'--cols':String(nT<=4?nT:nT<=6?3:nT<=8?4:5)}});
r.tiles=S.show.teams.map(function(t){
var tile={purse:h('span','anx-tm-l num'),buys:h('small','anx-tm-n num')};
tile.el=h('li','anx-tm'+(t.ref===S.show.mine?' is-mine':'')+(light(kitCol(t,'shirt'))?' is-light':''),{style:{'--pc':kitCol(t,'shirt'),'--pc2':kitCol(t,'accent')}},[
h('i','anx-tm-pad',{'aria-hidden':'true'}),
h('span','anx-tm-id',null,[crestOf(t,'anx-crest tc-crest-sm anx-tm-crest'),h('b','anx-tm-c',{text:t.code||upper(t.short||'')})]),
tile.purse,tile.buys
]);

tile.el.addEventListener('click',function(ev){ev.stopPropagation();UI.nameTip(S.el,upper(t.name),tile.el);});
r.room.appendChild(tile.el);
return tile;
});
r.last=h('p','anx-last');
var lotWrap=h('div','anx-lotwrap',null,[r.lotBox,r.stamp]);
lotWrap.addEventListener('click',function(){toHammer();});
r.lotWrap=lotWrap;
frame([
h('div','anx-top anx-top--show',null,[h('div','anx-top-t',null,[gavel(),h('b',null,{text:'AUCTION NIGHT'})]),h('span','anx-top-gap'),r.prog]),
h('div','anx-show',null,[
h('div','anx-a',null,[lotWrap,rostrum(r.line,'GORDON LOTT, AUCTIONEER',gavel())]),
h('div','anx-b',null,[r.bid,h('div','anx-boardwrap',null,[r.room,r.last])])
])
],[
speedCtl(),
h('div','anx-btns',null,[skipHisBtn(),K().btn('btn-secondary anx-skip','SKIP TO THE RESULTS',function(){showResults();},{fid:'anx-skip'})])
]);
S.refs=r;
S.lastLot= -1;
S.lastHolder=undefined;
S.i=from>0?from-1: -1;
next();
}

function rostrum(line,by,mark){
return h('div','anx-talk anx-rostrum',null,[h('span','anx-rostrum-ic',{'aria-hidden':'true'},mark),h('div','anx-rostrum-t',null,[line,h('small','anx-by',{text:by})])]);
}

function light(hex){
var m= /^#?([0-9a-f]{6})$/i.exec(String(hex||''));
if(!m)return false;
var n=parseInt(m[1],16);
return 0.299*((n>>16)&255)+0.587*((n>>8)&255)+0.114*(n&255)>165;
}


function stampCard(lot,word,line,T){
return[
h('span','anx-stamp-mark',null,T?crestOf(T,'anx-crest anx-stamp-crest'):h('span','anx-face anx-stamp-face',null,faceOf(lot))),
h('span','anx-stamp-body',null,[h('b','anx-stamp-w',{text:word}),K().fitName('anx-stamp-name',upper(lot.name)),h('span','anx-stamp-t',{text:K().marks(line)})])
];
}

function lotCard(lot){
var nat=null;
try{nat=K().nationOf(lot.nation);}catch(e){nat=null;}
var tags=[lot.his?h('b','anx-tag anx-tag--you',{text:'YOU'}):null,h('b','anx-tag',{text:lot.capped?'CAPPED':'UNCAPPED'})];
return h('div','anx-lot'+(lot.his?' is-his':''),{style:{'--kit':nat&&nat.kit?nat.kit.shirt:'#1E3563'}},[
h('div','anx-face',null,faceOf(lot)),
h('div','anx-id',null,[
h('small','anx-lotn num',{text:'LOT '+lot.n+(lot.set?' · '+upper(lot.set):'')}),
K().fitName('anx-name',upper(lot.name)),
h('span','anx-meta',null,[lot.nation?K().flag(lot.nation,'anx-flag'):null,h('span',null,{text:K().marks(upper(lot.role||'')+(nat&&nat.name?' · '+upper(nat.name):'')+(lot.age?' · AGE '+lot.age:''))})]),
h('span','anx-row',null,[lot.ovr?h('b','anx-ovr num',{text:lot.ovr+' OVR'}):null].concat(tags))
])
]);
}
function paint(i,fresh){
var sh=S.show,st=S.steps[i],r=S.refs;
if(!st|| !r)return;
var lot=sh.lots[st.li],A=AN();
if(st.li!==S.lastLot){
S.lastLot=st.li;
r.lotBox.innerHTML='';
r.lotBox.appendChild(lotCard(lot));
r.stamp.className='anx-stamp';
r.stamp.innerHTML='';
r.lotWrap.classList.remove('is-stamped');
K().setText(r.prog,'LOT '+(st.li+1)+' / '+sh.lots.length);
S.el.classList.toggle('is-his',!!lot.his);
}
var b=A.bidAt(sh,S.steps,i),T=b.holder?teamOf(b.holder):null;
K().setText(r.price,money(b.price));
r.price.classList.toggle('is-base',!b.holder);
var hammer=st.t==='sold'||st.t==='unsold';
K().setText(r.holder,b.holder?'THE '+upper(T?T.name:''):st.t==='unsold'?'NO BIDS':'BASE PRICE · NO BIDS YET');
r.bid.style.setProperty('--pc',T?kitCol(T,'shirt'):'#3FD0E8');
r.bid.style.setProperty('--pc2',T?kitCol(T,'accent'):'#F4ECD8');
r.bid.classList.toggle('is-held',!!T);
r.bid.classList.toggle('is-light',!!T&&light(kitCol(T,'shirt')));
r.bid.setAttribute('data-beat',st.t);
if(S.lastHolder!==(b.holder||null)){
S.lastHolder=b.holder||null;
r.bidCrest.innerHTML='';
r.bidCrest.appendChild(T?crestOf(T,'anx-crest anx-bid-crest-c'):gavel('anx-bid-gavel'));
}
if(fresh&&st.t==='bid'&& !rm()){r.bid.classList.remove('is-bump');void r.bid.offsetWidth;r.bid.classList.add('is-bump');}
if(st.line){K().setText(r.line,'"'+st.line+'"');if(fresh&& !rm()){r.line.classList.remove('is-new');void r.line.offsetWidth;r.line.classList.add('is-new');}}

var pads=A.paddlesAt(sh,S.steps,i),bd=A.boardAt(sh,S.steps,i);
sh.teams.forEach(function(t,k){
var stt=pads[t.ref]||'idle',x=bd.teams[k],tile=r.tiles[k],hit=st.t==='sold'&&lot.to===t.ref;
tile.el.className='anx-tm anx-tm--'+(hammer&& !hit?'idle':hit?'holder':stt)+(hit?' is-hit':'')+(t.ref===sh.mine?' is-mine':'')+(light(kitCol(t,'shirt'))?' is-light':'');
tile.el.setAttribute('aria-label',(t.short||t.name)+': '+money(x.left)+' left'+(x.buys?', '+x.buys+(x.buys===1?' buy':' buys'):'')+', '+({holder:'holding the bid','in':'bidding',out:'out',idle:'not bidding'}[stt]));
K().setText(tile.purse,money(x.left));
K().setText(tile.buys,x.buys?'×'+x.buys:'');
});
if(bd.last){
var LL=sh.lots[bd.last.li],LT=bd.last.to?teamOf(bd.last.to):null;
K().setText(r.last,'LAST: '+upper(LL.short||LL.name)+(LT?' TO '+(LT.code||upper(LT.short))+', '+money(bd.last.price):', UNSOLD'));
}else K().setText(r.last,'EACH SIDE\'S PURSE LEFT');

if(hammer){
var TT=lot.to?teamOf(lot.to):null;
r.stamp.innerHTML='';
stampCard(lot,lot.to?'SOLD':'UNSOLD',lot.to?'TO THE '+upper(TT?TT.name:'')+' · '+money(lot.price):lot.his?'ON THE REPLACEMENT LIST':'NOT BOUGHT THIS YEAR',TT).forEach(function(n){r.stamp.appendChild(n);});
r.stamp.className='anx-stamp is-on '+(lot.to?'is-sold':'is-unsold')+(lot.his?' is-his':'')+(lot.to&&lot.to===sh.mine?' is-mine':'')+(TT&&light(kitCol(TT,'shirt'))?' is-light':'')+(fresh&& !rm()?' is-fresh':'');
r.stamp.style.setProperty('--pc',TT?kitCol(TT,'shirt'):'#5A6170');
r.stamp.style.setProperty('--pc2',TT?kitCol(TT,'accent'):'#B8AC8E');
r.lotWrap.classList.add('is-stamped');
}else if(r.stamp.classList.contains('is-on')){r.stamp.className='anx-stamp';r.lotWrap.classList.remove('is-stamped');}

var ms=Math.round(st.ms*speedK());
r.clock.style.transition='none';
r.clock.style.transform='scaleX(1)';
r.bid.classList.toggle('is-going',st.t==='going1'||st.t==='going2'||st.t==='quiet');
if(fresh&&(st.t==='going1'||st.t==='going2'||st.t==='quiet')&& !rm()){
void r.clock.offsetWidth;
r.clock.style.transition='transform '+ms+'ms linear';
r.clock.style.transform='scaleX(0)';
}
}
function next(){
clearTimeout(S.t);S.t=0;
if(!S.el||S.mode!=='show')return;
if(S.i+1>=S.steps.length){showResults();return;}
S.i++;
var st=S.steps[S.i],lot=S.show.lots[st.li];
paint(S.i,true);
syncSkip();
if(st.t==='open'&&lot.his)sound('bell');
else if(st.t==='bid')sound('paddle');
else if(st.t==='sold')sound('hammer');
else if(st.t==='unsold')sound('thud');
S.t=setTimeout(tick,Math.round(st.ms*speedK()));
}
function tick(){S.t=0;if(document.hidden){S.t=setTimeout(tick,500);return;}next();}

function toHammer(){
if(S.mode!=='show'||S.i<0)return;
var cur=S.steps[S.i];
if(cur.t==='sold'||cur.t==='unsold'){next();return;}
var j=S.i;
while(j+1<S.steps.length&&S.steps[j+1].li===cur.li&&S.steps[j].t!=='sold'&&S.steps[j].t!=='unsold')j++;
S.i=j-1;
next();
}


function showResults(){
clearTimeout(S.t);S.t=0;
if(!S.el)return;
S.mode='res';
S.el.classList.remove('is-his');
var R=AN().results(S.show),sh=S.show,kids=[];
if(R.his&& !R.his.to){

kids.push(h('div','anx-res-his is-unsold',null,[
h('div','anx-res-his-t',null,[h('small',null,{text:'YOUR LOT · NO BIDS'}),h('b',null,{text:sh.next&&sh.next.head?sh.next.head:'UNSOLD'}),
h('span','num',{text:'BASE PRICE '+money(sh.lots[sh.his].base)})])
]));
var nc=UI.nextCard(sh.next);
if(nc)kids.push(nc);
}else if(R.his){
var T=teamOf(R.his.to);
kids.push(h('div','anx-res-his',{style:{'--pc':kitCol(T,'shirt')}},[
T?crestOf(T,'anx-crest anx-crest--big'):null,
h('div','anx-res-his-t',null,[h('small',null,{text:'YOUR LOT · '+R.his.bids+(R.his.bids===1?' BID':' BIDS')}),
h('b',null,{text:'SOLD TO THE '+upper(T?T.name:'')}),h('span','num',{text:R.his.priceText+' A SEASON'})])
]));
}
var mine=R.lots.filter(function(l){return l.mine;});
if(sh.mine&&mine.length)kids.push(h('p','anx-res-note',{text:'Your buys tonight: '+mine.length+'. They are marked.'}));
kids.push(h('h3','anx-res-h',{text:sh.highlights?'THE DEAREST, AND THE BIG NAME UNSOLD':'WHO WENT WHERE'}));
kids.push(h('ol','anx-res-lots',null,R.lots.map(function(l){
var t=l.to?teamOf(l.to):null;
return h('li','anx-res-lot'+(l.his?' is-his':'')+(l.mine?' is-mine':'')+(l.to?'':' is-unsold'),{style:{'--pc':t?kitCol(t,'shirt'):'#5A6170'}},[
h('b','anx-res-n num',{text:String(sh.lots[l.i].n)}),

h('span','anx-res-who',null,[TC.NameCard?TC.NameCard.btn({id:l.id,name:l.name,world:true,linesTitle:'AUCTION NIGHT',lines:[['ROLE',upper(l.role||'')],['SOLD TO',l.to?upper(l.team||(t&&t.name)||''):'UNSOLD'],['PRICE',l.priceText]]},K().fitName('anx-res-name',upper(l.name)),'tc-nbtn--block'):K().fitName('anx-res-name',upper(l.name)),h('small',null,{text:K().marks((l.his?'YOU · ':'')+upper(l.role||'')+(l.set?' · '+upper(l.set):''))})]),
h('span','anx-res-to',null,[t?UI.sideTag(t,crestOf):null,h('b','anx-res-p num',{text:l.priceText})])
]);
})));
kids.push(h('h3','anx-res-h',{text:'THE PURSES LEFT'}));
kids.push(h('ol','anx-res-teams',null,R.teams.map(function(t){
return h('li','anx-res-team'+(t.mine?' is-mine':''),null,[crestOf(t,'anx-crest'),h('span','anx-res-tn',null,[h('b',null,{text:upper(t.name)}),h('small','num',{text:t.buys+(t.buys===1?' BUY':' BUYS')+' · '+t.leftText+' LEFT'})])]);
})));
frame([head('THAT CONCLUDES AUCTION NIGHT'),h('div','anx-res',{'data-scroll':'anx-res'},kids)],[
h('div','anx-btns',null,[K().btn('btn-primary anx-done',[h('span',null,{text:'CONTINUE'}),K().icon('next')],function(){close();},{fid:'anx-done'})])
]);
var d=S.el.querySelector('.anx-done');
if(d)d.setAttribute('data-primary','');
}

function close(){
clearTimeout(S.t);S.t=0;
var el=S.el,cb=S.onDone;
S.skipEl=null;
S.el=null;S.show=null;S.steps=null;S.refs=null;S.onDone=null;S.player=null;S.i= -1;
if(el){
if(el.__ax){el.setAttribute('aria-hidden','true');el.__ax.close();}
el.classList.add('is-out');
setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el);},rm()?0:260);
}
if(typeof cb==='function'){try{cb();}catch(e){if(window.console)console.error(e);}}
}

var UI={};

UI.speedBtn=function(on,onTap,fid){
var b=K().btn('btn-secondary anx-spd'+(on?' is-on':''),[K().icon('bolt'),h('span',null,{text:'FAST'})],function(){
var now=onTap();
if(typeof now==='boolean'){b.classList.toggle('is-on',now);b.setAttribute('aria-pressed',now?'true':'false');}
},{fid:fid,label:'Fast'});
b.setAttribute('aria-pressed',on?'true':'false');
return b;
};
UI.speedSync=function(el,on){
[].slice.call(el.querySelectorAll('.anx-spd')).forEach(function(b){b.classList.toggle('is-on',on);b.setAttribute('aria-pressed',on?'true':'false');});
};
UI.rostrum=function(line,by,mark){return rostrum(line,by,mark);};


UI.nameTip=function(root,text,at){
if(!root|| !at|| !text)return null;
var old=root.querySelector('.anx-tip');
if(old&&old.parentNode)old.parentNode.removeChild(old);
clearTimeout(S.tipT);
var tip=h('span','anx-tip',{role:'status',text:text});
root.appendChild(tip);
var r=at.getBoundingClientRect(),R=root.getBoundingClientRect(),w=tip.offsetWidth||120;
var left=Math.max(8,Math.min(R.width-w-8,r.left-R.left+r.width/2-w/2));
tip.style.left=Math.round(left)+'px';
tip.style.top=Math.round(Math.max(4,r.top-R.top-(tip.offsetHeight||26)-6))+'px';
S.tipT=setTimeout(function(){if(tip.parentNode)tip.parentNode.removeChild(tip);},1800);
return tip;
};

UI.sideTag=function(t,crest){
return h('span','anx-res-side',{title:t.name||null},[crest(t,'anx-crest tc-crest-sm anx-res-crest'),h('b','anx-res-code',{text:t.code||upper(t.short||'')})]);
};


UI.nextCard=function(info){
if(!info|| !K())return null;
var rows=Array.isArray(info.rows)?info.rows.filter(function(r){return r&&(r.short||r.text);}).slice(0,4):[];
var lines=Array.isArray(info.lines)?info.lines.filter(Boolean):[];
if(!rows.length&& !lines.length&& !info.foot)return null;
return h('section','anx-next',{'aria-label':'What gets you picked'},[
lines.length?h('p','anx-next-l',{text:lines.join(' ')}):null,
rows.length?h('h3','anx-res-h',{text:info.rowsHead||'WHAT GETS YOU PICKED NEXT YEAR'}):null,
rows.length?h('ul','anx-next-rows',null,rows.map(function(r){
return h('li','anx-next-row'+(r.ok?' is-ok':''),null,[h('b','num',{text:upper(r.short||'')}),r.text?h('span',null,{text:r.text}):null]);
})):null,
info.foot?h('p','anx-next-f',{text:info.foot}):null
]);
};

UI.play=function(show,o){
o=o||{};
if(!show|| !Array.isArray(show.lots)|| !show.lots.length|| !K())return false;
if(S.el){var old=S.onDone;S.onDone=null;close();if(typeof old==='function'){try{old();}catch(e){}}}
S.show=show;S.steps=AN().steps(show);S.onDone=o.onDone||null;S.player=o.player||null;S.i= -1;
S.el=layer();
intro();
void S.el.offsetWidth;
S.el.classList.add('is-in');

if(TC.A11y&&typeof TC.A11y.dialog==='function'){try{S.el.__ax=TC.A11y.dialog(S.el,{});}catch(eA){}}
try{if(TC.Input&&TC.Input.enableBackTrap)TC.Input.enableBackTrap(true);}catch(e){}
return true;
};


UI.manager=function(mgr,o){
o=o||{};
var M=TC.Manager,show=null;
if(!M|| !M.auction|| !mgr|| !AN())return false;
try{
var tape=typeof M.auction.tape==='function'?M.auction.tape(mgr):null,res=M.auction.results(mgr);
if(tape&&(!res||res.season===tape.season))show=AN().fromTape(tape);
if(!show&& !o.tapeOnly&&res){
show=AN().fromSummary(res,{teams:Object.keys(res.teams||{}).map(function(ref){var t=M.teamInfo(ref)||{};return{ref:ref,name:t.name,short:t.short,code:t.code,kit:t.kit};})});
}
}catch(e){show=null;}
return!!show&&UI.play(show,{onDone:o.onDone||null});
};

UI.managerHas=function(mgr){
var M=TC.Manager;
try{return!!(M&&M.auction&&mgr&&((M.auction.tape&&M.auction.tape(mgr))||M.auction.results(mgr)));}catch(e){return false;}
};
UI.isPlaying=function(){return!!S.el;};

UI.backFirst=function(){
if(!S.el)return false;
if(S.mode==='res')close();else showResults();
return true;
};
UI.stop=function(){if(!S.el)return false;close();return true;};
UI.mode=function(){return S.el?S.mode:null;};

UI._seek=function(i){
if(!S.el)return null;
if(S.mode!=='show')startShow();
clearTimeout(S.t);S.t=0;
var n=S.steps.length;
i=i<0?n+i:i;
i=Math.max(0,Math.min(n-1,i));
S.i=i;S.lastLot= -1;S.lastHolder=undefined;
paint(i,false);
syncSkip();
return S.steps[i];
};
UI._steps=function(){return S.steps?S.steps.slice():null;};
UI._results=function(){if(S.el)showResults();};
UI._state=S;
TC.AuctionNightUI=UI;
})(window.TC=window.TC||{});
