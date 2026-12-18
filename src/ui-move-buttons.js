


















(function(TC){
'use strict';
var UI=TC.MoveButtonsUI={};
var MB=TC.MoveButtons;
var doc=document,S=null,CH={};
var STEP=8,SNAP=10,SLOP=6;


var NAMES={leg:'LEG',off:'OFF',block:'BLOCK',loft:'LOFT',focus:'FOCUS',info:'INFO',cheeky:'CHEEKY',stick:'AIM STICK',play:'PLAY',defend:'DEFEND',
set:'SET FIELD',go:'RUN IN',side:'OVER',map:'MAP',field:'CATCH'};
var LOST={
leg:'LEG is hidden. You can\u2019t hit to the leg side.',off:'OFF is hidden. You can\u2019t hit to the off side.',block:'BLOCK is hidden. You can\u2019t block.',
loft:'LOFT is hidden. You can\u2019t hit in the air.',cheeky:'CHEEKY is hidden. No sweeps, scoops or ramps.',defend:'DEFEND is hidden. You can\u2019t defend.',
stick:'The stick is hidden. Every shot goes straight.',play:'PLAY is hidden. You can\u2019t play a shot.',focus:'FOCUS is hidden. You can\u2019t slow a ball down.',
set:'SET FIELD is hidden. You can\u2019t change your field.',info:'INFO is hidden. You can\u2019t check the field between balls.',side:'OVER is hidden. You can\u2019t switch to around the wicket.',map:'MAP is hidden. No pitch map.',
field:'Hidden. A press anywhere on the screen works instead.'
};
var WHY={edge:'That is as far as it goes.',view:'That would cover the pitch.',button:'Another button is there.',line:'The commentary needs that space.'};
var SAY={pick:'Drag a button or tap it and use the arrows.',size:'No room to grow there. Move a button first.',reset:'Every button is back where it started.',turn:'Upright and on its side are saved apart.'};

function h(tag,cls,attrs,kids){
var el=doc.createElement(tag),k;
if(cls)el.className=cls;
if(attrs)for(k in attrs)if(Object.prototype.hasOwnProperty.call(attrs,k)&&attrs[k]!==null&&attrs[k]!==undefined){if(k==='text')el.textContent=attrs[k];else if(k==='html')el.innerHTML=attrs[k];else el.setAttribute(k,attrs[k]);}
(kids||[]).forEach(function(c){if(c)el.appendChild(c);});
return el;
}
function sfx(n){try{TC.Audio.play(n);}catch(e){}}
function tap(cls,text,fn,label,fid){
var b=h('button','mb-btn '+cls,{type:'button',text:text,'aria-label':label||null,'data-fid':fid||null});
b.addEventListener('click',function(){if(!b.disabled)fn(b);});
return b;
}
function settings(){try{return TC.Game.getSettings()||{};}catch(e){return{};}}
function batWay(){var c=settings().batControls;return c==='swipe'?'swipe':c==='advanced'?'aim':'tap';}
function wayOf(tab){return tab==='field'?'field':tab==='bowl'?(batWay()==='swipe'?'bowlswipe':'bowl'):batWay();}
function W(){return S.root.offsetWidth;}
function H(){return S.root.offsetHeight;}
function lefty(){return doc.documentElement.classList.contains('tc-lh');}


UI.isOpen=function(){return!!S;};
UI.open=function(tab){
var host=doc.getElementById('ui-root');
if(S|| !host|| !MB.supported())return false;
S={tab:tab==='bowl'&&UI.hasBowl()?'bowl':tab==='field'?'field':'bat',sel:null,drag:null,items:[],o:null,at:{},from:doc.activeElement};
try{if(TC.UI.setInputMode)TC.UI.setInputMode('touch');}catch(e){}
S.root=h('div','mb',{role:'dialog','aria-label':'Move buttons'},[
S.still=h('canvas','mb-still',{'aria-hidden':'true'}),S.ring=h('i','mb-ring',{'aria-hidden':'true'}),
S.keep=h('div','mb-keep',{'aria-hidden':'true'}),S.stage=h('div','mb-stage',{'aria-hidden':'true'}),S.home=h('i','mb-home',{'aria-hidden':'true'}),
S.grips=h('div','mb-grips'),bar()]);
S.stage.inert=true;
host.appendChild(S.root);
window.addEventListener('resize',relay);
doc.addEventListener('keydown',onKey,true);
show(S.tab);
say(SAY.pick);
return true;
};
UI.close=function(){
if(!S)return false;
var from=S.from;
window.removeEventListener('resize',relay);
doc.removeEventListener('keydown',onKey,true);
clearTimeout(S.t);clearTimeout(S.t2);clearTimeout(S.rt);
S.root.parentNode.removeChild(S.root);
S=null;
for(var k in CH)if(CH[k]){try{CH[k].dispose();}catch(e){}}
CH={};
if(RT){RT.dispose();RT=null;}
MB.sync(true);
try{if(from&&from.focus&&from.isConnected)from.focus({preventScroll:true});}catch(e2){}
return true;
};
UI.backFirst=function(){if(!S)return false;sfx('ui_back');UI.close();return true;};
UI.hasBowl=function(){return!!(TC.BowlUI&&TC.BowlUI.still);};
UI.state=function(){
if(!S)return null;
return{tab:S.tab,way:wayOf(S.tab),orient:MB.orient(W(),H()),sel:S.sel,at:JSON.parse(JSON.stringify(S.at)),say:S.say.textContent,pose:S.tab==='field'?null:MB.pose(S.tab,W(),H(),safeNow(S.tab),1),
items:S.items.map(function(i){return{id:i.id,box:i.box};})};
};
function relay(){
clearTimeout(S.rt);
S.rt=setTimeout(function(){if(S){S.drag=null;show(S.tab);say(SAY.turn);}},120);
}


function bar(){
var tabs=[['bat','BAT'],['bowl','BOWL'],['field','FIELD']].filter(function(t){return t[0]!=='bowl'||UI.hasBowl();});
S.tabs={};
var seg=h('div','mb-tabs',{role:'tablist'},tabs.map(function(t){
var b=tap('mb-tab',t[1],function(){sfx('ui_tap');S.sel=null;show(t[0]);say(SAY.pick);},null,'mb-tab-'+t[0]);
b.setAttribute('role','tab');
S.tabs[t[0]]=b;
return b;
}));
S.done=tap('mb-done','DONE',function(){sfx('ui_back');UI.close();},null,'mb-done');
S.say=h('p','mb-say',{role:'status','aria-live':'polite'});
S.name=h('b','mb-name');
function arrow(dx,dy,label,fid){return tap('mb-arrow',{'-1,0':'\u2190','1,0':'\u2192','0,-1':'\u2191','0,1':'\u2193'}[dx+','+dy],function(){nudge(dx,dy);},label,fid);}
function step(name,fn,fid){
var v=h('b','mb-val',{'data-i18n-skip':''});
var box=h('div','mb-step',{role:'group','aria-label':name},[tap('mb-pm','\u2212',function(){fn(-1);},name+': less',fid+'-less'),
h('span','mb-stepv',null,[h('span','mb-stepn',{text:name}),v]),tap('mb-pm','+',function(){fn(1);},name+': more',fid+'-more')]);
box.v=v;
return box;
}
S.size=step('SIZE',resize,'mb-size');
S.solid=step('OPACITY',solid,'mb-solid');
S.hide=tap('mb-hideb','HIDE',hide,null,'mb-hide');
S.reset=tap('mb-reset','RESET',reset,null,'mb-reset');
S.tools=h('div','mb-tools',null,[
h('div','mb-arrows',{role:'group','aria-label':'Move'},[arrow(-1,0,'Left','mb-left'),arrow(0,-1,'Up','mb-up'),arrow(0,1,'Down','mb-down'),arrow(1,0,'Right','mb-right')]),
S.size,S.solid,S.hide]);
return h('div','mb-bar',null,[h('div','mb-row',null,[seg,S.reset,S.done]),h('div','mb-line',null,[S.name,S.say]),S.tools]);
}
function say(t){if(S&&S.say.textContent!==t)S.say.textContent=t;}
function paintBar(){
var k,e=entry(S.sel),item=S.sel&&S.at[S.sel];
for(k in S.tabs){S.tabs[k].classList.toggle('is-on',k===S.tab);S.tabs[k].setAttribute('aria-selected',k===S.tab?'true':'false');}
S.tools.classList.toggle('is-off',!item);
[].forEach.call(S.tools.querySelectorAll('button'),function(b){b.disabled= !item;});
S.name.textContent=item?NAMES[S.sel]:'';
S.size.v.textContent=Math.round((item?item.k:1)*100)+'%';
S.solid.v.textContent=Math.round((e.o||1)*100)+'%';
S.hide.textContent=item&&item.hidden?'SHOW':'HIDE';
if(item&&MB.NOHIDE[S.sel])S.hide.disabled=true;
S.reset.classList.remove('is-armed');
S.reset.textContent='RESET';
S.reset.disabled= !mine();
}
function mine(){var k,e=MB.entries(wayOf(S.tab),MB.orient(W(),H()));for(k in e)return true;return false;}
function reset(){
if(!S.reset.classList.contains('is-armed')){
S.reset.classList.add('is-armed');
S.reset.textContent='SURE?';
clearTimeout(S.t);
S.t=setTimeout(function(){if(S){S.reset.classList.remove('is-armed');S.reset.textContent='RESET';}},3200);
return;
}
clearTimeout(S.t);
sfx('ui_tap');
MB.reset(wayOf(S.tab),MB.orient(W(),H()));
S.sel=null;
layout();
say(SAY.reset);
}



function playCopy(){
var way=wayOf('bat'),src=doc.querySelector('#ui-root > .tc-play');
try{if(way==='aim'&&TC.BatAdvUI.build)TC.BatAdvUI.build();if(way==='swipe'&&TC.BatSwipeUI.build)TC.BatSwipeUI.build();}catch(e){}
var play=src.cloneNode(false),mid=src.querySelector('.tc-mid').cloneNode(false),foot=src.querySelector('.tc-foot').cloneNode(true),hud=src.querySelector('.tc-hud').cloneNode(true);
play.className='tc-play mb-play has-fieldbtn'+(way==='aim'?' tc-batadv':way==='swipe'?' tc-batswipe':'')+(src.classList.contains('is-loft-hold')?' is-loft-hold':'');
mid.className='tc-mid';
foot.className='tc-foot';
hud.className='tc-hud';
['.tc-focus','.tc-fieldbtn'].forEach(function(s){var b=src.querySelector(s).cloneNode(true);b.hidden=false;b.className=s.slice(1);mid.appendChild(b);});
var pips=mid.querySelector('.fc-pips');
if(pips)pips.innerHTML='<i class="is-on"></i><i class="is-on"></i><i class="is-on"></i>';
[hud,mid,foot].forEach(function(n){play.appendChild(n);});
var bsw=src.querySelector('.tc-bsw');
if(bsw&&way==='swipe')play.appendChild(bsw.cloneNode(true));
clean(play);
return play;
}
function clean(n){
MB.strip([].slice.call(n.querySelectorAll('.mb-at')));
n.style.removeProperty('--mb-slot');
[].forEach.call(n.querySelectorAll('*'),function(e){
e.removeAttribute('id');e.removeAttribute('data-fid');
['is-down','is-coach','is-soft','is-wobble','is-flash','is-sideswap','is-hidden','is-cold','mb-slot'].forEach(function(c){e.classList.remove(c);});
});
}
function bowlCopy(){var b=TC.BowlUI.still();clean(b);b.classList.add('mb-bowl');b.inert=true;b.removeAttribute('aria-hidden');return b;}
function fieldCopy(){
var b=h('div','fbtn is-on is-long',{'data-state':'lit'},[h('span','fbtn-w',{text:'CATCH'})]);
return h('div','tcc is-open mb-field',null,[b]);
}
function show(tab){
S.tab=tab;
S.root.setAttribute('data-tab',tab);
S.stage.innerHTML='';
S.play=tab==='field'?fieldCopy():tab==='bowl'?bowlCopy():playCopy();
S.stage.appendChild(S.play);
layout();
clearTimeout(S.t2);
var tick=function(n){if(S&&S.tab===tab){still(tab);if(n<2)S.t2=setTimeout(function(){tick(n+1);},60);}};
S.t2=setTimeout(function(){tick(0);},30);
}

function layout(){
var way=wayOf(S.tab),k,i;
S.at={};
if(S.tab==='field')layField();else{
MB.strip([].slice.call(S.play.querySelectorAll('.mb-at')));
S.items=MB.measure(S.play,way);
S.o=MB.input(S.play,way,S.items);
S.o.showAll=true;
var sol=MB.solve(S.o),en=S.o.entries;
MB.put(S.items,sol,S.play);
for(i=0;i<S.items.length;i++){
var it=S.items[i],s=sol.items[it.id],own=en[it.id];
S.at[it.id]={id:it.id,box:s.box,k:s.k,moved:s.moved,hidden: !!(own&&own.h)};
it.el.classList.toggle('mb-off',S.at[it.id].hidden);
}
keepDraw();
}
if(S.sel&& !S.at[S.sel])S.sel=null;
var old={};
[].forEach.call(S.grips.children,function(g){old[g.getAttribute('data-id')]=g;});
for(k in S.at){grip(S.at[k],old[k]);delete old[k];}
for(k in old)S.grips.removeChild(old[k]);
homeDraw();
paintBar();
}
function layField(){
var d=MB.fieldDefault(W(),H()),e=entry('field'),p=MB.fieldPlace(d,e,W(),H()),size=Math.min(d.size*p.k,d.max),b=S.play.firstChild;
S.play.style.setProperty('--fb-d',size+'px');
S.play.style.setProperty('--fb-x',p.x+'px');
S.play.style.setProperty('--fb-y',p.y+'px');
b.setAttribute('data-corner',p.corner);
b.style.filter=e.o?'opacity('+e.o+')':'';
b.classList.toggle('mb-off',p.hidden);
var base=S.root.getBoundingClientRect(),r=b.getBoundingClientRect(),box={l:r.left-base.left,t:r.top-base.top,r:r.right-base.left,b:r.bottom-base.top};
S.d=d;S.place=p;
S.items=[{id:'field',el:b,box:box}];
S.at.field={id:'field',box:box,k:p.k,moved: !!(e.x||e.y||e.k),hidden:p.hidden};
S.keep.innerHTML='';
}
function keepDraw(){
var w=W(),hh=H(),s='<svg viewBox="0 0 '+w+' '+hh+'" width="'+w+'" height="'+hh+'">';
S.o.keep.forEach(function(p){s+='<polygon points="'+p.map(function(q){return q[0].toFixed(1)+','+q[1].toFixed(1);}).join(' ')+'"/>';});
S.keep.innerHTML=s+'</svg>';
}
function item(id){for(var i=0;i<S.items.length;i++)if(S.items[i].id===id)return S.items[i];return null;}

function homeDraw(force){
var it=item(S.sel),a=S.at[S.sel],on= !!(it&&a&&(a.moved||force)&&S.tab!=='field');
S.home.classList.toggle('is-on',on);
if(on)put(S.home,it.box);
}
function put(el,b){el.style.left=b.l.toFixed(1)+'px';el.style.top=b.t.toFixed(1)+'px';el.style.width=(b.r-b.l).toFixed(1)+'px';el.style.height=(b.b-b.t).toFixed(1)+'px';}
function grip(a,g){
if(!g){
g=h('button','mb-grip',{type:'button','data-id':a.id,'data-fid':'mb-at-'+a.id,'aria-label':NAMES[a.id]});
g.addEventListener('pointerdown',function(ev){down(ev,g,a.id);});
g.addEventListener('pointermove',move);
['pointerup','pointercancel','lostpointercapture'].forEach(function(t){g.addEventListener(t,up);});
g.addEventListener('click',function(ev){if(ev.detail===0)pick(a.id);});
S.grips.appendChild(g);
}
g.classList.toggle('is-on',S.sel===a.id);
g.classList.toggle('is-hid',a.hidden);
g.setAttribute('aria-pressed',S.sel===a.id?'true':'false');
put(g,MB._grown(a.box));
}
function pick(id){
if(S.sel!==id){S.sel=id;sfx('ui_tap');}
[].forEach.call(S.grips.children,function(g){grip(S.at[g.getAttribute('data-id')],g);});
homeDraw();
paintBar();
say(S.at[id].hidden?LOST[id]:SAY.pick);
}



function place(id){var it=item(id);return it&&it.pair?MB.placeId(it,W(),lefty()):id;}
function saved(id){return MB.entries(wayOf(S.tab),MB.orient(W(),H()))[id]||{};}
function entry(id){
if(!id)return{};
var a=saved(place(id)),own=saved(id);
return{x:a.x||0,y:a.y||0,k:a.k||0,o:a.o||0,h: !!own.h};
}
function write(id,part){
var way=wayOf(S.tab),ori=MB.orient(W(),H()),pid=place(id),e=saved(pid),k;
if(part.h!==undefined){var own=saved(id);own.h=part.h;MB.set(way,ori,id,own);return;}
for(k in part)e[k]=part[k];
MB.set(way,ori,pid,e);
}
function others(id){var r=[],k;for(k in S.at)if(k!==id)r.push(S.at[k]);return r;}
function far(a,b){var x=(a.l+a.r-b.l-b.r)/2,y=(a.t+a.b-b.t-b.b)/2;return Math.sqrt(x*x+y*y);}

function to(id,box,k,near){
var it=item(id),b=box,w=why(it,b);
if(w&& !near)return w;
if(w)b=MB.nearest(it,b,S.o,others(id));
if(!b||(w&&far(b,box)>near))return'room';
var e=MB.entryFor(it,b,k,W(),lefty());
write(id,{x:Math.round(e.x),y:Math.round(e.y),k:k});
layout();
return w||null;
}
function why(it,b){return MB.why(it,b,S.o,others(it.id));}
function sized(b,k0,k){var cx=(b.l+b.r)/2,cy=(b.t+b.b)/2,w=(b.r-b.l)/k0*k/2,hh=(b.b-b.t)/k0*k/2;return{l:cx-w,t:cy-hh,r:cx+w,b:cy+hh};}
function shifted(b,dx,dy){return{l:b.l+dx,t:b.t+dy,r:b.r+dx,b:b.b+dy};}
function nudge(dx,dy){
var id=S.sel,a=S.at[id],n,why1=null;
if(!a)return;
sfx('ui_tap');
if(S.tab==='field'){

var b0=a.box,mid=(b0.l+b0.r)/2,over=dx&&(dx>0)===(mid<W()/2)?{l:W()-b0.r,t:b0.t,r:W()-b0.l,b:b0.b}:dy?shifted(b0,0,dy*110):null;
if(fieldTo(shifted(b0,dx*STEP,dy*STEP),a.k)||(over&&fieldTo(over,a.k)))say('');else say(WHY.edge);
return;
}

for(n=1;n<=60;n++){
var b=shifted(a.box,dx*STEP*n,dy*STEP*n),w=why(item(id),b);
if(n===1)why1=w;
if(!w){to(id,b,a.k,0);say(n>1&&why1==='button'?'Past the button next to it.':'');return;}
if(w==='edge')break;
}

if(why1==='button'&&trade(id,under(id,shifted(a.box,dx*STEP,dy*STEP),4)))return;
say(WHY[why1==='button'&&w==='edge'?'button':why1]||WHY.edge);
}

function under(id,b,g){
var k,best=null;
for(k in S.at)if(k!==id&&MB._meet(MB._grown(b),MB._grown(S.at[k].box),g)&&(!best||far(S.at[k].box,b)<far(S.at[best].box,b)))best=k;
return best;
}
function trade(id,id2){
if(!id2)return false;
var rest=others(id).filter(function(q){return q.id!==id2;});
var r=MB.trade({it:item(id),box:S.at[id].box},{it:item(id2),box:S.at[id2].box},S.o,rest),two=[id,id2];
if(!r)return false;
two.map(function(n,i){var e=MB.entryFor(item(n),r[i],S.at[n].k,W(),lefty());return{x:Math.round(e.x),y:Math.round(e.y),k:S.at[n].k};})
.forEach(function(e,i){write(two[i],e);});
layout();
say('The two buttons swapped places.');
return true;
}
function resize(d){
var id=S.sel,a=S.at[id];
if(!a)return;
sfx('ui_tap');
var k=Math.round(Math.max(MB.K.min,Math.min(MB.K.max,a.k+d*MB.K.step))*10)/10,b=sized(a.box,a.k,k);
if(k===a.k){say(d>0?'That is the biggest.':'That is the smallest.');return;}
if(S.tab==='field'){fieldTo(b,k);say(Math.abs(S.at.field.k-k)>0.04?(d>0?'That is the biggest.':'That is the smallest.'):'');return;}
var r=to(id,b,k,40);
say(r==='room'?SAY.size:r?'Moved a little to make room.':'');
}
function solid(d){
var id=S.sel,e=entry(id);
if(!S.at[id])return;
sfx('ui_tap');
var o=Math.round(Math.max(MB.O.min,Math.min(MB.O.max,(e.o||1)+d*MB.O.step))*10)/10;
write(id,{o:o});
layout();
say('');
}
function hide(){
var id=S.sel,a=S.at[id];
if(!a||MB.NOHIDE[id])return;
sfx('ui_toggle');
var on= !a.hidden;
write(id,{h:on});
layout();
say(on?LOST[id]:'');
}

function fieldTo(b,k){
var w=W(),hh=H(),d=S.d,d0=Math.min(d.size,d.max),cx=(b.l+b.r)/2,cy=(b.t+b.b)/2,p0=JSON.stringify(S.place),e=entry('field'),ins=fieldInset();
var inX=lefty()?cx-ins.l:w-ins.r-cx;
e.x=Math.round(inX-d.x-d0/2);e.y=Math.round(hh-ins.b-cy-d.y-d0/2);e.k=k;

var p=MB.fieldPlace(d,e,w,hh),s=Math.min(d.size*p.k,d.max),px=p.x+s/2;
e.x=Math.round((p.corner==='left'?w-px:px)-d.x-d0/2);e.y=Math.round(p.y+s/2-d.y-d0/2);
write('field',{x:e.x,y:e.y,k:e.k});
layout();
return JSON.stringify(S.place)!==p0;
}
function fieldInset(){
var c=getComputedStyle(doc.documentElement),f=function(n){return Math.max(0,parseFloat(c.getPropertyValue(n))||0);};
return{l:f('--sal'),r:f('--sar'),b:f('--sab')};
}


function down(ev,g,id){
if(S.drag||(ev.button!==undefined&&ev.button>0))return;
ev.preventDefault();
try{g.setPointerCapture(ev.pointerId);}catch(e){}
pick(id);
S.drag={id:id,p:ev.pointerId,x:ev.clientX,y:ev.clientY,on:false,box:S.at[id].box,g:g,to:null};
}
function move(ev){
var D=S&&S.drag;
if(!D||D.p!==ev.pointerId)return;
var dx=ev.clientX-D.x,dy=ev.clientY-D.y;
if(!D.on&&Math.abs(dx)+Math.abs(dy)<SLOP)return;
if(!D.on){D.on=true;S.root.classList.add('is-drag');homeDraw(true);}
var b=shifted(D.box,dx,dy),it=item(D.id),hm=it.box,a=S.at[D.id];
b=shifted(b,Math.max(0,-b.l)-Math.max(0,b.r-W()),Math.max(0,-b.t)-Math.max(0,b.b-H()));
D.home=S.tab!=='field'&&Math.abs((b.l+b.r-hm.l-hm.r)/2)<SNAP&&Math.abs((b.t+b.b-hm.t-hm.b)/2)<SNAP;
if(D.home)b=sized(hm,1,a.k);
D.to=b;
var bad=S.tab!=='field'&&why(it,b);
D.g.classList.toggle('is-bad',!!bad);
S.root.classList.toggle('is-view',bad==='view');
put(D.g,MB._grown(b));

var ex=b.l-a.box.l,ey=b.t-a.box.t,el=it.el;
if(D.tr===undefined)D.tr=el.style.translate||'';
var t0=D.tr.split(' ');
el.style.translate=((parseFloat(t0[0])||0)+ex).toFixed(1)+'px '+((parseFloat(t0[1])||0)+ey).toFixed(1)+'px';
}
function up(ev){
var D=S&&S.drag;
if(!D||D.p!==ev.pointerId)return;
S.drag=null;
S.root.classList.remove('is-drag','is-view');
D.g.classList.remove('is-bad');
if(!D.on|| !D.to||ev.type==='pointercancel'){if(D.on){item(D.id).el.style.translate=D.tr;layout();}return;}
item(D.id).el.style.translate=D.tr;
var a=S.at[D.id];
if(S.tab==='field'){fieldTo(D.to,a.k);say('');return;}

var w=why(item(D.id),D.to),hit=w?under(D.id,D.to,0):null,r;

if(hit&&inside(S.at[hit].box,D.to)&&trade(D.id,hit))return;
r=to(D.id,D.to,a.k,Math.max(24,far(D.to,D.box)));
if(r==='room'){layout();say(WHY[w]||WHY.view);}else say(r?WHY[r]:'');
}
function inside(a,b){
var x=(a.l+a.r)/2,y=(a.t+a.b)/2,u=(b.l+b.r)/2,v=(b.t+b.b)/2;
return(x>b.l&&x<b.r&&y>b.t&&y<b.b)||(u>a.l&&u<a.r&&v>a.t&&v<a.b);
}
function onKey(ev){
var k={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[ev.key],t=ev.target;
if(!S|| !k|| !S.sel|| !(t&&t.classList&&t.classList.contains('mb-grip')))return;
ev.preventDefault();ev.stopPropagation();
nudge(k[0],k[1]);
}


var RT=null;
function wearer(role){
if(CH[role])return CH[role];
var w=null,look,ch=null;
try{w=TC.HelmetLook&&TC.HelmetLook.wearer?TC.HelmetLook.wearer():null;}catch(e){w=null;}
look=w&&w.look?w.look:{skin:'#C8916A',hair:'short',hairColor:'#2B1E16'};
var o={role:role,kit:w&&w.kit?w.kit:{shirt:'#B81E2A',trousers:'#F4ECD8',accent:'#C8F03C',helmet:'#7A1018'},castShadow:false,proxy:false,seed:7};
if(role!=='batter'){o.bat=false;o.kit={shirt:'#1E3563',trousers:'#1E3563',accent:'#C8F03C',cap:'#14264A'};}
try{ch=TC.Characters.create(TC.Characters.normalizeAppearance(look),o);ch.setExpression('neutral');}catch(e2){ch=null;}
CH[role]=ch;
return ch;
}
function still(tab){
var T=window.THREE,G=null,cv=S.still,w=W(),hh=H();
try{G=TC.Game.world();}catch(e){G=null;}
if(!T|| !G|| !G.renderer|| !G.scene|| !(w>0&&hh>0))return;
var k=Math.min(2,1600/Math.max(w,hh)),pw=Math.round(w*k),ph=Math.round(hh*k),cam,put1=[],shown=[],st=G.stadium&&G.stadium.stumps;
if(tab==='field'){
cam=new T.PerspectiveCamera(w>hh?34:50,w/hh,0.1,400);
cam.position.set(6,2.4,47);cam.lookAt(0,w>hh?7:10,0);cam.updateMatrixWorld(true);
put1=[['fielder',4.2,37,0.3,'idle']];
}else{
var safe=S.o?safeNow(tab):{top:0.13,bottom:0.2};
cam=MB.camOf(MB.pose(tab==='bowl'?'bowl':'bat',w,hh,safe,1),w/hh);
put1=[['batter',TC.Config.POS.STRIKER.x,TC.Config.POS.STRIKER.z,Math.PI/2,'stance']];
if(tab==='bat')put1.push(['fielder',0.9,-20,0,'idle']);
}
var R=G.renderer,col=new T.Color(),al=R.getClearAlpha(),vp=new T.Vector4(),sc=new T.Vector4(),st0=R.getScissorTest(),ac=R.autoClear,rt0=R.getRenderTarget(),stv=null;
R.getClearColor(col);R.getViewport(vp);R.getScissor(sc);
try{
G.scene.children.forEach(function(c){if(c.visible&& /^(Character|FX)/.test(c.name||'')){shown.push(c);c.visible=false;}});
if(G.ball&&G.ball.mesh&&G.ball.mesh.visible){shown.push(G.ball.mesh);G.ball.mesh.visible=false;}
if(st&&st.striker&&st.striker.group){stv=st.striker.group.visible;st.striker.group.visible=true;}
put1.forEach(function(p){
var ch=wearer(p[0]);
if(!ch)return;
G.scene.add(ch.root);
ch.play(p[4],{fade:0});
ch.root.position.set(p[1],0,p[2]);
ch.root.rotation.set(0,p[3],0);
ch.root.visible=true;
ch.update(1/30);
ch.root.updateMatrixWorld(true);
});
if(!RT)RT=new T.WebGLRenderTarget(pw,ph,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,format:T.RGBAFormat});else RT.setSize(pw,ph);
RT.texture.encoding=T.sRGBEncoding;
R.setRenderTarget(RT);R.setScissorTest(false);R.autoClear=true;
R.clear(true,true,true);
R.render(G.scene,cam);
var row=pw*4,buf=new Uint8Array(ph*row),y;
R.readRenderTargetPixels(RT,0,0,pw,ph,buf);
cv.width=pw;cv.height=ph;
var ctx=cv.getContext('2d'),img=ctx.createImageData(pw,ph);
for(y=0;y<ph;y++)img.data.set(buf.subarray((ph-1-y)*row,(ph-y)*row),y*row);
for(y=3;y<img.data.length;y+=4)img.data[y]=255;
ctx.putImageData(img,0,0);
S.drawn=(S.drawn|0)+1;
}catch(err){if(window.console)console.warn('[MoveButtons] the still',err);}
finally{
put1.forEach(function(p){var c=CH[p[0]];if(c&&c.root.parent)c.root.parent.remove(c.root);});
shown.forEach(function(c){c.visible=true;});
if(stv!==null)st.striker.group.visible=stv;
R.setRenderTarget(rt0);R.setClearColor(col,al);R.setViewport(vp);R.setScissor(sc);R.setScissorTest(st0);R.autoClear=ac;
}
}
function safeNow(tab){return tab==='bowl'?{top:0.15,bottom:0.3}:MB.safeOf(S.play,S.items,W(),H());}
})(window.TC=window.TC||{});
