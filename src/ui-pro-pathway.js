













(function(TC){
'use strict';
var PUI=TC.ProUI;
if(!PUI|| !PUI.kit)return;
var K=PUI.kit,h=K.h,icon=K.icon,upper=K.upper,str=K.str,num=K.num,arr=K.arr,clamp=K.clamp;
function PW(){return TC.ProPathway||null;}
function watchOf(p){try{return PW()&&p?PW().watch(p):null;}catch(e){return null;}}
var REQ={ovr:'OVR',form:'FORM',perf:'SEASON',exp:'DOMESTIC MATCHES',games:'MATCHES',age:'AGE',flag:'',
out:'DOMESTIC CRICKET',

trail_runs:'TRAIL: RUNS',trail_wkts:'TRAIL: WICKETS',trail_avg:'TRAIL: AVERAGE',
rival:''};

function rowCls(r){return'ppw-row'+(r.met?' is-met':r.cusp?' is-cusp':r.far?' is-far':'');}
function bar(r){
var pct=Math.round(clamp(num(r.pct,0),0,1)*100);
return h('span','ppw-bar',{role:'meter','aria-valuemin':'0','aria-valuemax':'100','aria-valuenow':String(pct),'aria-label':r.label+': '+pct+'%'},
h('i',null,{style:{width:Math.max(r.pct>0?4:0,pct)+'%'}}));
}


function hubMeter(p){
var w=watchOf(p);
if(!w|| !w.rows.length)return null;
var rows=w.rows.map(function(r){
return h('li',rowCls(r),{'data-lvl':r.id},[h('span','ppw-lbl',{text:r.label}),bar(r),h('span','ppw-why',{text:r.short})]);
});
var near=w.rows.filter(function(r){return!r.far;})[0]||w.rows[0];
var el=K.tap('ppw-meter'+(w.far?' is-far':''),{'data-fid':'ppw-meter','aria-label':'Selectors are watching: '+near.label+', '+near.short.toLowerCase()+'. Open the details'},[
h('span','ppw-head',null,[icon('eye'),h('b',null,{text:w.title}),icon('next','ppw-go')]),
h('ul','ppw-rows',null,rows),
w.board?rivalStrip(w.board):null,
w.line?h('p','ppw-line',{text:w.line}):null
],function(){sheet(p);});
return el;
}


function ordS(n){var v=n%100;return n+(v>=11&&v<=13?'TH':n%10===1?'ST':n%10===2?'ND':n%10===3?'RD':'TH');}
function avgS(v){return v===null||v===undefined?'\u2014':Number(v).toFixed(1);}


function rivalStrip(b){
var q=b.rival.part,what=q.k==='bat'?'batting average':'bowling average';
return h('span','ppw-rv'+(b.off===0?' is-in':''),{'data-rv':b.rival.short,
'aria-label':'The man to beat: '+b.rival.name+'. '+what+': you '+avgS(q.have)+', him '+avgS(q.mark)+'. '+ordS(b.place).toLowerCase()+' of '+b.of+' in the selectors\u2019 order'},[
h('span','ppw-rv-a',null,[h('b',null,{text:'TO BEAT'}),h('span','ppw-rv-n',{text:b.rival.short}),h('span','ppw-rv-v num',{text:'YOU '+avgS(q.have)+' v '+avgS(q.mark)})]),
h('span','ppw-rv-b',null,[h('span',null,{text:b.head}),h('b','num',{text:ordS(b.place)+' OF '+b.of})])
]);
}
var BOARD_NOTE='Ranked by the selectors, not by average. The bars show how they rate each player.';

function boardEl(b){
var rows=b.rows.map(function(r){
return h('li','ppw-bd-r'+(r.me?' is-me':'')+(r.side?' is-side':'')+(r.place===b.places?' is-cut':'')+(r.rival?' is-rv':''),null,[
h('span','ppw-bd-p num',{text:String(r.place)}),


h('span','ppw-bd-n'+(r.rival&&str(r.short).length>=12?' is-wrap':''),null,[h('b',null,null,h('span',null,{text:r.short,style:{'--n':String(Math.max(6,str(r.short).length))}})),r.rival?h('i','ppw-bd-tag',{text:r.side?'TO BEAT':'PASSED'}):null]),
bar({pct:r.pct,label:r.short}),
h('span','ppw-bd-v num',{text:avgS(r.avg)})
]);
});
return h('section','ppw-board'+(b.off===0?' is-in':''),{'data-lvl':'board'},[
h('div','ppw-lvl-h',null,[h('b',null,{text:b.title}),h('small',null,{text:b.head})]),
h('p','ppw-lvl-t',{text:b.line}),
h('div','ppw-bd-k',null,[h('span',null,{text:(b.places===1?'ONE PLACE':b.places+' PLACES')+' IN THE SIDE'}),h('span',null,{text:b.col})]),
h('ol','ppw-bd',null,rows),


h('p','ppw-bd-note',{'data-fid':'board-note',text:BOARD_NOTE})
]);
}
function chips(list){

var flat=[];
arr(list).forEach(function(q){if(q&&q.chips&&q.chips.length)q.chips.forEach(function(c){flat.push(c);});else if(q)flat.push(q);});
var reqs=flat.filter(function(q){return REQ[q.k]!==undefined&&(q.k!=='flag'|| !q.ok);}).map(function(q){
return h('li','ppw-req'+(q.ok?' is-ok':''),null,[h('span',null,{text:q.label||REQ[q.k]||upper(q.short)}),h('b','num',{text:reqVal(q)}),q.ok?icon('check','ppw-req-ic'):h('i','ppw-req-ic',{'aria-hidden':'true'})]);
});
return reqs.length?h('ul','ppw-reqs',null,reqs):null;
}

function reqVal(q){
if(q.k==='rival')return q.val;
if(q.k==='flag'||q.k==='age')return q.ok?'YES':'NOT YET';
if(q.k==='trail_avg')return(q.have?q.have:'\u2014')+' ('+q.need+')';

var need=Math.ceil(q.need),have=Math.round(q.have);

return q.ok?have+' / '+Math.min(have,need):Math.min(have,need-1)+' / '+need;
}


function sheet(p){
var body=sheetBody(p,false);
if(!body)return null;
if(TC.ProUI&&typeof TC.ProUI.has==='function'&&TC.ProUI.has('selectors')){
body.appendChild(K.btn('btn-secondary btn-block ppw-page',[icon('eye'),h('span',null,{text:'THE SELECTORS\u2019 PAGE'}),icon('next')],function(){
K.closeModal(true);
K.open('selectors',{});
},{fid:'ppw-page'}));
}
return K.openModal(body,{cls:'ppw-sheet',label:'Selectors are watching'});
}

function sheetBody(p,embedded){
var w=watchOf(p);
if(!w)return null;
var secs=w.rows.map(function(r){

var other=r.id==='national'&&w.board&&w.board.other&& !r.met?w.board.other:null,otherEl=other?chips(other.reqs):null;
return h('section','ppw-lvl '+rowCls(r).replace('ppw-row',''),{'data-lvl':r.id},[
h('div','ppw-lvl-h',null,[h('b',null,{text:r.label}),h('small',null,{text:upper(r.team||'')})]),
h('div','ppw-lvl-bar',null,[bar(r),h('span','ppw-why',{text:r.short})]),
h('p','ppw-lvl-t',{text:r.text}),
r.when&& !r.far?h('p','ppw-lvl-when',null,[icon('calendar'),h('span',null,{text:r.when})]):null,
chips(r.reqs),
otherEl?h('p','ppw-lvl-or',{text:other.route==='rival'?'OR PAST THE MAN IN POSSESSION':'OR ON RATINGS ALONE'}):null,
otherEl
]);
});
var fast=PW()?PW().fasts(p):[];
var fastEl=fast.length?h('ul','ppw-fast',null,fast.map(function(f){
return h('li',null,[icon('up'),h('span',null,{text:(f.k==='draft'?'Drafted, uncapped':'Fast-tracked from club cricket')+' at '+f.age+' (season '+f.s+')'})]);
})):null;
return h('div','ppw-sheet-b'+(embedded?' ppw-sheet-b--page':''),embedded?null:{'data-scroll':'ppw-sheet'},[
embedded?null:h('div','ppw-sheet-h',null,[icon('eye'),h('b',null,{text:w.title})]),
w.injured?h('p','ppw-sheet-sub is-hurt',{text:'Nobody picks a player in a sling: the calls wait until you are fit.'}):null
].concat(w.board?[boardEl(w.board)]:[],secs,[
fastEl,
h('p','ppw-note',{text:'A breakout season can skip a step.'})
]));
}





function debugCareer(kind,o){
o=o||{};
var Pro=TC.Pro,PD=TC.ProData,PF=TC.ProFlow;
if(!Pro|| !PF||typeof PF._debugUse!=='function')return null;
var nation=o.nation||(TC.Region&&TC.Region.nationOr?TC.Region.nationOr('NAM'):'NAM'),role=o.role||'batter';
var p=Pro.newPlayer({name:o.name||'Tjaart Nel',nation:nation,role:role,style:PD.ROLES[role].styles[0],appearance:null,school:kind==='club16'},1761800000000+(o.seed||0));
var sim=function(q,n,boost,stop,after){
for(var i=0;i<n;i++){
var ev=Pro.nextEvent(q);
if(!ev||(stop&&stop(ev)))break;
Pro.completeMatch(q,Pro.quickSim(q,{event:ev,boost:boost,seed:1000+i}),{simulated:true});
if(after)after(q);
}
};
return PF._debugUse(p,function(q){
if(kind==='club16'){
sim(q,20,6);
Pro.endSeason(q);
var off=q.offers.filter(function(x){return x.team===q.startClub;})[0]||q.offers[0];
if(off)Pro.acceptOffer(q,off.id);
Pro.advanceSeason(q);

var ci=Pro.teamInfo(q.contracts.club.team,q),cm=PD.LEVELS.club.mean+PD.LEVELS.club.spread*(ci?ci.strength:0.5),kk=PD.ROLES[role].weights;
if(o.near)Object.keys(q.ratings).forEach(function(k){if(kk[k])q.ratings[k]=Math.round(cm+9);});
if(o.near){sim(q,3,30);q.form=61;}else{sim(q,2,-10);q.form=34;}
return;
}

var dom=function(){q.contracts.domestic={team:'dom:'+q.home,teamName:Pro.teamInfo('dom:'+q.home).name,level:'domestic',salary:12000,promise:'squad',from:1,until:q.season+2,length:2,perk:'a tracksuit'};};
var thr=Pro.intlThreshold(q),keys=PD.ROLES[role].weights;


var pin=function(v){return function(q2){Object.keys(q2.ratings).forEach(function(k){if(keys[k])q2.ratings[k]=Math.round(v);});q2.form=52;if(q2.formState&&q2.formState.inj)q2.formState.inj=null;};};
dom();
Object.keys(q.ratings).forEach(function(k){if(keys[k])q.ratings[k]=Math.round(thr-14);});
if(kind==='atour')sim(q,60,40,function(ev){return ev.window==='atour'||ev.level==='international';},pin(thr-9));
else sim(q,60,0,function(ev){return ev.window==='atour'||ev.level==='international';});
Pro.endSeason(q);q.offers=[];Pro.advanceSeason(q);
q.contracts.franchise=null;q.intl.status='none';q.intl.atours=0;q.intl.atourSeason=0;
q.age=o.age||19;
dom();
try{Pro.pendingCallups(q).forEach(function(c){Pro.markCallupSeen(q,c.id);});}catch(e){}
var target=kind==='atour'?thr-2:o.near?thr-6.5:thr-18;
Object.keys(q.ratings).forEach(function(k){if(keys[k])q.ratings[k]=Math.round(target);});
q.form=kind==='atour'?62:o.near?50:36;
if(kind==='dropped'){q.intl.status='dropped';q.intl.drops=1;q.intl.sinceDrop=3;q.intl.atours=1;q.intl.caps.T20I={number:81,season:1,vs:'India',matches:6};q.form=48;}

var stop=function(ev){return ev.window==='atour';};






if(kind==='atour')sim(q,40,40,stop,pin(thr-3));
else sim(q,o.near?9:4,o.near?4: -6,stop);
if(kind!=='atour')q.form=o.near?58:36;
if(kind==='atour'){q.form=Math.max(q.form,62);}
});
}

TC.ProPathwayUI={hubMeter:hubMeter,sheet:sheet,sheetBody:sheetBody,_debug:debugCareer};
})(window.TC=window.TC||{});
