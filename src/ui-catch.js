





























(function(TC){
'use strict';
var CU=TC.CatchUI={};
var E={},S={open:false,built:false,handlers:{},keys:false,hideT:0,ptr:null,paused:false};

function now(){return TC.Util&&TC.Util.now?TC.Util.now():Date.now();}
function evTime(ev){return TC.Util&&TC.Util.eventTime?TC.Util.eventTime(ev):now();}
function call(name){
var fn=S.handlers[name];
if(typeof fn!=='function')return undefined;
try{return fn.apply(null,Array.prototype.slice.call(arguments,1));}catch(e){if(window.console)console.error(e);}
return undefined;
}
function h(tag,cls,attrs,kids){
var el=document.createElement(tag);
if(cls)el.className=cls;
if(attrs){
for(var k in attrs){
if(!Object.prototype.hasOwnProperty.call(attrs,k))continue;
if(k==='text')el.textContent=attrs[k];
else if(k==='html')el.innerHTML=attrs[k];
else el.setAttribute(k,attrs[k]);
}
}
(kids||[]).forEach(function(c){if(c)el.appendChild(c);});
return el;
}
function setText(el,t){if(el&&el.textContent!==t)el.textContent=t;}
function toggle(el,cls,on){if(el)el.classList[on?'add':'remove'](cls);}
function px(v){return(Math.round(v*10)/10)+'px';}

function vis(el,on){if(el._tcVis!==on){el._tcVis=on;el.style.visibility=on?'visible':'hidden';}}
var DRAG_PAD=6;

var CHEVRONS='<svg viewBox="0 0 60 28" aria-hidden="true"><path d="M4 3l10 11L4 25M22 3l10 11-10 11M40 3l10 11-10 11" fill="none" '+
'stroke="currentColor" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function build(){
if(S.built)return;
var host=document.getElementById('app')||document.body;
E.root=h('div','tcc',{'aria-live':'polite'});
E.touch=h('div','tcc-touch');

E.marker=h('div','tcc-marker',null,[h('i','tcc-marker-o',null,[h('i','tcc-marker-in')])]);
S.markB=0;S.markSt='';

var NS='http://www.w3.org/2000/svg';
E.dragSvg=document.createElementNS(NS,'svg');
E.dragSvg.setAttribute('class','tcc-drag-svg');
E.dragSvg.setAttribute('aria-hidden','true');
E.dragBack=document.createElementNS(NS,'line');
E.dragBack.setAttribute('class','tcc-drag-back');
E.dragBack.setAttribute('x1',String(DRAG_PAD));E.dragBack.setAttribute('y1','6');E.dragBack.setAttribute('y2','6');
E.dragSvg.appendChild(E.dragBack);
E.dragBackIn=h('div','tcc-drag-in',null,[E.dragSvg]);
E.dragBackClip=h('div','tcc-drag-clip',null,[E.dragBackIn]);
E.dragBar=h('i','tcc-drag-bar');
E.dragWin=h('div','tcc-drag-win',null,[E.dragBar]);
E.drag=h('div','tcc-drag',null,[E.dragBackClip,h('div','tcc-drag-fill',null,[h('i','tcc-drag-cap'),E.dragWin])]);
var vw=window.innerWidth||400,vh=window.innerHeight||800;
sizeDrag(Math.max(512,Math.ceil(Math.sqrt(vw*vw+vh*vh)/64)*64));
E.ringOuter=h('div','tcc-ring-outer');
E.ringCore=h('div','tcc-ring-core');
E.ringBand=h('div','tcc-ring-band');

E.outerSc=h('div','tcc-ring-sc',null,[E.ringOuter]);
E.coreSc=h('div','tcc-ring-sc',null,[E.ringCore]);
E.bandSc=h('div','tcc-ring-sc',null,[E.ringBand]);
E.ring=h('div','tcc-ring',null,[E.bandSc,E.coreSc,E.outerSc]);
S.ringW=0;S.bandW=0;


E.arrow=h('div','tcc-arrow',null,[h('span','tcc-arrow-ch',{html:CHEVRONS})]);
E.tagK=h('span','tcc-tag-k',{text:'CHANCE!'});
E.tagWhere=h('span','tcc-tag-where');
E.tagLevel=h('span','tcc-tag-level');
E.tag=h('div','tcc-tag',null,[h('div','tcc-tag-in',null,[E.tagK,E.tagWhere,E.tagLevel])]);
E.promptK=h('span','tcc-prompt-k');
E.promptT=h('b','tcc-prompt-t');


E.ropeHold=h('i','tcc-rope-seg tcc-rope-hold');
E.ropeZone=h('i','tcc-rope-seg tcc-rope-zone');
E.ropeLate=h('i','tcc-rope-seg tcc-rope-late');
E.ropeRun=h('div','tcc-rope-run',null,[h('i','tcc-rope-boot')]);
E.rope=h('div','tcc-rope',{'aria-hidden':'true'},[h('div','tcc-rope-track',null,[E.ropeHold,E.ropeZone,E.ropeLate,
h('i','tcc-rope-line'),E.ropeRun])]);
S.ropeFrac='';S.ropeSt='';
E.prompt=h('div','tcc-prompt',null,[h('div','tcc-prompt-in',null,[E.rope,E.promptK,E.promptT])]);
E.resTitle=h('b','tcc-banner-t');
E.resBanner=h('div','tcc-banner',null,[h('div','tcc-banner-in',null,[E.resTitle])]);
E.resLine=h('div','tcc-sub');

E.resRead=TC.TimingRead?TC.TimingRead.chip(null):null;
E.result=h('div','tcc-result',null,[h('i','tcc-rays'),E.resBanner,E.resLine,E.resRead]);
E.root.appendChild(E.touch);
E.root.appendChild(E.marker);
E.root.appendChild(E.drag);
E.root.appendChild(E.ring);
E.root.appendChild(E.arrow);
E.root.appendChild(E.tag);
E.root.appendChild(E.prompt);
E.root.appendChild(E.result);

E.skipNote=h('span','tcc-skip-note',{text:'SIM STOPS FOR YOUR CATCHES'});


E.skipBtn=h('button','tcc-skip-btn',{type:'button','data-fid':'catch-skip','aria-label':'Skip the catch: the sim decides it'},[h('span',null,{text:'SIM IT'})]);
E.skip=h('div','tcc-skip',null,[E.skipNote,E.skipBtn]);
E.skipBtn.addEventListener('click',function(ev){
ev.preventDefault();ev.stopPropagation();
var fn=S.onSkip;
S.onSkip=null;
CU.skip({on:false});
if(typeof fn==='function'){try{fn();}catch(e){if(window.console)console.error(e);}}
});
E.root.appendChild(E.skip);
host.appendChild(E.root);
bindInput();
S.built=true;
}


function bindInput(){
var t=E.touch;
function pos(ev){return{x:ev.clientX,y:ev.clientY};}
t.addEventListener('pointerdown',function(ev){
if(!S.open||S.paused)return;
ev.preventDefault();
S.ptr=ev.pointerId;
try{t.setPointerCapture(ev.pointerId);}catch(e){}
var p=pos(ev);
call('down',p.x,p.y,evTime(ev),ev);
});
t.addEventListener('pointermove',function(ev){
if(!S.open||S.paused||S.ptr!==ev.pointerId)return;
var p=pos(ev);
call('move',p.x,p.y,evTime(ev),ev);
});
function up(ev){
if(S.ptr!==ev.pointerId)return;
S.ptr=null;
if(!S.open||S.paused)return;
var p=pos(ev);
call('up',p.x,p.y,evTime(ev),ev);
}
t.addEventListener('pointerup',up);
t.addEventListener('pointercancel',up);
t.addEventListener('contextmenu',function(ev){ev.preventDefault();});
}
function onKey(ev){
if(!S.open||S.paused||ev.repeat)return;
var k=ev.key;
var name=k===' '||k==='Enter'?'tap':k==='ArrowLeft'?'left':k==='ArrowRight'?'right':
k==='ArrowUp'?'up':k==='ArrowDown'?'down':null;
if(!name)return;
ev.preventDefault();
call('key',name,evTime(ev));
}


CU.setHandlers=function(hs){S.handlers=hs||{};};
CU.isOpen=function(){return S.open;};

CU.open=function(o){
o=o||{};
build();
clearTimeout(S.hideT);
S.open=true;S.paused=false;
E.root.className='tcc';
E.root.setAttribute('data-kind',o.kind||'regular');

if(TC.FieldButton){
TC.FieldButton.mount(E.root,{
down:function(x,y,t){if(S.open&& !S.paused)call('press',x,y,t);},
move:function(x,y,t){if(S.open&& !S.paused)call('move',x,y,t);},
up:function(x,y,t){if(S.open&& !S.paused)call('up',x,y,t);}
});
}
setText(E.tagK,o.tag||'CHANCE!');
setText(E.tagWhere,o.where||'');
setText(E.tagLevel,o.level||'');
E.tagLevel.setAttribute('data-tone',o.levelTone||'');
CU.ring({on:false});CU.arrow({on:false});CU.marker({on:false});CU.drag({on:false});CU.rope({on:false});
CU.prompt('','');
E.result.className='tcc-result';
toggle(E.tag,'is-gone',false);
if(!S.keys){window.addEventListener('keydown',onKey,true);S.keys=true;}
try{document.body.classList.add('tcc-on');}catch(e){}
hudBand();

var r=E.root;
(window.requestAnimationFrame||setTimeout)(function(){if(S.open)r.classList.add('is-open');});
};




function hudBand(){
try{
E.root.style.removeProperty('--tcc-top');
var bar=document.querySelector('.tc-hud .hud-bar'),H=window.innerHeight||0;
if(!bar|| !E.tag)return;
var r=bar.getBoundingClientRect(),cs=getComputedStyle(bar);
if(!(r.height>0)||cs.display==='none'||cs.visibility==='hidden'||r.bottom>H*0.4)return;
var top0=E.root.getBoundingClientRect().top,band=E.tag.offsetTop-6;
var need=Math.ceil(r.bottom-top0+2);
if(band<need)E.root.style.setProperty('--tcc-top',need+'px');
}catch(e){}
}
CU.close=function(hard){
if(!S.built)return;
S.open=false;S.ptr=null;
if(TC.FieldButton)TC.FieldButton.unmount();
S.onSkip=null;toggle(E.skip,'is-on',false);
if(S.keys){window.removeEventListener('keydown',onKey,true);S.keys=false;}
try{document.body.classList.remove('tcc-on');}catch(e){}
E.root.classList.remove('is-open');
if(hard)E.root.classList.add('is-hard');
clearTimeout(S.hideT);
S.hideT=setTimeout(function(){if(!S.open){E.root.className='tcc';}},hard?0:260);
};




CU.skip=function(o){
o=o||{};
if(!o.on&& !S.built)return;
build();
S.onSkip=o.on?o.onSkip:null;
toggle(E.skip,'is-on',!!o.on);
};
CU.skipOn=function(){return!!(S.built&&E.skip.classList.contains('is-on'));};
CU.paused=function(b){
S.paused= !!b;
if(S.built)toggle(E.root,'is-paused',S.paused);
};




var RING_R=128,CORE_R=36,BAND_R=64;
function ringStep(k){return k>=0.62?1:k>=0.38?2:k>=0.24?3:4;}
CU.ring=function(o){
if(!S.built)return;
o=o||{};
if(!o.on){vis(E.ring,false);return;}
vis(E.ring,true);
tf(E.ring,'translate3d('+px(o.x)+','+px(o.y)+',0)');
var r=Math.max(6,o.r||0),c=Math.max(10,o.core||18),k=r/RING_R;
tf(E.outerSc,'scale('+k.toFixed(4)+')');
tf(E.coreSc,'scale('+(c/CORE_R).toFixed(4)+')');
var w=ringStep(k);
if(w!==S.ringW){S.ringW=w;E.outerSc.setAttribute('data-w',String(w));}


var bd=o.band&&o.band.length===2&&o.band[1]>0?o.band:null;
if(S.bandOn!== !!bd){S.bandOn= !!bd;E.bandSc.style.display=bd?'':'none';}
if(bd){
var bo=Math.max(c,bd[1]),bi=Math.max(0,Math.min(bo,bd[0])),bk=bo/BAND_R;
var bw=Math.max(3,Math.round(BAND_R*(1-bi/bo)));
if(bw!==S.bandW){S.bandW=bw;E.ringBand.style.borderWidth=bw+'px';}
tf(E.bandSc,'scale('+bk.toFixed(4)+')');
}
var st=o.state||'wait',beat=o.beat?'1':'0';
if(E.ring.getAttribute('data-state')!==st)E.ring.setAttribute('data-state',st);
if(E.ring.getAttribute('data-beat')!==beat)E.ring.setAttribute('data-beat',beat);
};



function promptBox(){
var t=now();
if(S.prAt&&t-S.prAt<250)return S.prBox;
S.prAt=t;S.prBox=null;
if(!E.prompt|| !E.prompt.classList.contains('is-on'))return null;
var u=null;
[E.promptK,E.promptT].forEach(function(el){
if(!el|| !el.getClientRects().length)return;
var r=el.getBoundingClientRect();
if(!(r.width>1&&r.height>1))return;
u=u?{left:Math.min(u.left,r.left),top:Math.min(u.top,r.top),right:Math.max(u.right,r.right),bottom:Math.max(u.bottom,r.bottom)}:{left:r.left,top:r.top,right:r.right,bottom:r.bottom};
});
if(u&&u.top<(window.innerHeight||0)*0.5)S.prBox=u;
return S.prBox;
}
CU.arrow=function(o){
if(!S.built)return;
o=o||{};
if(!o.on){vis(E.arrow,false);E.arrow.removeAttribute('data-side');S.arrowO=null;return;}
S.arrowO={on:true,side:o.side,x:o.x,y:o.y,state:o.state};


if(!E.arrow.hasAttribute('data-side')){var tr=E.tag&&E.tag.getBoundingClientRect();S.tagFoot=tr&&tr.height>0?tr.bottom:0;}
if(S.tagFoot&&isFinite(o.y))o.y=Math.max(o.y,S.tagFoot+40);



var pr=promptBox();
if(pr&&isFinite(o.x)&&isFinite(o.y)&&o.x+58>pr.left&&o.x-58<pr.right&&o.y-36<pr.bottom+12&&o.y+36>pr.top)o.y=pr.bottom+12+36;
vis(E.arrow,true);
var side=o.side==='L'?'L':'R',st=o.state||'ask';
if(E.arrow.getAttribute('data-side')!==side)E.arrow.setAttribute('data-side',side);
if(E.arrow.getAttribute('data-state')!==st)E.arrow.setAttribute('data-state',st);
tf(E.arrow,'translate3d('+px(o.x)+','+px(o.y)+',0)');
};





var MARK_R=60;
CU.marker=function(o){
if(!S.built)return;
o=o||{};
if(!o.on){vis(E.marker,false);return;}
vis(E.marker,true);
var r=Math.max(14,o.r||26),k=r/MARK_R;
tf(E.marker,'translate3d('+px(o.x)+','+px(o.y)+',0) scale('+k.toFixed(4)+')');
var b=Math.max(3,Math.round(6/k)/2);
if(b!==S.markB){
S.markB=b;
E.marker.style.setProperty('--mw',b+'px');
E.marker.style.setProperty('--ms',(Math.round(b*200/3)/100)+'px');
}
var st=o.state||'far';
if(st!==S.markSt){S.markSt=st;E.marker.setAttribute('data-state',st);}
};







var DASH_ON=3,DASH=14,DASH_CAP=2.5;
function sizeDrag(len){
S.dragLen=len;
var cw=len+2*DRAG_PAD;
E.dragBackClip.style.left= -cw+'px';E.dragBackClip.style.width=cw+'px';
E.dragBackIn.style.left=cw+'px';
E.dragSvg.setAttribute('width',String(len+2*DRAG_PAD));E.dragSvg.setAttribute('height','12');
E.dragBack.setAttribute('x2',String(DRAG_PAD+len));
E.dragWin.style.width=cw+'px';
E.dragBar.style.left= -(len+3.5)+'px';E.dragBar.style.width=(len+7)+'px';
}



var PEND=[],PEND_ON=false;
function flushT(){
PEND_ON=false;
for(var i=0;i<PEND.length;i++){var el=PEND[i];el._tcQ=false;el.style.transform=el._tcT;}
PEND.length=0;
}
function tf(el,v){
if(el._tcT===v)return;
el._tcT=v;
if(!el._tcQ){el._tcQ=true;PEND.push(el);}
if(!PEND_ON){PEND_ON=true;if(typeof Promise==='function')Promise.resolve().then(flushT);else flushT();}
}
function tx(v){return'translate3d('+v+'px,0,0)';}
CU.drag=function(o){
if(!S.built)return;
o=o||{};
if(!o.on){vis(E.drag,false);return;}
vis(E.drag,true);
var x0= +o.x0||0,y0= +o.y0||0,dx=(+o.x1||0)-x0,dy=(+o.y1||0)-y0;
var L=Math.sqrt(dx*dx+dy*dy),p=Math.max(0,Math.min(1,o.progress||0));
if(L+DRAG_PAD>S.dragLen)sizeDrag(Math.ceil(L*1.25/64)*64);

var n=Math.floor(L/DASH),e=Math.round(((L-n*DASH<DASH_ON?L:n*DASH+DASH_ON)+DASH_CAP)*10)/10;
tf(E.drag,'translate3d('+px(x0)+','+px(y0)+',0) rotate('+Math.atan2(dy,dx).toFixed(4)+'rad)');
tf(E.dragBackClip,tx(e));tf(E.dragBackIn,tx(-e));
tf(E.dragBar,tx(Math.round(L*p*10)/10));
};

CU.prompt=function(text,kicker,tone){
if(!S.built)return;
var was=E.promptT.textContent+'|'+E.promptK.textContent+'|'+E.prompt.classList.contains('is-on');
setText(E.promptT,text||'');
setText(E.promptK,kicker||'');
toggle(E.promptK,'is-empty',!kicker);
E.prompt.setAttribute('data-tone',tone||'');
toggle(E.prompt,'is-on',!!text);
toggle(E.prompt,'is-long',String(text||'').length>12);



if(was!==E.promptT.textContent+'|'+E.promptK.textContent+'|'+ !!text){
S.prAt=0;
if(S.arrowO)CU.arrow({on:true,side:S.arrowO.side,x:S.arrowO.x,y:S.arrowO.y,state:S.arrowO.state});
}
};



CU.rope=function(o){
if(!S.built)return;
o=o||{};
if(!o.on){toggle(E.rope,'is-on',false);S.ropeSt='';return;}
toggle(E.rope,'is-on',true);
var a=Math.max(0,Math.min(1,o.frac&&isFinite(o.frac[0])?o.frac[0]:0.35));
var b=Math.max(a,Math.min(1,o.frac&&isFinite(o.frac[1])?o.frac[1]:0.85));
var key=a.toFixed(4)+','+b.toFixed(4);
if(key!==S.ropeFrac){
S.ropeFrac=key;
var pc=function(v){return(Math.round(v*10000)/100)+'%';};
E.ropeHold.style.width=pc(a);
E.ropeZone.style.left=pc(a);E.ropeZone.style.width=pc(b-a);
E.ropeLate.style.left=pc(b);E.ropeLate.style.width=pc(1-b);
}
var p=Math.max(0,Math.min(1,+o.p||0));
tf(E.ropeRun,'translate3d('+(Math.round(p*10000)/100)+'%,0,0)');
var st=o.state||'hold';
if(st!==S.ropeSt){S.ropeSt=st;E.rope.setAttribute('data-state',st);}
};

CU.result=function(o){
if(!S.built)return;
o=o||{};
CU.ring({on:false});CU.arrow({on:false});CU.marker({on:false});CU.drag({on:false});CU.rope({on:false});
CU.prompt('','');
toggle(E.tag,'is-gone',true);
setText(E.resTitle,o.title||'');
setText(E.resLine,o.line||'');
toggle(E.resLine,'is-empty',!o.line);
E.resBanner.className='tcc-banner tcc-banner--'+(o.tone||'lime');
toggle(E.resBanner,'is-long',String(o.title||'').length>12);
E.result.className='tcc-result is-on'+(o.great?' is-great':'');
CU.read(o.read||null);
};


CU.read=function(r){
if(!S.built|| !E.resRead)return;
TC.TimingRead.chip(r||null,E.resRead);
};

CU.line=function(text){
if(!S.built)return;
setText(E.resLine,text||'');
toggle(E.resLine,'is-empty',!text);
};

CU._els=E;
})(window.TC=window.TC||{});
