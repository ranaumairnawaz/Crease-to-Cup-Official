





















(function(TC){
'use strict';
var PUI=TC.ProUI;
if(!PUI|| !PUI.kit||typeof PUI.define!=='function')return;
var K=PUI.kit,h=K.h,icon=K.icon,btn=K.btn,tap=K.tap,label=K.label,upper=K.upper,str=K.str,arr=K.arr;
var XUI={};

function X(){return TC.ProXroads||null;}
function call(fn,args,def){var R=X();try{return R&&typeof R[fn]==='function'?R[fn].apply(R,args||[]):def;}catch(e){if(window.console)console.warn('[TC.ProXroadsUI] '+fn,e);return def;}}

function chairSays(p){var n='';try{n=TC.Pro&&typeof TC.Pro.chairman==='function'?TC.Pro.chairman(p):'';}catch(e){n='';}return n?'The chairman, '+n+',':'The chairman';}
function natName(code){var n=K.nationOf(code);return n&&n.name?n.name:str(code);}
function ui(){var st=K.state();return st.ui.xroads||(st.ui.xroads={pick:null,skill:null,confirm:false});}


XUI.card=function(v,p,o){
o=o||{};
var SU=TC.ProStoriesUI;
if(!v|| !SU||typeof SU.tale!=='function'){if(o.onDone)o.onDone();return null;}

var o2={};
for(var k in o)if(Object.prototype.hasOwnProperty.call(o,k))o2[k]=o[k];
if(!o2.doneText)o2.doneText='DONE';
var el=SU.tale(v,p,o2);
var card=el&&el.querySelector?el.querySelector('.pst-tale'):null;
if(card)card.classList.add('pxr-card');
return el;
};


function partText(x){
if(x.k==='avg')return x.have===null?'\u2014 ('+(x.under?'UNDER ':'')+x.need+(x.under?'':'+')+')':x.have+' ('+(x.under?'UNDER ':'')+x.need+(x.under?'':'+')+')';
return x.have+' / '+x.need;
}
function trailBlock(t){
if(!t)return null;
return h('div','pxr-trail'+(t.done?' is-done':''),null,[
h('p','pxr-trail-need',null,[h('small',null,{text:'THEY WANT'}),h('b',null,{text:upper(t.needText)})]),
h('div','pxr-trail-parts',null,arr(t.parts).map(function(x){
var frac=x.k==='avg'?(x.ok?1:x.have===null?0:Math.max(0,Math.min(1,x.under?x.need/Math.max(1,x.have):x.have/x.need))):Math.min(1,x.have/Math.max(1,x.need));
return h('div','pxr-part'+(x.ok?' is-ok':''),null,[
h('span','pxr-part-l',null,[h('small',null,{text:x.label}),h('b','num',{text:partText(x)})]),
K.meter(frac,'pxr-meter',x.label+' '+partText(x)),x.ok?icon('check','pxr-part-ok'):null
]);
})),
h('p','pxr-trail-got num',{text:t.done?'DONE: '+upper(t.gotText):'SO FAR: '+upper(t.gotText)})
]);
}



XUI.moment=function(m,p,o){
o=o||{};
var box=h('div','pst-tale pxr-moment pxr-moment--'+str(m.k)),done=false;
var finish=function(){if(done)return;done=true;if(o.onDone)o.onDone();};
var kick=function(ic,t){return h('div','pst-kicker pst-tale-kick',null,[icon(ic),h('span',null,{text:t})]);};
var go=btn('btn-primary btn-block',[h('span',null,{text:m.k==='trail'?'GOT IT':'CONTINUE'}),icon('next')],function(){K.closeModal(true);},{fid:'xr-moment-ok'});
go.setAttribute('data-primary','');
var kids=[];
if(m.k==='trail'&&m.drop&&m.drop.chair){



var t0=m.trail||{},D=m.drop;
kids.push(h('div','pst-kicker pst-tale-kick pxr-drop-kick',null,[K.flag(D.nation||p.nation,'pxr-flag'),h('span',null,{text:'LEFT OUT · '+upper(D.natName)+' '+D.fmtName+' SQUAD'})]));
kids.push(h('b','pst-tale-t',{text:'DROPPED'}));

kids.push(h('div','pxr-drop-cols',null,[
h('div','pxr-drop-col',null,[
h('div','pst-phone pxr-drop-call',null,[h('div','pst-phone-from',null,[h('b',null,{text:upper(D.chair)}),h('small',null,{text:'CHAIRMAN OF SELECTORS'})]),
h('p','pst-phone-text',{text:D.line})]),
D.repl?h('p','pxr-note pxr-drop-in num',{text:'IN YOUR PLACE: '+upper(D.repl)}):null]),
h('div','pxr-drop-col',null,[
h('p','pst-tale-x pxr-drop-x',{text:'THE COMEBACK TRAIL: do what '+str(D.chair)+' has written down, in your domestic, franchise and A-tour matches, and you are in the next squad they name.'}),
trailBlock(t0)])]));
}else if(m.k==='trail'||m.k==='trail_done'){
var t=m.trail||{};
kids.push(kick('phone','THE SELECTORS'));
kids.push(h('b','pst-tale-t',{text:m.k==='trail'?'THE COMEBACK TRAIL':'TRAIL COMPLETE'}));
kids.push(h('p','pst-tale-x',{text:m.k==='trail'
?'The chairman of selectors has written down exactly what they want to see: '+str(t.needText)+', in your domestic, franchise and A-tour matches. Do that and you are in the next squad they name. No speeches, no maybes.'
:'They asked for '+str(t.needText)+'. You made '+str(t.gotText)+'. '+chairSays(p)+' has it in writing: you are in the next squad they name.'}));
kids.push(trailBlock(t));
}else if(m.k==='eligible'){
var e=m.elig||{},sw=e.sw||{};
kids.push(h('div','pst-kicker pst-tale-kick pxr-flags',null,[sw.from?K.flag(sw.from,'pxr-flag'):null,icon('next','pxr-flag-arrow'),K.flag(sw.to||p.nation,'pxr-flag'),h('span',null,{text:'A NEW FLAG'})]));
kids.push(h('b','pst-tale-t',{text:(sw.how==='birth'&&sw.s===sw.ready?'PLAYING FOR ':'ELIGIBLE FOR ')+upper(sw.toName||natName(p.nation))}));
kids.push(h('p','pst-tale-x',{text:sw.how==='birth'&&sw.s===sw.ready
?'From this season you play for '+str(sw.toName)+', the country you were born in. Their selectors can pick you straight away: the next national squad is a fresh start.'
:sw.how==='res'?'Three seasons of domestic cricket in '+str(sw.toName)+', as the rules ask. You can now be picked for '+str(sw.toName)+'. The next cap will have a new number on it.'
:'The wait after your last match for '+str(sw.fromName)+' is over. You can now be picked for '+str(sw.toName)+'.'}));
var ns=call('nations',[p],[]),old=arr(ns).filter(function(x){return!x.current;})[0];
if(old&&(old.m||arr(old.caps).length))kids.push(h('p','pxr-note num',{text:K.marks('YOUR '+upper(old.name)+' RECORD STAYS IN THE BOOK: '+old.m+' '+(old.m===1?'INTERNATIONAL':'INTERNATIONALS')+
(arr(old.caps).length?' · '+old.caps.map(function(c){return c.format.toUpperCase()+' #'+c.number;}).join(' · '):''))}));
}else{finish();return null;}
kids.push(h('div','pst-tale-foot',null,go));
K.append(box,kids);
var el=K.openModal(box,{cls:'pui-modal-card--tale pui-modal-card--xr',label:m.k==='eligible'?'A new flag':m.k==='trail'&&m.drop&&m.drop.chair?'Dropped':'The comeback trail',onClose:finish});
if(el)el.addEventListener('click',function(ev){if(ev.target===el){ev.stopImmediatePropagation();ev.preventDefault();}},true);
K.sfx('card_sweep',{intensity:0.5});
if(!el)finish();
return el;
};



function fxChip(e){var bad= !!(e&&typeof e==='object'&&e.bad);return h('span','pst-fx '+(bad?'is-down':'is-up'),{text:str(e&&typeof e==='object'?e.t:e)});}
function decideOff(p,pick,skill){
var U=ui();
U.confirm=false;
K.act('onOffSeason',[pick,skill],function(){

var r=call('offPick',[p,pick||call('offDefault',[p],{}).pick,skill,pick?'you':'coach'],null);
if(r&&r.ok)K.toast({title:'THE OFF-SEASON',text:'Booked. It starts when the new season does.',icon:'calendar'});
K.open('hub',{});
});
}
function optCard(o,sel,def,onPick){
var on=sel===o.id,isDef=def&&def.pick===o.id;
return tap('pxr-opt tx-item'+(on?' is-on':'')+(!o.available?' is-off':''),{role:'radio','aria-checked':on?'true':'false','aria-disabled':o.available?null:'true',
'data-fid':'off-'+o.id,'aria-label':o.title+(isDef?', the coach\u2019s pick':'')+(o.available?'':', not available')},[
h('span','pxr-opt-ic',null,icon(o.icon||'star')),
h('span','pxr-opt-txt',null,[
h('span','pxr-opt-head',null,[h('b',null,{text:o.title}),isDef?h('span','pxr-coach',{text:'THE COACH\u2019S PICK'}):null]),
h('span','pxr-opt-line',{text:o.available?o.line:o.why}),
o.available?h('span','pxr-opt-fx',null,arr(o.effects).map(fxChip)):null
])
],function(){if(o.available)onPick(o.id);});
}
PUI.define('offseason',function(d){
var p=K.player(d),v=call('offView',[p],null),U=ui(),body=[];
if(!v)return K.panelScreen({title:'THE OFF-SEASON',body:[K.empty('Nothing to plan. The season is still on.','calendar')]});
var foot;
if(v.booked){
body.push(h('p','sec-note pxr-intro',{text:'Season '+v.season+' is done. Your off-season is already booked: you said yes to England.'}));
body.push(h('div','pxr-opt is-on is-booked',null,[h('span','pxr-opt-ic',null,icon('globe')),h('span','pxr-opt-txt',null,[
h('span','pxr-opt-head',null,[h('b',null,{text:'THE OVERSEAS PRO'}),h('span','pxr-coach',{text:'BOOKED'})]),
h('span','pxr-opt-line',{text:'The off-season as the professional at '+v.booked.club+', in England\u2019s Rainy Counties League.'}),
h('span','pxr-opt-fx',null,arr(v.booked.effects).map(fxChip))])]));
var go=btn('btn-primary btn-block',[h('span',null,{text:'PACK THE SWEATERS'}),icon('next')],function(){decideOff(p,null,null);},{fid:'off-booked-go'});
go.setAttribute('data-primary','');
foot=[go];
return K.panelScreen({title:'THE OFF-SEASON',noBack:true,cls:'pui-panel--offseason',scrollKey:'offseason',body:body,foot:foot});
}
var opts=arr(v.options),def=v.def||{};
if(!U.pick|| !opts.some(function(o){return o.id===U.pick&&o.available;}))U.pick=def.pick;
var camp=opts.filter(function(o){return o.id==='camp';})[0];
if(!U.skill|| !(camp&&arr(camp.skills).some(function(s){return s.id===U.skill;})))U.skill=def.skill||(camp&&camp.skills&&camp.skills[0]?camp.skills[0].id:null);
body.push(h('p','sec-note pxr-intro',{text:'Season '+v.season+' is done. What do you do before season '+v.next+'? Pick one. If you leave it, your coach picks.'}));
body.push(h('div','pxr-opts',{role:'radiogroup','aria-label':'The off-season'},opts.map(function(o){return optCard(o,U.pick,def,function(id){U.pick=id;K.refresh();});})));
if(U.pick==='camp'&&camp&&arr(camp.skills).length){
body.push(label('THE CAMP\u2019S SKILL',h('span','pui-label-note',{text:'WEAKEST FIRST'})));
body.push(h('div','pxr-skills',{role:'radiogroup','aria-label':'The camp\u2019s skill'},camp.skills.map(function(s){
var on=s.id===U.skill;
return tap('pxr-skill'+(on?' is-on':''),{role:'radio','aria-checked':on?'true':'false','data-fid':'off-skill-'+s.id,'aria-label':s.label+' '+s.value+', plus '+s.gain},[
h('b',null,{text:s.label}),h('small','num',{text:s.value+' \u2192 '+(s.value+s.gain)})],function(){U.skill=s.id;K.refresh();});
})));
}
if(def.why)body.push(h('p','pxr-why',null,[h('b',null,{text:'THE COACH: '}),h('span',null,{text:def.why})]));
var coach=btn('btn-secondary pxr-coachbtn',[h('span',null,{text:'LET THE COACH DECIDE'})],function(){decideOff(p,null,null);},{fid:'off-coach'});
var ok=btn('btn-primary pxr-okbtn',[h('span',null,{text:'CONFIRM'}),icon('next')],function(){decideOff(p,U.pick,U.pick==='camp'?U.skill:null);},{fid:'off-confirm',label:'Confirm the off-season'});
ok.setAttribute('data-primary','');
foot=[h('div','pxr-foot',null,[coach,ok])];
return K.panelScreen({title:'THE OFF-SEASON',noBack:true,cls:'pui-panel--offseason',scrollKey:'offseason',body:body,foot:foot});
},'The off-season',true);


function whatList(lines){
return h('ul','pfm-what',null,arr(lines).map(function(t){return h('li',null,[icon('next','pfm-what-ic'),h('span',null,{text:str(t)})]);}));
}
function natRow(dt,code,extra){
return h('div','pxr-natrow',null,[h('small',null,{text:dt}),h('span','pxr-natrow-v',null,[K.flag(code,'pxr-flag'),h('b',null,{text:upper(natName(code))})]),extra?h('span','pxr-natrow-x num',{text:extra}):null]);
}
function capsLine(n){
var c=arr(n.caps).map(function(x){return x.format.toUpperCase()+' #'+x.number+' ('+x.matches+')';});
return K.marks((n.m?n.m+' '+(n.m===1?'INTERNATIONAL':'INTERNATIONALS'):'NO INTERNATIONALS YET')+(c.length?' · '+c.join(' · '):''));
}
function declare(p,code){
var U=ui();
U.confirm=false;
K.act('onDeclare',[code],function(){
var r=call('declare',[p,code],null);
if(r&&r.ok&&r.card)K.open('fmt_press',{player:p,card:r.card});
else K.refresh();
});
}

XUI.plansSection=function(p,part){
var e=call('eligibility',[p],null),t=call('trail',[p],null),fx=call('effects',[p],[]),U=ui(),out=[];
if(!e||p.retired||p.stage==='school')return out;
if(part&&part!=='trail')t=null;
if(t){
out.push(label('THE COMEBACK TRAIL',h('span','pui-label-note',{text:t.done?'DONE':'THE SELECTORS\u2019 TERMS'})));
out.push(h('div','pxr-box',{'data-fid':'plans-trail'},[trailBlock(t),h('p','pxr-note',{text:t.done?'You are in the next squad they name.':'Do it and you are in the next squad they name. The old way back still works too: a hot run of form.'})]));
}
if(part==='trail')return out;
if(part==='choices'){if(arr(fx).length){out.push(label('YOUR CHOICES, THIS SEASON'));out.push(whatList(fx));}return out;}
out.push(label('WHERE YOU CAN PLAY',h('span','pui-label-note',{text:'ONE CHANGE A CAREER'})));
var rows=[natRow('BORN IN',e.born),natRow('PLAYS FOR',e.nation,e.sw&& !e.sw.eligible?'ELIGIBLE IN SEASON '+e.sw.ready+' ('+e.sw.left+' TO GO)':null)];
var box=[h('div','pxr-natrows',null,rows)];
if(e.sw){
var ns=call('nations',[p],[]);
box.push(h('div','pxr-nations',{'data-fid':'plans-nations'},arr(ns).map(function(n){
return h('div','pxr-nation'+(n.current?' is-now':''),null,[K.flag(n.code,'pxr-flag'),h('span','pxr-nation-t',null,[
h('b',null,{text:upper(n.name)+(n.current?(n.from?' · FROM SEASON '+n.from:''):' · UNTIL SEASON '+n.until)}),h('small','num',{text:capsLine(n)})])]);
})));
box.push(h('p','pxr-note',{text:e.sw.how==='res'?'You moved to '+e.sw.toName+' in season '+e.sw.s+'. Your one change of country is used.':'You declared for '+e.sw.toName+' in season '+(e.sw.s-1)+'. Your one change of country is used.'}));
}else if(e.plan){
box.push(h('p','pxr-plan',null,[icon('calendar'),h('span',null,{text:'NEXT SEASON: '+upper(e.plan.name)+(e.plan.how==='res'?' (THREE SEASONS TO QUALIFY)':' (BORN THERE: ELIGIBLE AT ONCE)')})]));
}else if(e.can){
var c=e.can;
if(U.confirm){
box.push(h('div','pfm-confirm',{role:'group','aria-label':'Confirm: declare for '+c.name},[
h('p','pfm-confirm-q',{text:'Declare for '+c.name+'? This is what happens:'}),
whatList(c.what),
h('div','pfm-confirm-btns',null,[
btn('btn-secondary pfm-keep',[h('span',null,{text:'NOT NOW'})],function(){U.confirm=false;K.refresh();},{fid:'xr-declare-keep'}),
btn('btn-primary pfm-go',[h('span',null,{text:'CONFIRM'})],function(){declare(p,c.code);},{fid:'xr-declare-confirm',label:'Confirm: declare for '+c.name})
])
]));
}else{
box.push(h('p','pxr-note',{text:'You were born in '+c.name+', so you can play for them'+(c.wait?' (from season '+c.ready+': '+'three seasons after your last international)':', straight away')+'.'+(c.tests?' They play Test cricket.':'')}));
box.push(h('div','pfm-row-foot',null,[btn('btn-secondary btn-sm pfm-act pxr-declare',[K.flag(c.code,'pxr-flag'),h('span',null,{text:'DECLARE FOR '+upper(c.name)}),icon('next')],
function(){U.confirm=true;K.refresh();},{fid:'xr-declare'})]));
}
}else{
box.push(h('p','pxr-note',{text:'Born-in country only, unless a crossroads offers a move.'}));
}
out.push(h('div','pxr-box',{'data-fid':'plans-where'},box));
out.push(h('p','pui-fine pxr-fine',{text:'The rules (the ICC\u2019s): you can play for a country you were born in, hold a passport for, or have lived in for three years. After an international for one country you wait three years before playing for another (no wait from an Associate to a Full Member). One change a career.'}));
if(arr(fx).length&& !part){
out.push(label('YOUR CHOICES, THIS SEASON'));
out.push(whatList(fx));
}
return out;
};

XUI.tileSub=function(p){
var t=call('trail',[p],null);
if(t&& !t.done)return'COMEBACK TRAIL · '+Math.round(t.frac*100)+'%';
if(t&&t.done)return'COMEBACK TRAIL · DONE';
var l=call('hubLine',[p],null);
if(l&&l.k==='qualify')return'QUALIFYING · SEASON '+((p.xr&&p.xr.sw&&p.xr.sw.ready)||'');
return null;
};

XUI.hubLine=function(p){
var l=call('hubLine',[p],null);
if(!l)return null;
return h('div','pxr-hubline pxr-hubline--'+l.k+(l.done?' is-done':''),{'data-fid':'hub-xr-line'},[
h('p','pxr-hubline-t num',{text:l.text}),K.meter(l.frac,'pxr-meter',l.text)]);
};


XUI.oldCaps=function(p){
var ns=call('nations',[p],[]),old=arr(ns).filter(function(n){return!n.current;})[0];
if(!old|| !arr(old.caps).length)return[];
return old.caps.map(function(c){
return h('span','pui-cap pxr-oldcap num',{title:old.name+' '+c.format+' cap'},[K.flag(old.code,'pxr-capflag'),h('span',null,{text:c.format.toUpperCase()+' #'+c.number})]);
});
};
XUI.profileRows=function(p){
var R=X();
if(!R|| !p)return[];
var b=call('bornIn',[p],null),ns=call('nations',[p],[]),out=[];
if(b&&(b!==p.nation||ns.length>1))out.push(h('div','pui-profile-r',null,[h('dt',null,{text:'BORN IN'}),h('dd',null,{text:upper(natName(b))})]));
if(ns.length>1){
ns.forEach(function(n){
out.push(h('div','pui-profile-r pxr-prof-nat',null,[h('dt',null,{text:n.current?'NOW':'BEFORE'}),h('dd',null,[K.flag(n.code,'pxr-capflag'),h('span',null,{text:K.marks(upper(n.name)+' · '+capsLine(n))})])]));
});
}
return out;
};


XUI.bornRow=function(dr,onChange){
if(!dr|| !K.pickerRow)return null;
var list=(TC.ProData&&TC.ProData.NATIONS)||[];
var items=[{id:'',label:'THE SAME AS MY NATION'}].concat(list.filter(function(n){return n.code!==dr.nation;}).map(function(n){return{id:n.code,label:upper(n.name)};}));
if(dr.born===dr.nation)dr.born=null;
var row=K.pickerRow([{key:'born',label:'BORN IN',always:true,items:items,value:dr.born||'',onChange:function(v){dr.born=v||null;if(onChange)onChange();}}],'Born in');
var n=dr.born?K.nationOf(dr.born):null;
return h('div','pxr-born',null,[row,h('p','sec-note pxr-born-note',{text:n?'Born in '+n.name+': you could play for them later, once. The ICC allows it.':'Born where you play. Most cricketers are.'})]);
};


XUI.callupBeat=function(c,p){
if(!c||(!c.trail&& !c.xnat))return null;
return{id:'xr',build:function(){
if(c.trail){
return h('div','pst-msg pxr-beat',null,[
h('div','pst-kicker',null,[icon('phone'),h('span',null,{text:'THE COMEBACK TRAIL'})]),
h('div','pst-phone',null,[h('div','pst-phone-from',null,[h('b',null,{text:'THEY ASKED FOR'}),h('small',null,{text:upper(c.trail.need)})]),
h('p','pst-phone-text',{text:'You made '+c.trail.got+'. '+chairSays(p).replace(/,$/,'')+' said you would be back. You are back.'})]),
h('p','pst-sub',{text:'TRAIL COMPLETE'})]);
}
var x=c.xnat;
return h('div','pst-msg pxr-beat',null,[
h('div','pst-kicker pxr-flags',null,[K.flag(x.from,'pxr-flag'),icon('next','pxr-flag-arrow'),K.flag(p.nation,'pxr-flag'),h('span',null,{text:'A NEW FLAG'})]),
h('div','pst-phone',null,[h('div','pst-phone-from',null,[h('b',null,{text:upper(natName(p.nation))}),h('small',null,{text:'THE FIRST SQUAD'})]),
h('p','pst-phone-text',{text:x.m?'You played '+x.m+' '+(x.m===1?'international':'internationals')+' for '+x.fromName+'. Those stay in the book. This squad is '+natName(p.nation)+'\u2019s, and so is the next cap.'
:'You played for '+x.fromName+' before. This squad is '+natName(p.nation)+'\u2019s, and so is your first cap.'})]),
h('p','pst-sub',{text:'A NEW COUNTRY'})]);
},enter:function(){K.sfx('pa_chime');}};
};


XUI._qaCard=function(p,id,pick){
var v=call('_force',[p,id],null),R=X();
if(!v|| !R)return null;
var el=XUI.card(v,p,{onPick:function(c){return R.choose(p,c);},onAuto:function(){return null;}});


if(pick){if(el)el.__armUntil=0;var b=el&&el.querySelector('[data-fid="tale-'+pick+'"]');if(b)b.click();}
return el;
};

XUI._qaSeasonEnd=function(p){
var P=TC.Pro;
if(!P|| !p)return null;
for(var i=0,ev=P.nextEvent(p);ev&&i<200;ev=P.nextEvent(p),i++)P.completeMatch(p,P.quickSim(p,{event:ev,boost:6,seed:4242+i}),{simulated:true});
try{P.pendingCallups(p).forEach(function(c){P.markCallupSeen(p,c.id);});}catch(e){}
return P.endSeason(p);
};
XUI._qaMoment=function(p,k){
var ms=call('moments',[p,true],[]),m=arr(ms).filter(function(x){return x.k===k;}).pop();
return m?XUI.moment(m,p,{}):null;
};

TC.ProXroadsUI=XUI;
})(window.TC=window.TC||{});
