

















(function(TC){
'use strict';
var MUI=TC.ManagerUI,X=MUI&&MUI.kit;
if(!X)return;
var h=X.h,upper=X.upper,str=X.str,num=X.num,arr=X.arr,K=X.K,icon=X.icon,act=X.act,safe=X.safe,M=X.M,mgr=X.mgr,marks=X.marks,plural=X.plural;
function LG(){return TC.ManagerLegends||null;}
var FMT_WORD={T10:'T10',T20:'T20',ODI:'ODI',TEST:'TEST'};
var TABS=[{id:'xi',label:'ALL-TIME'},{id:'club',label:'YOUR CLUB'},{id:'moments',label:'MOMENTS'}];
var WORD_CLS={WON:'won',SAVED:'won',LOST:'lost',DRAWN:'drawn',TIED:'drawn'};
var BEST_WORD={W:'WON',S:'SAVED',T:'TIED',D:'DRAWN',L:'LOST'};
var S={live:null,ui:{tab:'xi',a:'world',b:null,f:'T20',mine:null,opp:null,cf:'T20'}};
function ui(){return S.ui;}
function crestKey(key){
if(key==='world')return h('span','pui-badge mgl-world',{'aria-hidden':'true'},[icon('globe'),h('b',null,{text:'XI'})]);
return X.crestOf(String(key).replace(/^mine:/,''),'mgl-badge');
}
function nameOfKey(key){
if(key==='world')return'WORLD XI';
var t=X.teamOf(String(key||'').replace(/^mine:/,''));
return upper(t.name||key);
}
function rec(){var L=LG(),m=mgr();return L&&m?safe(function(){return L.record(m);},null):null;}
function recText(r){return r?'W'+num(r.w,0)+' L'+num(r.l,0)+(num(r.d,0)?' D'+r.d:'')+(num(r.t,0)?' T'+r.t:''):'\u2013';}
function recordStrip(){
var r=rec();
return h('div','mg-sumstrip mg-sumstrip--3 mgl-rec',null,[X.kv('LEGENDS PLAYED',String(r?r.n:0)),X.kv('RECORD',r&&r.n?recText(r):'\u2013'),X.kv('MOMENTS',(r?r.done:0)+'/'+(r?r.of:8))]);
}

function pickRow(fid,label,key,onTap){
return K.tap('mgl-pick',{'data-fid':fid,'aria-label':label+': '+nameOfKey(key)+'. Change'},[
crestKey(key),
h('span','mgl-pick-t',null,[h('small',null,{text:label}),h('b','mgl-pick-n',{text:nameOfKey(key)}),h('small','mgl-pick-s',{text: /^mine:/.test(key)?'YOUR ALL-TIME XI':'ALL-TIME XI'})]),
h('span','mgl-pick-go',null,[icon('next')])
],onTap);
}

function pickSheet(title,sub,items,cur,onPick){
var rows=items.map(function(it){
var on=it.key===cur;
return K.tap('mgl-opt'+(on?' is-on':''),{'data-fid':'opt-'+String(it.key).replace(/[^a-z0-9]/gi,'-'),'aria-pressed':on?'true':'false','aria-label':it.name},[
crestKey(it.key),h('span','mgl-opt-t',null,[h('b',null,{text:upper(it.name)}),it.sub?h('small',null,{text:it.sub}):null]),on?icon('check','mgl-opt-on'):null
],function(){X.closeSheet(true);onPick(it.key);});
});
X.sheet(h('div','mgl-sheet',null,[X.sheetTitle(title,sub),h('div','mgl-opts',{'data-scroll':'mgl-opts'},rows)]),{label:title,key:'mgl-pick',cls:'mgl-sheet-card'});
}
var KIND_SUB={domestic:'PROVINCE',franchise:'FRANCHISE',club:'CLUB',national:'NATION',world:'EVERY NATION'};
function fmtChips(cur,list,onPick,label){return K.chipRow(list.map(function(f){return{id:f,label:FMT_WORD[f]};}),cur,onPick,label);}


MUI.define('legends',function(d){
var m=mgr(),L=LG(),U=ui();
if(d.tab){U.tab=d.tab;d.tab=null;}
if(!m|| !L)return X.panel({title:'LEGENDS',body:[K.empty('Something went wrong opening this screen. Go back and try again.','star')]});
var sd=safe(function(){return L.sides(m);},null)||{nations:[],clubs:[],mine:[],world:null};
var tabs=K.segmented(TABS,U.tab,function(t){U.tab=t;X.refresh();},'Legends','pui-tabs mgl-tabs');
var head=[recordStrip()];

if(MUI.historyOpen)head.push(h('div','mgh-links',null,[
K.btn('btn-secondary btn-sm',[icon('timeline'),h('span',null,{text:'HISTORY'})],function(){MUI.historyOpen(null,'history');},{fid:'lg-history'}),
K.btn('btn-secondary btn-sm',[icon('trophy'),h('span',null,{text:'HONOURS BOARD'})],function(){MUI.historyOpen(null,'board');},{fid:'lg-honours'})]));
if(S.live&&S.live.mm&& !S.live.mm.fm.result){
var lv=S.live;
head.push(h('section','mg-card mgl-live',null,[h('div','mgl-live-t',null,[h('small',null,{text:'IN THE CENTRE'}),h('b',null,{text:upper(lv.title||'')})]),
h('small','mgl-live-s num',{text:safe(function(){return L.need(lv.mm);},'')}),
X.primary(K.btn('btn-primary btn-sm',[h('span',null,{text:'RESUME'}),icon('play')],function(){play(lv.mm,lv.ctx);},{fid:'lg-resume'}))]));
}
var body=U.tab==='moments'?momentsBody(m,L):U.tab==='club'?clubBody(m,L,sd):xiBody(m,L,sd);
var foot=U.tab==='moments'?null:[X.primary(K.btn('btn-primary btn-block',[h('span',null,{text:'THE TEAMS'}),icon('next')],function(){preview(U.tab);},{fid:'lg-preview',disabled:U.tab==='club'&& !sd.mine.length}))];
var nHead=head.length+(body.nHead||1);
var all=head.concat(body.kids);
return X.panel({title:'LEGENDS',cls:'mgl-panel panel--wide',sub:[tabs],cols:{a:all.slice(0,nHead),b:all.slice(nHead)},foot:foot,scrollKey:'lg-'+U.tab});
},'Legends');
function xiBody(m,L,sd){
var U=ui();
var nat=sd.nations.filter(function(n){return n.code!==m.nation;})[0];
if(!U.b||U.b===U.a)U.b='nat:'+m.nation;
if(U.a===U.b)U.a='world';
var oneItems=[{key:'world',name:'WORLD XI',sub:'EVERY NATION\'S BEST'}].concat(sd.nations.map(function(n){return{key:n.key,name:n.name,sub:'ALL-TIME XI'};}));
var twoItems=sd.nations.map(function(n){return{key:n.key,name:n.name,sub:'ALL-TIME XI'};});
return{nHead:1,kids:[
X.card('THE TWO SIDES',null,[
pickRow('lg-a','SIDE ONE · YOURS TO MANAGE',U.a,function(){pickSheet('SIDE ONE','The side you manage. The WORLD XI or a nation\'s best-ever XI.',oneItems.filter(function(x){return x.key!==U.b;}),U.a,function(k){U.a=k;X.refresh();});}),
h('div','mgl-vs-mark',{text:'V'}),
pickRow('lg-b','SIDE TWO',U.b,function(){pickSheet('SIDE TWO','A nation\'s best-ever XI.',twoItems.filter(function(x){return x.key!==U.a;}),U.b,function(k){U.b=k;X.refresh();});})
],'mgl-card--sides'),
X.card('THE FORMAT',null,[fmtChips(U.f,['T20','ODI','TEST'],function(f){U.f=f;X.refresh();},'Format')]),
X.note(L.said(m,'Each nation\'s best eleven of all time: the greats of the real game under their parody names, and the ones your world has made since, retired or not. Every {man} at {his} best. A friendly: the table, the board and your books never hear of it.'),'mg-note--quiet')
]};
}
function clubBody(m,L,sd){
var U=ui();
if(!sd.mine.length)return{nHead:1,kids:[K.empty('No side of yours yet. A club\'s all-time XI starts with your first match there.','star')]};
if(!U.mine|| !sd.mine.some(function(x){return x.key===U.mine;}))U.mine=sd.mine[0].key;
var mineRef=U.mine.slice(5);
var opps=[{key:'world',name:'WORLD XI',sub:'EVERY NATION\'S BEST'}].concat(sd.clubs.filter(function(c){return c.key!==mineRef;}).map(function(c){return{key:c.key,name:c.name,sub:KIND_SUB[c.kind]||''};}))
.concat(sd.nations.filter(function(n){return n.key!==mineRef;}).map(function(n){return{key:n.key,name:n.name,sub:'NATION'};}));
if(!U.opp|| !opps.some(function(x){return x.key===U.opp;}))U.opp=(opps.filter(function(x){return x.key!=='world'&&X.teamOf(x.key).kind===X.teamOf(mineRef).kind;})[0]||opps[1]||opps[0]).key;
var kind=X.teamOf(mineRef).kind,fl=kind==='club'?['T10','T20']:kind==='nat'?['T20','ODI','TEST']:['T20','ODI','TEST'];
if(fl.indexOf(U.cf)<0)U.cf=fl[0];
var kids=[];
if(sd.mine.length>1)kids.push(K.chipRow(sd.mine.map(function(x){return{id:x.key,label:upper(x.short||x.name)};}),U.mine,function(v){U.mine=v;X.refresh();},'Your side'));
kids.push(X.card('YOUR ALL-TIME XI',null,[
h('div','mgl-pick is-static',null,[crestKey(U.mine),h('span','mgl-pick-t',null,[h('small',null,{text:'YOURS TO MANAGE'}),h('b','mgl-pick-n',{text:nameOfKey(U.mine)}),h('small','mgl-pick-s',{text:'THE BEST WHO PLAYED FOR YOU HERE'})])]),
h('div','mgl-vs-mark',{text:'V'}),
pickRow('lg-opp','THE OPPOSITION',U.opp,function(){pickSheet('THE OPPOSITION','Any club\'s or nation\'s all-time XI, or the World XI.',opps,U.opp,function(k){U.opp=k;X.refresh();});})
],'mgl-card--sides'));
kids.push(X.card('THE FORMAT',null,[fmtChips(U.cf,fl,function(f){U.cf=f;X.refresh();},'Club format')]));
kids.push(X.note(L.said(m,'Your side\'s XI comes from your own books: every {man} who batted or bowled for you there, and the squad you have now. The more seasons, the stronger it gets.'),'mg-note--quiet'));
return{nHead:sd.mine.length>1?2:1,kids:kids};
}
function momentsBody(m,L){
var list=safe(function(){return L.moments(m);},[]);
var rows=list.map(function(x){
var b=x.best,cls=b==='W'||b==='S'?'won':b?'lost':'new';
return K.tap('mgl-mo',{'data-fid':'mo-'+x.id,'aria-label':x.title+'. '+x.line},[
h('span','mgl-mo-top',null,[h('b','mgl-mo-t',{text:x.title}),h('span','mgl-mo-f',{text:FMT_WORD[x.format]+(x.final?' · FINAL':'')})]),
h('span','mgl-mo-line',{text:x.line}),
h('span','mgl-mo-foot',null,[h('b','mgl-tag mgl-tag--'+cls,{text:b?BEST_WORD[b]:'NOT YET'}),x.tries?h('small','num',{text:x.tries+' '+plural(x.tries,'GO','GOES')}):null,icon('next','mgl-mo-go')])
],function(){openMoment(x.id);});
});
return{nHead:1,kids:[X.note('Famous-style days to manage from the moment it got interesting. Your nation\'s XI as it is now, against one of the best sides in the world. Win it, or save it.','mg-note--quiet'),
h('div','mgl-mos',null,rows)]};
}
function preview(tab){
var m=mgr(),L=LG(),U=ui();
if(!m|| !L)return;
var a=tab==='club'?U.mine:U.a,b=tab==='club'?U.opp:U.b,f=tab==='club'?U.cf:U.f;
if(!a|| !b)return;
MUI.busy('PICKING THE LEGENDS\u2026',null);
X.later(function(){
var A=safe(function(){return L.xi(m,a,f);},null),B=safe(function(){return L.xi(m,b,f);},null);
MUI.busy(null);
if(!A|| !B){X.toast({text:'Not enough men for an XI there yet. A side needs eleven, one of them in gloves.'});return;}
X.show('legendsxi',{a:a,b:b,f:f,kind:tab==='club'?'club':'xi'});
},40);
}


var ROLE_AB={batter:'BAT',pace:'PACE',spin:'SPIN',allrounder_pace:'AR',allrounder_spin:'AR'};
function xiCard(x,mine){
return X.card(x.key==='world'?'THE WORLD XI':marks(upper(x.name)+' · ALL-TIME XI'),h('span','num',{text:FMT_WORD[x.fmt]}),[h('ol','mgl-xi',null,arr(x.players).map(function(p,i){
return h('li','mgl-xi-row',null,[h('b','mgl-xi-n num',{text:String(i+1)}),
h('span','mgl-xi-who',null,[h('b','tc-fit mgl-xi-name',null,X.nameEl('span',null,upper(p.name))),
h('small','mgl-xi-m',{text:marks((p.keeper?'WK':ROLE_AB[p.role]||'BAT')+(p.nation&&x.key==='world'?' · '+p.nation:'')+(p.retired?' · RETIRED':''))})]),
h('span','mgl-xi-best',null,[h('small',null,{text:'BEST'}),h('b','num',{text:String(p.best)})])]);
}))],'mgl-card--xi');
}
MUI.define('legendsxi',function(d){
var m=mgr(),L=LG();
var A=m&&L?safe(function(){return L.xi(m,d.a,d.f);},null):null,B=m&&L?safe(function(){return L.xi(m,d.b,d.f);},null):null;
if(!A|| !B)return X.panel({title:'THE XIs',body:[K.empty('Something went wrong opening this screen. Go back and try again.','star')]});
var head=h('section','mgl-vs',null,[
h('div','mgl-vs-side is-you',null,[crestKey(d.a),h('b','mgl-vs-n',{text:upper(A.short||A.name)}),h('small',null,{text:'YOURS'})]),
h('span','mgl-vs-v',null,[h('b',null,{text:'V'}),h('small','num',{text:FMT_WORD[d.f]})]),
h('div','mgl-vs-side',null,[crestKey(d.b),h('b','mgl-vs-n',{text:upper(B.short||B.name)}),h('small',null,{text:'THEIRS'})])
]);
var foot=[
X.holdBtn('btn-secondary',[icon('sim'),h('span',null,{text:'SIM RESULT'})],function(el){X.busyBtn(el,true);startXI(d,true);},{fid:'lg-sim',label:'Sim the result',hint:'HOLD TO SIM'}),
X.primary(K.btn('btn-primary',[h('span',null,{text:'MANAGE IT'}),icon('next')],function(){startXI(d,false);},{fid:'lg-play'}))
];
return X.panel({title:'THE XIs',cls:'mgl-panel mgl-panel--xi panel--wide',cols:{a:[head,xiCard(A,true)],b:[xiCard(B,false)],even:true},foot:foot,scrollKey:'lgxi'});
},'The all-time XIs');


function mayPlay(){
var F=TC.ManagerFlow,ac=null;
try{ac=F&&typeof F.access==='function'?F.access():null;}catch(e){ac=null;}
if(!ac||ac.ok)return true;
X.toast({text:'The legends come with the full Manager Career.'});
act('buy');
return false;
}
function startXI(d,sim){
var m=mgr(),L=LG();
if(!m|| !L)return;
if(!mayPlay()){X.refresh();return;}
var g=safe(function(){return L.match(m,{a:d.a,b:d.b,format:d.f,kind:d.kind});},null);
if(!g||g.error|| !g.mm){X.toast({text:'Couldn\u2019t start that match. Try again.'});X.refresh();return;}
var ctx={kind:d.kind,a:d.a,b:d.b,f:d.f,title:upper((g.a.short||g.a.name)+' v '+(g.b.short||g.b.name))};
if(sim)simIt(g.mm,ctx);else play(g.mm,ctx);
}


function openMoment(id){
var m=mgr(),L=LG();
if(!m|| !L)return;
MUI.busy('SETTING THE SCENE\u2026',null);
X.later(function(){
var mo=safe(function(){return L.moment(m,id);},null);
MUI.busy(null);
if(!mo){X.toast({text:'Couldn\u2019t set that match up. Try again.'});return;}
S.moment=mo;
X.show('moment',{id:id});
},40);
}
MUI.define('moment',function(d){
var mo=S.moment&&S.moment.id===d.id?S.moment:null,L=LG();
if(!mo|| !L)return X.panel({title:'CLASSIC MOMENT',body:[K.empty('This moment has finished.','star')]});
var sc=mo.score||{},fm=mo.mm.fm,inn=TC.FullMatch?TC.FullMatch.currentInnings(fm):null,batting=inn&&inn.battingSide==='A'?'a':'b';
var board=h('section','mgl-sb',null,[
h('div','mgl-sb-row',null,[crestKey(batting==='a'?mo.a.key:mo.b.key),h('b','mgl-sb-team',{text:upper(batting==='a'?mo.a.name:mo.b.name)}),h('b','mgl-sb-score num',{text:sc.runs+'/'+sc.wickets}),h('small','num',{text:'('+sc.overs+')'})]),
h('p','mgl-sb-need num',{text:marks(safe(function(){return L.need(mo.mm);},''))}),
h('small','mgl-sb-v',{text:marks((batting==='a'?'YOU BAT':'YOU BOWL')+' · '+upper(mo.a.name)+' V '+upper(mo.b.name)+' · '+FMT_WORD[mo.def.format]+(mo.def.final?' · FINAL':''))})
]);

var FMx=TC.FullMatch,crease=[];
try{
var st0=FMx.striker(fm),ns0=FMx.nonStriker(fm),bw0=FMx.currentBowler(fm);
[[st0,true],[ns0,false]].forEach(function(q){
var b=q[0];
if(!b|| !b.player)return;
crease.push(h('li','mgl-cr-row',null,[h('span','mgl-cr-who',null,[h('b','tc-fit mgl-cr-name',null,X.nameEl('span',null,upper(b.player.short||b.player.name||b.name||'')+(q[1]?'*':''))),h('small',null,{text:q[1]?'ON STRIKE':'NON-STRIKER'})]),
h('b','mgl-cr-fig num',{text:(b.runs|0)+' ('+(b.balls|0)+')'})]));
});
if(bw0&&bw0.player)crease.push(h('li','mgl-cr-row is-bowl',null,[h('span','mgl-cr-who',null,[h('b','tc-fit mgl-cr-name',null,X.nameEl('span',null,upper(bw0.player.short||bw0.player.name||''))),h('small',null,{text:'BOWLING'})]),
h('b','mgl-cr-fig num',{text:(bw0.wickets|0)+'-'+(bw0.runs|0)+' ('+Math.floor((bw0.balls|0)/6)+'.'+((bw0.balls|0)%6)+')'})]));
}catch(e){crease=[];}
var body=[h('div','mgl-mo-head',null,[h('small',null,{text:'CLASSIC MOMENT'}),h('h3','mgl-mo-title',{text:mo.title})]),board,
h('p','mgl-mo-intro',{text:mo.intro}),
crease.length?X.card('AT THE CREASE',null,[h('ol','mgl-cr',null,crease)]):null,
X.note(mo.def.goal==='save'?'Win it or save it: the draw counts here.':'Win it. Nothing else counts.','mg-note--quiet')];
var foot=[
X.holdBtn('btn-secondary',[icon('sim'),h('span',null,{text:'SIM IT'})],function(el){X.busyBtn(el,true);startMoment(mo,true);},{fid:'mo-sim',label:'Sim the moment',hint:'HOLD TO SIM'}),
X.primary(K.btn('btn-primary',[h('span',null,{text:'MANAGE IT'}),icon('next')],function(){startMoment(mo,false);},{fid:'mo-play'}))
];
return X.panel({title:'CLASSIC MOMENT',cls:'mgl-panel mgl-panel--moment panel--wide',cols:{a:body.slice(0,2),b:body.slice(2)},foot:foot,scrollKey:'mo-'+mo.id});
},'A classic moment');
function startMoment(mo,sim){
if(!mayPlay()){X.refresh();return;}
var ctx={kind:'moment',id:mo.id,title:mo.title};
S.moment=null;
if(sim)simIt(mo.mm,ctx);else play(mo.mm,ctx);
}


function play(mm,ctx){
var C=TC.ManagerCentre,U=MUI;
if(!C||typeof C.open!=='function'){simIt(mm,ctx);return;}
S.live={mm:mm,ctx:ctx,title:ctx.title};
U.closeSheet(true);
U.setHidden(true);
var ok=false;
try{
ok=C.open({mgr:null,mm:mm,
onSave:function(){},
onEnd:function(m2){U.setHidden(false);finish(m2||mm,ctx,true);},
onLeave:function(m2){S.live={mm:m2||mm,ctx:ctx,title:ctx.title};U.setHidden(false);X.show('legends',{tab:ctx.kind==='moment'?'moments':ctx.kind==='club'?'club':'xi'},{root:false});},
onPlayerCard:function(id){U.playerCard(id);}})!==false;
}catch(e){if(window.console)console.error('[TC.ManagerLegendsUI] centre',e);ok=false;}
if(!ok){U.setHidden(false);X.toast({text:'The match centre would not open. Sim this one; every ball is still played.'});}
}
function simIt(mm,ctx){
var M0=M();
MUI.busy('THE LEGENDS ARE AT IT\u2026',null);
X.later(function(){
try{M0.match.toEnd(mm,{commentary:false});}catch(e){MUI.busy(null);X.toast({text:'Something went wrong in the middle. Try that one again.'});return;}
MUI.busy(null);
finish(mm,ctx,false);
},60);
}
function finish(mm,ctx,cut){
var m=mgr(),L=LG(),res=null;
S.live=null;
if(!mm|| !mm.fm|| !mm.fm.result){X.show('legends',{});return;}
try{res=L.book(m,{mm:mm,id:ctx.kind==='moment'?ctx.id:null});}catch(e){res=null;}
act('dirty');
X.show('legendsend',{mm:mm,ctx:ctx,res:res},{replace:true,instant: !!cut});
}
MUI.define('legendsend',function(d){
var mm=d.mm,ctx=d.ctx||{},L=LG(),v=d.res&&d.res.verdict?d.res.verdict:L?L.verdict(mm,ctx.id):null;
if(!mm|| !v|| !v.done)return X.panel({title:'LEGENDS',body:[K.empty('No result for that match.','star')]});
var word=v.word,cls=WORD_CLS[word]||'drawn',sc=null;
try{sc=M().match.scorecard(mm);}catch(e){sc=null;}
var tA=mm.fm.teams.A,tB=mm.fm.teams.B;
var body=[
h('section','mg-rep-head mg-rep-head--'+cls+' mgl-end-head',null,[
h('div','mg-rep-stamp',{text:word}),
h('div','mg-rep-txt',null,[h('b',null,{text:upper(v.text||'')}),h('small',null,{text:marks(ctx.kind==='moment'?'CLASSIC MOMENT · '+upper(ctx.title||''):'LEGENDS · '+upper(tA.name)+' V '+upper(tB.name))})])
]),
h('p','mg-board-line mgl-end-line',{text:v.line}),
recordStrip()
];
if(sc&&MUI.scorecardEl)body.push(X.card('THE SCORECARD',null,[MUI.scorecardEl(sc,{key:'lg-'+(mm.key||'')})]));
var foot=[
K.btn('btn-secondary',[h('span',null,{text:'LEGENDS'})],function(){X.show('legends',{tab:ctx.kind==='moment'?'moments':ctx.kind==='club'?'club':'xi'},{replace:true});},{fid:'lge-back'}),
X.primary(K.btn('btn-primary',[h('span',null,{text:'AGAIN'}),icon('next')],function(){
if(ctx.kind==='moment')openMoment(ctx.id);
else X.show('legendsxi',{a:ctx.a,b:ctx.b,f:ctx.f,kind:ctx.kind},{replace:true});
},{fid:'lge-again'}))
];
var scr=X.panel({title:'LEGENDS',cls:'mgl-panel mgl-panel--end panel--wide',cols:{a:body.slice(0,3),b:body.slice(3)},foot:foot,scrollKey:'lge'});
scr.__back=function(){X.show('legends',{tab:ctx.kind==='moment'?'moments':ctx.kind==='club'?'club':'xi'},{replace:true});return true;};
return scr;
},'A legends result');


function open(tab){if(!LG())return;X.show('legends',{tab:tab||null});}
function wait(ms){return new Promise(function(r){setTimeout(r,ms);});}

function qa(state){
var F=TC.ManagerFlow;
if(!F||typeof F._qa!=='function')return Promise.resolve('SKIP: no manager flow');
return F._qa('hub').then(function(r){
if(/^SKIP/.test(String(r)))return r;
var m=mgr(),U=ui();
if(!m)return'SKIP: no career';
try{if(TC.ManagerCentre&&TC.ManagerCentre.isOpen())TC.ManagerCentre.close();}catch(e){}
MUI.setHidden(false);
if(state==='legends'||state==='legends-club'||state==='legends-moments'){open(state==='legends'?'xi':state.slice(8));return wait(300).then(function(){return'legends '+state;});}
if(state==='legends-pick'){open('xi');return wait(300).then(function(){var b=document.querySelector('[data-fid="lg-a"]');if(b)b.click();return wait(400);}).then(function(){return'the pick sheet';});}
if(state==='legends-xi'){U.a='world';U.b='nat:'+m.nation;U.f='T20';open('xi');return wait(200).then(function(){X.show('legendsxi',{a:U.a,b:U.b,f:'T20',kind:'xi'});return wait(400);}).then(function(){return'the XIs';});}
if(state==='legends-centre'){
var g=LG().match(m,{a:'world',b:'nat:'+m.nation,format:'T20',seed:77});
if(!g|| !g.mm)return'ERROR: no legends match';
try{for(var i=0;i<27;i++)M().match.ball(g.mm);}catch(e){}
open('xi');
play(g.mm,{kind:'xi',a:'world',b:'nat:'+m.nation,f:'T20',title:'WORLD XI V '+upper(X.teamOf('nat:'+m.nation).name)});
return wait(1800).then(function(){return TC.ManagerCentre&&TC.ManagerCentre.isOpen()?'the centre: a legends match':'ERROR: the centre did not open';});
}
if(state==='moment'){open('moments');return wait(200).then(function(){openMoment('sixty');return wait(700);}).then(function(){return MUI.current()==='moment'?'the moment':'ERROR: no moment';});}
if(state==='legends-end'){
var g2=LG().match(m,{a:'world',b:'nat:'+m.nation,format:'T20',seed:78});
if(!g2|| !g2.mm)return'ERROR: no legends match';
open('xi');
return wait(200).then(function(){simIt(g2.mm,{kind:'xi',a:'world',b:'nat:'+m.nation,f:'T20',title:'WORLD XI'});return wait(1500);}).then(function(){return MUI.current()==='legendsend'?'the result':'ERROR: no result';});
}
return'SKIP: unknown state '+state;
});
}
TC.ManagerLegendsUI={open:open,play:play,_qa:qa,_state:S};
})(window.TC=window.TC||{});
