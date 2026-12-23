






























(function(TC){
'use strict';
var CU={};
var E={};
var S={field:null,sel:null,call:null};
var hasOwn=Object.prototype.hasOwnProperty;


function isNum(v){return typeof v==='number'&&isFinite(v);}
function upper(s){return s===null||s===undefined?'':String(s).toUpperCase();}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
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
function sfx(name,opts){try{if(TC.Audio&&TC.Audio.play)TC.Audio.play(name,opts);}catch(e){}}
function reduced(){try{return document.documentElement.classList.contains('tc-rm');}catch(e){return false;}}
function report(e,where){
try{if(TC.Game&&TC.Game.reportError)TC.Game.reportError(e,'cap.'+where);else if(window.console)console.error(e);}catch(x){}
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
try{if(TC.Broadcast&&typeof TC.Broadcast.layer==='function'){var L=TC.Broadcast.layer();if(L)return L;}}catch(e){}
var ui=document.getElementById('ui-root')||document.body,el=null;
for(var k=ui.firstElementChild;k;k=k.nextElementSibling)if(k.classList.contains('tc-bc'))el=k;
if(el)return el;
el=h('div','tc-bc',{'aria-live':'polite'});
var screens=ui.querySelector?ui.querySelector('.tc-screens'):null;
if(screens&&screens.parentNode===ui)ui.insertBefore(el,screens);else ui.appendChild(el);
return el;
}
function leave(name,ms){
var el=E[name];
if(!el)return;
E[name]=null;
if(reduced()|| !ms){removeEl(el);return;}
el.classList.add('is-leaving');
setTimeout(function(){removeEl(el);},ms);
}
var ARMBAND='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7.5h16v9H4z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>'+
'<path d="M9.4 10.2a2.6 2.6 0 1 0 0 3.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';


var COIN_H='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.6" fill="#F2C230" stroke="#0E1210" stroke-width="1.5"/>'+
'<circle cx="12" cy="13.2" r="4.7" fill="#FFE7A6" stroke="#0E1210" stroke-width="1.1"/>'+
'<path d="M7.3 12.1a4.7 4.7 0 0 1 9.4 0z" fill="#B9841D" stroke="#0E1210" stroke-width="1.1" stroke-linejoin="round"/>'+
'<path d="M6.2 12.3h11.6" stroke="#0E1210" stroke-width="1.7" stroke-linecap="round"/>'+
'<path d="M9.9 14.1h1.3M12.8 14.1h1.3M10.9 16.3h2.2" stroke="#0E1210" stroke-width="1.05" stroke-linecap="round"/></svg>';
var COIN_T='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.6" fill="#F2C230" stroke="#0E1210" stroke-width="1.5"/>'+
'<g transform="rotate(-30 11 12)"><rect x="10.4" y="4.6" width="1.4" height="4.6" fill="#0E1210"/>'+
'<rect x="9.2" y="8.8" width="3.8" height="9.2" rx="1.3" fill="#FFE7A6" stroke="#0E1210" stroke-width="1.1"/></g>'+
'<circle cx="15.9" cy="15.6" r="2.2" fill="#C98E1F" stroke="#0E1210" stroke-width="1.05"/></svg>';
function clockEl(seconds){
if(!isNum(seconds)||seconds<=0)return null;
var bar=h('i','cc-clock-bar');
bar.style.animationDuration=seconds+'s';
return h('i','cc-clock',{'aria-hidden':'true'},bar);
}


CU.call=function(o){
if(!o){if(E.call)leave('call',180);S.call=null;return null;}
if(E.call)removeEl(E.call);
var isList=!!(o.kind==='bowler'&&o.listMode&&Array.isArray(o.bowlers)&&o.bowlers.length);
var el=E.call=h('div','bc-cap cap-call is-'+(o.kind||'call')+(isList?' is-list':''),{role:'dialog','aria-modal':isList?'true':'false','aria-label':String(o.kicker||"Captain's call"),'data-noskip':''});
var st=S.call={done:false,held:false,o:o};
var hold=function(){
if(st.held||st.done)return;
st.held=true;
el.classList.add('is-held');
try{if(typeof o.onTouch==='function')o.onTouch();}catch(e){report(e,'call.touch');}
};
var pick=function(id,how){
if(st.done)return;
st.done=true;
el.classList.add('is-picked');
sfx('ui_confirm',{volume:0.6});
try{if(typeof o.onPick==='function')o.onPick(id,how||'tap');}catch(e){report(e,'call.pick');}
};
if(isList){
var head=h('div','rc-bwl-head',null,[
h('div','rc-bwl-hl',null,[
h('span','rc-bwl-k',{text:upper(o.kicker||(o.first?'OPENING OVER':'OVER '+(o.overNo||1)))}),
h('h3',null,{text:'SELECT NEXT BOWLER'})
]),
o.maxOvers?h('span','rc-bwl-cap',{text:'MAX '+o.maxOvers+' OV / BOWLER'}):null
]);
var cols=h('div','rc-bwl-cols',null,[
h('span',null,{text:'BOWLER'}),
h('span',null,{text:'STYLE'}),
h('span',null,{text:'O-M-R-W'}),
h('span',null,{text:'ECON'}),
h('span',null,{text:'OVERS LEFT'})
]);
var listEl=h('div','rc-bwl-list');
o.bowlers.forEach(function(b){
var cls='rc-bwl-row'+(b.canBowl?'':' is-off')+(b.isPrev?' is-prev':'')+(b.isCur?' is-cur':'');
var badgeCls='rc-bwl-left'+(!b.isTest&&b.oversLeft===0?' is-zero':(!b.isTest&&b.oversLeft===1?' is-last':''));
var leftTxt=b.isTest?'UNLIMITED':(b.canBowl?b.leftLabel:(b.reason==='QUOTA DONE'?'0 LEFT':(b.reason?b.reason+' · ':'')+b.leftLabel));
var nameKids=[h('b',null,{text:upper(b.name)})];
if(b.isCur)nameKids.push(h('em','rc-bwl-tag',{text:'NOW'}));
if(b.you)nameKids.push(h('em','rc-bwl-tag rc-bwl-tag--you',{text:'YOU'}));
var row=h('button',cls,{type:'button','data-fid':'cap-alt-'+b.idx,disabled:!b.canBowl},[
h('span','rc-bwl-c-name',null,nameKids),
h('span','rc-bwl-c-type',{text:upper(b.type||'MEDIUM')}),
h('span','rc-bwl-c-fig num',{text:String(b.fig||'0.0-0-0-0')}),
h('span','rc-bwl-c-econ num',{text:String(b.econ||'-')}),
h('span',badgeCls,{text:leftTxt})
]);
row.addEventListener('click',function(ev){
ev.stopPropagation();
if(!b.canBowl||st.done)return;
pick(b.idx,'list');
});
listEl.appendChild(row);
});
var autoBtn=h('button','rc-bwl-auto',{type:'button','data-fid':'cap-auto',text:'AUTO PICK'});
autoBtn.addEventListener('click',function(ev){
ev.stopPropagation();
if(st.done)return;
pick('auto','auto');
});
var card=h('div','rc-bwl-card',null,[head,cols,listEl,h('div','rc-bwl-foot',null,[autoBtn])]);
el.addEventListener('pointerdown',function(ev){ev.stopPropagation();hold();});
el.appendChild(card);
layer().appendChild(el);
sfx('captain_call',{volume:0.5});
return el;
}

el.addEventListener('pointerdown',hold,true);
var btns=h('div','cc-btns');
(o.options||[]).forEach(function(op){
var b=h('button','cc-btn'+(op.primary?' is-primary':''),{type:'button','data-fid':'cap-'+op.id},[h('b',null,{text:upper(op.label)}),op.sub?h('small',null,{text:upper(op.sub)}):null]);
press(b,function(){pick(op.id,'tap');});
btns.appendChild(b);
});
var more=null;
if(o.more&&o.more.rows&&o.more.rows.length){
var rows=h('div','cc-alts',{role:'group','aria-label':'Alternatives'});
o.more.rows.slice(0,3).forEach(function(r){
var row=h('button','cc-alt'+(r.you?' is-you':''),{type:'button','data-fid':'cap-alt-'+r.id},[
h('span','cc-alt-t',null,[h('b',null,{text:upper(r.label)}),r.sub?h('small','num',{text:upper(r.sub)}):null]),
r.word?h('em','cc-word',{text:upper(r.word)}):null]);
press(row,function(){pick(r.id,'more');});
rows.appendChild(row);
});
var mb=h('button','cc-btn cc-more',{type:'button','data-fid':'cap-change'},h('b',null,{text:upper(o.more.label||'CHANGE')}));
press(mb,function(){
if(st.done)return;
hold();
el.classList.add('is-more');
sfx('ui_tap',{volume:0.55});
});
btns.appendChild(mb);
more=rows;
}
var who=h('div','cc-who',null,[
h('b','cc-title',{text:upper(o.title||'').replace(/ · /g,'\u00a0· ')}),
o.sub||o.word?h('small','cc-sub',null,[o.sub?h('span','num',{text:upper(o.sub)}):null,o.word?h('em','cc-word',{text:upper(o.word)}):null]):null,
o.line?h('p','cc-line',{text:String(o.line)}):null
]);
append(el,[
h('div','cc-kick',null,h('span',null,{html:ARMBAND+'<b></b>'})),
h('div','cc-card',null,[clockEl(o.seconds),h('div','cc-main',null,[who,btns]),more])
]);
el.querySelector('.cc-kick b').textContent=upper(o.kicker||"CAPTAIN'S CALL");
layer().appendChild(el);
sfx('captain_call',{volume:0.5});
return el;
};
CU.callOn=function(){return!!(E.call&&E.call.parentNode&& !E.call.classList.contains('is-leaving'));};

CU.callPress=function(id){
var el=E.call;
if(!el)return false;
var b=el.querySelector(id==='more'?'[data-fid="cap-change"]':'[data-fid="cap-'+id+'"],[data-fid="cap-alt-'+id+'"]');
if(!b)return false;
b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,button:0}));
return true;
};





function fieldSvg(m,o){
o=o||{};
var sel=S.sel,fs=sel?m.fielders.filter(function(f){return f.id===sel;})[0]:null;
return TC.FieldPlot.svg(m,{sel:fs?sel:null,spots:fs?fs.spots:[],px:o.px,compact: !!o.compact,halo: !!o.halo,cls:'cf-svg',
aria:o.compact?'The field':'The field from above: '+m.fielders.map(function(f){return TC.FieldPlot.short(f);}).join(', '),
manCls:function(f){return f.spots.length||f.moved||S.plain?'is-live':'is-still';}});
}




CU.fieldMap=function(m,opts){
var sel=S.sel,was=S.plain;
S.sel=null;S.plain=true;
try{return fieldSvg(m,opts);}finally{S.sel=sel;S.plain=was;}
};

function fieldTap(ev){
var m=S.field&&S.field.m,H=S.field&&S.field.H,svg=E.field&&E.field.querySelector('.cf-svg');
if(!m|| !svg)return;

var x,y,ctm=svg.getScreenCTM?svg.getScreenCTM():null,L=svg._fp;
if(ctm&&svg.createSVGPoint){var pt=svg.createSVGPoint();pt.x=ev.clientX;pt.y=ev.clientY;pt=pt.matrixTransform(ctm.inverse());x=pt.x;y=pt.y;}
else{var r=svg.getBoundingClientRect(),vb=svg.viewBox.baseVal,sc=vb.width/Math.max(1,r.width);x=vb.x+(ev.clientX-r.left)*sc;y=vb.y+(ev.clientY-r.top)*sc;}
var inBox=function(k){var bx=k&&k.label&&k.label.box;return!!bx&&x>=bx.x-2&&x<=bx.x+bx.w+2&&y>=bx.y-2&&y<=bx.y+bx.h+2;};
var best=null,bd=1e9;
if(S.sel){
var fs=m.fielders.filter(function(f){return f.id===S.sel;})[0];
(L?L.spots:[]).forEach(function(k){if(inBox(k)){best={spot:k.s};bd=0;}});
if(!best)(fs?fs.spots:[]).forEach(function(s){var d=Math.pow(s._sx-x,2)+Math.pow(s._sy-y,2);if(d<bd){bd=d;best={spot:s};}});
if(best&&bd>16*16)best=null;
}
if(!best){
bd=1e9;
(L?L.men:[]).forEach(function(k){if(inBox(k)){best={man:k.f};bd=0;}});
if(!best)m.fielders.forEach(function(f){var d=Math.pow(f._sx-x,2)+Math.pow(f._sy-y,2);if(d<bd){bd=d;best={man:f};}});
if(best&&bd>15*15)best=null;
}
if(!best){if(S.sel){S.sel=null;paintField();}return;}
if(best.spot){
var s=best.spot;
if(!s.ok){caption(s.why||'Not allowed now.',true);sfx('ui_back',{volume:0.5});return;}
S.sel=null;
sfx('ui_confirm',{volume:0.55});
try{if(H&&H.onMove)H.onMove(s.id);}catch(e){report(e,'field.move');}
return;
}
var f=best.man;
if(f.moved){
S.sel=f.from||null;
sfx('ui_tap',{volume:0.5});
try{if(H&&H.onUndo)H.onUndo(f.id);}catch(e2){report(e2,'field.undo');}
return;
}

var wG= !!(TC.Pron&&TC.Pron.womenGame&&TC.Pron.womenGame());
if(m.hand){caption('Your own field is on. SET FIELD moves anyone. AUTO hands it back.',true);sfx('ui_back',{volume:0.5});return;}
if(!m.canMove){caption(wG?'Two quick moves here. SET FIELD moves any fielder, anywhere.':'Two quick moves here. SET FIELD moves anyone, anywhere.',true);sfx('ui_back',{volume:0.5});return;}
if(!f.spots.length){S.sel=f.id;paintField();caption(f.label+(wG?' stays where she is: nowhere better for her.':' stays where he is: nowhere better for him.'),true);return;}
S.sel=S.sel===f.id?null:f.id;
sfx('ui_tap',{volume:0.5});
paintField();
}
function caption(text,warn){
var c=E.field&&E.field.querySelector('.cf-cap');
if(!c)return;
c.textContent=text;
c.classList.toggle('is-warn',!!warn);
}
function defaultCaption(m){
var sel=S.sel?m.fielders.filter(function(f){return f.id===S.sel;})[0]:null;
if(sel)return sel.spots.length?sel.label+': PICK A SPOT':sel.label;
if(m.hand)return'YOUR OWN FIELD · SET FIELD TO CHANGE IT';
if(!m.canMove)return'TWO MOVES MADE · TAP ONE TO UNDO';
return m.moves.length?'ONE MORE MOVE · TAP A MAN':'TAP A MAN TO MOVE HIM';
}
var CALLS_LBL={all:'ALL',key:'KEY',none:'NONE'};
function paintField(){
var F=S.field,el=E.field;
if(!F|| !el)return;
var m=F.m,H=F.H||{};
var body=el.querySelector('.cf-body');
body.innerHTML='';


var seg=h('div','cf-presets');
if(H.onSet&&TC.SetFieldButton){
var sb=TC.SetFieldButton.make({field:m.fielders,bat:m.bat,name:m.name,own: !!m.hand,cls:'cf-set',attrs:{'data-fid':'field-set'}});
press(sb,function(){S.sel=null;sfx('ui_tap',{volume:0.55});try{H.onSet();}catch(e){report(e,'field.set');}});
seg.appendChild(sb);
}
var oval=h('div','cf-oval');
press(oval,fieldTap);
var cap=h('p','cf-cap',{'aria-live':'polite',text:defaultCaption(m)});
var foot=h('div','cf-foot');
var reset=h('button','cf-btn',{type:'button','data-fid':'field-reset'},h('b',null,{text:'RESET'}));
if(!m.moves.length)reset.setAttribute('aria-disabled','true');
press(reset,function(){if(!m.moves.length)return;S.sel=null;sfx('ui_tap',{volume:0.5});try{if(H.onReset)H.onReset();}catch(e){report(e,'field.reset');}});
var auto=h('button','cf-btn'+(m.auto?' is-on':''),{type:'button','data-fid':'field-auto'},h('b',null,{text:'AUTO'}));
press(auto,function(){S.sel=null;sfx('ui_tap',{volume:0.5});try{if(H.onAuto)H.onAuto();}catch(e){report(e,'field.auto');}});
var calls=h('button','cf-btn cf-calls',{type:'button','data-fid':'field-calls','aria-label':'Captain\'s calls: '+(CALLS_LBL[H.calls]||'KEY')+'. Tap to change.'},
[h('small',null,{text:'CALLS'}),h('b',null,{text:CALLS_LBL[H.calls]||'KEY'})]);
press(calls,function(){sfx('ui_tap',{volume:0.5});try{if(H.onCalls)H.onCalls();}catch(e){report(e,'field.calls');}});
var done=h('button','cf-btn cf-done',{type:'button','data-fid':'field-done','data-primary':''},h('b',null,{text:'DONE'}));
press(done,function(){sfx('ui_confirm',{volume:0.55});try{if(H.onDone)H.onDone();}catch(e){report(e,'field.done');}});
append(foot,[reset,auto,calls,done]);
append(body,[seg,oval,cap,foot]);
oval.appendChild(fieldSvg(m,{px:oval.clientWidth||null}));
var head=el.querySelector('.cf-pp');
head.textContent=m.ppLabel?m.ppLabel+' · '+m.maxOut+' OUT':m.format==='TEST'?'TEST':m.maxOut?m.maxOut+' OUTSIDE THE RING':'';
head.hidden= !head.textContent;
}
CU.field=function(m,H){
if(!m){S.field=null;S.sel=null;if(E.field)leave('field',180);return null;}
var fresh= !E.field|| !E.field.parentNode;
if(S.sel&& !m.fielders.some(function(f){return f.id===S.sel&&f.spots.length;}))S.sel=null;
S.field={m:m,H:H||{}};
if(fresh){

var sheet=h('div','cf-sheet',null,[
h('div','cc-kick',null,h('span',null,{html:ARMBAND+'<b>THE FIELD</b>'})),
h('div','cf-card',null,[h('div','cf-head',null,[h('b','cf-title',{text:'SET THE FIELD'}),h('span','cf-pp num')]),h('div','cf-body')])
]);
var el=E.field=h('div','bc-cap cap-field',{role:'dialog','aria-label':'Set the field','data-noskip':''},sheet);
el.addEventListener('pointerdown',function(ev){
ev.stopPropagation();
if(ev.target!==el)return;
var H2=S.field&&S.field.H;
try{if(H2&&H2.onDone)H2.onDone();}catch(e){report(e,'field.dim');}
});
layer().appendChild(el);
}
paintField();
return E.field;
};
CU.fieldOn=function(){return!!(E.field&&E.field.parentNode&& !E.field.classList.contains('is-leaving'));};

CU.fieldPick=function(id,spot){
var F=S.field;
if(!F)return false;
var f=F.m.fielders.filter(function(x){return x.id===id;})[0];
if(!f)return false;
S.sel=f.id;
paintField();
if(spot){var s=f.spots.filter(function(x){return x.id===spot;})[0];if(!s|| !s.ok)return false;S.sel=null;if(F.H.onMove)F.H.onMove(spot);}
return true;
};


CU.toss=function(o){
if(!o){leave('toss',220);leave('tossStamp',0);leave('tossTop',160);return null;}
var lay=layer();
if(o.phase==='land'){
leave('tossTop',120);
if(E.tossStamp)removeEl(E.tossStamp);


var won=o.won!==undefined? !!o.won:o.coin===o.call;
var verdict=o.verdict||(won?'YOU WON THE TOSS':'THEY WON THE TOSS');
E.tossStamp=h('div','tc-toss ct-stamp ct-verdict '+(won?'is-won':'is-lost'),{role:'status','aria-live':'polite'},h('span','ct-v-in',null,[
h('b','ct-v-head',{text:upper(verdict)}),
h('span','ct-v-sub',null,["It's ",h('em',null,{text:upper(o.coin)}),'. '+(o.who||'You')+' called ',h('em',null,{text:upper(o.call)}),'.'])]));
lay.appendChild(E.tossStamp);
sfx(won?'ui_confirm':'ui_tap',{volume:0.5});
return E.tossStamp;
}
if(o.phase==='flip'){
leave('toss',160);
if(E.tossTop)removeEl(E.tossTop);
E.tossTop=h('div','tc-toss ct-top',null,h('span',null,null,[h('small',null,{text:'THE TOSS'}),h('b',null,{text:(o.human?'YOU CALL ':upper(o.captain||'HE')+' CALLS ')+upper(o.call||'')})]));
lay.appendChild(E.tossTop);
return E.tossTop;
}
leave('tossTop',120);
leave('tossStamp',0);
if(E.toss)removeEl(E.toss);
var el=E.toss=h('div','tc-toss cap-toss is-'+o.phase+(o.human?' is-human':'')+(o.mine?' is-mine':''),{role:'dialog','aria-label':'The toss','data-noskip':''});
var kids=[];
if(o.phase==='call'){
kids.push(h('div','ct-kick',null,h('span',null,{text:'THE TOSS'})));
if(o.human){
var done=false;
var pick=function(c){
if(done)return;
done=true;
el.classList.add('is-picked');
sfx('ui_confirm',{volume:0.7});
try{if(typeof o.onCall==='function')o.onCall(c);}catch(e){report(e,'toss.call');}
};
kids.push(h('div','ct-card',null,[clockEl(o.seconds),h('b','ct-title',{text:'CALL IT, CAPTAIN'}),
h('div','ct-btns',null,[
press(h('button','ct-btn',{type:'button','data-fid':'toss-heads'},[h('span','ct-coin is-face',{html:COIN_H}),h('b',null,{text:'HEADS'})]),function(){pick('heads');}),
press(h('button','ct-btn',{type:'button','data-fid':'toss-tails'},[h('span','ct-coin is-face',{html:COIN_T}),h('b',null,{text:'TAILS'})]),function(){pick('tails');})
])]));
}else{
kids.push(h('div','ct-card',null,[h('b','ct-title',{text:upper(o.captain||'THE CAPTAIN')+' CALLS'}),h('span','ct-call',{text:upper(o.call||'')})]));
}
}else if(o.phase==='choose'){
var chosen=false;
var choose=function(c){
if(chosen)return;
chosen=true;
el.classList.add('is-picked');
sfx('ui_confirm',{volume:0.7});
try{if(typeof o.onChoose==='function')o.onChoose(c);}catch(e){report(e,'toss.choose');}
};
el.addEventListener('pointerdown',function(){if(!el.classList.contains('is-held')){el.classList.add('is-held');try{if(typeof o.onTouch==='function')o.onTouch();}catch(e){report(e,'toss.touch');}}},true);
var opt=function(id,lbl){
var rec=o.rec===id;
return press(h('button','ct-btn ct-choice'+(rec?' is-rec':''),{type:'button','data-fid':'toss-'+id},[h('b',null,{text:lbl}),rec&&o.tag?h('small',null,{text:upper(o.tag)}):null]),function(){choose(id);});
};
kids.push(h('div','ct-kick is-won',null,h('span',null,{text:'YOU WON THE TOSS'})));
kids.push(h('div','ct-card',null,[clockEl(o.seconds),o.line?h('p','ct-line',{text:String(o.line)}):null,
h('div','ct-btns',null,[opt('bat','BAT'),opt('bowl','BOWL')])]));
}else{

kids.push(h('div','ct-kick'+(o.verdict?(o.mine?' is-won':' is-lost'):o.mine?' is-won':''),null,h('span',null,{text:upper(o.verdict||'THE TOSS')})));
kids.push(h('div','ct-card is-result',null,[h('b','ct-title',{text:upper(o.title||o.text||'')}),o.line?h('p','ct-line ct-then',{text:String(o.line)}):null,
o.quip?h('p','ct-line ct-quip',{text:String(o.quip)}):null,

o.ump?h('p','ct-line ct-ump',{text:String(o.ump)}):null,

o.home?h('p','ct-line ct-ump ct-home',{text:String(o.home)}):null].concat(

Array.isArray(o.impact)?o.impact.map(function(t,k){return h('p','ct-line ct-ump ct-imp'+(k?' ct-imp2':''),{text:String(t)});}):[])));
}
append(el,kids);
lay.appendChild(el);
return el;
};
CU.tossOn=function(){return!!(E.toss&&E.toss.parentNode&& !E.toss.classList.contains('is-leaving'));};




function K(){return TC.ProUI&&TC.ProUI.kit?TC.ProUI.kit:null;}
var SLEEVE='<svg viewBox="0 0 120 120" aria-hidden="true" class="cm-arm cm-coinsvg">'+
'<g class="cm-band cm-coin"><circle class="cm-coin-rim" cx="60" cy="60" r="46"/><circle class="cm-coin-face" cx="60" cy="60" r="35"/>'+
'<path class="cm-coin-stumps" d="M47 44h4v34h-4zM58 44h4v34h-4zM69 44h4v34h-4z"/><path class="cm-coin-bails" d="M46 40h15v3H46zM59 40h15v3H59z"/></g></svg>';
CU.moment=function(m,p,onDone){
var k=K();
if(!m|| !k){if(onDone)onDone();return;}


var ask=m.kind==='offer',on=m.kind==='appointed'||ask;
var team=h('span','cm-team',null,[/^nat:/.test(m.team||'')&&k.flag?k.flag(String(m.team).split(':')[1],'pw-flag--sm'):null,h('span',null,{text:upper(m.teamName)})]);
var go=k.btn('btn-primary btn-block',[h('span',null,{text:'CONTINUE'}),k.icon('next')],function(){k.closeModal(true);},{fid:'capmo-ok'});
if(ask)go=k.btn('btn-primary btn-block',[h('span',null,{text:'ACCEPT'})],function(){CU.answer(p,m.key,true);},{fid:'capmo-yes'});
go.setAttribute('data-primary','');
var no=ask?k.btn('btn-secondary btn-block cm-no',[h('span',null,{text:'SAY NO'})],function(){CU.answer(p,m.key,false);},{fid:'capmo-no'}):null;
var box=h('div','cm-box cm-box--'+(on?'on':'off')+(ask?' cm-box--ask':''),null,[
h('div','cm-stage',{html:SLEEVE}),
h('small','cm-kick',{text:ask?'THE SELECTORS ASK':on?'THE SELECTORS HAVE DECIDED':m.kind==='stripped'?'THE SELECTORS HAVE DECIDED':'A CHANGE OF CAPTAIN'}),
h('b','cm-title',{text:ask?'CAPTAIN?':on?'CAPTAIN':m.kind==='stripped'?'RELIEVED':'A NEW CAPTAIN'}),
team,
h('p','cm-text',{text:m.text||''}),
h('div','cm-foot',null,[go,no,on&& !ask&&TC.ProUI.has&&TC.ProUI.has('captain')?k.btn('btn-secondary btn-sm',[k.icon('toss'),h('span',null,{text:'THE CAPTAIN\'S PLAN'})],function(){k.closeModal(true);k.open('captain',{});},{fid:'capmo-book'}):null])
]);
sfx(on?'ui_confirm':'ui_back');
k.openModal(box,{cls:'pui-modal-card--capmo cm-modal',label:'Captaincy',onClose:function(){if(onDone)onDone();}});
};


CU.answer=function(p,key,yes){
var k=K(),C=TC.ProCaptain;
if(!k|| !C)return;
k.act('onCaptainAnswer',[key,!!yes],function(){
if(!k.hasHandler('onCaptainAnswer')){try{if(yes)C.accept(p,key);else C.decline(p,key);}catch(e){report(e,'answer');}}
k.closeModal(true);
k.refresh();
});
};

CU.offerDebug=function(noCard){
var p=TC.ProFlow&&typeof TC.ProFlow.player==='function'?TC.ProFlow.player():null,C=TC.ProCaptain,k=K();
if(!p|| !C|| !k)return'SKIP: no career';
var c=C.ensure(p),sides=C.sidesNow(p),s=sides.filter(function(x){return x.key==='dom';})[0]||sides[0];
if(!s)return'SKIP: no side';
k.closeModal(true);
delete c.roles[s.key];delete c.offer;
var nm=TC.Pro.teamInfo(s.team,p).name;
var mo={id:'cap'+(++c.seq),kind:'offer',key:s.key,team:s.team,teamName:nm,season:p.season,seen:false,
text:nm+' want you as captain. Say yes and the toss, the team talk and the field are yours from the next match. Say no and you stay in the side as you are.'};
c.pending.push(mo);
c.offer={key:s.key,team:s.team,season:p.season,match:p.stats.matches,again:false,id:mo.id};
if(!noCard)CU.moment(mo,p);
return'offer: '+nm;
};


var STYLE_LINE={attacking:'Catchers in, declarations early, the follow-on enforced, bold reviews.',balanced:'The sensible captain. Reads the game, changes with it.',
defensive:'Men on the rope, big leads before declaring, careful with reviews.'};
var TOSS_LINE={bat:'Win it, bat. Every time.',bowl:'Win it, bowl. Every time.',auto:'Reads the pitch and the sky. Green and cloudy: bowl.'};
var CALLS_LINE={all:'Every bowling change, every next batter in, every thought of a declaration.',key:'Only the calls that matter: new spells, the death, a declaration, the follow-on.',
none:'AUTO-CAPTAIN: your plan makes every call. The field is still yours to set.'};

var WHEN_LINE={auto:'Your overs come when the plan needs them.',new:'First with the new ball, then when the plan needs you. Not in Tests.',
middle:'After the powerplay, before the death. Not in Tests.',
death:'Kept for the end. No bowler bowls two overs in a row, so in a T20 you start at the 14th over. If the innings ends early, you may bowl fewer. Not in Tests.'};
var VERDICT_CLS={SECURE:'is-in','UNDER PRESSURE':'is-warn','ON THE BRINK':'is-out','IN THE FRAME':'is-in','ONE TO WATCH':'is-warn'};
function recText(r){return'P'+r.m+' W'+r.w+' L'+r.l+(r.d?' D'+r.d:'')+(r.t?' T'+r.t:'');}
function gameCalls(){try{var s=TC.Game&&TC.Game.getSettings?TC.Game.getSettings():null;return s&& /^(all|key|none)$/.test(s.capCalls)?s.capCalls:null;}catch(e){return null;}}
function defineBook(){
var PUI=TC.ProUI,k=K();
if(!PUI|| !k||typeof PUI.define!=='function')return false;
var ui=function(){var st=k.state();st.ui=st.ui||{};return st.ui.capbook||(st.ui.capbook={open:{}});};
PUI.define('captain',function(d){
var p=k.player(d),C=TC.ProCaptain;
if(!C)return k.panelScreen({title:'CAPTAINCY',body:[k.empty('Nothing here yet.','armband')]});
C.ensure(p);
var bk=C.book(p),rec=C.record(p),cases=[],st=ui();
try{cases=C.cases(p)||[];}catch(e){cases=[];}
var calls=gameCalls()||bk.calls;
var set=function(path,v){
k.act('onCaptainSet',[path,v],function(){C.setPlan(p,path,v);});
if(path==='calls'){try{if(TC.Game&&TC.Game.setCaptainCalls)TC.Game.setCaptainCalls(v);}catch(e){report(e,'book.calls');}}
k.refresh();
};
var row=function(title,path,items,value,line){
return h('div','cb-row',null,[h('small','cb-row-l',{text:title}),
k.segmented(items.map(function(x){return{id:x[0],label:x[1]};}),value,function(v){set(path,v);},'Captain '+path,'cb-seg'),
h('p','cb-line',{text:line})]);
};
var body=[];
var leads=cases.filter(function(c){return c.captain;});
body.push(h('div','cb-head'+(leads.length?' is-captain':''),null,[
h('span','cb-head-ic',{html:ARMBAND}),
h('span','cb-head-t',null,[h('small',null,{text:leads.length?'CAPTAIN OF '+leads.length+(leads.length===1?' SIDE':' SIDES'):'NOT CAPTAIN YET'}),
h('b',null,{text:leads.length?leads.map(function(c){return upper(c.teamName);}).join(' · '):'THE CAPTAINCY IS EARNED'}),
rec.m?h('span','cb-rec num',{text:'AS CAPTAIN: '+recText(rec)}):null])
]));
body.push(k.label('THE CAPTAIN\'S PLAN'));
body.push(h('div','cb-book',null,[
row('YOUR STYLE','style',[['attacking','ATTACKING'],['balanced','BALANCED'],['defensive','DEFENSIVE']],bk.style,STYLE_LINE[bk.style]||''),
row('WIN THE TOSS','toss',[['bat','BAT'],['bowl','BOWL'],['auto','AUTO']],bk.toss,TOSS_LINE[bk.toss]||''),
row('IN THE MIDDLE','calls',[['all','ALL CALLS'],['key','KEY CALLS'],['none','AUTO-CAPTAIN']],calls,CALLS_LINE[calls]||''),
(TC.ProData&&TC.ProData.ROLES[TC.Pro.roleId(p)]||{}).bowls?row('MY OVERS','bowl.when',[['auto','AUTO'],['new','NEW BALL'],['middle','MIDDLE'],['death','DEATH']],bk.when,WHEN_LINE[bk.when]||''):null
]));
body.push(k.label('THE SELECTORS\' VIEW'));
body.push(cases.length?h('div','cb-cases',null,cases.map(function(cs){
var open= !!st.open[cs.key],frac=clamp(cs.score/100,0,1),bar=clamp(cs.bar/100,0,1);
return h('div','cb-case'+(cs.captain?' is-captain':''),null,[
k.tap('cb-case-top',{'data-fid':'case-'+cs.key,'aria-expanded':open?'true':'false'},[
h('span','cb-case-id',null,[h('small',null,{text:(k.marks?k.marks:function(t){return t;})(cs.label+' · '+upper(cs.teamName))}),
h('b',null,{text:cs.captain?'CAPTAIN · '+cs.verdict:cs.offer?'THE CAPTAINCY IS OFFERED':cs.verdict})]),
cs.record?h('span','cb-case-rec num',{text:recText(cs.record)}):null,
k.icon(open?'close':'next','cb-go')
],function(){st.open[cs.key]= !open;k.refresh();}),
h('span','cb-meter '+(VERDICT_CLS[cs.verdict]||''),{role:'img','aria-label':'Case '+cs.score+' of the '+cs.bar+' needed'},
[h('span','cb-meter-fill',{style:{width:(frac*100).toFixed(1)+'%'}}),h('span','cb-meter-bar',{style:{left:(bar*100).toFixed(1)+'%'}})]),
open?h('ul','cb-parts',null,cs.parts.map(function(x){return h('li',x.value>0?'is-up':x.value<0?'is-down':'',null,[h('span',null,{text:x.label}),h('b','num',{text:(x.value>0?'+':'')+x.value})]);})):null,

cs.offer?h('div','cb-offer',null,[h('p','cb-line',{text:'They want you as captain. Say no and you stay in the side as you are.'}),
h('div','cb-offer-b',null,[k.btn('btn-primary btn-sm','ACCEPT',function(){CU.answer(p,cs.key,true);},{fid:'offer-yes-'+cs.key}),
k.confirmBtn('btn-secondary btn-sm','SAY NO','TAP AGAIN',function(){CU.answer(p,cs.key,false);},{fid:'offer-no-'+cs.key})])]):null,

!cs.captain&& !cs.offer&&cs.floor?h('p','cb-line cb-floor',{text:cs.floor==='age'?'Too young for now. The selectors want a captain of '+cs.floorAge+' or older.':'New to the side. The selectors want two seasons here first.'}):null,
open&&cs.captain?k.confirmBtn('btn-secondary btn-sm cb-resign','STEP DOWN','TAP AGAIN: STEP DOWN',function(){
k.act('onResign',[cs.key],function(){C.resign(p,cs.key);});
},{fid:'resign-'+cs.key}):null
]);
})):k.empty('Retired. The armband is framed.','armband'));
var hist=p.captaincy&&p.captaincy.history||[];
if(hist.length){
body.push(k.label('PAST CAPTAINCIES'));
body.push(h('ul','cb-hist',null,hist.map(function(x){
return h('li',null,null,[h('b',null,{text:upper(x.teamName)}),h('span','num',{text:'S'+x.from+'\u2013'+x.to+' · '+recText(x)}),
h('small',null,{text:{stripped:'RELIEVED',resigned:'STEPPED DOWN',moved:'MOVED ON',dropped:'DROPPED',retired:'RETIRED'}[x.why]||''})]);
})));
}
return k.panelScreen({title:'CAPTAINCY',cls:'pui-panel--captain cb-panel',scrollKey:'captain',body:body});
},'Captaincy');
return true;
}
defineBook();

CU.debug=function(){
return{call:CU.callOn()?(S.call&&S.call.o?S.call.o.kind:'call'):null,held: !!(S.call&&S.call.held),field:CU.fieldOn()?{sel:S.sel}:null,
toss:E.toss&&E.toss.parentNode?E.toss.className:null,stamp: !!(E.tossStamp&&E.tossStamp.parentNode)};
};

CU.clear=function(){CU.call(null);CU.field(null);CU.toss(null);};
TC.CaptainUI=CU;

if(TC.ProCaptain&&typeof TC.ProCaptain.asks==='function')TC.ProCaptain.asks(true);
})(window.TC=window.TC||{});
