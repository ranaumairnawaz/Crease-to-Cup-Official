





























(function(TC){
'use strict';
var B={};
var U=TC.Util||{};
var hasOwn=Object.prototype.hasOwnProperty;
var E={};
var S={timers:{}};


function clamp(v,a,b){return v<a?a:v>b?b:v;}
function isNum(v){return typeof v==='number'&&isFinite(v);}
function upper(s){return s===null||s===undefined?'':String(s).toUpperCase();}
function h(tag,cls,attrs,kids){
var el=document.createElement(tag);
if(cls)el.className=cls;
if(attrs){
for(var k in attrs){
if(!hasOwn.call(attrs,k))continue;
var v=attrs[k];
if(v===null||v===undefined||v===false)continue;
if(k==='text')el.textContent=v;
else if(k==='html')el.innerHTML=v;
else if(k==='style'){for(var sk in v)if(hasOwn.call(v,sk))el.style.setProperty(sk,v[sk]);}
else el.setAttribute(k,v===true?'':String(v));
}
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
function toggle(el,cls,on){if(el)el.classList[on?'add':'remove'](cls);}
function sfx(name,opts){try{if(TC.Audio&&TC.Audio.play)TC.Audio.play(name,opts);}catch(e){}}
function reduced(){try{return document.documentElement.classList.contains('tc-rm');}catch(e){return false;}}
function report(e,where){
try{if(TC.Game&&TC.Game.reportError)TC.Game.reportError(e,'bc.'+where);else if(window.console)console.error(e);}catch(x){}
}

function press(el,fn){
el.setAttribute('data-noskip','');
var fired=0;
el.addEventListener('pointerdown',function(ev){
if(ev.button!==undefined&&ev.button>0)return;
ev.preventDefault();ev.stopPropagation();
el.classList.add('is-down');
fired=Date.now();
try{fn(ev);}catch(e){report(e,'press');}
});
el.addEventListener('pointerup',function(){el.classList.remove('is-down');});
el.addEventListener('pointerleave',function(){el.classList.remove('is-down');});
el.addEventListener('click',function(ev){if(Date.now()-fired>600&&ev.detail===0){try{fn(ev);}catch(e){report(e,'press');}}});
return el;
}

function layer(){
if(E.root&&E.root.parentNode)return E.root;
var ui=document.getElementById('ui-root')||document.body;
E.root=h('div','tc-bc',{'aria-live':'polite'});
var screens=ui.querySelector?ui.querySelector('.tc-screens'):null;
if(screens&&screens.parentNode===ui)ui.insertBefore(E.root,screens);else ui.appendChild(E.root);
return E.root;
}
function slot(name,cls){
var el=E[name];
if(el&&el.parentNode)return el;
el=E[name]=h('div',cls);
layer().appendChild(el);
return el;
}
function leave(name,ms){
var el=E[name];
if(name==='panels')panelsOwn(false);
if(!el)return;
E[name]=null;
if(reduced()|| !ms){removeEl(el);return;}
el.classList.add('is-leaving');
setTimeout(function(){removeEl(el);},ms);
}
var TONES={green:'is-green',red:'is-red',amber:'is-amber'};
var ICON={
tee:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h18v4.2h-6.6V21H9.6V8.2H3z"/></svg>',
eye:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5C6.5 5 2.7 9.6 1.5 12c1.2 2.4 5 7 10.5 7s9.3-4.6 10.5-7C21.3 9.6 17.5 5 12 5zm0 11.2a4.2 4.2 0 1 1 0-8.4 4.2 4.2 0 0 1 0 8.4zm0-2.4a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6z"/></svg>'
};


function pips(left,max){
var w=h('span','dr-pips',{'aria-label':left+' review'+(left===1?'':'s')+' left'});
max=Math.max(1,max|0);
for(var i=0;i<max;i++)w.appendChild(h('i',i<left?'is-on':null));
return w;
}
B.drsOffer=function(o){
o=o||{};
B.drsOfferClose(true);
var out=o.onField==='out',el=slot('offer','dr-offer'+(out?' is-out':' is-notout')+(o.spirit?' is-spirit':''));
el.setAttribute('role','dialog');
el.setAttribute('aria-label',o.spirit?'Walk, or stay?':'Review the decision?');
var done=false;
function pick(review){
if(done)return;
done=true;
el.classList.add('is-picked');
sfx(review?'ui_confirm':'ui_tap',{volume:0.7});
try{if(typeof o.onPick==='function')o.onPick(!!review);}catch(e){report(e,'drs.pick');}
}
var kick=(out?'GIVEN OUT':'NOT OUT')+' · '+upper(o.what||(o.kind==='lbw'?'LBW':'CAUGHT'));
var left=isNum(o.left)?o.left:1,max=isNum(o.max)?o.max:left;
var opts=Array.isArray(o.options)&&o.options.length?o.options:null;
var yes=null,no=null;
if(opts){
opts.forEach(function(op){
var rv=op.id==='review';
var b=h('button','dr-btn '+(rv?'dr-btn--yes':'dr-btn--no')+(op.recommended?' is-rec':''),{type:'button'},[
rv&& !o.spirit?h('span','dr-btn-ic',{html:ICON.tee}):null,
h('span','dr-btn-t',null,[h('b',null,{text:upper(op.label||(rv?'REVIEW':'ACCEPT'))}),op.sub?h('small',null,{text:String(op.sub)}):null]),
op.recommended?h('em','dr-rec',{text:'AUTO'}):null
]);
press(b,function(){pick(rv);});
if(rv)yes=b;else no=b;
});
}else{
yes=press(h('button','dr-btn dr-btn--yes',{type:'button'},[h('span','dr-btn-ic',{html:ICON.tee}),
h('span','dr-btn-t',null,h('b',null,{text:'REVIEW'}))]),function(){pick(true);});
no=press(h('button','dr-btn dr-btn--no',{type:'button'},h('span','dr-btn-t',null,
h('b',null,{text:o.side==='batting'?(out?'WALK':'FINE'):'ACCEPT'}))),function(){pick(false);});
}
var bar=h('i','dr-clock-bar');
var secs=isNum(o.seconds)&&o.seconds>0?o.seconds:6;
bar.style.animationDuration=secs+'s';
append(el,[
h('div','dr-kick',null,h('span',null,{text:kick})),
h('div','dr-card',null,[

h('div','dr-head',null,[h('b','dr-title',{text:upper(o.title||'REVIEW?')}),o.spirit?null:pips(left,max),
o.spirit?null:h('span','dr-left',{text:left+(left===1?' LEFT':' LEFT')})]),
o.text?h('p','dr-text',{text:String(o.text)}):null,
h('div','dr-btns',null,[yes,no]),
h('div','dr-clock',{'aria-hidden':'true'},bar)
])
]);
S.offerAt=Date.now();
return{close:function(){B.drsOfferClose();}};
};
B.drsOfferClose=function(hard){leave('offer',hard?0:220);};


B.drsBanner=function(o){
if(!o){leave('banner',200);return null;}
var el=slot('banner','dr-banner');
el.className='dr-banner is-'+(o.kind==='review'?'review':'think');
el.innerHTML='';
var what=upper(o.what||'APPEAL');
if(o.kind==='review'){
append(el,[
h('span','dr-bn-tag',null,[h('span','dr-bn-ic',{html:ICON.tee}),h('b',null,{text:'DRS'})]),
h('span','dr-bn-main',null,[h('b',null,{text:o.mine?'YOU REVIEW':(upper(o.team)||(o.side==='batting'?'THE BATTER':'THE FIELDERS'))+' REVIEW'}),
h('small',null,{text:what+' · '+(o.onField==='out'?'GIVEN OUT':'GIVEN NOT OUT')})])
]);
sfx('ui_whoosh',{volume:0.4});
}else{
append(el,[
h('span','dr-bn-tag',null,h('b',null,{text:what})),
h('span','dr-bn-main',null,[h('b',null,{text:o.onField==='out'?'GIVEN OUT':'NOT OUT'}),
h('small',null,{text:upper(o.text||'')})]),
h('span','dr-dots',{'aria-hidden':'true'},[h('i'),h('i'),h('i')])
]);
}
return el;
};






function panelsOwn(on){
try{document.documentElement.classList.toggle('tc-drs-panels',!!on);}catch(e){}
}
B.drsPanels=function(o){
if(!o){leave('panels',200);return null;}
panelsOwn(true);
var el=slot('panels','dr-panels');
var steps=Array.isArray(o.steps)?o.steps.filter(function(s){return s&&s.id!=='decision';}):[];
var shown=clamp(o.shown|0,0,steps.length);
var key=(o.title||'')+'|'+steps.map(function(s){return s.id+':'+s.verdict+':'+s.tone;}).join(',');
if(el.__key!==key){
el.__key=key;
el.innerHTML='';
el.__rows=[];
el.appendChild(h('div','dr-pn-head',null,[h('span','dr-pn-ic',{html:o.kind==='lbw'?ICON.eye:ICON.tee}),h('b',null,{text:upper(o.title||'REVIEW')})]));
steps.forEach(function(s){
var row=h('div','dr-row '+(TONES[s.tone]||'is-green'),null,[h('span','dr-row-k',{text:upper(s.label)}),h('b','dr-row-v',{text:upper(s.verdict)})]);
el.appendChild(row);
el.__rows.push(row);
});
}
for(var i=0;i<el.__rows.length;i++)toggle(el.__rows[i],'is-on',i<shown);



var more=shown<el.__rows.length;


var ucRow='';
for(var u=shown-1;u>=0&& !ucRow;u--)if(steps[u]&&steps[u].tone==='amber')ucRow=steps[u].label;
if(o.umpiresCall)B.umpiresCall(more,ucRow);
else if(E.uc&&E.uc.parentNode&&S.ucHeld)ucTimer(more);
if(E.uc&&E.uc.parentNode)ucFit();
return el;
};
var UC={SHOW:1700,HOLD:6000};

function ucTimer(held){
clearTimeout(S.timers.uc);
S.ucHeld= !!held;
S.timers.uc=setTimeout(function(){S.ucHeld=false;leave('uc',240);},held?UC.HOLD:UC.SHOW);
}




function ucWords(row){return/^WICKETS$/i.test(row||'')?'LESS THAN HALF THE BALL HITTING':row?'ON '+upper(row):'TOO CLOSE TO CALL';}
B.umpiresCall=function(held,row){
if(E.uc&&E.uc.parentNode&&E.uc.firstChild){
var sm=E.uc.firstChild.lastChild;
if(sm&&row)sm.textContent=ucWords(row);
ucTimer(held);
return E.uc;
}
var el=slot('uc','dr-uc');
el.innerHTML='';
append(el,h('span','dr-uc-in',null,[h('b',null,{text:"UMPIRE'S CALL"}),h('small',null,{text:ucWords(row)})]));


el.style.marginTop='';
var bn=E.banner&&E.banner.parentNode===el.parentNode?E.banner:null;
if(bn){
var ty=0;
try{var m= /matrix\(([^)]+)\)/.exec(getComputedStyle(el).transform||'');if(m)ty=parseFloat(m[1].split(',')[5])||0;}catch(e){ty=0;}
var under=bn.offsetTop+bn.offsetHeight+10-(el.offsetTop+ty);
if(under>0)el.style.marginTop=Math.ceil(under)+'px';
}
ucFit();
ucTimer(held);
return el;
};




function ucFit(){
var el=E.uc,pn=E.panels;
if(!el|| !el.parentNode|| !pn||pn.parentNode!==el.parentNode)return;
function foot(){
var ty=0;
try{var m= /matrix\(([^)]+)\)/.exec(getComputedStyle(el).transform||'');if(m)ty=parseFloat(m[1].split(',')[5])||0;}catch(e){ty=0;}
return{top:el.offsetTop+ty,bottom:el.offsetTop+ty+el.offsetHeight+5};
}
var room=pn.offsetTop-6;
if(foot().bottom<=room)return;
el.classList.add('is-tight');
var f=foot();
if(f.bottom<=room)return;
var bn=E.banner&&E.banner.parentNode===el.parentNode?E.banner:null,floor=bn?bn.offsetTop+bn.offsetHeight+4:4;
var up=Math.min(f.bottom-room,Math.max(0,f.top-floor));
if(up>0)el.style.marginTop=((parseFloat(el.style.marginTop)||0)-Math.ceil(up))+'px';


if(foot().bottom>room&&pn.offsetLeft>el.offsetWidth+16)el.style.right=Math.ceil(el.parentNode.clientWidth-pn.offsetLeft+8)+'px';
}


B.drsSnicko=function(o){
if(!o){leave('snicko',200);return null;}
var el=slot('snicko','dr-snicko');
el.innerHTML='';
var tr=Array.isArray(o.trace)&&o.trace.length?o.trace:[];
var n=tr.length||30,W=300,Hh=64,mid=Hh*0.56,pts=[],i;
for(i=0;i<n;i++){
var v=clamp(+tr[i]||0,0,1),x=(i/(n-1))*W,a=v*Hh*0.5*(i%2? -1:1);
pts.push(x.toFixed(1)+','+(mid-a).toFixed(1));
}
var bat=(Math.floor(n/2)/(n-1))*W;
var svg='<svg viewBox="0 0 '+W+' '+Hh+'" preserveAspectRatio="none" aria-hidden="true">'+
'<defs><clipPath id="tc-sn-clip"><rect class="dr-sn-reveal" x="0" y="0" width="'+W+'" height="'+Hh+'"/></clipPath></defs>'+
'<line class="dr-sn-axis" x1="0" y1="'+mid+'" x2="'+W+'" y2="'+mid+'"/>'+
'<line class="dr-sn-bat" x1="'+bat.toFixed(1)+'" y1="2" x2="'+bat.toFixed(1)+'" y2="'+(Hh-2)+'"/>'+
'<polyline class="dr-sn-wave" clip-path="url(#tc-sn-clip)" points="'+pts.join(' ')+'"/>'+
'</svg>';
append(el,[
h('div','dr-sn-head',null,[h('b',null,{text:'ULTRAEDGE'})]),
h('div','dr-sn-plot',{html:svg},h('span','dr-sn-k',{text:'BAT'})),
h('i','dr-sn-cursor')
]);
S.snW=W;
S.snRect=el.querySelector('.dr-sn-reveal');
S.snCur=el.querySelector('.dr-sn-cursor');
B.drsSnickoProgress(isNum(o.progress)?o.progress:0);
toggle(el,'is-spike',!!o.spike);
return el;
};

B.drsSnickoResult=function(o){
var el=E.snicko;
if(!el|| !o)return;
var head=el.querySelector('.dr-sn-head');
var old=head&&head.querySelector('.dr-sn-res');
if(old)removeEl(old);
if(head)head.appendChild(h('b','dr-sn-res '+(TONES[o.tone]||'is-green'),{text:upper(o.verdict||'')}));
};
B.drsSnickoProgress=function(u){
u=clamp(+u||0,0,1);
if(S.snU!==undefined&&Math.abs(S.snU-u)<0.004)return;
S.snU=u;
if(S.snRect)S.snRect.setAttribute('width',(u*(S.snW||300)).toFixed(1));
if(S.snCur)S.snCur.style.transform='translateX('+(u*100).toFixed(2)+'%)';
};


B.drsVerdict=function(o){
if(!o){leave('verdict',220);return null;}

if(E.uc&&E.uc.parentNode){clearTimeout(S.timers.uc);S.ucHeld=false;leave('uc',160);}
var el=slot('verdict','dr-verdict');
var out=o.final==='out';
el.className='dr-verdict '+(out?'is-out':'is-notout')+(o.umpiresCall?' is-uc':'');
el.innerHTML='';
var sub=o.umpiresCall?"UMPIRE'S CALL · THE DECISION STANDS":o.overturned?'DECISION OVERTURNED':'ON-FIELD DECISION STANDS';
var rv=o.kept?(o.overturned?'REVIEW SUCCESSFUL':'REVIEW RETAINED'):'REVIEW LOST';
append(el,[
h('div','dr-vd-slab',null,[h('b','dr-vd-word',{text:out?'OUT':'NOT OUT'}),h('span','dr-vd-sub',{text:sub})]),
h('div','dr-vd-strip',null,h('span',null,{text:rv+(isNum(o.left)?' · '+o.left+' LEFT':'')})),
o.text?h('p','dr-vd-line',{text:String(o.text)}):null
]);
B.drsBanner(null);
underHud(el);
[350,900].forEach(function(ms){setTimeout(function(){if(E.verdict===el)underHud(el);},ms);});
return el;
};



function underHud(el){
if(!el|| !el.parentNode)return;
el.style.marginTop='';
var bottom=0;
['#ui-root .tc-hud:not(.is-hidden) .hud-bar','#ui-root .tc-hud:not(.is-hidden) .hb-bowl.is-on'].forEach(function(sel){
var e=document.querySelector(sel);
if(e&&e.offsetWidth)bottom=Math.max(bottom,e.getBoundingClientRect().bottom);
});
if(!bottom)return;
var under=Math.ceil(bottom+8-el.getBoundingClientRect().top);
if(under>0)el.style.marginTop=under+'px';
}
B.drsClear=function(){
B.drsOfferClose(true);
clearTimeout(S.timers.uc);S.ucHeld=false;
['banner','panels','uc','snicko','verdict'].forEach(function(k){leave(k,k==='verdict'?220:0);});
S.snRect=S.snCur=null;S.snU=undefined;
};







var COIN='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="#F2C230" stroke="#0E1210" stroke-width="1.6"/>'+
'<circle cx="12" cy="12" r="6.6" fill="none" stroke="#8A5E12" stroke-width="1.4"/></svg>';
B.toss=function(o){
if(!o){leave('toss',220);leave('tossStamp',0);return null;}
var el=slot('toss','tc-toss');
if(o.phase==='call'){
el.className='tc-toss is-call'+(o.human?' is-human':'');
el.innerHTML='';
var kids=[h('div','ts-kick',null,h('span',null,{text:'THE TOSS'})),
h('div','ts-title',{text:o.human?'CALL IT, CAPTAIN':upper(o.captain||'THE CAPTAIN')+' CALLS'})];
if(o.human){
var done=false;
var pick=function(c){
if(done)return;
done=true;
el.classList.add('is-picked');
sfx('ui_confirm',{volume:0.7});
try{if(typeof o.onCall==='function')o.onCall(c);}catch(e){report(e,'toss.call');}
};
var bar=h('i','dr-clock-bar');
bar.style.animationDuration=(isNum(o.seconds)?o.seconds:9)+'s';
kids.push(h('div','ts-btns',null,[
press(h('button','ts-btn',{type:'button'},[h('span','ts-coin',{html:COIN}),h('b',null,{text:'HEADS'})]),function(){pick('heads');}),
press(h('button','ts-btn',{type:'button'},[h('span','ts-coin is-tails',{html:COIN}),h('b',null,{text:'TAILS'})]),function(){pick('tails');})
]));
kids.push(h('div','ts-foot',null,[
press(h('button','ts-auto',{type:'button',text:'AUTO'}),function(){pick(Math.random()<0.5?'heads':'tails');}),
h('div','dr-clock ts-clock',{'aria-hidden':'true'},bar)
]));
}else{
kids.push(h('div','ts-call',{text:upper(o.call||'')}));
}
append(el,kids);
return el;
}
if(o.phase==='flip'){
el.className='tc-toss is-flip';
el.innerHTML='';
append(el,[h('div','ts-kick',null,h('span',null,{text:'THE TOSS'})),
h('div','ts-title',{text:(o.human?'YOU CALL ':upper(o.captain||'HE')+' CALLS ')+upper(o.call||'')})]);
return el;
}
if(o.phase==='land'){
var st=slot('tossStamp','ts-stamp');
st.innerHTML='';
append(st,h('span','ts-stamp-in'+(o.coin===o.call?' is-right':''),null,[h('b',null,{text:upper(o.coin)}),
h('small',null,{text:o.coin===o.call?'CALLED RIGHT':'CALLED WRONG'})]));
sfx(o.coin===o.call?'ui_confirm':'ui_tap',{volume:0.5});
return st;
}
if(o.phase==='result'){
leave('tossStamp',200);
el.className='tc-toss is-result'+(o.mine?' is-mine':'');
el.innerHTML='';
var quip=o.quick?(o.mine?'You chose to chase.':'They set a target. You chase it.'):
o.decision==='bat'?'Runs on the board first.':'Bowl first, see what the pitch does.';
append(el,[h('div','ts-kick',null,h('span',null,{text:'THE TOSS'})),
h('div','ts-title',{text:upper(o.text||'')}),
h('div','ts-quip',{text:quip})]);
return el;
}
return el;
};
















function l3Tile(){
var w=window.innerWidth||0,hh=window.innerHeight||0;
if(!(w>0&&w<hh&&w<=599))return null;
var t=null;

try{t=document.querySelector(['.tc-play','.tc-hud','>','.hud-eyetile.is-on'].join(' '));}catch(e){t=null;}
var r=t&&t.getClientRects().length?t.getBoundingClientRect():null;
return r&&r.width>2&&r.height>2?r:null;
}

function l3Side(el){
var t=l3Tile(),p=el&&el.parentNode&&el.parentNode.getBoundingClientRect?el.parentNode.getBoundingClientRect():null;
if(t&&p)el.style.setProperty('--l3-w',Math.max(160,Math.round(t.left-6-(p.left+el.offsetLeft)))+'px');
else el.style.removeProperty('--l3-w');
}
function l3Top(){
var top=0,vh=window.innerHeight||800;



var hud=l3Tile()?['.tc-play .tc-hud > .hud-bar','.tc-play .tc-hud > .hud-pause']:['.tc-play .tc-hud'];

hud.concat(['.tc-play .hud-freehit.is-on','.tc-play .cui-strip','.md-hud.is-in','.tb.is-open .tb-top','.pui-mbar.is-on']).forEach(function(q){
var el=null;
try{el=document.querySelector(q);}catch(e){el=null;}
var r=el&&el.getClientRects().length?el.getBoundingClientRect():null;
if(r&&r.height>2&&r.bottom>top&&r.bottom<vh*0.4)top=r.bottom;
});
return Math.round(top+6);
}


function l3Stars(el){
if(!el.querySelector('.l3b-stars')||el.classList.contains('is-tight-stars'))return false;
el.classList.add('is-tight-stars');
return true;
}

function l3Roomy(el){
el.classList.remove('is-tight-stars');
if(!l3Clash(el))return true;
return l3Stars(el)&& !l3Clash(el);
}







var L3_NAME_MIN=12;
function l3NameFit(el){
var f=el.querySelector('.l3b-name-fit'),s=f?f.querySelector('.tc-name'):null;
if(!s)return;
f.classList.remove('is-two');
s.style.fontSize='';
if(!(f.clientWidth>0))return;
var over=function(){return s.scrollWidth>f.clientWidth+0.5;};
if(!over())return;
var fs=parseFloat(window.getComputedStyle(s).fontSize)||15,n=0;
while(over()&&fs>L3_NAME_MIN&&n++ <16){fs=Math.max(L3_NAME_MIN,fs*0.93);s.style.fontSize=fs.toFixed(1)+'px';}
if(!over())return;
s.style.fontSize='';
f.classList.add('is-two');
}
function l3Fit(el,name){
if(!el||typeof window.requestAnimationFrame!=='function')return;
window.requestAnimationFrame(function(){
if(!el.parentNode)return;
try{l3NameFit(el);}catch(eN){}
el.classList.remove('is-tight');
if(l3Roomy(el))return;
el.classList.add('is-tight');



if(name&&E[name]===el&& !el.classList.contains('is-tip')&&l3Clash(el)){clearTimeout(S.timers[name]);clearInterval(S.timers[name+'F']);leave(name,0);}
});
}

function l3Clash(el){
var bat=null;
try{bat=TC.Game&&typeof TC.Game.batterRect==='function'?TC.Game.batterRect():null;}catch(e){bat=null;}
var r=el.getBoundingClientRect();
if(!(r.height>0))return false;
if(bat&&r.bottom>bat.t&&r.top<bat.b&&r.right>bat.l&&r.left<bat.r)return true;



var ctl=document.querySelectorAll('.tc-foot .tc-controls > *, .tc-foot .tc-adv > *, .tc-mid > .tc-focus, .tc-mid > .tc-fieldbtn');
for(var i=0;i<ctl.length;i++){
if(ctl[i].parentNode&&(ctl[i].parentNode.classList.contains('tc-mid')||ctl[i].parentNode.classList.contains('tc-adv'))&&(ctl[i].hidden|| !l3Shown(ctl[i])))continue;
var c=ctl[i].getBoundingClientRect();
if(c.width>0&&c.height>0&&r.bottom>c.top-4&&r.top<c.bottom&&r.right>c.left&&r.left<c.right)return true;
}
return false;
}









function l3Shown(el){
var cs=null;
try{cs=window.getComputedStyle(el);}catch(e){cs=null;}
return!!cs&&cs.visibility!=='hidden'&& +cs.opacity>0.3;
}
function l3Follow(name,el){
clearInterval(S.timers[name+'F']);
var last=el.style.getPropertyValue('--l3-top');
S.timers[name+'F']=setInterval(function(){
if(E[name]!==el|| !el.parentNode){clearInterval(S.timers[name+'F']);return;}
var t=l3Top()+'px';
if(t===last){
if(el.classList.contains('is-leaving')|| !l3Shown(el))return;
var clash=l3Clash(el);
if(clash&& !el.classList.contains('is-tight')&&l3Stars(el))return;
if(clash&& !el.classList.contains('is-tight')){el.classList.add('is-tight');return;}


el.__clash=clash&& !el.classList.contains('is-tip')?(el.__clash||0)+1:0;
if(el.__clash>=2){clearInterval(S.timers[name+'F']);clearTimeout(S.timers[name]);leave(name,260);}
return;
}
last=t;
el.style.setProperty('--l3-top',t);
l3Side(el);
l3Fit(el,name);
},200);
}
function lowerCard(name,cls,kids,dur){
['intro','pship','rr','feed'].forEach(function(k){if(k!==name&&E[k]){clearTimeout(S.timers[k]);leave(k,0);}});
var el=slot(name,cls);
el.className=cls;
el.innerHTML='';
append(el,kids);
el.style.setProperty('--l3-top',l3Top()+'px');
l3Side(el);
l3Fit(el,name);
l3Follow(name,el);
clearTimeout(S.timers[name]);
if(dur)S.timers[name]=setTimeout(function(){leave(name,260);},dur);
return el;
}

function l3Name(n){
var s=upper(n||'');
try{if(TC.ProUI&&TC.ProUI.kit&&typeof TC.ProUI.kit.nameText==='function')return TC.ProUI.kit.nameText(s);}catch(e){}
return s;
}
function flagEl(code){
try{if(code&&TC.Flags&&typeof TC.Flags.el==='function'&&(typeof TC.Flags.has!=='function'||TC.Flags.has(code))){var f=TC.Flags.el(code);if(f){f.classList.add('bc-flag');return f;}}}catch(e){}
return null;
}
B.introCard=function(o){
if(!o){leave('intro',220);return null;}


var match=Array.isArray(o.teams)&&o.teams.length===2;
var pic=match?null:o.portrait?h('img','ic-pic',{src:o.portrait,alt:''}):h('span','ic-pic is-blank');

return lowerCard('intro','bc-l3 bc-intro tone--'+(o.tone||'lime')+(match?' is-match': !o.portrait&& !o.flag?' is-tip':'')+(o.rec?' is-rec':''),[
h('div','l3b-kick',null,h('span',null,{text:upper(o.kicker||'NEW BATTER').replace(/ · /g,' · ')})),
h('div','l3b-slab',null,[pic,h('div','l3b-body',null,[
match?h('div','l3b-name l3b-teams',null,[h('span','l3b-tm',{text:upper(o.teams[0])}),' ',
h('span','l3b-tm',null,[h('i','l3b-v',{text:'v'}),' '+upper(o.teams[1])])]):

h('div','l3b-name',null,[flagEl(o.flag),h('span','l3b-name-fit tc-fit',null,h('span','tc-name',{text:l3Name(o.name),
style:{'--n':String(Math.max(6,String(o.name||'').length))}}))]),

o.hurt?h('div','l3b-sub is-hurt',null,[h('i','hurt-x',{'aria-hidden':'true',text:'+'}),h('span',null,{text:String(o.hurt)})]):
o.sub?h('div','l3b-sub',{text:upper(o.sub).replace(/ · /g,' · ')},

o.at?h('span','l3b-at',{text:' · '+upper(o.at)}):null):null,
o.stat?h('div','l3b-stat',{text:upper(o.stat).replace(/ · /g,' · ')}):null,
o.line?h('p','l3b-line',{text:String(o.line)}):null,


match&&o.stars?h('p','l3b-line l3b-stars',{text:String(o.stars)}):null
])])
],isNum(o.dur)?o.dur:3200);
};
B.partnership=function(o){
if(!o){leave('pship',220);return null;}
var a=o.a||{},b=o.b||{},tot=Math.max(1,(a.runs|0)+(b.runs|0));
var fa=clamp((a.runs|0)/tot,0.08,0.92);
return lowerCard('pship','bc-l3 bc-pship tone--'+(o.ended?'navy':'lime'),[
h('div','l3b-kick',null,h('span',null,{text:upper(o.kicker||'PARTNERSHIP')})),
h('div','l3b-slab',null,h('div','l3b-body',null,[
h('div','ps-top',null,[h('b','ps-runs num',{text:String(o.runs|0)}),h('span','ps-balls num',{text:'('+(o.balls|0)+((o.balls|0)===1?' BALL)':' BALLS)')})]),
h('div','ps-bar',{'aria-hidden':'true',style:{'--fa':fa.toFixed(3)}},[h('i','ps-a'),h('i','ps-b')]),
h('div','ps-names',null,[h('span',null,{text:upper(a.name||'')+' '+(a.runs|0)+' ('+(a.balls|0)+')'}),
h('span',null,{text:upper(b.name||'')+' '+(b.runs|0)+' ('+(b.balls|0)+')'})])
]))
],isNum(o.dur)?o.dur:3400);
};
B.runRate=function(o){
if(!o){leave('rr',220);return null;}
var ov=Array.isArray(o.overs)?o.overs.slice(-20):[],wk=Array.isArray(o.wkts)?o.wkts.slice(-20):[];
var max=6;
ov.forEach(function(r){if(r>max)max=r;});
var W=200,Hh=54,n=Math.max(ov.length,1),bw=W/n,svg='';
var rrr=isNum(o.rrr)&&o.rrr>0?o.rrr:null;
for(var i=0;i<ov.length;i++){
var hgt=Math.max(2,(ov[i]/max)*(Hh-8)),x=i*bw+bw*0.14,w=bw*0.72;
var hot=rrr!==null?ov[i]>=rrr:ov[i]>=(isNum(o.crr)?o.crr:7);
svg+='<rect class="rr-bar'+(hot?' is-hot':'')+'" x="'+x.toFixed(1)+'" y="'+(Hh-hgt).toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+hgt.toFixed(1)+'"/>';
for(var k=0;k<(wk[i]|0)&&k<3;k++)svg+='<circle class="rr-wk" cx="'+(x+w/2).toFixed(1)+'" cy="'+(Hh-hgt-5-k*7).toFixed(1)+'" r="2.6"/>';
}
if(rrr!==null){var ry=Hh-(rrr/max)*(Hh-8);svg+='<line class="rr-req" x1="0" x2="'+W+'" y1="'+ry.toFixed(1)+'" y2="'+ry.toFixed(1)+'"/>';}
var plot='<svg viewBox="0 0 '+W+' '+Hh+'" preserveAspectRatio="none" aria-hidden="true">'+svg+'</svg>';
var fig=[h('span','rr-k',{text:'RUN RATE'}),h('b','rr-v num',{text:isNum(o.crr)?o.crr.toFixed(2):'-'})];
if(rrr!==null){fig.push(h('span','rr-k is-req',{text:'REQUIRED'}));fig.push(h('b','rr-v num is-req',{text:rrr.toFixed(2)}));}
return lowerCard('rr','bc-l3 bc-rr tone--navy',[
h('div','l3b-kick',null,h('span',null,{text:upper(o.label||'THE INNINGS SO FAR')})),
h('div','l3b-slab',null,h('div','l3b-body',null,[h('div','rr-plot',{html:plot}),h('div','rr-figs',null,fig)]))
],isNum(o.dur)?o.dur:3600);
};

B.feedCard=function(o){
if(!o){leave('feed',200);return null;}
var av=h('span','fd-av',{text:String(o.initials||String(o.handle||'@').replace('@','').slice(0,2)).toUpperCase(),style:{background: /^#[0-9a-f]{3,8}$/i.test(String(o.color))?o.color:'#1E3563'}});
return lowerCard('feed','bc-l3 bc-feed tone--navy',[
h('div','l3b-kick',null,h('span',null,{text:'THE FEED'})),
h('div','l3b-slab',null,[av,h('div','l3b-body',null,[
h('div','fd-who',null,[h('b',null,{text:String(o.handle||'')}),o.verified?h('i','fd-tick',{text:'\u2713','aria-label':'verified'}):null,
o.when?h('small',null,{text:String(o.when)}):null]),
h('p','fd-text',{text:String(o.text||'')}),
isNum(o.likes)&&o.likes>0?h('small','fd-likes',{text:'\u2665 '+o.likes}):null
])])
],isNum(o.dur)?o.dur:4200);
};

B.clearForDelivery=function(hard){
['intro','pship','rr','feed'].forEach(function(k){if(E[k]){clearTimeout(S.timers[k]);leave(k,hard?0:160);}});
};

B.matchCardUp=function(){var el=E.intro;return!!(el&&el.parentNode&&el.classList.contains('is-match'));};









var ARMBAND='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7.5h16v9H4z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>'+
'<path d="M9.4 10.2a2.6 2.6 0 1 0 0 3.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
B.captain=function(o){
if(!o){leave('cap',200);return null;}
var el=slot('cap','bc-cap');
el.className='bc-cap is-'+(o.kind||'call')+(o.sheet?' is-sheet':'');
el.innerHTML='';
el.setAttribute('role','dialog');
el.setAttribute('aria-label',String(o.title||"Captain's call"));
var done=false;
function pick(id,all){
if(done)return;
done=true;
el.classList.add('is-picked');
sfx('ui_confirm',{volume:0.6});
try{if(typeof o.onPick==='function')o.onPick(id,!!all);}catch(e){report(e,'cap.pick');}
}
var rows=h('div','cp-rows');
(o.options||[]).forEach(function(op){
var isAuto=op.id===o.auto||op.recommended;
var row=h('button','cp-row'+(isAuto?' is-rec':''),{type:'button'},[
h('span','cp-row-t',null,[h('b',null,{text:upper(op.label)}),op.sub?h('small',null,{text:String(op.sub)}):null]),
Array.isArray(op.tags)&&op.tags.length?h('span','cp-tags',null,op.tags.slice(0,2).map(function(t){return h('i',/YOU/.test(t)?'is-you':null,{text:upper(t)});})):null,
isAuto?h('em','cp-auto-tag',{text:'AI'}):null
]);
press(row,function(){pick(op.id,false);});
rows.appendChild(row);
});
var tw=null;
if(Array.isArray(o.tweaks)&&o.tweaks.length){
var on=o.tweaks.filter(function(t){return t.on;}).map(function(t){return t.id;});
var max=isNum(o.maxTweaks)?o.maxTweaks:2;
tw=h('div','cp-tweaks',null,[h('div','cp-tw-k',{text:'MOVE A MAN TO (UP TO '+max+')'})]);
var chips=h('div','cp-chips');
o.tweaks.forEach(function(t){
var chip=h('button','cp-chip'+(on.indexOf(t.id)>=0?' is-on':''),{type:'button',text:upper(t.label)});
press(chip,function(){
var i=on.indexOf(t.id);
if(i>=0)on.splice(i,1);
else{on.push(t.id);if(on.length>max){var gone=on.shift();var g2=chips.querySelector('[data-id="'+gone+'"]');if(g2)g2.classList.remove('is-on');}}
chip.classList.toggle('is-on',on.indexOf(t.id)>=0);
sfx('ui_tap',{volume:0.5});
try{if(typeof o.onTweaks==='function')o.onTweaks(on.slice());}catch(e){report(e,'cap.tweaks');}
});
chip.setAttribute('data-id',t.id);
chips.appendChild(chip);
});
tw.appendChild(chips);
}
var foot=h('div','cp-foot');
var autoBtn=press(h('button','cp-auto',{type:'button'},[h('b',null,{text:'AUTO'}),h('small',null,{text:"VICE-CAPTAIN'S CALL"})]),function(){pick('auto',false);});
foot.appendChild(autoBtn);
if(o.autoAll)foot.appendChild(press(h('button','cp-autoall',{type:'button',text:'AUTO THIS INNINGS'}),function(){pick('auto',true);}));
if(o.sheet)foot.appendChild(press(h('button','cp-done',{type:'button',text:'DONE'}),function(){
if(done)return;
done=true;
el.classList.add('is-picked');
try{if(typeof o.onDone==='function')o.onDone();}catch(e){report(e,'cap.done');}
}));
var kids=[h('div','cp-kick',null,h('span',null,{html:ARMBAND+"<b>CAPTAIN'S CALL</b>"})),
h('div','cp-card',null,[
h('b','cp-title',{text:upper(o.title||'')}),
o.text?h('p','cp-text',{text:String(o.text)}):null,
rows,tw,foot,
isNum(o.seconds)&&o.seconds>0?h('div','dr-clock cp-clock',{'aria-hidden':'true'},(function(){var b=h('i','dr-clock-bar');b.style.animationDuration=o.seconds+'s';return b;})()):null
])];
append(el,kids);
return el;
};



B.simStop=function(o){
if(!o){leave('simStop',160);return null;}
leave('simStop',0);
var el=slot('simStop','bc-cap bc-stop');
el.setAttribute('role','dialog');
el.setAttribute('aria-label',upper(o.kicker||'SIM TO')+'. '+String(o.text||''));
var done=false;
function pick(play){
if(done)return;
done=true;
el.classList.add('is-picked');
sfx(play?'ui_confirm':'ui_tap',{volume:0.6});
try{if(play&&typeof o.onPlay==='function')o.onPlay();else if(!play&&typeof o.onKeep==='function')o.onKeep();}catch(e){report(e,'stop.pick');}
}
var play=press(h('button','cp-auto bc-stop-play',{type:'button','data-fid':'simstop-play'},h('b',null,{text:'PLAY'})),function(){pick(true);});
var keep=press(h('button','cp-done bc-stop-keep',{type:'button','data-fid':'simstop-keep',text:'KEEP SIMMING'}),function(){pick(false);});
append(el,[h('div','cp-kick',null,h('span',null,null,h('b',null,{text:upper(o.kicker||'SIM TO')}))),
h('div','cp-card',null,[h('b','cp-title bc-stop-t',{text:upper(o.text||'')}),h('div','cp-foot',null,[play,keep])])]);
sfx('pa_chime',{volume:0.5});
return el;
};


var ARMBAND_C='<svg viewBox="0 0 32 22" aria-hidden="true">'+
'<path d="M1.6 4.4Q16 1 30.4 4.4V17.6Q16 14.2 1.6 17.6Z" fill="#F4ECD8" stroke="#0E1210" stroke-width="1.6" stroke-linejoin="round"/>'+
'<path d="M19.6 7.1A5.2 5.2 0 1 0 19.6 14.5" fill="none" stroke="#14264A" stroke-width="3.4" stroke-linecap="round"/></svg>';
B.captainButton=function(o){
if(!o){leave('capBtn',0);return null;}
var el=slot('capBtn','bc-capbtn');
el.innerHTML='';
var b=h('button','cb-btn',{type:'button','aria-label':'Captain: set the field'},[h('span','cb-ic',{html:ARMBAND_C}),h('small','cb-t',{text:'FIELD'})]);
press(b,function(){sfx('ui_tap');try{if(typeof o.onPress==='function')o.onPress();}catch(e){report(e,'cap.button');}});
el.appendChild(b);
capAlign(el);
return el;
};



function layoutBox(e){var x=0,y=0,n=e;while(n){x+=n.offsetLeft;y+=n.offsetTop;n=n.offsetParent;}return{x:x,y:y,w:e.offsetWidth,h:e.offsetHeight};}
function capAlign(el){
var go=function(){
var pb=document.querySelector('#ui-root .tc-hud .hud-pause'),lay=el.parentNode;
if(!pb|| !lay|| !pb.offsetWidth||E.capBtn!==el)return;
var p=layoutBox(pb),l=layoutBox(lay);
el.style.setProperty('--cb-size',p.w+'px');
el.style.top=Math.round(p.y+p.h+8-l.y)+'px';
el.style.right=Math.round(l.x+l.w-(p.x+p.w))+'px';
};
go();
requestAnimationFrame(go);
if(!S.capRO){
S.capRO=true;
window.addEventListener('resize',function(){if(E.capBtn)requestAnimationFrame(function(){if(E.capBtn)capAlign(E.capBtn);});});
}
}









var CAM='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7.5h3.2L9 5h6l1.8 2.5H20a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 19.5H4A1.5 1.5 0 0 1 2.5 18V9A1.5 1.5 0 0 1 4 7.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="13.2" r="3.6" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
var SUBJ_LABEL={batter:'THE BATTER',bowler:'THE BOWLER',ball:'THE BALL',keeper:'THE KEEPER',free:'FREE CAMERA'};
B.photo=function(o){
if(!o){
if(E.photo){var old=E.photo;E.photo=null;if(old.__off)old.__off();removeEl(old);}
leave('photoTaken',0);
if(E.root)E.root.classList.remove('is-photo');
return null;
}
B.photo(null);
var el=E.photo=h('div','bc-photo');

layer().classList.add('is-photo');
layer().appendChild(el);
var pad=h('div','ph-pad',{'aria-label':'Drag to frame the shot'});
var vig=h('div','ph-vig'+(o.vignette?' is-on':''),{'aria-hidden':'true'});
var stampEl=h('div','ph-stamp'+(o.stamp?' is-on':''),{'aria-hidden':'true'},[h('b',null,{text:'SMASH!'}),h('i',null,{text:'CRICKET'})]);
var top=h('div','ph-top',null,[h('span','ph-title',null,[h('span','ph-ic',{html:CAM}),h('b',null,{text:'PHOTO MODE'})]),
press(h('button','ph-close',{type:'button','aria-label':'Close photo mode',text:'DONE'}),function(){try{o.onClose();}catch(e){report(e,'photo.close');}})]);
var subjBtn=press(h('button','ph-chip ph-subj',{type:'button',text:SUBJ_LABEL.free}),function(){
var k=null;
try{k=o.onSubject();}catch(e){report(e,'photo.subject');}
subjBtn.textContent=SUBJ_LABEL[k]||SUBJ_LABEL.free;
});
var lens=h('input','ph-lens',{type:'range',min:String(o.fovMin||18),max:String(o.fovMax||75),step:'1',value:String(Math.round(o.fov||45)),'aria-label':'Lens'});
lens.addEventListener('input',function(){try{o.onFov(+lens.value);}catch(e){report(e,'photo.fov');}});
lens.addEventListener('pointerdown',function(ev){ev.stopPropagation();});
var filters=h('div','ph-filters');
(o.filters||[]).forEach(function(f){
var b=press(h('button','ph-chip'+(f.id===o.filter?' is-on':''),{type:'button',text:f.label}),function(){
var on=filters.querySelectorAll('.is-on');
for(var i=0;i<on.length;i++)on[i].classList.remove('is-on');
b.classList.add('is-on');
try{o.onFilter(f.id);}catch(e){report(e,'photo.filter');}
});
filters.appendChild(b);
});
function toggleBtn(label,key,on,view){
var b=press(h('button','ph-chip ph-tog'+(on?' is-on':''),{type:'button',text:label}),function(){
var v= !b.classList.contains('is-on');
b.classList.toggle('is-on',v);
if(view)view.classList.toggle('is-on',v);
try{o.onToggle(key,v);}catch(e){report(e,'photo.toggle');}
});
return b;
}
var hide=press(h('button','ph-chip ph-hide',{type:'button',text:'HIDE'}),function(){el.classList.add('is-bare');});
var shutter=press(h('button','ph-shutter',{type:'button','aria-label':'Take the picture'},h('i')),function(){

if(Date.now()-(el.__flashAt||0)>340){
el.__flashAt=Date.now();
el.classList.add('is-flash');
setTimeout(function(){el.classList.remove('is-flash');},260);
}
var pr=null;
try{pr=o.onShot();}catch(e){report(e,'photo.shot');}
if(pr&&pr.then)pr.then(null,function(e){report(e,'photo.shot');});
});
var bar=h('div','ph-bar',null,[
h('div','ph-row',null,[subjBtn,h('label','ph-lens-w',null,[h('span',null,{text:'LENS'}),lens]),hide]),
filters,
h('div','ph-row ph-row--end',null,[toggleBtn('VIGNETTE','vignette',!!o.vignette,vig),toggleBtn('STAMP','stamp',!!o.stamp,stampEl),shutter])
]);
append(el,[pad,vig,stampEl,top,bar]);

var pts={},n=0,last=null;
function mid(){var x=0,y=0,k=0;for(var id in pts)if(hasOwn.call(pts,id)){x+=pts[id].x;y+=pts[id].y;k++;}return{x:x/k,y:y/k,k:k};}
function spread(){var a=[],id;for(id in pts)if(hasOwn.call(pts,id))a.push(pts[id]);return a.length<2?0:Math.sqrt((a[0].x-a[1].x)*(a[0].x-a[1].x)+(a[0].y-a[1].y)*(a[0].y-a[1].y));}
pad.addEventListener('pointerdown',function(ev){
if(el.classList.contains('is-bare')){el.classList.remove('is-bare');return;}
ev.preventDefault();
try{pad.setPointerCapture(ev.pointerId);}catch(e){}
pts[ev.pointerId]={x:ev.clientX,y:ev.clientY,b:ev.button};
n++;
last={m:mid(),s:spread()};
});
pad.addEventListener('pointermove',function(ev){
var P0=pts[ev.pointerId];
if(!P0|| !last)return;
P0.x=ev.clientX;P0.y=ev.clientY;
var m=mid(),sp=spread();
try{
if(m.k>=2){
if(last.s>0&&sp>0)o.onZoom(last.s/sp);
o.onPan(m.x-last.m.x,m.y-last.m.y);
}else if(P0.b===2)o.onPan(m.x-last.m.x,m.y-last.m.y);
else o.onOrbit(m.x-last.m.x,m.y-last.m.y);
}catch(e){report(e,'photo.gesture');}
last={m:m,s:sp};
});
function up(ev){
if(!pts[ev.pointerId])return;
delete pts[ev.pointerId];
n=Math.max(0,n-1);
last=n?{m:mid(),s:spread()}:null;
}
pad.addEventListener('pointerup',up);
pad.addEventListener('pointercancel',up);
pad.addEventListener('contextmenu',function(ev){ev.preventDefault();});
pad.addEventListener('wheel',function(ev){ev.preventDefault();try{o.onZoom(ev.deltaY>0?1.08:1/1.08);}catch(e){report(e,'photo.wheel');}},{passive:false});

function key(ev){
if(!E.photo)return;
var k=ev.key;
if(k==='ArrowLeft'||k==='ArrowRight'||k==='ArrowUp'||k==='ArrowDown'){
ev.preventDefault();ev.stopPropagation();
try{o.onOrbit(k==='ArrowLeft'? -24:k==='ArrowRight'?24:0,k==='ArrowUp'? -18:k==='ArrowDown'?18:0);}catch(e){}
}else if(k==='+'||k==='='||k==='-'){ev.preventDefault();try{o.onZoom(k==='-'?1.1:1/1.1);}catch(e){}}
}
window.addEventListener('keydown',key,true);
el.__off=function(){window.removeEventListener('keydown',key,true);};
return el;
};
B.photoTaken=function(o){
if(!o){leave('photoTaken',160);return null;}
var el=slot('photoTaken','ph-taken');
el.innerHTML='';
var share=press(h('button','ph-share',{type:'button'},[h('b',null,{text:'SHARE'}),h('small',null,{text:'OR SAVE IT'})]),function(){
share.classList.add('is-busy');
var pr=null;
try{pr=o.onShare();}catch(e){report(e,'photo.share');}
var fin=function(how){
share.classList.remove('is-busy');
var t=el.querySelector('.ph-note');
if(t)t.textContent=how==='downloaded'?'SAVED TO DOWNLOADS':how==='shared'||how==='native'?'SENT. VERY GOOD.':how==='none'?'':'COULD NOT SHARE IT';
};
if(pr&&pr.then)pr.then(fin,function(){fin('failed');});else fin(pr);
});
append(el,[h('img','ph-thumb',{src:o.url,alt:'Your picture'}),
h('div','ph-taken-r',null,[h('b','ph-taken-t',{text:'GOT IT'}),share,
press(h('button','ph-again',{type:'button',text:'KEEP FRAMING'}),function(){leave('photoTaken',160);}),
h('small','ph-note',{text:o.w+' × '+o.h})])]);
return el;
};








var FILM='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5.5" width="13" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M16 10.5l5-3v9l-5-3z" fill="currentColor"/></svg>';
B.clipOffer=function(o){
if(!o){leave('clipOffer',160);return null;}
var el=slot('clipOffer','bc-clipoffer');
el.innerHTML='';
var b=press(h('button','co-btn',{type:'button','aria-label':'Make a clip of that'},[h('span','co-ic',{html:FILM}),h('b',null,{text:'CLIP IT'}),
o.label?h('small',null,{text:upper(o.label)}):null]),function(){
el.classList.add('is-picked');
try{if(typeof o.onPress==='function')o.onPress();}catch(e){report(e,'clip.offer');}
});
el.appendChild(b);
return el;
};
B.clipRecording=function(on){
if(!on){leave('clipRec',0);return null;}
var el=slot('clipRec','bc-rec');
el.innerHTML='';
append(el,[h('i'),h('b',null,{text:'REC'}),h('small',null,{text:'MAKING YOUR CLIP'})]);
return el;
};
B.clipReady=function(o){
if(!o){var old=E.clipReady;if(old){var v=old.querySelector('video');if(v){try{v.pause();v.removeAttribute('src');v.load();}catch(e){}}}leave('clipReady',160);return null;}
var el=slot('clipReady','bc-clip');
el.innerHTML='';
var media=o.video?h('video','cl-media',{src:o.url,muted:true,autoplay:true,loop:true,playsinline:true,'aria-label':'Your clip'})
:h('img','cl-media',{src:o.url,alt:'Your picture'});
if(o.video){try{media.muted=true;var pr=media.play();if(pr&&pr.catch)pr.catch(function(){});}catch(e){}}
var note=h('small','cl-note',{text:o.note||((o.seconds?o.seconds.toFixed(1)+' S · ':'')+o.w+' × '+o.h)});
var share=press(h('button','cl-share',{type:'button'},[h('b',null,{text:'SHARE'}),h('small',null,{text:o.video?'THE CLIP':'THE PICTURE'})]),function(){
share.classList.add('is-busy');
var pr2=null;
try{pr2=o.onShare();}catch(e){report(e,'clip.share');}
var fin=function(how){
share.classList.remove('is-busy');
note.textContent=how==='downloaded'?'SAVED TO DOWNLOADS':how==='shared'||how==='native'?'SHARED':how==='cancelled'?'MAYBE LATER, THEN':'COULD NOT SHARE IT';
};
if(pr2&&pr2.then)pr2.then(fin,function(){fin('failed');});else fin(pr2);
});
var done=press(h('button','cl-done',{type:'button',text:'DONE'}),function(){try{if(typeof o.onClose==='function')o.onClose();}catch(e){report(e,'clip.close');}});
append(el,[h('div','cl-kick',null,h('span',null,{text:o.video?'YOUR CLIP':'YOUR PICTURE'})),
h('div','cl-card',null,[media,h('div','cl-side',null,[h('b','cl-title',{text:upper(o.title||'MATCHDAY CRICKET')}),o.line?h('span','cl-line',{text:upper(o.line)}):null,share,done,note])])]);
return el;
};











function topLayer(){
if(E.top&&E.top.parentNode)return E.top;
var ui=document.getElementById('ui-root')||document.body;
E.top=h('div','tc-bc tc-bc-top',{'aria-live':'polite'});
ui.appendChild(E.top);
return E.top;
}




B.ftueHead=function(o){
var s=ftueHeadOf(o);
E.ftueSaid=s;
return s;
};
function ftueHeadOf(o){
o=o||{};
var need=typeof o.need==='number'?o.need:null;



return o.won?(o.six&&o.winSix!==false?'WON IT WITH A SIX.':o.six?'WON IT. AND YOU HIT A SIX.':'WON IT.'):need===1?'ONE SHORT.'
:need!==null&&need>1?'LOST BY '+(need-1)+(need===2?' RUN.':' RUNS.'):'NOT THIS TIME.';
}

function ftueScore(o){
o=o||{};
if(!(typeof o.runs==='number'&&typeof o.wickets==='number'&&o.target>0))return'';
return'You made '+o.runs+'/'+o.wickets+'. The target was '+o.target+'.';
}
B.ftueScore=ftueScore;
B.ftue=function(o){
if(!o){if(E.ftue){var old=E.ftue;E.ftue=null;old.classList.add('is-leaving');setTimeout(function(){removeEl(old);},220);}return null;}
if(E.ftue)removeEl(E.ftue);
var el=E.ftue=h('div','bc-ftue is-'+o.phase,{role:'dialog'});
topLayer().appendChild(el);
var done=false;
function once(fn){return function(){if(done)return;done=true;sfx('ui_confirm',{volume:0.7});try{if(typeof fn==='function')fn();}catch(e){report(e,'ftue');}};}


if(o.phase==='offer'){

var tg=o.target>0?o.target:12,nb=o.balls>0?o.balls:6,nw=o.wickets>0?o.wickets:2;

el.setAttribute('aria-label','Practice: '+tg+' to win off '+nb+' balls');
append(el,h('div','ft-card',null,[
h('div','ft-kick',null,h('span',null,{text:'PRACTICE'})),
h('div','ft-body',null,[
h('b','ft-title',{text:tg+' TO WIN OFF '+nb+' BALLS'}),




h('p','ft-text',{text:'Nothing counts yet.'}),
press(h('button','ft-go',{type:'button'},[h('b',null,{text:'BAT'}),h('small',null,{text:nb>6?'ABOUT TWO MINUTES':'ABOUT A MINUTE'})]),once(o.onGo)),
press(h('button','ft-skip',{type:'button',text:'I KNOW HOW TO PLAY'}),once(o.onSkip))
])
]));



el.addEventListener('click',function(ev){
var card=el.querySelector('.ft-card');
if(done||(card&&card.contains(ev.target)))return;
var x=ev.clientX,y=ev.clientY,under=null;
el.style.pointerEvents='none';
try{under=typeof document.elementFromPoint==='function'?document.elementFromPoint(x,y):null;}catch(e){under=null;}
var b=under&&typeof under.closest==='function'?under.closest('button, [role="button"], a'):null;
if(b&&el.contains(b))b=null;

once(function(){if(typeof o.onSkip==='function')o.onSkip('outside');})();
if(b&& !b.disabled){try{b.click();}catch(e2){report(e2,'ftue.through');}}
});
return el;
}



if(o.phase==='swipe'||o.phase==='aimoffer'){
el.classList.add('is-way');
var sw=o.phase==='swipe',blk=o.block==='swipe'||o.block==='tap'?o.block:'aim';
var wayHead=sw?'NOW SWIPE':{swipe:'SWIPE',aim:'AIM',tap:'TAP'}[blk];
var wayLine={swipe:'Same timing. Swipe the way you want it to go.',aim:'Aim with the stick, then tap PLAY on time.',tap:'LEG, OFF or BLOCK. Tap one as the ball arrives.'}[sw?'swipe':blk];
var wayRes= !sw&&typeof o.runs==='number'&&o.target>0;
el.setAttribute('aria-label',sw?'Over two: swipe':'One more way to bat: '+wayHead);
append(el,h('div','ft-card',null,[

h('div','ft-kick',null,h('span',null,{text:o.part>0&&o.parts>=o.part?'PART '+o.part+' OF '+o.parts:sw?'OVER 2':'ONE MORE WAY TO BAT'})),
h('div','ft-body',null,[
wayRes?h('p','ft-text ft-score ft-way-res',null,[h('b',null,{text:ftueHeadOf(o)}),h('span',null,{text:' '}),h('span',null,{text:ftueScore(o)})]):null,
h('b','ft-title',{text:wayHead}),
h('p','ft-text',{text:wayLine}),
press(h('button','ft-go',{type:'button'},[h('b',null,{text:sw?'SWIPE IT':wayHead+' · 6 BALLS'}),h('small',null,{text:sw?'SIX BALLS':'ABOUT A MINUTE'})]),once(o.onGo)),
press(h('button','ft-skip',{type:'button',text:sw?(o.first==='tap'?'KEEP TAPPING':'KEEP AIMING'):'LET ME PICK'}),once(o.onSkip))
])
]));
return el;
}


if(o.phase==='catch'){
el.classList.add('is-way');
el.setAttribute('aria-label','Catching next: three catches');
append(el,h('div','ft-card',null,[
h('div','ft-kick',null,h('span',null,{text:'CATCHING NEXT'})),
h('div','ft-body',null,[
h('b','ft-title',{text:'THREE CATCHES'}),
h('p','ft-text',{text:'One straight at you, a dive, an edge.'}),
press(h('button','ft-go',{type:'button','data-fid':'cl-go'},[h('b',null,{text:'CATCH THEM'}),h('small',null,{text:'ABOUT 30 SECONDS'})]),once(o.onGo)),
press(h('button','ft-skip',{type:'button','data-fid':'cl-later',text:'LATER'}),once(o.onSkip))
])
]));
return el;
}

var pmEnd=o.phase==='pm';
if(pmEnd)el.classList.add('is-next');
el.setAttribute('aria-label',pmEnd?'Practice match: '+String(o.head||'full time'):'What next?');
var pmOv=o.pmOvers>0?o.pmOvers:5,pmSmall=pmOv+' OVERS A SIDE · FREE';



var tixN=0;
try{var tixT=o.tickets&&TC.Store&&typeof TC.Store.tickets==='function'?TC.Store.tickets():null;tixN=tixT&& !tixT.unlimited?(tixT.n|0)+(tixT.spare|0):0;}catch(eTx){tixN=0;}
var proSmall= !o.tickets?'SCHOOL, CLUB, COUNTRY':tixN>0?tixN+' FREE MATCH '+(tixN===1?'TICKET':'TICKETS'):'1 TICKET A MATCH';



var pmHero= !pmEnd&&typeof o.onPractice==='function';


if(pmHero&&typeof o.onMenu==='function'){
var hd=ftueHeadOf(o),sd=E.ftueSaid===hd;
E.ftueSaid=null;
el.classList.add('is-two');
var small=[];
if(typeof o.onRetry==='function')small.push(press(h('button','ft-skip ft-retry',{type:'button',text:'BAT AGAIN'}),once(o.onRetry)));
small.push(press(h('button','ft-skip ft-menu',{type:'button',text:'TAKE ME TO THE MENU'}),once(o.onMenu)));
append(el,h('div','ft-card',null,[
h('div','ft-kick',null,h('span',null,{text:'WHAT NEXT?'})),
h('div','ft-body',null,[
sd?null:h('b','ft-title',{text:hd}),


ftueScore(o)?h('p','ft-text ft-score',{text:ftueScore(o)}):null,
press(h('button','ft-go ft-go--pro ft-go--pm',{type:'button'},[h('b',null,{text:'PLAY A '+pmOv+'-OVER MATCH'}),h('small',null,{text:'FREE'})]),once(o.onPractice)),
h('div','ft-row',null,small)
])
]));
return el;
}
if(o.onRetry||o.onAgain||pmHero||pmEnd)el.classList.add('has-again');

var need=typeof o.need==='number'?o.need:null;

var head=pmEnd?String(o.head||'FULL TIME.'):ftueHeadOf(o),said= !pmEnd&&E.ftueSaid===head;
E.ftueSaid=null;
if(said)head=null;

var sub=pmEnd?(o.line||null):o.six?null:o.won?'Turn LOFT on for a six.':'Turn LOFT on next time for the big one.';


function choice(cls,title,fn,ic,line){
return press(h('button','ft-choice '+cls,{type:'button'},[ic?h('span','ft-ic',{html:ic}):null,h('span','ft-ch-t',null,[h('b',null,{text:title}),line?h('small',null,{text:line}):null])]),once(fn));
}
var MGR_LINE='You pick the team and the tactics. Play the matches, or manage from the\u00a0dugout.';
var BOLT='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 2L5 13.5h6l-1.5 8.5L19 10h-6z" fill="currentColor"/></svg>';
var CLIP='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.2" y="3.6" width="15.6" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="2.2"/><rect x="8.4" y="1.8" width="7.2" height="3.8" rx="1.2" fill="currentColor"/><path d="M8 10.5l2.2 2.2L14.6 8M8 17h8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';



var proGold=function(){return press(h('button','ft-go ft-go--pro',{type:'button'},[h('b',null,{text:'PRO CAREER'}),h('small',null,{text:pmEnd&&o.tickets&&tixN>0?'YOU START WITH '+proSmall:pmEnd?'NOW IT COUNTS'+(o.tickets?' · '+proSmall:''):proSmall})]),once(o.onPro));};
var proSide=function(){return press(h('button','ft-go ft-again ft-again--pro',{type:'button'},[h('b',null,{text:'PRO CAREER'}),h('small',null,{text:proSmall})]),once(o.onPro));};
var retryB=o.onRetry?press(h('button','ft-go ft-again',{type:'button'},[h('b',null,{text:'BAT AGAIN'}),h('small',null,{text:'SAME CHASE · '+(o.target||12)+' TO WIN'})]),once(o.onRetry)):null;
var go,again,proInMore=false;
if(pmEnd){
go=proGold();
again=typeof o.onAgain==='function'?press(h('button','ft-go ft-again ft-again--new',{type:'button'},[h('b',null,{text:'PLAY IT AGAIN'}),h('small',null,{text:pmSmall})]),once(o.onAgain)):null;
}else if(pmHero){
go=press(h('button','ft-go ft-go--pro ft-go--pm',{type:'button'},[h('b',null,{text:'PRACTICE MATCH'}),h('small',null,{text:pmSmall})]),once(o.onPractice));
again=retryB||proSide();
proInMore= !!retryB;
}else{
go=proGold();
again=retryB||(o.onAgain?press(h('button','ft-go ft-again ft-again--new',{type:'button'},[h('b',null,{text:'PLAY AGAIN'}),h('small',null,{text:'ANOTHER CHASE'})]),once(o.onAgain)):null);
}
if(again)go=h('div','ft-pair',null,[go,again]);


var adv=null;
if(!pmEnd&&typeof o.onAdvanced==='function'){
adv=press(h('button','ft-adv',{type:'button'},[h('span',null,{text:'Want more control? '}),h('b',null,{text:'Try AIM batting'})]),function(){
if(done|| !adv||adv.disabled)return;
var ok=false;
try{ok=o.onAdvanced()!==false;}catch(e){report(e,'ftue.adv');}
if(!ok)return;
sfx('ui_confirm',{volume:0.6});
adv.disabled=true;
adv.classList.add('is-on');
adv.innerHTML='';
append(adv,[h('b',null,{text:'AIM is on.'}),h('span',null,{text:' Change it any time in Settings, under Controls.'})]);
});
}
var STAR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" fill="currentColor"/></svg>';
var more=h('div','ft-more',{id:'tc-ft-more'},[

proInMore?choice('ft-choice--pro','PRO CAREER',o.onPro,STAR):null,
choice('ft-choice--quick','PLAY NOW',o.onQuick,BOLT),

o.onManager?choice('ft-choice--mgr','MANAGER CAREER',o.onManager,CLIP,MGR_LINE):null
]);
more.hidden=true;
var moreB=press(h('button','ft-skip ft-more-b',{type:'button',text:'OTHER MODES','aria-expanded':'false','aria-controls':'tc-ft-more'}),function(){
if(done|| !more.hidden)return;
sfx('ui_tap',{volume:0.6});
more.hidden=false;
moreB.hidden=true;
moreB.setAttribute('aria-expanded','true');
el.classList.add('is-more');
});
append(el,h('div','ft-card',null,[
h('div','ft-kick',null,h('span',null,{text:pmEnd?'PRACTICE MATCH':'WHAT NEXT?'})),
h('div','ft-body',null,[
head?h('b','ft-title',{text:head}):null,
!pmEnd&&ftueScore(o)?h('p','ft-text ft-score',{text:ftueScore(o)}):null,
sub?h('p','ft-text',{text:sub}):null,
go,
more,


h('div','ft-row'+(adv?' has-adv':''),null,[moreB,press(h('button','ft-skip',{type:'button',text:'MAYBE LATER'}),once(o.onLater)),adv])
])
]));
return el;
};



B.clearAll=function(){
B.drsClear();
B.toss(null);
['intro','pship','rr','cap','capBtn','simStop'].forEach(function(k){leave(k,0);});
B.photo(null);
['clipOffer','clipRec'].forEach(function(k){leave(k,0);});
B.clipReady(null);
for(var k in S.timers)if(hasOwn.call(S.timers,k))clearTimeout(S.timers[k]);
};

B.debug=function(){
var on=[];
['offer','banner','panels','uc','snicko','verdict','toss','tossStamp','intro','pship','rr','cap','capBtn','simStop'].forEach(function(k){if(E[k]&&E[k].parentNode)on.push(k);});
return{on:on};
};



B.layer=layer;
TC.Broadcast=B;
})(window.TC=window.TC||{});






















(function(TC){
'use strict';
function nav(){return window.navigator||{};}
function blobToBase64(blob){
return new Promise(function(res,rej){
try{
var fr=new FileReader();
fr.onload=function(){var s=String(fr.result||''),i=s.indexOf(',');res(i>=0?s.slice(i+1):s);};
fr.onerror=function(){rej(fr.error||new Error('read'));};
fr.readAsDataURL(blob);
}catch(e){rej(e);}
});
}
function download(blob,name){
try{
var url=URL.createObjectURL(blob),a=document.createElement('a');
a.href=url;a.download=name;a.rel='noopener';a.style.display='none';
document.body.appendChild(a);
a.click();
setTimeout(function(){try{document.body.removeChild(a);URL.revokeObjectURL(url);}catch(e){}},4000);
return'downloaded';
}catch(e){return'failed';}
}
function nativeShare(){var N=TC.Native;return N&&typeof N.shareFile==='function'&&N.canShareFile?N:null;}
var PLAY='https://play.google.com/store/apps/details?id=com.creasetocap.game&referrer=utm_source%3Dshare%26utm_medium%3D';

var CODE_OK= /^[2-9ACDEFHJKMPQRTXY]{8}$/,CODE_IN= /\bcode[^A-Za-z0-9]{0,3}([2-9ACDEFHJKMPQRTXY]{4})-?([2-9ACDEFHJKMPQRTXY]{4})(?![A-Za-z0-9])/;
var Share={
link:function(kind,code){
var c=String(code==null?'':code).toUpperCase().replace(/[^0-9A-Z]/g,'');
var k=String(kind||'share').toLowerCase().replace(/[^a-z0-9_]/g,'')||'share';

return PLAY+k+'%26utm_campaign%3D'+k+(CODE_OK.test(c)?'%26tc%3D'+c:'');
},


codeOf:function(text){var m=CODE_IN.exec(String(text==null?'':text));return m?m[1]+m[2]:'';},

withLink:function(text,kind){
var t=String(text==null?'':text);
if(t.indexOf('play.google.com/store/apps/details')>=0)return t;
return(t?t.replace(/\s+$/,'')+'\n':'')+Share.link(kind,Share.codeOf(t));
},
canShareFiles:function(){
if(nativeShare())return true;
try{var f=new File([new Blob(['x'])],'x.txt',{type:'text/plain'});return!!(nav().canShare&&nav().canShare({files:[f]}));}catch(e){return false;}
},
file:function(blob,name,mime,text){
name=String(name||'tonk.bin');
mime=mime||blob.type||'application/octet-stream';
var N=nativeShare();
if(N){
return blobToBase64(blob).then(function(b64){return N.shareFile(b64,mime,name,text||'')?'native':download(blob,name);},function(){return download(blob,name);});
}
var file=null;
try{file=new File([blob],name,{type:mime});}catch(e){file=null;}
if(file&&nav().canShare&&nav().share){
var ok=false;
try{ok=nav().canShare({files:[file]});}catch(e2){ok=false;}
if(ok){
return nav().share({files:[file],title:'Matchday Cricket',text:text||''}).then(function(){return'shared';},function(err){
return err&&err.name==='AbortError'?'cancelled':download(blob,name);
});
}
}
return Promise.resolve(download(blob,name));
},
text:function(str,name){return Share.file(new Blob([String(str)],{type:'text/plain'}),name||'tonk.txt','text/plain');},

message:function(text,title,kind){var N=TC.Native;return N&&typeof N.share==='function'?N.share({text:Share.withLink(text,kind||'share'),title:title}):Promise.resolve('failed');}
};
TC.Share=Share;

var KEY='tonk.errlog.v1',MAX=80;
var log=null,saveT=0,seen={};
function load(){
if(log)return log;
try{var v=JSON.parse(window.localStorage.getItem(KEY)||'[]');log=Array.isArray(v)?v.slice(-MAX):[];}catch(e){log=[];}
return log;
}
function save(){
saveT=0;
try{window.localStorage.setItem(KEY,JSON.stringify(load().slice(-MAX)));}catch(e){}
}
TC.ErrorLog={
add:function(msg,where){
msg=String(msg||'').slice(0,300);
if(!msg)return;

try{if(TC.BugReport&&TC.BugReport.onError)TC.BugReport.onError(msg,where||'');}catch(eB){}
var L=load(),k=(where||'')+'|'+msg;

if(seen[k]&&L.length&&L[L.length-1].m===msg){L[L.length-1].n=(L[L.length-1].n||1)+1;}
else{
var st=null;
try{st=TC.Game&&TC.Game.getState?TC.Game.getState():null;}catch(e){st=null;}
L.push({t:new Date().toISOString(),m:msg,w:where||'',v:TC.VERSION||null,s:st});
if(L.length>MAX)L.splice(0,L.length-MAX);
}
seen[k]=true;
if(!saveT)saveT=setTimeout(save,1500);
},
list:function(){return load().slice();},
clear:function(){log=[];seen={};try{window.localStorage.removeItem(KEY);}catch(e){}return true;},
report:function(){
var L=load(),lines=[],d=null;
try{d=TC.Main&&TC.Main.adaptiveState?TC.Main.adaptiveState():null;}catch(e){d=null;}
lines.push('Matchday Cricket error log');
lines.push('Version: '+(TC.VERSION||'?')+(TC.Native&&TC.Native.appVersion?' (app '+TC.Native.appVersion+')':''));
lines.push('Device: '+(nav().userAgent||'?'));
lines.push('Screen: '+(window.screen?window.screen.width+'x'+window.screen.height:'?')+' @'+(window.devicePixelRatio||1));
if(d)lines.push('Tier: '+(d.tier||'?')+' · quality '+(d.qualityId||'?')+' · ratio '+d.pixelRatio+(d.device&&d.device.gpu?' · GPU '+d.device.gpu:''));
lines.push('Exported: '+new Date().toISOString());
lines.push('Errors: '+L.length);
lines.push('');
L.forEach(function(e){lines.push(e.t+'  ['+(e.w||'-')+(e.s?' / '+e.s:'')+']'+(e.n>1?' ×'+e.n:'')+'  '+e.m);});
if(!L.length)lines.push('(nothing logged: the game has behaved itself)');
return lines.join('\n');
}
};
})(window.TC=window.TC||{});










(function(TC){
'use strict';
var TYPES=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'];
function pickMime(){
var MR=window.MediaRecorder;
if(!MR||typeof MR.isTypeSupported!=='function')return'';
for(var i=0;i<TYPES.length;i++){try{if(MR.isTypeSupported(TYPES[i]))return TYPES[i];}catch(e){}}
return'';
}
function cover(g,src,tw,th){
var sw=src.width,sh=src.height;
if(!(sw>0&&sh>0))return;
var s=Math.max(tw/sw,th/sh),dw=sw*s,dh=sh*s;
g.drawImage(src,(tw-dw)/2,(th-dh)/2,dw,dh);
}
var Clip={
supported:function(){
try{return!!(window.MediaRecorder&&HTMLCanvasElement.prototype.captureStream&&pickMime()&&TC.Main&&TC.Main.setPostRender);}catch(e){return false;}
},
start:function(o){
o=o||{};
if(!Clip.supported())return null;
var W=o.width||720,H=o.height||1280,cv=document.createElement('canvas');
cv.width=W;cv.height=H;
var g=cv.getContext('2d',{alpha:false});
var stream,rec,mime=pickMime(),chunks=[],t0=(window.performance||Date).now(),stopped=false;
try{
stream=cv.captureStream(o.fps||30);
if(o.audio&&o.audio.getAudioTracks)o.audio.getAudioTracks().forEach(function(t){try{stream.addTrack(t);}catch(e){}});
rec=new window.MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:o.bitrate||2400000,audioBitsPerSecond:96000});
}catch(e){return null;}
rec.ondataavailable=function(ev){if(ev.data&&ev.data.size)chunks.push(ev.data);};
g.fillStyle='#0B1733';
g.fillRect(0,0,W,H);
var src0=TC.Main.canvas?TC.Main.canvas():null;
TC.Main.setPostRender(function(src){
if(stopped)return;
cover(g,src,W,H);
if(o.draw){try{o.draw(g,W,H,(window.performance||Date).now()-t0);}catch(e){}}
});
if(src0){cover(g,src0,W,H);}
try{rec.start(250);}catch(e2){TC.Main.setPostRender(null);return null;}
function finish(keep){
return new Promise(function(res){
if(stopped){res(null);return;}
stopped=true;
TC.Main.setPostRender(null);
rec.onstop=function(){
try{stream.getVideoTracks().forEach(function(t){t.stop();});}catch(e){}
if(!keep){res(null);return;}
var type=mime.split(';')[0],blob=new Blob(chunks,{type:type});
res({blob:blob,mime:type,ext: /mp4/.test(type)?'mp4':'webm',url:URL.createObjectURL(blob),w:W,h:H,
ms:(window.performance||Date).now()-t0});
};
try{rec.stop();}catch(e){res(null);}
});
}
return{stop:function(){return finish(true);},cancel:function(){return finish(false);},canvas:cv};
},
still:function(o){
o=o||{};
var src=TC.Main&&TC.Main.capture?TC.Main.capture({}):null;
if(!src)return null;
var W=o.width||720,H=o.height||1280,cv=document.createElement('canvas');
cv.width=W;cv.height=H;
var g=cv.getContext('2d');
cover(g,src.canvas,W,H);
if(o.draw){try{o.draw(g,W,H,0);}catch(e){}}
return cv;
}
};
TC.Clip=Clip;
})(window.TC=window.TC||{});
