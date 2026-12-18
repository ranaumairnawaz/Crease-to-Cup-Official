




















(function(TC){
'use strict';
var MUI=TC.ManagerUI,X=MUI&&MUI.kit;
if(!X)return;
var h=X.h,upper=X.upper,str=X.str,num=X.num,isNum=X.isNum,arr=X.arr,clamp=X.clamp,pill=X.pill,icon=X.icon,
setText=X.setText,toggle=X.toggle,later=X.later,raf=X.raf,K=X.K;
var act=X.act,safe=X.safe,M=X.M,MD=X.MD,mgr=X.mgr;
var AU={};

function marks(t){return X.marks(t).replace(/ T\$/g,function(){return'\u00a0T$';});}

function A(){var m=M();return m&&m.auction?m.auction:null;}
function view(){var m=mgr();return m?safe(function(){return A().view(m);},null):null;}
function persona(id){var P=((MD().AUCTION||{}).personas||{})[id]||{};return{name:P.name||upper(id||''),line:P.line||''};}

function pronA(t,who){return TC.Pron?TC.Pron.fill(String(t),TC.Pron.world?TC.Pron.world(who):who):String(t);}
var CATS=['WK','BA','AL','FA','SP'];
var CAT_AB={WK:'WK',BA:'BAT',AL:'AR',FA:'PACE',SP:'SPIN'};
var WHY={
purse:'Not enough left in the purse for that bid.',squad:'The squad is full at eighteen.',
overseas:'Seven overseas players already. That is the league\'s limit.',roles:'The places left are for the roles still missing.',
holder:'It is already your bid. Wait for another paddle.',closed:'The lot is closed.',player:'He is not in this auction.',none:'There is no auction on.'
};
function sound(s,mine){
var A2=TC.Audio;
if(!A2||typeof A2.play!=='function'|| !s)return;
var map={paddle:mine?['glove_clap',{volume:0.8}]:['ui_toggle',{volume:0.45}],tick:['wait_tick',{volume:0.6}],hammer:['bat_block',{volume:0.9,pitch:0.8}],
thud:['bat_pad',{volume:0.8,pitch:0.7}],bell:['pa_chime',{volume:0.7}]}[s];
if(map){try{A2.play(map[0],map[1]);}catch(e){}}
}
function padEl(p,cls){
var k=p.kit||{};
return h('span','mga-pad mga-pad--'+(p.state||'idle')+(p.mine?' is-mine':'')+(p.rival?' is-rival':'')+' '+(cls||''),{style:{'--pc':k.shirt||'#1E3563','--pc2':k.accent||'#F4ECD8'},
title:p.short||p.code,'aria-label':(p.short||p.code)+': '+({holder:'holding the bid','in':'bidding',out:'out',keen:'interested',idle:'not bidding'}[p.state]||'')},[
h('i','mga-pad-blade',null,h('b',null,{text:p.code||''})),h('i','mga-pad-stick')
]);
}
function needChips(T){
return h('span','mga-needs',null,CATS.map(function(c){
var n=null;
arr(T.needs).forEach(function(x){if(x.cat===c)n=x;});
var have=T.roles?num(T.roles[c],0):0;
return h('i','mga-need'+(n&&n.must?' is-must':n?' is-want':' is-full'),{title:CAT_AB[c]+' '+have+(n?' of '+n.want:'')},[h('b',null,{text:CAT_AB[c]}),h('span','num',{text:String(have)})]);
}));
}
function teamCardEl(T){
var k=T.kit||{},P=T.persona||persona('nerd');
return h('li','mga-team'+(T.mine?' is-mine':''),{style:{'--pc':k.shirt||'#1E3563','--pc2':k.accent||'#F4ECD8'}},[

h('div','mga-team-top',null,[X.crestOf(T.ref,'mga-team-badge'),h('span','mga-team-id',null,[h('b',null,{text:upper(T.name)}),h('small',null,{text:P.name}),
T.rival?h('small','mga-team-rival',null,[icon('flame'),h('span',null,{text:'YOUR RIVAL'+(typeof T.rival==='string'&&((MD().DERBY||{}).personas||{})[T.rival]?' · '+MD().DERBY.personas[T.rival].name:'')})]):null])]),
P.line?h('p','mga-team-line',{text:P.line}):null,
h('div','mga-team-nums',null,[X.kv('PURSE',T.leftText),X.kv('SQUAD',T.squad+'/'+T.squadMax),X.kv('OVERSEAS',T.overseas+'/'+T.overseasMax)]),
needChips(T)
]);
}
function franchisesSheet(v){
v=v||view();
if(!v)return;
X.sheet(h('div','mga-teamsheet',null,[X.sheetTitle('THE FRANCHISES','Every side has its own purse, its own owner and its own idea of what a cricketer is worth.'),
h('ul','mga-teams',null,arr(v.teams).map(teamCardEl))]),{label:'The franchises',key:'teams'});
}
AU.franchisesSheet=franchisesSheet;

function myStrip(v){
var me=v&&v.my;
if(!me)return null;
return h('div','mga-strip',null,[X.kv('PURSE',me.leftText),X.kv('MAX BID',me.maxBidText),X.kv('SQUAD',me.squad+'/'+me.squadMax),X.kv('OVERSEAS',me.overseas+'/'+me.overseasMax),needChips(me)]);
}


MUI.define('auction_pre',function(d){
var m=mgr(),v=view(),S=X.state(),ui=S.ui.apre||(S.ui.apre={});
if(!v|| !v.pre)return X.panel({title:'AUCTION DAY',body:[K.empty('The auction isn\u2019t ready yet.','gavel')]});
var pre=v.pre,mega=pre.kind==='mega',squad=arr(pre.squad);
if(ui.season!==v.season){ui.season=v.season;ui.order=squad.filter(function(c){return c.keep;}).sort(function(a,b){return num(b.price,0)-num(a.price,0);}).map(function(c){return c.id;});}
var apply=function(ids){
var r=mega?safe(function(){return A().retain(m,ids);},{error:'none'}):safe(function(){return A().release(m,ids);},{error:'none'});
if(r&&r.error){X.toast({text:{count:'Four at most.',overseas:mega?'Two overseas at most.':'Seven overseas at most.',squad:'Eighteen at most. Release one more.',roles:'That leaves no room for the roles still missing.',purse:'That leaves too little in the purse for a squad.'}[r.error]||'The league office says no.'});X.refresh();return;}
if(mega)ui.order=ids.slice();
X.dirty();X.sfx('ui_toggle');X.refresh();
};
var keptIds=squad.filter(function(c){return c.keep;}).map(function(c){return c.id;});
var rows=squad.map(function(c){
var on= !!c.keep,idx=mega?ui.order.indexOf(c.id): -1;
var right=mega?(on?[h('b','mga-slab num',{text:c.priceText||''}),h('small',null,{text:c.capped?'SLAB '+(idx+1):'UNCAPPED'})]:[h('small',null,{text:'TO THE POOL'})])
:(on?[h('b','mga-slab num',{text:c.salaryText||''}),h('small',null,{text:'KEPT'})]:[h('b','mga-slab is-off',{text:'RELEASED'}),h('small',null,{text:'FREES '+(c.salaryText||'')})]);
return h('li','mga-keep'+(on?' is-on':''),null,K.tap('mg-row mga-keeprow',{'aria-pressed':on?'true':'false','data-fid':'keep-'+c.id,'aria-label':c.name+(on?(mega?', retained':', kept'):(mega?', not retained':', released'))},[
X.ovrBox(c.ovr),
h('span','mg-prow-txt',null,[h('b','tc-fit mg-prow-n',null,X.nameEl('span',null,upper(c.name))),
h('small','mg-prow-m',null,[X.flag(c.nation,'mga-flag'),h('span','mga-meta',{text:marks(CAT_AB[c.cat]+' · '+c.age+(c.overseas?' · OVERSEAS':'')+(c.suggested?' · ASSISTANT':'')+(c.estimateText?' · EST '+c.estimateText:''))})])]),
h('span','mga-keep-r',null,right)
],function(){
if(mega){var ids=ui.order.filter(function(x){return keptIds.indexOf(x)>=0;});var i=ids.indexOf(c.id);if(i>=0)ids.splice(i,1);else ids.push(c.id);apply(ids);}
else{var rel=squad.filter(function(x){return!x.keep;}).map(function(x){return x.id;}),j=rel.indexOf(c.id);if(j>=0)rel.splice(j,1);else rel.push(c.id);apply(rel);}
}));
});
var strip=h('div','mga-strip',null,[X.kv(mega?'RETAINED':'KEPT',mega?keptIds.length+'/'+pre.max:keptIds.length+'/'+v.rules.max),X.kv('COST',pre.costText),X.kv('PURSE LEFT',pre.leftText)]);
var intro=mega?'THE MEGA AUCTION: every contract ends. Keep up to '+pre.max+' ('+pre.overseasMax+' overseas at most), in slab order: '+pre.slabs.map(X.money).join(', ')+'; an uncapped man '+X.money(pre.uncapped)+'. The rest go under the hammer. Tap a man to keep him, or to let him go.'
:'THE MINI AUCTION: the squad carries over at its salaries. Release whom you like: at most '+v.rules.max+' kept, '+v.rules.overseas+' overseas. The money they free goes back in the purse. Tap a man to release him, or to keep him.';

var tools=h('div','mga-tools',null,[
K.btn('btn-secondary btn-sm',[icon('squad'),h('span',null,{text:'FRANCHISES'})],function(){franchisesSheet(v);},{fid:'pre-teams',label:'The franchises'}),
K.btn('btn-secondary btn-sm',[icon('dice'),h('span',null,{text:'ASSISTANT'})],function(){
var sg=safe(function(){return A().suggest(m);},null);
if(!sg)return;
if(mega)apply(sg.ids);else apply(squad.filter(function(c){return sg.ids.indexOf(c.id)<0;}).map(function(c){return c.id;}));
X.toast({text:'The assistant\u2019s picks are on your list.'});
},{fid:'pre-sug',label:'The assistant\'s picks'})
]);
var body=[h('div','mga-pre-head',null,[icon('gavel','mga-pre-ic'),h('span',null,[h('b',null,{text:mega?'RETENTIONS':'RELEASES'}),h('small',null,{text:'SEASON '+v.season+' · '+upper(v.my?v.my.name:'')})])]),
X.note(intro),strip,tools,X.card(mega?'YOUR SQUAD':'YOUR SQUAD AT ITS SALARIES',h('span','num',{text:String(squad.length)}),[h('ol','mg-rows',null,rows)])];
var foot=[
X.primary(X.holdBtn('btn-primary btn-block',[h('span',null,{text:'CONFIRM'}),icon('check')],function(el){X.busyBtn(el,true);act('auctionConfirm');},{fid:'pre-go',hint:'HOLD TO CONFIRM',busy:'TO THE ROOM\u2026',label:'Confirm'}))
];

var scr=X.panel({title:'AUCTION DAY',cls:'mga-panel mga-panel--pre panel--wide',cols:{a:body.slice(0,4),b:body.slice(4)},foot:foot,scrollKey:'apre'});
scr.__back=function(){act('auctionLeave');return true;};
return scr;
},'Auction day: retentions');


var CAT_FILTERS=[{id:'',label:'ALL'},{id:'WK',label:'KEEPERS'},{id:'BA',label:'BATTERS'},{id:'AL',label:'ALL-ROUNDERS'},{id:'FA',label:'QUICKS'},{id:'SP',label:'SPINNERS'}];
var STATUS=[{id:'q',label:'TO COME'},{id:'targets',label:'MY TARGETS'},{id:'sold',label:'SOLD'},{id:'unsold',label:'UNSOLD'},{id:'',label:'EVERYONE'}];
function targetSheet(row,onDone){
var m=mgr(),v=view(),me=v&&v.my,maxBid=me?me.maxBid:1e7,base=num(row.base,20000);
var cur=num(row.target,0)||num(row.estimate,0)*1.15||base*3;
cur=clamp(Math.round(cur/5000)*5000,base,Math.max(base,maxBid));
var out=h('b','mga-tgt-v num',{text:X.money(cur)});
var rng=h('input','mga-range',{type:'range',min:String(base),max:String(Math.max(base,maxBid)),step:'5000',value:String(cur),'aria-label':'Most you will pay','data-fid':'tgt-range'});
rng.addEventListener('input',function(){cur=Number(rng.value);setText(out,X.money(cur));});
rng.addEventListener('keydown',function(ev){ev.stopPropagation();});
var save=function(){
var r=safe(function(){return A().target(m,row.id,cur);},{error:'none'});
if(r&&r.ok){X.dirty();X.toast({text:'On the list: '+str(row.name)+', up to '+r.maxText+'.'});}else X.toast({text:WHY[r&&r.error]||'Couldn\u2019t complete that.'});
X.closeSheet(true);if(onDone)onDone();
};
X.sheet(h('div','mga-tgtsheet',null,[
X.sheetTitle('TARGET',null),
h('p','mga-tgt-name',null,[X.nameEl('b',null,upper(row.name)),h('small',null,{text:marks(CAT_AB[row.cat]+' · '+X.nationName(row.nation)+' · '+row.age+' · OVR '+row.ovr)})]),
h('div','mga-tgt-nums',null,[X.kv('BASE',row.baseText),isNum(row.estimate)?X.kv('ASSISTANT',row.estimateText||X.money(row.estimate)):null,X.kv('YOUR PURSE',me?me.maxBidText:'\u2014')]),
h('div','mga-tgt-pick',null,[h('small',null,{text:'THE MOST YOU WILL PAY'}),out]),rng,
X.note(pronA('SIM TO MY TARGETS stops at {his} lot. With THE ASSISTANT on, they bid for you up to this.',row)),
h('div','mga-tgt-acts',null,[row.target?K.btn('btn-ghost','REMOVE',function(){safe(function(){return A().target(m,row.id,null);});X.dirty();X.closeSheet(true);if(onDone)onDone();},{fid:'tgt-del'}):null,
X.primary(K.btn('btn-primary',[h('span',null,{text:row.target?'UPDATE':'ADD TARGET'}),icon('star')],save,{fid:'tgt-save'}))])
]),{label:'Target',key:'tgt',cls:'mg-sheet--narrow'});
}
AU.targetSheet=targetSheet;
MUI.define('auction_cat',function(d){
var m=mgr(),v=view(),S=X.state(),ui=S.ui.acat||(S.ui.acat={cat:'',st:'q'});
if(!v)return X.panel({title:'THE CATALOGUE',body:[K.empty('No catalogue yet.','gavel')]});
var rows=safe(function(){return A().pool(m,{cat:ui.cat||undefined,status:ui.st&&ui.st!=='targets'?ui.st:undefined});},[]);
if(ui.st==='targets')rows=rows.filter(function(r){return r.target;});
var sets=[],bySet={};
rows.forEach(function(r){if(!bySet[r.set]){bySet[r.set]=[];sets.push(r.set);}bySet[r.set].push(r);});
var flat=[];
sets.forEach(function(s){flat.push({head:s,n:bySet[s].length});bySet[s].forEach(function(r){flat.push(r);});});
var make=function(r){
if(r.head)return h('li','mga-set',null,[h('h3','mg-stamp',{text:r.head}),h('span','num',{text:String(r.n)})]);
var st=r.status==='sold'?h('small','mga-cat-st is-sold num',{text:X.money(r.price)+' · '+upper((X.teamOf(r.to).shortName||r.to||''))})
:r.status==='unsold'?h('small','mga-cat-st is-unsold',{text:'UNSOLD'}):h('small','mga-cat-st num',{text:marks('BASE '+r.baseText+(isNum(r.estimate)?' · EST '+(r.estimateText||X.money(r.estimate)):''))});
return h('li','mga-cat'+(r.target?' is-target':'')+(r.status!=='waiting'?' is-gone':''),null,[
K.tap('mg-row mga-catrow',{'data-fid':'lot-'+r.id,'aria-label':'Lot '+r.number+': '+r.name},[
h('b','mga-lotn num',{text:String(r.number)}),
h('span','mg-prow-txt',null,[h('b','tc-fit mg-prow-n',null,X.nameEl('span',null,upper(r.name))),
h('small','mg-prow-m',null,[X.flag(r.nation,'mga-flag'),h('span','mga-meta',{text:marks(CAT_AB[r.cat]+' · '+r.age+(r.capped?' · CAPPED':'')+(r.overseas?' · OS':''))})]),st]),
X.ovrBox(r.ovr,'mg-xi-ovr')
],function(){X.playerCard(r.id,{actions:r.status==='waiting'?[K.btn('btn-primary btn-sm',[icon('star'),h('span',null,{text:r.target?'YOUR TARGET · '+X.money(r.target):pronA('TARGET {HIM}',r)})],function(){X.closeSheet(true);targetSheet(r,X.refresh);},{fid:'pc-tgt'})]:null});}),
r.status==='waiting'?K.tap('mga-star'+(r.target?' is-on':''),{'aria-pressed':r.target?'true':'false','aria-label':r.target?'Target, up to '+X.money(r.target)+'. Change.':pronA('Make {him} a target',r),'data-fid':'star-'+r.id},[icon('star')],function(){targetSheet(r,X.refresh);}):null
]);
};
var tg=arr(v.targets).filter(function(t){return t.status==='waiting';}).length;
var body=[myStrip(v),K.chipRow(CAT_FILTERS,ui.cat,function(c){ui.cat=c;X.refresh();},'Role'),K.chipRow(STATUS,ui.st,function(s){ui.st=s;X.refresh();},'Status'),
X.note(tg?tg+' '+X.plural(tg,'TARGET')+' on your list. \u2606 a man to add him; SIM TO MY TARGETS takes you to his lot.':'Star the men you want and set the most you will pay. Gordon reads them out in this order.'),
flat.length?X.lazyList('ol','mga-cats',flat,make,26,12):K.empty('No players match. Try another filter.','gavel')];
var live=v.phase==='live'||v.phase==='accel';
var foot=[X.primary(K.btn('btn-primary btn-block',[h('span',null,{text:live?(d.fromRoom?'BACK TO THE ROOM':'ENTER THE ROOM'):'BACK'}),icon('next')],function(){
if(d.fromRoom)X.back();else if(live)X.show('auction_room',{},{root:true});else X.back();
},{fid:'cat-go'}))];

var scr=X.panel({title:'THE CATALOGUE',cls:'mga-panel mga-panel--cat panel--wide',cols:{a:body.slice(0,4),b:body.slice(4)},foot:foot,scrollKey:'acat-'+ui.cat+ui.st});
return scr;
},'The catalogue');


var R={t:0,on:false,el:null,refs:null,stampUntil:0,hidden:false,lastLot: -1,wait:0,due:0,timer:null,quiet:false,feed:null,lastT:null};
function roomUp(){var S=X.state();return R.on&&S.screen==='auction_room'&& !S.hidden&& !S.sheet&& !R.hidden&& !(MUI.isBusy&&MUI.isBusy());}
function stopClock(){clearTimeout(R.t);R.t=0;R.due=0;ring(0);}
function schedule(ms){
clearTimeout(R.t);
R.wait=ms;R.due=Date.now()+ms;
ring(ms);
R.t=later(tick,ms);
}

function resume(){if(!R.on)return;var left=R.due?Math.max(400,R.due-Date.now()):900;if(!roomUp())return;schedule(left);}
function ring(ms){
var c=R.refs&&R.refs.ringFg;
if(!c)return;
var C=2*Math.PI*21;
c.style.transition='none';
c.style.strokeDasharray=C.toFixed(2);
c.style.strokeDashoffset='0';
if(!ms||K.reducedMotion()){c.style.strokeDashoffset=ms?'0':C.toFixed(2);return;}
void c.getBoundingClientRect();
c.style.transition='stroke-dashoffset '+ms+'ms linear';
c.style.strokeDashoffset=C.toFixed(2);
}
function tick(){
R.t=0;
if(!roomUp()){R.due=R.due||Date.now()+600;return;}
var m=mgr(),ev=safe(function(){return A().step(m);},null);
if(!ev){afterPhase();return;}
handle(ev);
}

function afterPhase(){
var v=view();
if(!v){stopClock();return;}
if(v.phase==='done'){stopClock();R.on=false;act('auctionFinish');return;}
if(v.phase==='pre'){stopClock();R.on=false;X.show('auction_pre',{},{root:true});}
}
function handle(ev){
var v=view();
if(!v)return;
var me=v.my?v.my.ref:null,mine=ev.team&&ev.team===me;
if(ev.t==='round'){stopClock();sound('bell');R.on=false;X.dirty();X.show('auction_round',{ev:ev},{root:true});return;}
if(ev.t==='done'){stopClock();sound('bell');R.on=false;act('auctionFinish');return;}
paint(v,ev);
if(ev.t==='sold'||ev.t==='unsold'){
sound(ev.t==='sold'?'hammer':'thud');

var hold=showStamp(v,ev)?3200:1800;
R.stampUntil=Date.now()+hold;
if((v.progress.done%6)===0)X.dirty();
schedule(hold);
return;
}
sound(ev.sound,mine);
var can=v.lot&&v.lot.canBid&&v.lot.canBid.ok;
var T=v.timer||{step:900,going:1200,human:3500};
if(ev.t==='open')schedule(v.lot&&v.lot.target?T.human:can?1600:1100);
else if(ev.t==='going1')schedule(can?T.human:T.going);
else if(ev.t==='going2')schedule(can?Math.max(T.going,1800):T.going);
else if(ev.t==='out')schedule(700);
else schedule(T.step);
}


function showStamp(v,ev){
var st=R.refs&&R.refs.stamp;
if(!st)return false;
var sold=ev.t==='sold',T=sold?X.teamOf(ev.team):null,post=null;
if(ev.feed&&ev.feed.t){
var V=(TC.ProFeed&&TC.ProFeed.VOICES)||MD().VOICES||{},vo=V[ev.feed.h]||{handle:'@'+ev.feed.h};
post=h('p','mga-stamp-feed',null,[h('b',null,{text:vo.handle||''}),h('span',null,{text:' '+ev.feed.t})]);
}
st.innerHTML='';
X.append(st,[h('b','mga-stamp-w',{text:sold?'SOLD':'UNSOLD'}),h('span','mga-stamp-t',{text:sold?'TO THE '+upper(T.name||'')+', '+ev.priceText:'BACK IN THE BOX'}),post]);
st.className='mga-stamp is-on '+(sold?'is-sold':'is-unsold')+(sold&&v.my&&ev.team===v.my.ref?' is-mine':'')+(post?' has-feed':'');
st.style.setProperty('--pc',sold&&T.kit?T.kit.shirt:'#5A6170');


if(post&&st.scrollHeight>st.clientHeight+1){st.removeChild(post);st.classList.remove('has-feed');post=null;}
return!!post;
}
function clearStamp(){
if(!R.refs)return;
R.refs.stamp.className='mga-stamp';
}


function fitTalk(){
var t=R.refs&&R.refs.talk;
if(!t)return;
t.classList.remove('is-tight','is-tighter');
if(t.scrollHeight<=t.clientHeight+1)return;
t.classList.add('is-tight');
if(t.scrollHeight<=t.clientHeight+1)return;
t.classList.add('is-tighter');
}

function roomTitle(v){return v&&v.preview?'THE PREVIEW':v&&v.lot?upper(v.lot.set):'THE ROOM';}

function lotCard(lot,v){
var p=lot.player||{},nat=TC.ProData&&TC.ProData.nation?TC.ProData.nation(p.nation):null,kit=(nat&&nat.kit)||{};
var t20=p.t20,line=t20?(p.cat==='FA'||p.cat==='SP'?(t20.wkts||0)+' WKTS · ECON '+(isNum(t20.econ)?t20.econ.toFixed(1):'\u2014'):X.fmtInt(t20.runs)+' RUNS · SR '+(isNum(t20.sr)?t20.sr.toFixed(0):'\u2014'))
+' · '+t20.m+' T20s':'NO T20 NUMBERS YET';
var tags=[pill(h('b',null,{text:p.capped?'CAPPED':'UNCAPPED'}),p.capped?'mga-tag--capped':''),p.overseas?pill(h('b',null,{text:'OVERSEAS'}),'mga-tag--os'):null,p.star?pill(h('b',null,{text:'STAR'}),'mg-pill--gold'):null];
var face=h('div','pui-prof-face mg-face mga-face',{style:{'--kit':kit.shirt||'#1E3563','--kit2':kit.accent||'#3FD0E8'}},K.lazyPortrait(p.look,K.kitOf(nat||null),'mg-face-img'));

return h('div','mga-lot',null,[
h('div','mga-lot-main',null,[face,h('div','mga-lot-id',null,[
h('b','tc-fit mga-lot-name',null,X.nameEl('span',null,upper(p.name||''))),
h('small',null,null,[X.flag(p.nation,'mga-flag'),h('span',null,{text:marks(upper(p.roleWord||'')+' · '+upper(p.nationName||'')+' · '+p.age)})]),
h('span','mga-lot-row',null,[X.ovrBox(p.ovr,'mga-lot-ovr'),X.formChip(p.form)].concat(tags)),
h('small','mga-lot-t20 num',{text:marks(line)})
])]),
h('div','mga-lot-foot num',null,[h('span',null,[h('small',null,{text:'BASE '}),h('b',null,{text:lot.baseText})]),h('span',null,[h('small',null,{text:'ASSISTANT '}),h('b',null,{text:p.estimateText||'\u2014'})]),
lot.target?h('span','mga-lot-tgt',null,[icon('star'),h('b',null,{text:'MAX '+X.money(lot.target)})]):null])
]);
}

function paint(v,ev){
var Rf=R.refs,lot=v.lot;
if(!Rf|| !lot)return;
if(lot.index!==R.lastLot){
R.lastLot=lot.index;
Rf.lastPrice='';
Rf.lotBox.innerHTML='';
Rf.lotBox.appendChild(lotCard(lot,v));
clearStamp();
setText(Rf.title,roomTitle(v));
}else if(Date.now()>=R.stampUntil)clearStamp();
var held=lot.holder;


var beat=ev?ev.t:'',pTxt=lot.holder?lot.priceText:lot.baseText;
Rf.priceBox.setAttribute('data-beat',beat==='going1'||beat==='going2'?beat:lot.done?'done':beat==='bid'||beat==='new'?'bid':'open');
if(held&&Rf.lastPrice&&Rf.lastPrice!==pTxt&& !K.reducedMotion()){Rf.priceBox.classList.remove('is-bump');void Rf.priceBox.offsetWidth;Rf.priceBox.classList.add('is-bump');}
Rf.lastPrice=pTxt;
setText(Rf.price,lot.holder?lot.priceText:lot.baseText);
toggle(Rf.price,'is-base',!lot.holder);
toggle(Rf.priceBox,'is-mine',!!(held&&held.mine));
Rf.priceBox.style.setProperty('--pc',held?(X.teamOf(held.ref).kit||{}).shirt||'#3FD0E8':'#3FD0E8');
setText(Rf.holder,held?(held.mine?'YOUR BID':'THE '+upper(held.name)):lot.done?'':'BASE PRICE · NO BIDS YET');

var said=ev?((ev.t==='sold'||ev.t==='unsold')&&ev.aside?ev.aside:ev.line):null;
if(said){setText(Rf.line,'"'+said+'"');Rf.line.classList.remove('is-new');void Rf.line.offsetWidth;Rf.line.classList.add('is-new');fitTalk();}
Rf.pads.innerHTML='';
X.append(Rf.pads,arr(lot.paddles).map(function(p){return padEl(p);}));
var cb=lot.canBid||{},me=v.my;
var nextText=lot.nextText||'';
setText(Rf.bidT,cb.ok?'BID '+nextText:lot.done?'SOLD':cb.why==='holder'?'YOUR BID':'NO BID');
setText(Rf.bidS,cb.ok?(me?'PURSE '+me.maxBidText:''):WHY[cb.why]?{purse:'NOT IN THE PURSE',squad:'SQUAD FULL',overseas:'OVERSEAS FULL',roles:'ROLES FIRST',holder:'YOU HOLD IT',closed:'THE LOT IS CLOSED'}[cb.why]||'':'');
Rf.bid.setAttribute('aria-disabled',cb.ok?'false':'true');
toggle(Rf.bid,'is-disabled',!cb.ok);
Rf.bid.__why=cb.why;
if(Rf.strip.parentNode){var ns=myStrip(v);Rf.strip.parentNode.replaceChild(ns,Rf.strip);Rf.strip=ns;}
setText(Rf.prog,'LOT '+lot.number+' / '+v.progress.lots);
var tg=arr(v.targets).filter(function(t){return t.status==='waiting';}).length;
setText(Rf.simT,tg?'SIM TO MY TARGETS':'SIM TO THE END');
Rf.simB.__targets=tg;
}
function onBid(){
var m=mgr(),r=safe(function(){return A().bid(m);},{error:'none'});
if(r&&r.error){X.toast({text:WHY[r.error]||'Couldn\u2019t complete that.'});return;}
clearTimeout(R.t);
handle(r);
}
function onPass(){
var m=mgr();
stopClock();
var evs=safe(function(){return A().pass(m);},[]);
var last=evs.length?evs[evs.length-1]:null;
if(last)handle(last);else tick();
}
function onSimTo(){
var m=mgr(),tg=R.refs&&R.refs.simB&&R.refs.simB.__targets;
stopClock();
MUI.busy(tg?'TO YOUR NEXT TARGET\u2026':'THE ROOM MOVES ON\u2026',null);
later(function(){
var r=safe(function(){return A().simTo(m);},{stopped:'done'});
MUI.busy(null);
X.dirty();
if(r.stopped==='round'){R.on=false;X.show('auction_round',{ev:r.round},{root:true});return;}
if(r.stopped==='done'){R.on=false;act('auctionFinish');return;}
var v=view();
if(v){paint(v,r.open||null);if(r.open)handle(r.open);else schedule(1200);}
},60);
}
function onAuto(){
var m=mgr(),v0=view();
stopClock();
R.on=false;
MUI.busy('THE ASSISTANT HAS THE PADDLE\u2026',null);
var pv= !!(v0&&v0.preview);
later(function(){
safe(function(){return A().simRest(m,{autopick:true});});
MUI.busy(null);
act('auctionFinish');

if(!pv)act('auctionNight',{tapeOnly:true});
},60);
}
function roomMenu(){
var v=view();
X.sheet(h('div','mga-menu',null,[X.sheetTitle('THE ROOM',v?'SEASON '+v.season+' · '+upper(v.kind)+' AUCTION · '+v.progress.done+' OF '+v.progress.lots+' LOTS':''),
K.btn('btn-secondary btn-block',[icon('news'),h('span',null,{text:'THE CATALOGUE'})],function(){X.closeSheet(true);X.show('auction_cat',{fromRoom:true});},{fid:'room-cat'}),
K.btn('btn-secondary btn-block',[icon('squad'),h('span',null,{text:'THE FRANCHISES'})],function(){X.closeSheet(true);franchisesSheet(v);},{fid:'room-teams'}),
K.btn('btn-ghost btn-block',[icon('back'),h('span',null,{text:'LEAVE THE ROOM'})],function(){X.closeSheet(true);stopClock();R.on=false;act('auctionLeave');},{fid:'room-leave'}),
X.note(v&&v.preview?'The preview: nothing here is kept. Leave whenever you like; the real room opens in a franchise season.'
:'Leaving pauses the auction. The bidding waits for you.')
]),{label:'The room',key:'room',cls:'mg-sheet--narrow',onClose:function(){later(resume,60);}});
}
MUI.define('auction_room',function(d){
var v=view();
if(!v|| !(v.phase==='live'||v.phase==='accel')){
R.on=false;
later(afterPhase,0);
return X.panel({title:'THE ROOM',body:[K.empty('The auction is over.','gavel')]});
}
var ringSvg='<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" class="mga-ring-bg"/><circle cx="24" cy="24" r="21" class="mga-ring-fg" transform="rotate(-90 24 24)"/></svg>';
var title=h('span',null,{text:roomTitle(v)});
var prog=h('small','mga-prog num');
var menuB=K.btn('btn-icon pui-iconbtn mga-menubtn',icon('slots'),function(){roomMenu();},{label:'The room\'s menu',fid:'room-menu'});
var backB=K.btn('btn-icon panel-back mga-backbtn',icon('back'),function(){X.back();},{label:'Leave the room',back:true,fid:'room-back'});
var head=h('div','mga-head',null,[backB,h('div','mga-head-t',null,[h('b',null,[icon('gavel'),title]),prog]),menuB]);
var lotBox=h('div','mga-lotbox');
var stamp=h('div','mga-stamp',{role:'status','aria-live':'assertive'});
var price=h('b','mga-price num'),holder=h('small','mga-holder');
var ringEl=h('span','mga-ring',{html:ringSvg});
var priceBox=h('div','mga-bidbox',null,[ringEl,h('span','mga-bidbox-t',null,[price,holder])]);
var line=h('p','mga-line');
var by=h('small','mga-by',{text:'\u2014 '+upper((MD().AUCTION||{}).auctioneer||'GORDON LOTT')});
var talk=h('div','mga-talk',null,[line,by]);
var pads=h('div','mga-pads',{role:'list','aria-label':'The paddles'});
var bidT=h('span','mga-bid-t'),bidS=h('small','mga-bid-s');
var bid=K.btn('btn-primary mga-bid',h('span','btn-2l-t',null,[bidT,bidS]),function(){onBid();},{
fid:'room-bid',label:'Bid',onDisabled:function(){var w=bid.__why;X.toast({text:WHY[w]||'Not now.'});}
});
bid.setAttribute('data-primary','');
var passB=K.btn('btn-secondary mga-pass','PASS',function(){onPass();},{fid:'room-pass',label:'Pass on this lot'});
var simT=h('span',null,{text:'SIM TO MY TARGETS'});
var simB=X.holdBtn('btn-secondary mga-simto',[icon('sim'),simT],function(){onSimTo();},{fid:'room-simto',hint:'HOLD TO SIM',busy:'SIMMING\u2026',label:'Sim to my targets'});
var autoB=X.holdBtn('btn-secondary mga-auto',[icon('dice'),h('span',null,{text:'ASSISTANT'})],function(){onAuto();},{fid:'room-auto',hint:'HOLD: THEY FINISH',busy:'BIDDING\u2026',label:'Let the assistant finish the auction'});
var strip=myStrip(v)||h('div','mga-strip');
var scr=h('div','pui-full mga-room',null,[
h('div','pui-bg mga-bg',{'aria-hidden':'true'}),
h('div','mga-grid',null,[
head,
h('div','mga-a',null,[h('div','mga-lotwrap',null,[lotBox,stamp])]),
h('div','mga-b',null,[priceBox,talk,pads]),
h('div','mga-c',null,[strip,h('div','mga-ctl',null,[passB,simB,autoB]),bid])
])
]);
R.refs={lotBox:lotBox,stamp:stamp,price:price,holder:holder,priceBox:priceBox,ringFg:null,line:line,talk:talk,pads:pads,bid:bid,bidT:bidT,bidS:bidS,strip:strip,title:title,prog:prog,simB:simB,simT:simT};
R.lastLot= -1;
stamp.addEventListener('click',function(){if(R.stampUntil>Date.now()){R.stampUntil=0;clearStamp();clearTimeout(R.t);schedule(250);}});
scr.__back=function(){roomMenu();return true;};
scr.__mounted=function(){
R.refs.ringFg=ringEl.querySelector('.mga-ring-fg');
R.on=true;
watch();
var v2=view();
if(!v2)return;
if(v2.lot&& !v2.lot.done){
paint(v2,null);
setText(R.refs.line,v2.lot.holder?'"'+v2.lot.priceText+' with the '+v2.lot.holder.name+'. Where were we?"':'"Lot '+v2.lot.number+'. Where were we? Ah yes."');
fitTalk();
schedule(v2.lot.target?3500:1400);
}else schedule(500);
};
return scr;
},'The auction room',true);


function watch(){
if(R.poll)return;
R.poll=setInterval(function(){
var S=X.state();
if(!R.on||S.screen!=='auction_room'){clearInterval(R.poll);R.poll=0;if(S.screen!=='auction_room'){R.on=false;clearTimeout(R.t);R.t=0;}return;}
if(!R.t&&roomUp())resume();
},400);
}

try{
document.addEventListener('visibilitychange',function(){
if(document.hidden){R.hidden=true;clearTimeout(R.t);R.t=0;}
else{R.hidden=false;if(R.on)later(resume,300);}
});
}catch(e){}


MUI.define('auction_round',function(d){
var m=mgr(),v=view(),S=X.state(),ui=S.ui.around||(S.ui.around={});
var unsold=safe(function(){return A().pool(m,{status:'unsold'});},[]);
var nomd=ui.nom||(ui.nom={});
var make=function(r){
var on= !!nomd[r.id];
return h('li','mga-cat'+(on?' is-target':''),null,K.tap('mg-row mga-catrow',{'aria-pressed':on?'true':'false','data-fid':'nom-'+r.id,'aria-label':r.name+(on?', nominated':'')},[
X.ovrBox(r.ovr,'mg-xi-ovr'),
h('span','mg-prow-txt',null,[h('b','tc-fit mg-prow-n',null,X.nameEl('span',null,upper(r.name))),h('small','mg-prow-m',null,[X.flag(r.nation,'mga-flag'),h('span','mga-meta',{text:marks(CAT_AB[r.cat]+' · '+r.age+' · WAS '+r.baseText)})])]),
h('b','mga-nom'+(on?' is-on':''),{text:on?'NOMINATED':'NOMINATE'})
],function(){
if(nomd[r.id])return;
var res=safe(function(){return A().nominate(m,[r.id]);},null);
if(res&&res.ok){nomd[r.id]=1;X.dirty();X.sfx('ui_toggle');}
X.refresh();
}));
};
var count=d.ev&&isNum(d.ev.count)?d.ev.count:null;
var cut=Math.round(num(safe(function(){return M().TUNE.auction.accel.baseCut;},0.4),0.4)*100);


var gl=d.ev&&d.ev.line&& !(count===0&& /\b0 lots\b/.test(d.ev.line))?str(d.ev.line):'';
var back=count===0&& !gl?'The franchises nominated nobody. They are full, or they are pretending. ':'';
var body=[h('div','mga-pre-head',null,[icon('gavel','mga-pre-ic'),h('span',null,[h('b',null,{text:'THE ACCELERATED ROUND'}),h('small',null,{text:marks('SEASON '+(v?v.season:'')+' · '+unsold.length+' UNSOLD')})])]),
gl?h('p','mga-quote',null,[h('span',null,{text:'"'+gl+'"'}),h('small','mga-by',{text:' \u2014 '+upper((MD().AUCTION||{}).auctioneer||'GORDON LOTT')})]):null,
X.note(back+'Nominate any of the unsold you want back: they come up again at '+cut+'% of their base.'),
myStrip(v),
unsold.length?X.lazyList('ol','mga-cats',unsold,make,20,10):K.empty('Every player was sold.','gavel')];
var foot=[X.primary(K.btn('btn-primary btn-block',[h('span',null,{text:'BACK TO THE ROOM'}),icon('next')],function(){X.show('auction_room',{},{root:true});},{fid:'round-go'}))];
var scr=X.panel({title:'THE ROUND',cls:'mga-panel mga-panel--round panel--wide',cols:{a:body.slice(0,4),b:body.slice(4)},foot:foot,scrollKey:'around',noBack:true});
scr.__back=function(){X.show('auction_room',{},{root:true});return true;};
return scr;
},'The accelerated round',true);


MUI.define('auction_end',function(d){
var m=mgr(),s=d.summary||safe(function(){return A().results(m);},null);
if(!s)return X.panel({title:'THE DAY\'S END',body:[K.empty('The results aren\u2019t ready yet.','gavel')]});

var row=function(x,i,own){
var meta=(own?[]:[upper(x.teamName||'')]).concat([upper(x.set||'')],x.bids?[x.bids+' '+X.plural(x.bids,'BID')]:[]).filter(Boolean);
return h('li',null,h('div','mg-row mg-aucrow is-static',null,[isNum(i)?h('b','mg-xi-n num',{text:String(i+1)}):null,
h('span','mg-prow-txt',null,[h('b','tc-fit mg-prow-n',null,X.nameEl('span',null,upper(x.name))),h('small','mg-prow-m',{text:marks(meta.join(' · '))})]),
h('b','mg-price num',{text:x.priceText})]));
};
var mine=arr(s.mine),spent=mine.reduce(function(a,x){return a+num(x.price,0);},0);

var myT=s.human&&s.teams?s.teams[s.human]:null,myOffice=myT?Math.max(0,num(myT.size,0)-num(myT.kept,0)-mine.length):0;
var body=[h('div','mga-pre-head',null,[icon('gavel','mga-pre-ic'),h('span',null,[h('b',null,{text:'THAT CONCLUDES THE AUCTION'}),h('small',null,{text:'SEASON '+s.season+' · THE '+upper(s.kind)+' AUCTION'})])]),
h('div','mg-sumstrip',null,[X.kv('SOLD',String(s.sold)),X.kv('UNSOLD',String(s.unsold)),X.kv('SPENT',s.spendText)]),
s.office?X.note('The league office then signed '+s.office+' more at the league minimum, for the franchises still short of a squad.'):null];
if(s.human){
body.push(X.card('YOUR BUYS',h('b','num',{text:mine.length+' · '+X.money(spent)}),[mine.length?h('ol','mg-rows',null,mine.map(function(x){return row(x,null,true);})):X.note('Not a single paddle raised. The owner has asked for a meeting. A short one.'),
myOffice?X.note('The league office filled your last '+(myOffice===1?'place':myOffice+' places')+' at the league minimum. It did not ask.','mg-note--warn'):null]));
}
body.push(X.card('THE DEAREST',null,[h('ol','mg-rows',null,arr(s.top).slice(0,10).map(row))]));
if(s.steal)body.push(X.card('THE STEAL',null,[h('p','mg-rev-line',null,[X.nameEl('b',null,upper(s.steal.name)),h('span',null,{text:' to the '+s.steal.teamName+' for '+s.steal.priceText+'. Quietly done. Somebody will be fired for missing it.'})])]));
if(s.unsoldBig)body.push(X.card('THE BIG NAME UNSOLD',null,[h('p','mg-rev-line',null,[X.nameEl('b',null,upper(s.unsoldBig.name)),h('span',null,{text:pronA(': nobody raised a paddle. {He} took it well. {He} took the long way out.',s.unsoldBig)})])]));
if(s.teams){
body.push(X.card('THE FRANCHISES',null,[h('ol','mga-endteams',null,Object.keys(s.teams).map(function(ref){
var t=s.teams[ref],T=X.teamOf(ref);
return h('li','mga-endteam'+(ref===s.human?' is-mine':''),null,[X.crestOf(ref,'mga-team-badge'),h('span','mga-team-id',null,[h('b',null,{text:upper(T.name)}),h('small','num',{text:marks(t.size+' PLAYERS · '+t.overseas+' OVERSEAS · '+X.money(t.spent)+' SPENT · '+X.money(t.left)+' LEFT')})])]);
}))]));
}
var feed=safe(function(){return M().feed(m,{limit:3});},[]);
if(feed.length)body.push(X.card('THE FEED',null,[h('ol','mg-posts',null,feed.map(function(p){
var vo=p.voice||{};
return h('li','mg-post',{style:{'--vc':vo.color||'#3FD0E8'}},[h('span','mg-post-av',{text:str(vo.name||'?').charAt(0).toUpperCase()}),h('div','mg-post-body',null,[h('span','mg-post-who',null,[h('b',null,{text:vo.name||''}),h('small',null,{text:vo.handle||''})]),h('p','mg-post-t',{text:p.text})])]);
}))]));
var foot=[X.primary(K.btn('btn-primary btn-block',[h('span',null,{text:'ON TO THE SEASON'}),icon('next')],function(){act('home');},{fid:'aend-go',label:'On to the season: the Premier T20 League is next'}))];
var scr=X.panel({title:'THE DAY\'S END',cls:'mga-panel mga-panel--end panel--wide',cols:{a:body.slice(0,3),b:body.slice(3)},foot:foot,scrollKey:'aend',noBack:true});
scr.__back=function(){act('home');return true;};
return scr;
},'The auction: the day\'s end',true);

AU.stop=function(){stopClock();R.on=false;};
AU.running=function(){return R.on;};
AU.R=R;
TC.ManagerAuctionUI=AU;
})(window.TC=window.TC||{});
