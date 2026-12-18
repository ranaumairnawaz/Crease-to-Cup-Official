










(function(TC){
'use strict';
var PUI=TC.ProUI;
if(!PUI|| !PUI.kit)return;
var K=PUI.kit,h=K.h,icon=K.icon,btn=K.btn,label=K.label,upper=K.upper,arr=K.arr;

K.ICONS.cls=K.svg('<circle cx="12" cy="7" r="3.4"/><path d="M5.6 20.6a6.4 6.4 0 0112.8 0z"/><circle cx="4.7" cy="9.5" r="2.5" opacity=".72"/>'+
'<path d="M.6 19.6a4.2 4.2 0 016.9-3.2 7.6 7.6 0 00-2 3.2z" opacity=".72"/><circle cx="19.3" cy="9.5" r="2.5" opacity=".72"/><path d="M23.4 19.6a4.2 4.2 0 00-6.9-3.2 7.6 7.6 0 012 3.2z" opacity=".72"/>');
var CU={};
function kitOf(code){
var PD=TC.ProData,n=PD&&PD.nation?PD.nation(code):null,k=n&&n.kit?n.kit:{shirt:'#1E3563',accent:'#C8F03C'};
return{shirt:k.shirt,trousers:'#F4ECD8',accent:k.accent,helmet:k.shirt,cap:k.shirt};
}

CU.body=function(p,V,body){
if(!V)return;
var playing=V.peers.filter(function(x){return x.lv!=='gone'&&x.lv!=='retired';}).length;
var mine= !!(p&&((p.intl&&p.intl.status==='squad')||(p.contracts&&(p.contracts.domestic||p.contracts.franchise))));
body.push(h('div','pcl-head',null,[h('span','pcl-head-ic',null,icon('cls')),h('div','pcl-head-t',null,[h('b',null,{text:V.title}),h('small',null,{text:upper(V.school)})])]));
body.push(h('div','pui-stats pui-stats--3',null,[

K.statTile(String(V.made+(mine?1:0)),'TURNED PRO'),K.statTile(playing+' / 5','STILL PLAYING'),

K.statTile(String(V.reunion.season),V.reunion.done?'SEASON OF THE REUNION':V.reunion.now?'REUNION: THIS SEASON':'REUNION IN SEASON')]));
body.push(h('ul','pcl-list',null,V.peers.map(function(x){
return h('li','pcl-peer pcl-peer--'+x.lv+(x.made?' is-pro':'')+(x.stopped?' is-stopped':''),null,[
h('span','pcl-face',null,K.lazyPortrait(x.look,kitOf(x.nation),'pcl-img')),

h('div','pcl-t',null,[h('span','pcl-k',null,[h('small',null,{text:x.word}),x.made?h('i','pcl-tag',{text:'PRO'}):null]),
(TC.NameCard?TC.NameCard.btn({id:x.id,name:x.name,world:true},h('b','pcl-name tc-fit',null,K.nameEl('span',null,upper(x.name))),'tc-nbtn--block',{kind:'pro'}):h('b','pcl-name tc-fit',null,K.nameEl('span',null,upper(x.name)))),h('span','pcl-st',{text:x.status})])
]);
})));
body.push(label('THE STORY SO FAR'));
if(!V.story.length)body.push(K.empty('Your class has only just been picked. Give it a season.','cls'));
else body.push(h('ul','pst-rlog pcl-log',null,V.story.map(function(e){return h('li',null,[h('small','num',{text:'SEASON '+e.s}),h('span',null,{text:e.text})]);})));
};


CU.meeting=function(M,o){
o=o||{};
if(!M|| !arr(M.calls).length){if(o.onDone)o.onDone(null);return null;}
var picks={},done=false,xiEl=h('ol','psel-xi'),foot=h('div','psel-foot');
M.calls.forEach(function(c){picks[c.id]='a';});
var finish=function(res){
if(done)return;
done=true;
K.closeModal(true);
if(o.onDone)o.onDone(res);
};
var changed=function(){return M.calls.some(function(c){return picks[c.id]==='b';});};
var drawXI=function(){
var swap={};
M.calls.forEach(function(c){if(picks[c.id]==='b')swap[c.a.id]=c.b;});
while(xiEl.firstChild)xiEl.removeChild(xiEl.firstChild);
M.xi.forEach(function(r,i){
var s=swap[r.id],who=s?s.short:r.short;
xiEl.appendChild(h('li','psel-xi-r'+(r.you?' is-you':'')+(s?' is-new':''),null,[h('small','num',{text:String(i+1)}),

(function(el){var m2=s||r;return TC.NameCard?TC.NameCard.btn({id:m2.id,name:m2.name||m2.short,you: !!r.you&& !s,world:true},el,'tc-nbtn--block psel-xi-b',{kind:'pro'}):el;})(h('span','psel-xi-n tc-fit',null,K.nameEl('span',null,who+(r.you?' (C)':r.keeper?' \u2020':''))))]));
});
};
var drawFoot=function(){
while(foot.firstChild)foot.removeChild(foot.firstChild);
var coach=btn((changed()?'btn-secondary':'btn-primary')+' btn-block psel-coach',[h('span',null,{text:'GO WITH THE COACH\u2019S XI'})],function(){finish(null);},{fid:'sel-coach'});
if(changed()){
var mine=btn('btn-primary btn-block psel-mine',[h('span',null,{text:'PICK THIS XI'})],function(){finish(picks);},{fid:'sel-mine'});
mine.setAttribute('data-primary','');
foot.appendChild(mine);
}else coach.setAttribute('data-primary','');
foot.appendChild(coach);
};
var optBtn=function(c,side){
var x=c[side],b=K.tap('psel-opt'+(picks[c.id]===side?' is-on':''),{'data-fid':'sel-'+c.id+'-'+side,'aria-pressed':picks[c.id]===side?'true':'false',
'aria-label':(x.coach?'The coach\u2019s pick: ':'Your call: ')+x.name},[

h('span','psel-opt-top',null,[h('span','psel-opt-k'+(x.coach?' is-coach':''),{text:x.coach?'COACH':'YOUR CALL'})]),
h('b','psel-opt-n tc-fit',null,K.nameEl('span',null,x.short)),
h('small','psel-opt-s num',{text:x.sub})
],function(){
picks[c.id]=side;
[].slice.call(b.parentNode.children).forEach(function(el){var on=el===b;el.classList.toggle('is-on',on);el.setAttribute('aria-pressed',on?'true':'false');});
drawXI();drawFoot();
});
return b;
};
var calls=h('div','psel-calls',null,M.calls.map(function(c){
return h('section','psel-call',{'aria-label':c.title},[h('h4','psel-call-t',{text:c.title}),h('p','psel-call-l',{text:c.line}),
h('div','psel-opts',{role:'group','aria-label':c.title},[optBtn(c,'a'),optBtn(c,'b')])]);
}));
drawXI();drawFoot();
var box=h('div','psel',null,[
h('div','psel-head',null,[h('small','psel-kick',{text:M.label+(M.opp?' · V '+upper(M.opp):'')}),h('h3','pui-celebs-t psel-t',{text:'SELECTION MEETING'})]),
calls,
label('THE XI',h('span','pui-label-note',{text:upper(M.team)})),
xiEl,
foot
]);
return K.openModal(box,{cls:'pui-modal-card--sel',label:'Selection meeting',onClose:function(){finish(null);}});
};

TC.ProClassUI=CU;
})(window.TC=window.TC||{});
