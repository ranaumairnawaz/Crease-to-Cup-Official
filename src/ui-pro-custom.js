















(function(TC){
'use strict';
var PUI=TC.ProUI,K=PUI&&PUI.kit;
if(!K||typeof PUI.define!=='function')return;
var h=K.h,icon=K.icon,btn=K.btn,tap=K.tap,label=K.label,upper=K.upper,setText=K.setText,toggle=K.toggle;
var CU=TC.ProCustomUI={};
function X(){return TC.ProCustom||null;}
function Pro(){return TC.Pro||null;}
function teamInfo(ref){var P=Pro();try{return P&&typeof P.teamInfo==='function'?P.teamInfo(ref):null;}catch(e){return null;}}


CU.isCustom=function(p){var C=X();return!!(C&&C.isCustom(p));};
CU.chip=function(cls){
return h('span','pcu-chip '+(cls||''),{text:'CUSTOM',title:'A custom career: it posts to no leaderboard and unlocks no achievement','aria-label':'Custom career'});
};



function offer(then){
var SU=TC.StoreUI;
if(SU&&typeof SU.shop==='function'){SU.shop({context:'tickets',focus:'full',onDone:function(){var C=X();if(C&&C.canStart())then(true);}});return;}
K.toast({text:'Custom careers come with the Full Game. The shop opens in the app.',kind:'info'});
}



function preview(then){
var C=X();
if(!C||typeof K.openModal!=='function'){offer(then);return;}
var lv=(C.LEVELS||[]).map(function(l){return l.short||l.name;}),pr=(C.PRESETS||[]).map(function(p){return p.name;});

var pic=h('div','pcu-prev-pic',{'aria-hidden':'true'},[
h('div','pcu-prev-row',null,[h('small','pcu-prev-k',{text:'AGE'}),h('span','pcu-prev-sl',null,h('i')),h('b','pcu-prev-v num',{text:'24'})]),
h('div','pcu-prev-chips',null,lv.map(function(t,i){return h('span','pcu-prev-chip'+(i===lv.length-1?' is-on':''),{text:t});})),
h('div','pcu-prev-team',null,[h('span','pcu-prev-crest'),h('b',null,{text:'YOUR NATION'}),h('small',null,{text:'FROM THE FIRST SERIES'})]),
h('div','pcu-prev-chips',null,pr.map(function(t,i){return h('span','pcu-prev-chip'+(i===2?' is-on':''),{text:t});}))
]);
var rows=[
['AGE',C.AGE.min+' to '+C.AGE.max+'.'],
['STARTING LEVEL','School, club, domestic, franchise, or straight into the international side.'],
['THE TEAM','Any side at that level: a school, a club, a province, a franchise, your nation.'],
['RATINGS',pr.join(', ').replace(/, ([^,]*)$/,' or $1')+', or your own mix, a slider a skill.']
];
var box=h('div','pcu-prev',null,[
h('h3','pui-celebs-t',{text:'CUSTOM CAREER'}),
h('p','sec-note',{text:'Any age. Full Game.'}),
pic,
h('ul','pcu-prev-list',null,rows.map(function(r){return h('li',null,[h('b',null,{text:r[0]}),h('span',null,{text:r[1]})]);})),
h('p','sec-note pcu-prev-note',{text:C.NOTE_FAIR}),
h('div','pcu-prev-btns',null,[
btn('btn-secondary',[h('span',null,{text:'NOT NOW'})],function(){K.closeModal();},{fid:'cprev-no'}),
(function(){var b=btn('btn-primary',[h('span',null,{text:'GET THE FULL GAME'})],function(){K.closeModal(true);offer(then);},{fid:'cprev-buy'});b.setAttribute('data-primary','');return b;})()
])
]);
K.openModal(box,{cls:'pui-modal-card--cprev',label:'Custom career'});
}
CU.preview=function(){preview(function(){});};
CU.modeRow=function(dr,onPick){
var C=X();
if(!C|| !dr)return null;
var owned=C.canStart(),on= !!dr.custom&&owned;

var CX=TC.Cheat,XU=TC.CheatUI,chOk= !!(CX&&CX.gate().ok),ch= !!dr.cheat&& !on&&chOk;

var CHU=TC.ProChallengeUI,chal=CHU&&typeof CHU.picked==='function'?CHU.picked(dr):null;
function card(id,ic,title,line,tag){
var isOn=id==='custom'?on:id==='cheat'?ch: !on&& !ch&& !chal,locked=(id==='custom'&& !owned)||(id==='cheat'&& !chOk);
return tap('pcu-mode pcu-mode--'+id+(isOn?' is-on':'')+(locked?' is-locked':''),{role:'radio','aria-checked':isOn?'true':'false','data-fid':'mode-'+id,
'aria-label':title+'. '+line+(locked&&id==='custom'?' Comes with the Full Game.':'')},[
h('span','pcu-mode-ic',null,icon(ic)),


h('span','pcu-mode-txt',null,[h('b','pcu-mode-t',{text:title}),id==='cheat'?tag||null:null]),
id==='cheat'?null:tag||null
],function(){
if(id==='path'){if(on||ch||chal)onPick(false);return;}
if(id==='cheat'){if(!chOk&&XU){XU.unlock(function(){onPick('cheat');});return;}if(!ch)onPick('cheat');return;}
if(!owned){preview(function(){onPick(true);});return;}
if(!on)onPick(true);
});
}



var g=CX&&XU?CX.gate():null;
var chTag= !g||g.owned?null:chOk?'UNLOCKED':g.n>0?g.n+' OF '+CX.NEED+' ADVERTS':'WATCH '+CX.NEED+' ADVERTS';
var pick=on?'custom':ch?'cheat':chal?'chal':'path';
var LINE={path:['THE PATHWAY','School at 15. Earn every step up.'],
chal:chal?[chal.title,chal.goal]:['',''],
custom:['CUSTOM CAREER','Any age, level or team. No leaderboards.'],
cheat:['CHEAT CAREER','Set your own physics. No records.']};
return h('div','pcu-modebox',null,[
label('HOW DO YOU WANT TO PLAY?',null,'pcu-modes-h'),

h('div','pcu-modes pcu-modes--quiet'+(CX&&XU?' pcu-modes--3':'')+(CHU?' pcu-modes--chal':''),{role:'radiogroup','aria-label':'How do you want to play?'},[
card('path','up','THE PATHWAY','School at 15. The rest, earned.'),
card('custom',owned?'edit':'lock','CUSTOM CAREER','Start anywhere, any age.',owned?null:h('i','pcu-mode-tag',{'aria-hidden':'true',text:'FULL GAME'})),
CX&&XU?card('cheat',chOk?'bolt':'lock','CHEAT CAREER','Silly physics. Counts for nothing.'+(chOk?'':' Watch '+CX.NEED+' adverts to unlock it, or get the Full Game.'),
chTag?h('small','pcu-mode-tag pcu-mode-tag--cheat',{'aria-hidden':'true',text:chTag}):null):null,
CHU&&typeof CHU.row==='function'?CHU.row(dr,onPick):null
]),
h('p','sec-note pdiff-bowl pcu-mode-note',{'data-fid':'mode-note'},[h('b',null,{text:LINE[pick][0]}),h('span',null,{text:LINE[pick][1]})]),

pick==='cheat'&&XU&&typeof XU.whoPick==='function'?XU.whoPick():null
]);
};


var GROUPS=[['BATTING','batting'],['BOWLING','bowling'],['FIELDING','fielding']];
var LEVEL_IC={school:'bat',club:'ball',domestic:'contract',franchise:'star',international:'cap'};
function ratingsMeta(){return Array.isArray(K.RATINGS)&&K.RATINGS.length?K.RATINGS:[];}

function slider(o){
var val=h('b','pcu-sl-v num',{text:String(o.value),'aria-hidden':'true'});
var inp=h('input','pcu-range',{type:'range',min:String(o.min),max:String(o.max),step:'1',value:String(o.value),'aria-label':o.aria,'data-fid':o.fid});
var pct=function(v){inp.style.setProperty('--pct',Math.round((v-o.min)*100/(o.max-o.min))+'%');};
pct(o.value);
inp.addEventListener('input',function(){var v=Math.round(Number(inp.value));setText(val,String(v));pct(v);if(o.onInput)o.onInput(v);});
inp.addEventListener('change',function(){var v=Math.round(Number(inp.value));if(o.onDone)o.onDone(v);});
inp.addEventListener('keydown',function(ev){ev.stopPropagation();});
return h('div','pcu-sl'+(o.cls?' '+o.cls:''),null,[h('span','pcu-sl-k',{text:o.label}),inp,val]);
}
function teamCard(t,level,on,onPick){
var info=teamInfo(t.ref)||t;
var host=t.host?K.flag(t.host,'pcu-team-host'):null;
return tap('pcu-team'+(on?' is-on':'')+(t.local?' is-local':''),{role:'radio','aria-checked':on?'true':'false','data-fid':'cteam-'+t.ref.replace(':','-'),'aria-label':t.name},[
K.crest(info,'pcu-team-crest',level==='school'?'school':level),
h('span','pcu-team-txt',null,[h('b','pcu-team-t',{text:upper(t.name)}),t.line?h('span','pcu-team-l',{text:t.line}):null]),
host
],function(){onPick(t.ref);});
}
PUI.define('custom',function(d){
var C=X(),dr=d.draft||(d.draft={});
if(!C)return K.panelScreen({title:'CUSTOM CAREER',body:[K.empty('The custom career couldn\'t load. Close the game and open it again.','star')]});
var role=dr.role||'batter',code=dr.nation||(TC.Region&&TC.Region.nationOr?TC.Region.nationOr('NAM'):'NAM');
var cs=dr.cstart=C.draft(dr.cstart,role,code);
var nat=K.nationOf(code);
var summary=h('div','panel-summary pui-setup-sum pcu-sum');
var ovrEl=h('b','pcu-ovr-n num');
function paint(){
var o=C.ovrOf(cs.ratings,role),lv=C.levelMeta(cs.level),t=teamInfo(cs.team);
setText(ovrEl,String(o));
setText(summary,K.marks('AGE '+cs.age+' · '+(lv?lv.name:'')+' · '+upper(t?t.name:nat.name).replace(/ /g,' ')+' · OVR '+o));
}


var notes=h('div','pcu-notes',{role:'note'},[
h('p','pcu-note',null,[icon('whistle','pcu-note-ic'),h('span',null,{text:C.NOTE_RULES})]),
h('p','pcu-note pcu-note--fair',null,[icon('rank','pcu-note-ic'),h('span',null,{text:C.NOTE_FAIR})])
]);


var ageV=h('span','pui-label-note num',{text:C.AGE.min+' TO '+C.AGE.max});
var ageSl=slider({label:'AGE',min:C.AGE.min,max:C.AGE.max,value:cs.age,aria:'Age, '+C.AGE.min+' to '+C.AGE.max,fid:'c-age',cls:'pcu-sl--age',
onInput:function(v){cs.age=v;paintLevels();paint();},
onDone:function(v){cs.age=v;if(!C.levelOk(cs.level,v)){cs.level='club';cs.team=null;K.refresh();return;}paint();}});


var lvBox=h('div','pcu-levels',{role:'radiogroup','aria-label':'Starting level'});
function paintLevels(){
lvBox.innerHTML='';
C.levelsFor(cs.age).forEach(function(l){
var on=l.id===cs.level;
lvBox.appendChild(tap('pcu-level pcu-level--'+l.id+(on?' is-on':'')+(l.ok?'':' is-off'),{role:'radio','aria-checked':on?'true':'false','aria-disabled':l.ok?null:'true','data-fid':'clevel-'+l.id,'aria-label':l.name+'. '+(l.ok?l.line:l.why)},[
h('span','pcu-level-ic',null,icon(LEVEL_IC[l.id]||'star')),
h('span','pcu-level-txt',null,[h('b','pcu-level-t',{text:l.name}),h('span','pcu-level-l',{text:l.ok?l.line:l.why})])
],function(){
if(!l.ok){K.toast({text:l.why+' Make him younger first.'});return;}
if(l.id===cs.level)return;
cs.level=l.id;cs.team=null;
K.refresh();
}));
});
}
paintLevels();


var teams=C.teamsFor(cs.level,code),teamBtns=[];
var teamNote=cs.level==='international'?'YOUR NATION':cs.level==='domestic'?upper(nat.name):cs.level==='franchise'?'PREMIER T20 LEAGUE':cs.level==='school'?upper(nat.name):'THE CLUBS';
var teamGrid=h('div','pcu-teams'+(teams.length>1?'':' is-one'),{role:'radiogroup','aria-label':'Your team'},teams.map(function(t){
var b=teamCard(t,cs.level,t.ref===cs.team,function(ref){
cs.team=ref;
teamBtns.forEach(function(x){var o=x.__ref===ref;toggle(x,'is-on',o);x.setAttribute('aria-checked',o?'true':'false');});
paint();
});
b.__ref=t.ref;
teamBtns.push(b);
return b;
}));

var pdN=TC.ProData&&TC.ProData.nation?TC.ProData.nation(code):null,assoc= !!(pdN&& !pdN.testNation);
var teamLine=cs.level==='international'?'Your nation\u2019s side, from the first T20I series. The cap number comes with your debut.'+
(assoc?' ODIs and T20Is: no Tests until '+nat.name+' earn Test status.':'')
:cs.level==='franchise'?'Your season opens at the Premier T20 League. Your province holds your contract too.'
:cs.level==='domestic'?'A two-season contract. T20s first, then the four-day side picks on form.'
:cs.level==='school'?'A season of school cricket. A club the season after.':'Club cricket first. The province is watching.';


var presetBox=h('div','pcu-presets');
function paintPresets(){
presetBox.innerHTML='';
presetBox.appendChild(K.segmented(C.PRESETS.map(function(p){return{id:p.id,label:p.name};}),cs.preset||'',function(id){
cs.preset=id;cs.ratings=C.presetRatings(role,id);K.refresh();
},'Ratings preset','pui-handseg pcu-presetseg'));
var pm=null;
C.PRESETS.forEach(function(p){if(p.id===cs.preset)pm=p;});
presetBox.appendChild(h('p','sec-note pui-style-note pcu-preset-note',{text:pm?pm.line:'Your own mix. The selectors will judge it.'}));
}
paintPresets();
var groups=GROUPS.map(function(g){
var rows=ratingsMeta().filter(function(r){return r.group===g[1]&&typeof cs.ratings[r.key]==='number';}).map(function(r){
return slider({label:r.label,min:C.RATING.min,max:C.RATING.max,value:cs.ratings[r.key]||40,aria:r.label+', '+C.RATING.min+' to '+C.RATING.max,fid:'c-r-'+r.key,
onInput:function(v){
cs.ratings[r.key]=v;
var was=cs.preset;
cs.preset=C.presetOf(cs.ratings,role);
if(cs.preset!==was)paintPresets();
paint();
}});
});
return h('div','pcu-group',{role:'group','aria-label':g[0]},[h('small','pcu-group-t',{text:g[0]})].concat(rows));
});
paint();

var go=btn('btn-primary btn-block pui-go',[h('span',null,{text:'NEXT'}),icon('next')],function(){
K.act('onCustomDone',[{age:cs.age,level:cs.level,team:cs.team,preset:cs.preset,ratings:cs.ratings,role:role,nation:code}],function(){});
},{fid:'go'});
go.setAttribute('data-primary','');
var colA=h('div','pui-col',null,[label('AGE',ageV),ageSl,label('STARTING LEVEL'),lvBox,label('THE TEAM',h('span','pui-label-note',{text:teamNote})),teamGrid,
h('p','sec-note pcu-team-note',{text:teamLine})]);
var colB=h('div','pui-col',null,[label('RATINGS',h('span','pcu-ovr',null,[h('small',null,{text:'OVR '}),ovrEl])),presetBox].concat(groups));
return K.panelScreen({
title:'CUSTOM CAREER',cls:'pui-panel--setup pcu-panel panel--wide',bodyCls:'pui-2col',scrollKey:'custom',
right:h('span','pui-step num',{text:'STEP 2 OF 3'}),
body:[notes,colA,colB],
foot:[summary,go]
});
},'Custom career',false);
})(window.TC=window.TC||{});
