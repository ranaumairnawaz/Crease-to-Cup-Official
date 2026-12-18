



















(function(TC){
'use strict';
var MUI=TC.ManagerUI,X=MUI&&MUI.kit;
if(!X)return;
var h=X.h,upper=X.upper,str=X.str,num=X.num,isNum=X.isNum,arr=X.arr,clamp=X.clamp,K=X.K,icon=X.icon,
act=X.act,safe=X.safe,M=X.M,mgr=X.mgr,money=X.money,plural=X.plural,marks=X.marks;
function Dy(){var m=M();return m&&m.dynasty?m.dynasty:null;}
function isDyn(p){return!!p&&(p.kind==='domestic'||p.kind==='club');}

function dynPost(m,d){
var posts=X.postsOf(m).filter(isDyn),cur=X.curPost(m,d);
return isDyn(cur)?cur:posts[0]||null;
}
function ok(r){return!!(r&&r.ok);}
var KNOW={GUESSWORK:'guess',FAIR:'fair',HIGH:'high',KNOWN:'known'};
var VERDICT_CLS={flying:'fly',steady:'steady',stalled:'stall',declining:'down'};



function starRange(sc,cls){
var st=sc&&sc.stars,lo=clamp(Math.round(num(st?st[0]:0,0)),0,5),hi=clamp(Math.round(num(st?st[1]:lo,lo)),lo,5),s='';
for(var i=0;i<5;i++)s+='<path transform="translate('+(i*13)+' 0)" class="'+(i<lo?'is-on':i<hi?'is-maybe':'is-off')+'" d="M6 .5l1.7 3.5 3.8.5-2.8 2.7.7 3.8L6 9.2 2.6 11l.7-3.8L.5 4.5l3.8-.5z"/>';
return h('span','mg-stars mgd-stars '+(cls||''),{role:'img','aria-label':lo===hi?lo+' star potential':lo+' to '+hi+' star potential',html:'<svg viewBox="0 0 64 11.5" aria-hidden="true" focusable="false">'+s+'</svg>'});
}
function knowChip(conf,cls){var c=upper(conf||'GUESSWORK');return h('span','mgd-know mgd-know--'+(KNOW[c]||'guess')+' '+(cls||''),{text:c});}


function planChip(pl){
if(!pl)return null;
return h('span','mgd-plan'+(pl.set?'':' is-auto'),null,[h('b',null,{text:upper(pl.focusName||pl.focus||'')}),h('small',null,{text:upper(pl.set?pl.trackName||pl.track||'':TW().auto||'COACHES\' PICK')})]);
}
function TW(){var D=TC.ManagerData&&TC.ManagerData.DYN;return(D&&D.train)||{};}

function fitList(list){return X.fitNames?X.fitNames(list):list;}
function secondLine(s){
if(!s|| !num(s.m,0))return'';
return s.m+' 2ND XI · '+num(s.runs,0)+' '+plural(num(s.runs,0),'RUN')+(s.hs?' (HS '+s.hs+')':'')+(num(s.wkts,0)?' · '+s.wkts+' WKTS':'');
}

function pronD(t,who){return TC.Pron?TC.Pron.fill(String(t),TC.Pron.world?TC.Pron.world(who):who):String(t);}
function err(e,map){X.toast({text:(map||{})[e]||'Couldn\u2019t complete that. Try again.'});}





function trainSheet(row,then){
var m=mgr(),D=Dy(),O=D&&typeof D.trainOptions==='function'?safe(function(){return D.trainOptions(m,row.id);},null):null;
if(!O)return;
var W=TW(),cur=O.set?O.track:null;
var apply=function(tr){
var r=safe(function(){return D.setTraining(m,row.id,tr);},null);
if(ok(r)){X.dirty();X.sfx('ui_toggle');X.closeSheet(true);X.refresh();if(then)then();}
else err(r&&r.error,{player:pronD('{He} is not ours to train.',row),track:'Not something the coaches teach.'});
};
var opt=function(o){
var on=(o.track||null)===cur;
return K.tap('mgd-track'+(on?' is-on':'')+(o.track?'':' is-auto'),{'data-fid':'train-'+(o.track||'auto'),'aria-pressed':on?'true':'false','aria-label':o.name+': '+o.focusName},
[h('b',null,{text:upper(o.name)}),h('small',null,{text:upper(o.focusName)})],function(){if(!on)apply(o.track||null);else X.closeSheet(true);});
};
X.sheet(h('div','mgd-plansheet mgd-trainsheet',null,[
X.sheetTitle('TRAINING',upper(row.name||'')+': '+pronD(W.sheet||'What {he} works on.',row)),
h('div','mgd-tracks',null,O.options.map(opt))
]),{label:pronD('{His} training',row),key:'plan',cls:'mg-sheet--narrow'});
}
var planSheet=trainSheet;

function boySheet(row,p,room){
var m=mgr(),D=Dy(),sc=row.scout||{};
var promoteB=X.holdBtn('btn-primary btn-block',[h('span',null,{text:'PROMOTE'}),icon('next')],function(el){
var r=safe(function(){return D.promote(m,p.ref,row.id);},null);
if(ok(r)){X.dirty();X.closeSheet(true);X.toast({title:'PROMOTED',icon:'academy',text:upper(row.name)+pronD(' joins the first team on a youth contract. {He} has bought a car. It is a small car.',row)});X.refresh();}
else{X.busyBtn(el,false);err(r&&r.error,{full:'The first-team squad is full at eighteen. Release someone first.',world:'Couldn\u2019t complete that.'});}
},{fid:'boy-promote',hint:'HOLD TO PROMOTE',busy:'SIGNING\u2026',label:'Promote to the first team'});
var goB=K.confirmBtn('btn-ghost btn-block',pronD('LET {HIM} GO',row),pronD('TAP AGAIN: LET {HIM} GO',row),function(){
var r=safe(function(){return D.letGo(m,p.ref,row.id);},null);
if(ok(r)){X.dirty();X.closeSheet(true);X.toast({text:upper(row.name)+pronD(' leaves the academy. {He} has been told {he} can come back for the nets.',row)});X.refresh();}
else err(r&&r.error);
},{fid:'boy-go'});
X.sheet(h('div','mgd-boysheet',null,[
X.sheetTitle(upper(row.name||''),marks(X.roleAb(row)+' · '+row.age+' · THE ACADEMY')),
h('div','mgd-rep',null,[h('div','mgd-rep-top',null,[starRange(sc,'mgd-stars--lg'),knowChip(sc.confidence)]),
h('p','mgd-rep-w',null,[h('small',null,{text:'NOW '}),h('span',null,{text:sc.now||''})]),
h('p','mgd-rep-w',null,[h('small',null,{text:'IN TIME '}),h('span',null,{text:sc.potential||''})]),
sc.line?h('p','mgd-rep-line',{text:'"'+sc.line+'"'}):null,
sc.ethic?h('p','mgd-rep-w',null,[h('small',null,{text:'IN THE NETS '}),h('span',null,{text:sc.ethic})]):null]),
h('div','mgd-boyplan',null,[planChip(row.plan),K.btn('btn-secondary btn-sm','CHANGE',function(){planSheet(row,function(){});},{fid:'boy-plan'})]),
secondLine(row.second)?X.note(secondLine(row.second)):null,
room?promoteB:X.note(pronD('The first-team squad is full at eighteen: release a man to promote {him}.',row),'mg-note--warn'),
goB
]),{label:row.name,key:'boy',cls:'mg-sheet--narrow'});
}



var ACAD_TABS=[{id:'boys',label:'BOYS'},{id:'intake',label:'INTAKE'},{id:'second',label:'2ND XI'}];
MUI.define('academy',function(d){
var m=mgr(),D=Dy(),S=X.state(),ui=S.ui.acad||(S.ui.acad={tab:'boys'});
if(d.tab){ui.tab=d.tab;d.tab=null;}
if(ACAD_TABS.every(function(t){return t.id!==ui.tab;}))ui.tab='boys';
var p=m?dynPost(m,d):null;
if(!D|| !p)return X.panel({title:'THE ACADEMY',body:[K.empty(p?'Something went wrong opening this screen. Go back and try again.':'Only a province or a club keeps an academy.','academy')]});
var tabs=K.segmented(ACAD_TABS,ui.tab,function(t){ui.tab=t;X.refresh();},'Academy','pui-tabs');
var body=ui.tab==='intake'?intakeBody(m,D,p):ui.tab==='second'?secondBody(m,D,p):boysBody(m,D,p);

var n=ui.tab==='second'?3:2;
var scr=X.panel({title:'THE ACADEMY',cls:'mgd-panel panel--wide',sub:[tabs],cols:{a:body.slice(0,n),b:body.slice(n)},scrollKey:'acad-'+ui.tab});
return scr;
},'The academy');

function boysBody(m,D,p){
var A=safe(function(){return D.academy(m,p.ref);},null);
if(!A)return[K.empty('No academy here.','academy')];
var squadN=safe(function(){return M().squad(m,p.ref).length;},18),room=squadN<18;
var rows=A.players.map(function(r){
return h('li',null,K.tap('mg-row mg-prow mgd-boy',{'data-fid':'boy-'+r.id,'aria-label':r.name+', '+r.age},[
X.ovrBox(r.ovr),
h('span','mg-prow-txt',null,[

X.rowName?X.rowName(r):h('b','tc-fit mg-prow-n',null,X.nameEl('span',null,upper(r.name))),
h('small','mg-prow-m',null,X.roleBadge?[X.roleBadge(r),h('span',null,{text:marks(X.roleRest(r).concat([String(r.age)]).join(' · ')+(r.second&&r.second.m?' · '+r.second.m+' 2ND XI':''))})]
:[h('span',null,{text:marks(X.roleAb(r)+' · '+r.age+(r.second&&r.second.m?' · '+r.second.m+' 2ND XI':''))})]),
planChip(r.plan)
]),
h('span','mgd-boy-r',null,[starRange(r.scout),knowChip(r.scout&&r.scout.confidence)])
],function(){boySheet(r,p,room);}));
});
var meter=X.meter(A.places?A.used/A.places:0,'mgd-places',A.used+' of '+A.places+' places');
return[
h('div','mgd-head',null,[h('span','mgd-head-t',null,[h('b',null,{text:upper(A.team||'')}),h('small',null,{text:A.used+' OF '+A.places+' PLACES'})]),meter]),
X.note(A.players.length?'Boys of 15 to 19. At 20 they are promoted or let go. Tap a boy for his report, his training, PROMOTE or LET GO.':'No one in the academy yet. THE INTAKE has this season\'s prospects.'),
A.players.length?X.card('THE BOYS',h('span','num',{text:String(A.players.length)}),[fitList(h('ol','mg-rows',null,rows))]):null,

!A.players.length&&A.places?h('div','mgd-slots',{'aria-hidden':'true'},(function(){
var out=[];
for(var i=0;i<Math.min(8,num(A.places,0));i++)out.push(h('i','mgd-slot',{html:'<svg viewBox="0 0 24 24" focusable="false"><circle cx="12" cy="8.5" r="3.6"/><path d="M5 21c0-4.2 3.1-7.2 7-7.2s7 3 7 7.2"/></svg>'}));
return out;
})()):null,
!A.players.length?K.btn('btn-secondary btn-block',[h('span',null,{text:'TO THE INTAKE'}),icon('next')],function(){X.state().ui.acad.tab='intake';X.refresh();},{fid:'acad-to-intake'}):null
];
}
function intakeBody(m,D,p){
var I=safe(function(){return D.intake(m,p.ref);},null);
if(!I)return[K.empty('No intake this season.','academy')];
var free=Math.max(0,num(I.places,0)-num(I.used,0));
var rows=I.prospects.map(function(r){
var b=r.signed?h('b','mgd-tag is-signed',{text:'SIGNED'}): !r.available?h('b','mgd-tag is-gone',{text:'GONE ELSEWHERE'})
:K.btn('btn-primary btn-sm mgd-recruit','RECRUIT',function(){
var res=safe(function(){return D.recruit(m,p.ref,r.id);},null);
if(ok(res)){X.dirty();X.sfx('ui_confirm');X.toast({title:'THE ACADEMY',icon:'academy',text:upper(r.name)+', '+r.age+pronD(', joins the academy. {His} mum has bought a new flask.',r)});X.refresh();}
else err(res&&res.error,{full:'No free places. Let a boy go, or build the academy up (THE CLUB).',player:pronD('{He} has gone elsewhere.',r),world:'Couldn\u2019t complete that.'});
},{fid:'recruit-'+r.id,disabled: !free,onDisabled:function(){X.toast({text:'No free places. Let a boy go, or build the academy up (THE CLUB).'});}});
return h('li','mgd-prospect'+(r.signed?' is-signed': !r.available?' is-gone':''),null,[
h('div','mgd-pro-top',null,[h('span','mgd-pro-id',null,[h('b','tc-fit mg-prow-n',null,X.nameEl('span',null,upper(r.name))),h('small',null,{text:marks(X.roleAb(r)+' · '+r.age)})]),b]),
h('div','mgd-pro-rep',null,[starRange(r),knowChip(r.confidence)]),
h('p','mgd-rep-w',null,[h('small',null,{text:'NOW '}),h('span',null,{text:r.now||''})]),
h('p','mgd-rep-w',null,[h('small',null,{text:'IN TIME '}),h('span',null,{text:r.potential||''})]),
r.line?h('p','mgd-rep-line',{text:'"'+r.line+'"'}):null
]);
});
return[
h('div','mgd-head',null,[h('span','mgd-head-t',null,[h('b',null,{text:'SEASON '+I.season+' INTAKE'}),h('small',null,{text:free+' '+plural(free,'PLACE')+' FREE · '+I.prospects.length+' '+plural(I.prospects.length,'PROSPECT')})])]),
X.note('The scouts\' reports: never a number. The better the scout and the network, the narrower the stars. The ones you do not sign go elsewhere.'),
rows.length?h('ol','mgd-prospects',null,rows):K.empty('No prospects this season.','academy')
];
}
function secondBody(m,D,p){
var Sx=safe(function(){return D.secondXI(m,p.ref);},null);
if(!Sx)return[K.empty('No second XI yet.','fixtures')];
var R=Sx.record||{},played=arr(Sx.games).length;
var fx=arr(Sx.fixtures).map(function(f,i){
var g=arr(Sx.games)[i]||null;
return h('li','mgd-fx'+(g?' is-done':''),null,[h('small','num',{text:'WK '+f.week}),h('span',null,[h('b',null,{text:upper(f.oppName||'')}),f.two?h('small',null,{text:'TWO DAYS'}):null]),
g?X.resChip(g.res):h('small','mgd-fx-to',{text:'TO PLAY'}),
g&&g.us&&g.them?h('small','mgd-fx-s num',{text:g.us[0]+'/'+g.us[1]+' v '+g.them[0]+'/'+g.them[1]}):null]);
});
var book=arr(Sx.book).slice(0,16);
var bat=book.filter(function(b){return num(b.inns,0)>0;}).sort(function(a,b){return num(b.runs,0)-num(a.runs,0);});
var bowl=book.filter(function(b){return num(b.wkts,0)>0||b.overs!=='0.0';}).sort(function(a,b){return num(b.wkts,0)-num(a.wkts,0);});
var nm=function(r){return h('span','mgd-bk-n',null,[X.nameEl('b',null,upper(r.short||r.name)),r.academy?h('small','mgd-acad',{text:'ACADEMY'}):null]);};
return[
h('div','mg-sumstrip mg-sumstrip--3',null,[X.kv('PLAYED',played+'/'+arr(Sx.fixtures).length),X.kv('RECORD','W'+num(R.W,0)+' L'+num(R.L,0)+(num(R.D,0)?' D'+R.D:'')),X.kv('SEASON',String(Sx.season))]),
X.note('Eight games against the other sides\' second XIs: the academy and the men out of the XI. Every game counts for their development.'),
X.card('THE FIXTURES',null,[h('ol','mgd-fxs',null,fx)]),
bat.length?X.card('THE BATTING',null,[K.table([
{t:'BATTER',v:nm},{t:'M',n:true,v:function(r){return String(r.m);}},{t:'RUNS',n:true,v:function(r){return String(r.runs);}},
{t:'HS',n:true,v:function(r){return String(r.hs);}},{t:'AVG',n:true,v:function(r){return isNum(r.avg)?String(r.avg):'\u2013';}}],bat,{compact:true,key:'bk-bat',label:'The second XI batting'})]):null,
bowl.length?X.card('THE BOWLING',null,[K.table([
{t:'BOWLER',v:nm},{t:'O',n:true,v:function(r){return String(r.overs);}},{t:'W',n:true,v:function(r){return String(r.wkts);}},
{t:'BEST',n:true,v:function(r){return String(r.best);}},{t:'ECON',n:true,v:function(r){return isNum(r.econ)?String(r.econ):'\u2013';}}],bowl,{compact:true,key:'bk-bowl',label:'The second XI bowling'})]):null,
!book.length?X.note('No second-XI games played yet this season.'):null
];
}





MUI.define('training',function(d){
var m=mgr(),D=Dy(),p=m?dynPost(m,d):null,W=TW();
var T=D&&p&&typeof D.training==='function'?safe(function(){return D.training(m,p.ref);},null):null;
if(!T)return X.panel({title:'TRAINING',body:[K.empty(p?'Something went wrong opening this screen. Go back and try again.':'Only a province or a club trains its own.','academy')]});
var a=[
h('div','mgd-head',null,[h('span','mgd-head-t',null,[h('b',null,{text:upper(T.team||'')}),h('small',null,{text:'SEASON '+T.season+' · '+(T.gained?'+'+T.gained+' '+plural(T.gained,'POINT')+' SO FAR':'NO POINTS YET')})])]),
X.note(W.note||'The coaches pick for everyone: each man works on his weakest skill.'),
X.note(W.when||'He grows a little after every match.','mg-note--quiet'),
groundCard(m,D,p,T),
coachCard(m,D,p,T)
];
var rows=arr(T.players).map(function(r){
var pl={set:r.set,track:r.track,trackName:r.trackName,focusName:r.focusName};
return h('li',null,K.tap('mg-row mgd-trow',{'data-fid':'trow-'+r.id,'aria-label':r.name+': '+r.focusName+(r.set?', '+r.trackName:', the coaches\' pick')},[
X.ovrBox(r.ovr),
h('span','mg-prow-txt',null,[
X.rowName?X.rowName(r):h('b','tc-fit mg-prow-n',null,X.nameEl('span',null,upper(r.name))),
h('small','mg-prow-m',null,[X.roleBadge?X.roleBadge(r):null,h('span',null,{text:marks(X.roleBadge?X.roleRest(r).concat([String(r.age)]).join(' · '):X.roleAb(r)+' · '+r.age)}),planChip(pl)])
]),
h('span','mgd-trow-r',null,[
r.gained?h('b','mgd-gain num',{text:'+'+r.gained}):null,
h('span','mgd-next',{role:'img','aria-label':Math.round(num(r.next,0)*100)+pronD('% of the way to {his} next point',r)},h('i',null,{style:{width:Math.round(clamp(num(r.next,0),0,1)*100)+'%'}}))
])
],function(){trainSheet(r);}));
});
var b=[X.card('THE SQUAD',h('span','num',{text:String(rows.length)}),[fitList(h('ol','mg-rows',null,rows))])];
return X.panel({title:'TRAINING',cls:'mgd-panel mgd-panel--train panel--wide',cols:{a:a,b:b},scrollKey:'train-'+T.ref});
},'Training');

function groundCard(m,D,p,T){
var f=T.ground,W=TW();
if(!f)return null;
var act2=f.building?h('p','mgd-fac-build',{text:'BUILDING: LEVEL '+f.building.to+', READY SEASON '+f.building.ready})
:f.level>=5?h('p','mgd-fac-build is-max',{text:'THE BEST THERE IS'})
:X.holdBtn((f.affordable?'btn-primary':'btn-secondary')+' btn-block',[h('span',null,{text:'UPGRADE · '+f.nextText})],function(el){
var r=safe(function(){return D.upgrade(m,p.ref,'training');},null);
if(ok(r)){X.dirty();X.toast({title:upper(f.name),icon:'board',text:'The builders are in. Level '+(f.level+1)+' is ready next season. The fund is '+money(r.cost)+' lighter.'});X.refresh();}
else{X.busyBtn(el,false);err(r&&r.error,{fund:'The bank does not stretch to that. Win something: the board pays for trophies.',building:'The builders are already in.',max:'It does not go higher.'});}
},{fid:'train-ground',hint:'HOLD TO BUILD',busy:'BUILDING\u2026',label:'Upgrade the training ground',disabled: !f.affordable,onDisabled:function(){X.toast({text:'The fund does not stretch to '+f.nextText+'. Win something; the board pays for trophies.'});}});
return h('section','mg-card mgd-fac mgd-ground',null,[
h('div','mgd-fac-top',null,[h('b','mgd-fac-t',{text:upper(f.name)}),pips(f.level)]),
f.line?h('p','mgd-fac-line',{text:f.line}):null,
h('small','mgd-fac-fx',{text:marks((isNum(f.rate)?'THEY GROW AT '+f.rate+'%'+(f.level<5?' · LEVEL 5: '+f.rateMax+'%':'')+' · ':'')+'THE FUND '+T.fundText)}),
X.note(W.ground||'Paid from the fund, ready next season.','mg-note--quiet'),
act2
]);
}

function coachCard(m,D,p,T){
var c=T.coach,W=TW();
var cands=arr(T.coaches).slice().sort(function(x,y){return y.stars-x.stars;}).map(function(s){
return h('li','mgd-cand',null,[h('div','mgd-staff-top',null,[h('span','mgd-staff-id',null,[X.nameEl('b',null,upper(s.name)),h('small',null,{text:s.wageText+' A SEASON'})]),X.starsEl(s.stars)]),
K.confirmBtn('btn-secondary btn-sm mgd-hire','HIRE','TAP AGAIN: HIRE',function(){
var r=safe(function(){return D.hireStaff(m,p.ref,'coach',s.id);},null);
if(ok(r)){X.dirty();X.toast({title:'HIRED',icon:'squad',text:upper(s.name)+' starts on Monday. '+(s.bio||'')});X.refresh();}
else err(r&&r.error,{staff:'He has taken another job.'});
},{fid:'train-hire-'+s.id})]);
});
return X.card('THE HEAD COACH',null,[
c?h('div','mgd-staff mgd-coach',null,[h('div','mgd-staff-top',null,[h('span','mgd-staff-id',null,[X.nameEl('b',null,upper(c.name)),h('small',null,{text:c.wageText+' A SEASON'})]),X.starsEl(c.stars)]),
h('p','mgd-staff-bio',{text:c.bio||''}),h('small','mgd-staff-w',{text:upper(W.coach||'The better the coach, the faster they grow.')})]):null,
cands.length?h('small','mg-pc-h mgd-market-h',{text:'THE MARKET · THIS SEASON'}):null,
cands.length?h('ol','mg-rows',null,cands):null
],'mgd-coachcard');
}


var CLUB_TABS=[{id:'fac',label:'FACILITIES'},{id:'staff',label:'STAFF'}];
MUI.define('club',function(d){
var m=mgr(),D=Dy(),S=X.state(),ui=S.ui.club||(S.ui.club={tab:'fac'});
if(d.tab){ui.tab=d.tab;d.tab=null;}
var p=m?dynPost(m,d):null;
if(!D|| !p)return X.panel({title:'THE CLUB',body:[K.empty('Only a province or a club has a ground to build on.','board')]});

var chOn=typeof MUI.charterBody==='function'&&typeof MUI.charterIn==='function'&&MUI.charterIn();
if(ui.tab==='charter'&& !chOn)ui.tab='fac';
var tabs=K.segmented(chOn?CLUB_TABS.concat([{id:'charter',label:'CHARTER'}]):CLUB_TABS,ui.tab,function(t){ui.tab=t;X.refresh();},'Club','pui-tabs');
if(ui.tab==='charter'){
var cb=safe(function(){return MUI.charterBody(m,p);},[])||[];
return X.panel({title:'THE CLUB',cls:'mgd-panel mgk-panel panel--wide',sub:[tabs],cols:{a:cb.slice(0,1),b:cb.slice(1)},scrollKey:'club-charter'});
}

var body=ui.tab==='staff'?staffBody(m,D,p):facBody(m,D,p),split=ui.tab==='staff'?2:4;

if(MUI.historyOpen)body.push(h('div','mgh-links',null,[K.btn('btn-secondary btn-sm',[icon('timeline'),h('span',null,{text:'HISTORY'})],function(){MUI.historyOpen(p.ref,'history');},{fid:'club-history'}),
K.btn('btn-secondary btn-sm',[icon('trophy'),h('span',null,{text:'HONOURS BOARD'})],function(){MUI.historyOpen(p.ref,'board');},{fid:'club-honours'})]));
return X.panel({title:'THE CLUB',cls:'mgd-panel panel--wide',sub:[tabs],cols:{a:body.slice(0,split),b:body.slice(split)},scrollKey:'club-'+ui.tab});
},'The club');
function pips(n){var out=h('span','mgd-pips',{role:'img','aria-label':'Level '+n+' of 5'});for(var i=0;i<5;i++)out.appendChild(h('i',i<n?'is-on':''));return out;}
function facBody(m,D,p){
var F=safe(function(){return D.facilities(m,p.ref);},null);
if(!F)return[K.empty('No facilities to see.','board')];
var cards=arr(F.list).map(function(f){
var act2=f.building?h('p','mgd-fac-build',{text:'BUILDING: LEVEL '+f.building.to+', READY SEASON '+f.building.ready})
:f.level>=5?h('p','mgd-fac-build is-max',{text:'THE BEST THERE IS'})
:X.holdBtn((f.affordable?'btn-primary':'btn-secondary')+' btn-block',[h('span',null,{text:'UPGRADE · '+f.nextText})],function(el){
var r=safe(function(){return D.upgrade(m,p.ref,f.id);},null);
if(ok(r)){X.dirty();X.toast({title:upper(f.name),icon:'board',text:'The builders are in. Level '+(f.level+1)+' is ready next season. The fund is '+money(r.cost)+' lighter.'});X.refresh();}
else{X.busyBtn(el,false);err(r&&r.error,{fund:'The bank does not stretch to that. Win something: the board pays for trophies.',building:'The builders are already in.',max:'It does not go higher.'});}
},{fid:'fac-'+f.id,hint:'HOLD TO BUILD',busy:'BUILDING\u2026',label:'Upgrade '+f.name,disabled: !f.affordable,onDisabled:function(){X.toast({text:'The fund does not stretch to '+f.nextText+'. Win something; the board pays for trophies.'});}});
return h('section','mg-card mgd-fac',null,[
h('div','mgd-fac-top',null,[h('b','mgd-fac-t',{text:upper(f.name)}),pips(f.level)]),
f.line?h('p','mgd-fac-line',{text:f.line}):null,
h('small','mgd-fac-fx',{text:upper(f.effect||'')}),
act2
]);
});
return[h('div','mgd-head',null,[h('span','mgd-head-t',null,[h('b',null,{text:upper(F.team||'')}),h('small',null,{text:'THE BANK · '+F.fundText})])]),
booksCard(m,p),
X.note('Paid from the bank, ready next season. The academy sets the places; the training ground, how fast they grow; the scouting network, how many prospects the scouts find and how sure they are of them.'),
homeCard(m,p)].concat(cards);
}



function booksCard(m,p){
var b=safe(function(){return M().board(m,p.ref);},null),F=b&&b.money;
if(!F)return null;
var L=((X.MD().FIN||{}).lines)||{};
function rows(list){return arr(list).filter(function(x){return x.v;}).map(function(x){return h('p','mg-books-row',null,[h('span',null,{text:L[x.key]||upper(x.key)}),h('b',null,{text:x.text})]);});}
var ins=rows(F.in),outs=rows(F.out);
return X.card('THE BOOKS',h('b','num'+(F.red?' mg-books-red':''),{text:F.bankText}),[
h('div','mg-sumstrip mg-sumstrip--3',null,[X.kv('TO SPEND',F.bankText,F.red?'is-down':''),X.kv(X.WAGES_CAP||'WAGES',X.ofCap(F.bill,F.cap),F.over?'is-down':''),X.kv('NEXT SPONSOR',F.sponsorNextText)]),
ins.length||outs.length?h('div','mg-books',null,[
h('div','mg-books-col',null,[h('small',null,{text:'IN, SEASON '+F.season})].concat(ins.length?ins:[h('p','mg-books-row',null,[h('span',null,{text:'\u2014'})])])),
h('div','mg-books-col',null,[h('small',null,{text:'OUT'})].concat(outs.length?outs:[h('p','mg-books-row',null,[h('span',null,{text:'\u2014'})])]))]):null,
X.note(F.red?'In the red. The board loses patience every match until the gate and the prize money bring it back.'
:F.over?'The wage bill is over the cap. Sell before you buy.'
:'The wages for the season are paid in the summer. The gate comes in at home matches, prize money at the season\'s end.',F.red||F.over?'mg-note--warn':'mg-note--quiet')
],'mg-books-card');
}




function homeCard(m,p){
var Mg=M(),V=Mg&&typeof Mg.homeGround==='function'?safe(function(){return Mg.homeGround(m,p.ref);},null):null;
if(!V|| !V.can|| !arr(V.options).length)return null;
var ui=X.state().ui.club||{},peek=ui.hgPeek||null;
function pick(id){
var r=safe(function(){return Mg.setHomeGround(m,p.ref,id);},null);
ui.hgPeek=null;
if(r&&r.ok){
X.dirty();
var nm=id?(arr(V.options).filter(function(o){return o.id===id;})[0]||{}).name:V.own.name;
X.toast({title:'HOME GROUND',icon:'board',text:'Home matches at '+nm+' from the next fixture.'});
}
X.refresh();
}
var cur=V.active||V.own.id;
var chips=[{id:null,name:V.own.name,sub:'OUR OWN GROUND',locked:false}].concat(arr(V.options).map(function(o){return{id:o.id,name:o.name,sub:'PREMIUM',locked:o.locked,o:o};}));
var row=h('div','mgd-hg-row',{role:'radiogroup','aria-label':'Home ground'},chips.map(function(c){
var on=(c.id||V.own.id)===cur,pk=c.id&&c.id===peek;
var b=h('button','mgd-hg'+(on?' is-on':'')+(c.locked?' is-locked':'')+(pk?' is-peek':'')+(c.id?' mgd-hg--premium':''),
{type:'button',role:'radio','aria-checked':on?'true':'false','aria-label':c.name+(c.locked?', locked: '+((TC.Grounds&&TC.Grounds.LINE)||'included with any purchase'):'')},[
h('small',null,[c.locked?icon('lock'):null,h('span',null,{text:c.sub})]),h('b',null,{text:upper(c.name)})]);
b.addEventListener('click',function(){
X.sfx('ui_tap');
if(c.locked){ui.hgPeek=pk?null:c.id;X.refresh();return;}
if(!on)pick(c.id);else if(peek){ui.hgPeek=null;X.refresh();}
});
return b;
}));
var kids=[X.note('Where the club plays its home matches. The away games, the finals and the Pro Career stay where they are.','mg-note--quiet'),row];
if(V.held){
var held=arr(V.options).filter(function(o){return o.id===V.chosen;})[0];
kids.push(X.note('Your choice, '+(held?held.name:'the premium ground')+', comes back with your purchase. Home matches are at '+V.own.name+' meanwhile.','mgd-hg-held'));
}
var po=peek?arr(V.options).filter(function(o){return o.id===peek&&o.locked;})[0]:null;
if(po){
var url=TC.Grounds&&typeof TC.Grounds.preview==='function'?TC.Grounds.preview(po.id):null;
var shopB=h('button','mgd-hg-shop',{type:'button'},[icon('lock'),h('span',null,{text:(TC.Grounds&&TC.Grounds.LINE)||'Included with any purchase in THE SHOP.'})]);
shopB.addEventListener('click',function(){
X.sfx('ui_tap');
var SU=TC.StoreUI;
if(SU&&typeof SU.shop==='function'){try{SU.shop({context:'shop',onDone:function(){X.refresh();}});}catch(e){}}
});
kids.push(h('div','mgd-hg-peek',{'aria-live':'polite'},[
url?h('div','mgd-hg-img',{'aria-hidden':'true',style:{'background-image':'url('+url+')'}}):null,
h('div','mgd-hg-txt',null,[h('b',null,{text:upper(po.name)}),h('p',null,{text:po.blurb}),shopB])
]));
}
return X.card('HOME GROUND',null,kids,'mgd-hg-card');
}
function staffBody(m,D,p){
var St=safe(function(){return D.staff(m,p.ref);},null),Mk=safe(function(){return D.staffMarket(m,p.ref);},null);
if(!St)return[K.empty('No staff to see.','squad')];
var ROLES=['coach','scout','analyst'],WHAT={coach:'How fast they grow, with the plans.',scout:'How sure the reports are, and who he finds.',analyst:'What the side knows going into a match.'};
var cur=ROLES.map(function(role){
var s=St.staff[role];
if(!s)return null;
return h('li','mgd-staff',null,[h('div','mgd-staff-top',null,[h('span','mgd-staff-id',null,[h('small',null,{text:upper(s.title)}),X.nameEl('b',null,upper(s.name))]),X.starsEl(s.stars)]),
h('p','mgd-staff-bio',{text:s.bio||''}),h('small','mgd-staff-w',{text:s.wageText+' A SEASON · '+WHAT[role]})]);
});
var market=Mk?ROLES.map(function(role){
var list=arr(Mk.roles[role]);
if(!list.length)return null;
return X.card(upper((St.staff[role]||{}).title||role),null,[h('ol','mg-rows',null,list.map(function(c){
return h('li','mgd-cand',null,[h('div','mgd-staff-top',null,[h('span','mgd-staff-id',null,[X.nameEl('b',null,upper(c.name)),h('small',null,{text:c.wageText+' A SEASON'})]),X.starsEl(c.stars)]),
h('p','mgd-staff-bio',{text:c.bio||''}),
K.confirmBtn('btn-secondary btn-sm mgd-hire','HIRE','TAP AGAIN: HIRE',function(){
var r=safe(function(){return D.hireStaff(m,p.ref,role,c.id);},null);
if(ok(r)){X.dirty();X.toast({title:'HIRED',icon:'squad',text:upper(c.name)+' starts on Monday. '+(c.bio||'')});X.refresh();}
else err(r&&r.error,{staff:'He has taken another job.'});
},{fid:'hire-'+c.id})]);
}))]);
}):[];
return[h('div','mgd-head',null,[h('span','mgd-head-t',null,[h('b',null,{text:upper(St.team||'')}),h('small',null,{text:'THE BILL · '+St.billText+' A SEASON, FROM THE FUND'})])]),
X.card('YOUR STAFF',null,[h('ol','mgd-staffs',null,cur)]),
X.note('The market: three a role, this season. A hire replaces the man in the role; his wage comes from the fund at the season\'s turn.')].concat(market);
}


MUI.define('devreport',function(d){
var m=mgr(),D=Dy(),R=d.report||(D?safe(function(){return D.report(m);},null):null);
if(!R|| !arr(R.rows).length){
var s0=X.panel({title:'DEVELOPMENT',body:[K.empty('No report this season.','academy')],foot:[X.primary(K.btn('btn-primary btn-block',[h('span',null,{text:'CARRY ON'}),icon('next')],function(){act('afterDevReport',d.roll||null);},{fid:'dev-go'}))],noBack:true});
s0.__back=function(){act('afterDevReport',d.roll||null);return true;};
return s0;
}
var rows=arr(R.rows).slice().sort(function(a,b){return(b.academy?1:0)-(a.academy?1:0)||num(b.delta,0)-num(a.delta,0);});
var n={flying:0,steady:0,stalled:0,declining:0};
rows.forEach(function(r){if(isNum(n[r.verdict]))n[r.verdict]++;});
var bar=function(r){
var lo=Math.min(r.before,r.after),hi=Math.max(r.before,r.after),up=r.after>=r.before;
return h('span','mgd-dev-bar'+(up?' is-up':' is-down'),{role:'img','aria-label':'Worth '+r.before+' to '+r.after,style:{'--a':String(clamp(lo,0,99)),'--b':String(clamp(hi,0,99))}},[h('i','mgd-dev-base'),h('i','mgd-dev-move')]);
};
var items=rows.map(function(r){
var out=r.outcome==='promoted'?'PROMOTED':r.outcome==='aged_out'?'AGED OUT':r.outcome==='graduated'?'IN THE SQUAD':r.ready?'READY':null;
return h('li','mgd-dev mgd-dev--'+(VERDICT_CLS[r.verdict]||'steady'),null,[
h('div','mgd-dev-top',null,[h('span','mgd-dev-id',null,[h('b','tc-fit mg-prow-n',null,X.nameEl('span',null,upper(r.name))),h('small',null,{text:marks(r.age+(r.academy?' · ACADEMY':'')+' · '+upper(r.focusName||'')+(r.trackName?' · '+upper(r.trackName):''))})]),
h('b','mgd-verdict',{text:upper(r.verdictName||r.verdict||'')})]),
h('div','mgd-dev-mid',null,[bar(r),h('b','mgd-dev-n num',{text:r.before+' \u2192 '+r.after})]),
r.line?h('p','mgd-dev-line',{text:r.line}):null,
h('div','mgd-dev-foot',null,[r.report?starRange(r.report):null,r.report?knowChip(r.report.confidence):null,secondLine(r.second)?h('small',null,{text:secondLine(r.second)}):null,out?h('b','mgd-tag is-'+(r.outcome||'ready'),{text:out}):null])
]);
});
var body=[
h('div','mg-rev-head',null,[h('b',null,{text:'SEASON '+R.season}),h('small',null,{text:'THE COACHES\' REPORT'})]),
h('div','mgd-dev-sum',null,[['flying','FLYING'],['steady','STEADY'],['stalled','STALLED'],['declining','DECLINING']].map(function(x){
return h('span','mgd-dev-k mgd-dev--'+VERDICT_CLS[x[0]],null,[h('b','num',{text:String(n[x[0]])}),h('small',null,{text:x[1]})]);
})),
X.card('THE ACADEMY AND THE SQUAD',h('span','num',{text:String(rows.length)}),[h('ol','mgd-devs',null,items)])
];
var scr=X.panel({title:'DEVELOPMENT',cls:'mgd-panel mgd-panel--dev panel--wide',cols:{a:body.slice(0,2),b:body.slice(2)},noBack:true,scrollKey:'dev-'+R.season,
foot:[X.primary(K.btn('btn-primary btn-block',[h('span',null,{text:'THE NEW SEASON'}),icon('next')],function(){act('afterDevReport',d.roll||null);},{fid:'dev-go'}))]});
scr.__back=function(){act('afterDevReport',d.roll||null);return true;};
return scr;
},'The development report',true);

MUI.starRange=starRange;
MUI.knowChip=knowChip;
MUI.planSheet=planSheet;
MUI.trainSheet=trainSheet;
MUI.planChip=planChip;
})(window.TC=window.TC||{});
