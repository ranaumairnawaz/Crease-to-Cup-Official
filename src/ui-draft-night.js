



















(function(TC){
'use strict';
var DN=function(){return TC.DraftNight;};
var S={el:null,show:null,steps:null,i: -1,t:0,ct:0,onDone:null,mode:'intro',player:null,refs:null,next:null};
var SPEED_KEY='tonk.auctionNight.speed';
function speed(){try{return window.localStorage&&window.localStorage.getItem(SPEED_KEY)==='fast'?'fast':'normal';}catch(e){return'normal';}}

function K(){return TC.ProUI&&TC.ProUI.kit;}
function h(a,b,c,d){return K().h(a,b,c,d);}
function upper(s){return String(s===null||s===undefined?'':s).toUpperCase();}
function rm(){try{return K().reducedMotion();}catch(e){return false;}}
function sound(s){
var A=TC.Audio;
if(!A||typeof A.play!=='function')return;
var map={tick:['ui_toggle',{volume:0.4}],bell:['pa_chime',{volume:0.7}],thud:['bat_pad',{volume:0.8,pitch:0.7}]}[s];
if(map){try{A.play(map[0],map[1]);}catch(e){}}
}
function teamOf(ref){var T=S.show?S.show.teams:[];for(var i=0;i<T.length;i++)if(T[i].ref===ref)return T[i];return null;}

function light(hex){
var m= /^#?([0-9a-f]{6})$/i.exec(String(hex||''));
if(!m)return false;
var n=parseInt(m[1],16),r=(n>>16)&255,g=(n>>8)&255,b=n&255;
return 0.299*r+0.587*g+0.114*b>165;
}
function kitCol(t,k){return t&&t.kit&&t.kit[k]?t.kit[k]:k==='shirt'?'#1E3563':'#F4ECD8';}
function crestOf(t,cls){
try{return K().crest({ref:t.ref,name:t.name,short:t.code||t.short,kit:{shirt:kitCol(t,'shirt'),accent:kitCol(t,'accent'),trousers:'#F4ECD8'}},cls);}
catch(e){return h('span',cls,{text:t.code||''});}
}
function faceOf(P){
var look=P.look||null;
if(P.his&&S.player){try{look=K().lookOf(S.player);}catch(e){look=null;}}
var kit=null;
try{kit=K().kitOf(K().nationOf(P.nation));}catch(e){kit=null;}
try{return K().lazyPortrait(look,kit,'dnx-face-img');}catch(e){return h('span','dnx-face-img');}
}
var LECTERN='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 5h16l-2 5H6z"/><rect x="10.5" y="10" width="3" height="9"/><rect x="7" y="19" width="10" height="2.4" rx="1"/></svg>';
function lectern(cls){return h('span','ic pui-ic dnx-lectern '+(cls||''),{html:LECTERN,'aria-hidden':'true'});}
function speedK(){return speed()==='fast'?DN().FAST:1;}
function bandWord(b){return upper(b)+' ROUND';}
function cap1(w){w=String(w||'').toLowerCase();return w.charAt(0).toUpperCase()+w.slice(1);}



function roundsLine(sh){
var R=(sh.rounds||[]).map(function(r){return cap1(r.id||r.label);}).filter(Boolean);
if(!R.length)return'';
var rest=R.slice(1),t=R[0]+' picks go first'+(rest.length?', then '+(rest.length>1?rest.slice(0,-1).join(', ')+' and '+rest[rest.length-1]:rest[0]):'')+'.';
return t+(sh.band?' Players at your level go in the '+cap1(sh.band)+' round.':'');
}

function keptLine(sh){
var rn=sh.retained&&sh.retained.n?sh.retained.n:0,left=(sh.picks||[]).length;
if(!rn)return'';
return'Sides kept '+rn+(rn===1?' player':' players')+' already; '+left+(left===1?' place is':' places are')+' left.';
}

function rid(r){var R=S.show&&S.show.rounds?S.show.rounds[r]:null;return R?(R.id||R.label||''):'';}
function rIndex(P){if(typeof P.round==='number')return P.round;var R=S.show.rounds;for(var i=0;i<R.length;i++)if(R[i].id===P.round)return i;return 0;}

function layer(){
var root=document.getElementById('ui-root')||document.body;
var el=h('div','anx dnx',{role:'dialog','aria-modal':'true','aria-label':'Draft night'});
root.appendChild(el);
return el;
}

function AUI(){return TC.AuctionNightUI;}
function speedCtl(){return AUI().speedBtn(speed()==='fast',function(){setSpeed(speed()==='fast'?'normal':'fast');return speed()==='fast';},'dnx-speed');}
function setSpeed(id){
try{window.localStorage.setItem(SPEED_KEY,id==='fast'?'fast':'normal');}catch(e){}
if(!S.el)return;
try{AUI().speedSync(S.el,speed()==='fast');}catch(e){}
if(S.mode==='show'&&S.t){clearTimeout(S.t);S.t=setTimeout(next,300);}
}
function frame(kids,foot){
var el=S.el;
el.innerHTML='';
el.appendChild(h('div','anx-bg dnx-bg',{'aria-hidden':'true'}));
el.appendChild(h('div','anx-wrap dnx-wrap dnx-wrap--'+S.mode,null,kids.concat([h('div','anx-ctl',null,foot)])));
}
function topBar(right){
return h('div','anx-top dnx-top',null,[h('div','anx-top-t',null,[lectern(),h('b',null,{text:'DRAFT NIGHT'})]),right]);
}


function intro(){
S.mode='intro';
var sh=S.show,nT=sh.teams.length,nR=sh.rounds.length;
var band=sh.band?'YOU ARE IN THE '+upper(sh.band)+' ROUND':'YOUR NAME IS IN THE DRAFT';
frame([
h('div','anx-intro dnx-intro',null,[
h('div','anx-intro-gavel',null,lectern()),
h('h2','anx-intro-t',{text:'DRAFT NIGHT'}),
h('p','anx-intro-s',{text:upper(sh.sub||('SEASON '+sh.season))}),
h('p','dnx-band',{text:band}),
h('p','anx-intro-l',{text:[nT+' sides, '+nR+' rounds, one pick each a round.',roundsLine(sh),keptLine(sh)].filter(Boolean).join(' ')}),
h('ul','anx-intro-crests',{'aria-hidden':'true'},sh.teams.map(function(t){return h('li',null,crestOf(t,'anx-crest'));}))
])
],[
speedCtl(),
h('div','anx-btns',null,[skipHisBtn(),K().btn('btn-secondary anx-skip','SKIP TO THE RESULTS',function(){showResults();},{fid:'dnx-skip'})]),
K().btn('btn-primary anx-watch',[h('span',null,{text:'WATCH IT'}),K().icon('next')],function(){startShow();},{fid:'dnx-watch'})
]);
var w=S.el.querySelector('.anx-watch');
if(w)w.setAttribute('data-primary','');
}




function skipTarget(){
var D=DN();
if(!S.show|| !S.steps|| !D.skipTo)return-1;
var t=D.skipTo(S.show,S.steps),hs=D.hisStart(S.show,S.steps);
return t>=0&&S.i<hs?t: -1;
}
function skipHisBtn(){
S.skipEl=null;
if(skipTarget()<0)return null;
return(S.skipEl=K().btn('btn-secondary anx-skip anx-skip-his','SKIP TO YOUR PICK',function(){skipToHis();},{fid:'dnx-skip-his',label:'Skip to your pick'}));
}
function skipToHis(){
var t=skipTarget();
if(t<0)return;
if(S.mode!=='show'){startShow(t);return;}
clearTimeout(S.t);S.t=0;clearInterval(S.ct);S.ct=0;
S.i=t-1;
next();
}
function syncSkip(){if(S.skipEl)S.skipEl.hidden=skipTarget()<0;}
function startShow(from){
S.mode='show';
var r={};
r.prog=h('small','anx-prog num');
r.card=h('div','dnx-cardbox');
r.stamp=h('div','anx-stamp dnx-stamp',{role:'status','aria-live':'polite'});
r.line=h('p','anx-line dnx-line');
r.board=h('div','dnx-board',{role:'table','aria-label':'The draft board'});

r.ticker=h('div','dnx-ticker',{'aria-label':'The last picks and the next'});
var cardWrap=h('div','anx-lotwrap dnx-cardwrap',null,[r.card,r.stamp]);
cardWrap.addEventListener('click',function(){tapNext();});
r.wrap=cardWrap;
frame([
topBar(h('span','dnx-top-r',null,[r.prog])),
h('div','anx-show dnx-show',null,[
h('div','anx-a',null,[cardWrap,AUI().rostrum(r.line,upper(S.show.commissioner||'Vera Lectern')+', COMMISSIONER',lectern())]),
h('div','anx-b dnx-b',null,[r.board,r.ticker])
])
],[
speedCtl(),
h('div','anx-btns',null,[skipHisBtn(),K().btn('btn-secondary anx-skip','SKIP TO THE RESULTS',function(){showResults();},{fid:'dnx-skip'})])
]);
S.refs=r;
S.i=from>0?from-1: -1;
next();
}



function boardNode(cells,hot,cls,o){
o=o||{};
var sh=S.show,n=sh.teams.length,live=sh.rounds.length;
if(o.live!==undefined)live=Math.max(1,Math.min(sh.rounds.length,o.live));



var head=h('div','dnx-row dnx-row--head',{role:'row'},[h('span','dnx-rh',{role:'columnheader',text:''})].concat(sh.teams.map(function(t){
return h('span','dnx-ch'+(o.side&&o.side===t.ref?' is-on':''),{role:'columnheader','aria-label':t.name,title:t.name,style:{'--pc':kitCol(t,'shirt')}},[crestOf(t,'anx-crest tc-crest-sm dnx-ch-crest'),h('b','dnx-code',{text:t.code||''})]);
})));
head.addEventListener('click',function(ev){
var c=ev&&ev.target;
while(c&&c!==head&& !(c.classList&&c.classList.contains('dnx-ch')))c=c.parentNode;
if(!c||c===head)return;
ev.stopPropagation();
var nm=c.getAttribute?c.getAttribute('aria-label'):'';
if(nm&&AUI()&&AUI().nameTip)AUI().nameTip(S.el,upper(nm),c);
});
var rows=sh.rounds.slice(0,live).map(function(R,r){
return h('div','dnx-row',{role:'row'},[h('span','dnx-rh',{role:'rowheader',text:upper(R.id||R.label)})].concat(sh.teams.map(function(t,ti){
var pi=cells[r]?cells[r][ti]:null,P=pi!==null&&pi!==undefined&&pi>=0?sh.picks[pi]:null;
var onClock= !P&&o.clock&&o.clock.r===r&&o.clock.ti===ti;
var c='dnx-cell'+(P?' is-made':'')+(P&&P.his?' is-his':'')+(P&&pi===hot?' is-hot':'')+(onClock?' is-clock':'')+(light(kitCol(t,'shirt'))?' is-light':'');
return h('span',c,{role:'cell',style:{'--pc':kitCol(t,'shirt')},'aria-label':P?t.short+': '+P.name:onClock?t.short+': on the clock':t.short+': to come'},
h('i','num',{text:P?(P.his?'YOU':String(P.n||pi+1)):''}));
})));
});
var kids=[head].concat(rows);
if(live<sh.rounds.length){
var rest=sh.rounds.slice(live).map(function(R){return upper(R.id||R.label);});
kids.push(h('div','dnx-later',{role:'row'},h('span',null,{role:'cell',text:'STILL TO COME: '+rest.join(', ')})));
}
return h('div','dnx-grid'+(cls?' '+cls:''),{style:{'--n':String(n)}},kids);
}

function tickerNode(made,cur,nRows){
var sh=S.show,kids=[],done=[],up=[],shown={};
for(var q=made-1;q>=0&&done.length<nRows;q--)if(q!==cur)done.push(q);
if(done.length){
kids.push(h('small','dnx-tk-h',{text:'THE LAST PICKS'}));
kids.push(h('ol','dnx-tk-list',null,done.map(function(q){
var P=sh.picks[q],t=teamOf(P.team);
return h('li','dnx-tk'+(P.his?' is-his':''),{style:{'--pc':kitCol(t,'shirt')}},[
h('b','dnx-tk-n num',{text:String(P.n||q+1)}),
t?crestOf(t,'anx-crest tc-crest-sm dnx-tk-crest'):null,

h('span','dnx-tk-who',null,TC.NameCard?TC.NameCard.btn({id:P.id,name:P.name,world:true,linesTitle:'DRAFT NIGHT',lines:[['ROLE',upper(P.role||'')],['PICKED BY',upper(t?t.name:'')],['ROUND',upper(rid(rIndex(P)))]]},K().fitName('dnx-tk-name',upper(P.name)),'tc-nbtn--block'):K().fitName('dnx-tk-name',upper(P.name))),
h('small','dnx-tk-r',{text:upper(t?t.code:'')})
]);
})));
}
(sh.shown||[]).forEach(function(i){shown[i]=true;});
for(var k=Math.max(made,cur+1);k<sh.picks.length&&up.length<4;k++)if(shown[k]|| !sh.shown)up.push(k);
if(up.length){
kids.push(h('div','dnx-tk-next',null,[h('small','dnx-tk-h',{text:'NEXT ON THE CLOCK'}),h('span','dnx-tk-crests',null,up.map(function(k){
var t=teamOf(sh.picks[k].team);
return t?h('span','dnx-tk-up',{title:t.name},[crestOf(t,'anx-crest tc-crest-sm'),h('small',null,{text:t.code||''})]):null;
}))]));
}
return kids;
}
function pickCard(P,onClock){
var t=teamOf(P.team),nat=null;
try{nat=K().nationOf(P.nation);}catch(e){nat=null;}
if(onClock){
return h('div','dnx-card dnx-card--clock'+(P.his?' is-his':''),{style:{'--pc':kitCol(t,'shirt'),'--pc2':kitCol(t,'accent')}},[
crestOf(t,'anx-crest dnx-crest'),

h('div','dnx-id',null,[h('small','dnx-k',{text:'ON THE CLOCK'}),h('b','dnx-team',{text:upper(t?t.name:'')}),h('span','dnx-oc num',{text:bandWord(rid(rIndex(P)))+' · PICK '+(P.ri+1)})]),
h('div','dnx-clock',{'aria-hidden':'true'},[h('b','dnx-clock-n num',{text:'60'}),h('small',null,{text:'SEC'})])
]);
}
return h('div','dnx-card dnx-card--pick'+(P.his?' is-his':''),{style:{'--pc':kitCol(t,'shirt'),'--pc2':kitCol(t,'accent')}},[
h('div','anx-face dnx-face',null,faceOf(P)),
h('div','dnx-id',null,[
h('small','dnx-k',null,[crestOf(t,'anx-crest tc-crest-sm dnx-crest-sm'),h('span',null,{text:upper(t?t.name:'')})]),
K().fitName('anx-name dnx-name',upper(P.name)),
h('span','anx-meta',null,[P.nation?K().flag(P.nation,'anx-flag'):null,h('span',null,{text:K().marks(upper(P.role||'')+(nat&&nat.name?' · '+upper(nat.name):'')+(P.age?' · AGE '+P.age:''))})]),
h('span','anx-row',null,[P.ovr?h('b','anx-ovr num',{text:P.ovr+' OVR'}):null,P.his?h('b','anx-tag anx-tag--you',{text:'YOU'}):null,h('b','anx-tag num',{text:upper(rid(rIndex(P)))+' · PICK '+(P.ri+1)})])
])
]);
}
function heroCard(){
var sh=S.show,hero=sh.hero&&typeof sh.hero==='object'?sh.hero:{},name=hero.name||(S.player&&S.player.name)||'';
var P={his:true,name:name,nation:hero.nation||(S.player&&S.player.nation),age:hero.age,role:''};
return h('div','dnx-card dnx-card--pick is-his is-grey',null,[
h('div','anx-face dnx-face',null,faceOf(P)),
h('div','dnx-id',null,[h('small','dnx-k',{text:sh.band?bandWord(sh.band):'IN THE DRAFT'}),K().fitName('anx-name dnx-name',upper(name)),h('span','anx-meta',null,h('span',null,{text:'NOT PICKED'}))])
]);
}
function runClock(st,ms){
clearInterval(S.ct);S.ct=0;
var n=S.el&&S.el.querySelector('.dnx-clock-n');
if(!n)return;

var P=S.show.picks[st.pi]||{},end=P.full?0:Math.max(0,Math.min(59,60-Math.round(Number(P.clock)||15))),t0=Date.now();
if(rm()){K().setText(n,String(end));return;}
S.ct=setInterval(function(){
var k=Math.min(1,(Date.now()-t0)/Math.max(1,ms-120)),v=Math.round(60-(60-end)*k);
if(n.isConnected)K().setText(n,String(v));
if(k>=1|| !n.isConnected){clearInterval(S.ct);S.ct=0;}
},60);
}
function commCard(kicker,big){
return h('div','dnx-card dnx-card--round',null,[h('small',null,{text:kicker}),h('b',null,{text:big}),h('span','num',{text:S.show.teams.length+' SIDES · '+S.show.rounds.length+' ROUNDS · 60 SECONDS A PICK'})]);
}
function paint(i,fresh){
var sh=S.show,st=S.steps[i],r=S.refs;
if(!st|| !r)return;
var P=st.pi>=0?sh.picks[st.pi]:null,ri=P?rIndex(P):0;
var bd=DN().boardAt(sh,S.steps,i),made=0;
(bd.cells||[]).forEach(function(row){(row||[]).forEach(function(c){if(c!==null&&c!==undefined&&c>=0)made++;});});
K().setText(r.prog,'PICK '+Math.max(1,Math.min(sh.picks.length,st.t==='clock'||st.t==='round'?st.pi+1:Math.max(1,made)))+' / '+sh.picks.length);
r.card.innerHTML='';
r.stamp.className='anx-stamp dnx-stamp';
r.stamp.innerHTML='';
r.wrap.classList.remove('is-stamped');
var hisBeat= !!(P&&P.his&&(st.t==='his'||st.t==='clock'))||(st.t==='end'&&sh.undrafted);
S.el.classList.toggle('is-his',hisBeat);
if(st.t==='intro'||st.t==='retained'){
r.card.appendChild(commCard(st.t==='retained'?'BEFORE THE DRAFT':'THE COMMISSIONER',st.t==='retained'?((sh.retained&&sh.retained.n)+' KEPT BY THEIR SIDES'):'DRAFT NIGHT'));
}else if(st.t==='round'){
r.card.appendChild(commCard('NEXT',bandWord(rid(ri))));
}else if(st.t==='clock'){
r.card.appendChild(pickCard(P,true));
if(fresh)runClock(st,Math.round(st.ms*speedK()));
else{var cn=r.card.querySelector('.dnx-clock-n');if(cn)K().setText(cn,String(P.full?0:Math.max(0,60-Math.round(Number(P.clock)||15))));}
}else if(st.t==='pick'||st.t==='his'||(st.t==='end'&& !sh.undrafted)){
var LP=st.t==='end'?sh.picks[sh.picks.length-1]:P;
r.card.appendChild(pickCard(LP,false));
if(st.t==='his'){

var T=teamOf(P.team);
stamp(fresh,'is-sold is-his'+(light(kitCol(T,'shirt'))?' is-light':''),T?crestOf(T,'anx-crest anx-stamp-crest'):null,'PICKED',P.name,
bandWord(rid(ri))+' · PICK '+(P.ri+1)+' · '+upper(T?T.name:''),T);
}
}else if(st.t==='end'){
r.card.appendChild(heroCard());
var HP={his:true,name:(sh.hero&&sh.hero.name)||(S.player&&S.player.name)||'',nation:(sh.hero&&sh.hero.nation)||(S.player&&S.player.nation)};
stamp(fresh,'is-unsold',h('span','anx-face anx-stamp-face',null,faceOf(HP)),'UNDRAFTED',HP.name,'THE DRAFT IS OVER',null);
}
var line=st.t==='clock'&&P&&P.clockLine?P.clockLine:st.line;
if(line){K().setText(r.line,'"'+line+'"');if(fresh&& !rm()){r.line.classList.remove('is-new');void r.line.offsetWidth;r.line.classList.add('is-new');}}

var live=st.t==='end'?sh.rounds.length:P?ri+1:1,clk=null;
if(st.t==='clock'&&P){for(var ti=0;ti<sh.teams.length;ti++)if(sh.teams[ti].ref===P.team)clk={r:ri,ti:ti};}
r.board.innerHTML='';
r.board.appendChild(boardNode(bd.cells,st.t==='clock'? -1:bd.last,null,{live:live,clock:clk,side:P&&st.t!=='end'?P.team:null}));

r.ticker.innerHTML='';
if(st.t!=='end')tickerNode(made,st.t==='pick'||st.t==='his'?st.pi: -1,[0,4,2,1][live]||0).forEach(function(n){r.ticker.appendChild(n);});
}

function stamp(fresh,cls,mark,word,name,line,T){
var r=S.refs;
r.stamp.appendChild(h('span','anx-stamp-mark',null,mark));
r.stamp.appendChild(h('span','anx-stamp-body',null,[h('b','anx-stamp-w',{text:word}),K().fitName('anx-stamp-name',upper(name)),h('span','anx-stamp-t',{text:K().marks(line)})]));
r.stamp.className='anx-stamp dnx-stamp is-on '+cls+(word.length>7?' is-long':'')+(fresh&& !rm()?' is-fresh':'');
r.stamp.style.setProperty('--pc',T?kitCol(T,'shirt'):'#5A6170');
r.wrap.classList.add('is-stamped');
}
function next(){
clearTimeout(S.t);S.t=0;
if(!S.el||S.mode!=='show')return;
if(S.i+1>=S.steps.length){showResults();return;}
S.i++;
var st=S.steps[S.i];
paint(S.i,true);
syncSkip();
if(st.t==='his')sound('bell');
else if(st.t==='pick')sound('tick');
else if(st.t==='end'&&S.show.undrafted)sound('thud');
S.t=setTimeout(tick,Math.round(st.ms*speedK()));
}
function tick(){S.t=0;if(document.hidden){S.t=setTimeout(tick,500);return;}next();}

function tapNext(){if(S.mode==='show'&&S.i>=0)next();}


function showResults(){
clearTimeout(S.t);S.t=0;clearInterval(S.ct);S.ct=0;
if(!S.el)return;
S.mode='res';
S.el.classList.remove('is-his');
var sh=S.show,R=DN().results(sh),kids=[];
if(R.his){
var T=teamOf(R.his.team);
kids.push(h('div','anx-res-his',{style:{'--pc':kitCol(T,'shirt')}},[
T?crestOf(T,'anx-crest anx-crest--big'):null,
h('div','anx-res-his-t',null,[h('small',null,{text:'YOUR PICK · '+bandWord(rid(rIndex(R.his)))+' · PICK '+(R.his.ri+1)}),
h('b',null,{text:'PICKED BY THE '+upper(T?T.name:'')}),sh.salary?h('span','num',{text:TC.AuctionNight.money(sh.salary)+' A SEASON'}):null])
]));
}else{
kids.push(h('div','anx-res-his is-unsold',null,[h('div','anx-res-his-t',null,[h('small',null,{text:'YOUR NAME · '+(sh.band?bandWord(sh.band):'THE DRAFT')}),
h('b',null,{text:S.next&&S.next.head?S.next.head:'UNDRAFTED'}),h('span',null,{text:'No side picked you this year.'})])]));
var nc=TC.AuctionNightUI&&TC.AuctionNightUI.nextCard?TC.AuctionNightUI.nextCard(S.next):null;
if(nc)kids.push(nc);
}
kids.push(h('h3','anx-res-h',{text:'THE BOARD'}));
kids.push(h('div','dnx-res-board',null,boardNode(DN().boardAt(sh,S.steps,S.steps.length-1).cells,sh.his,'dnx-grid--res')));
kids.push(h('h3','anx-res-h',{text:'WHO WENT WHERE'}));
sh.rounds.forEach(function(Rd,r){
var rows=(R.picks||sh.picks).filter(function(x){return rIndex(x)===r;});
kids.push(h('h4','dnx-res-band',{text:bandWord(Rd.id||Rd.label)}));
kids.push(h('ol','anx-res-lots',null,rows.map(function(x){
var t=teamOf(x.team);
return h('li','anx-res-lot'+(x.his?' is-his':''),{style:{'--pc':kitCol(t,'shirt')}},[
h('b','anx-res-n num',{text:String(x.ri+1)}),
h('span','anx-res-who',null,[!TC.NameCard?K().fitName('anx-res-name',upper(x.name)):TC.NameCard.btn({id:x.id,name:x.name,world:true,linesTitle:'DRAFT NIGHT',lines:[['ROLE',upper(x.role||'')],['PICKED BY',upper(t?t.name:'')],['ROUND',upper(rid(r))]]},K().fitName('anx-res-name',upper(x.name)),'tc-nbtn--block'),
h('small',null,{text:K().marks((x.his?'YOU · ':'')+upper(x.role||''))})]),
h('span','anx-res-to',null,[t?AUI().sideTag(t,crestOf):null])
]);
})));
});
frame([topBar(h('small','anx-top-s',{text:'THE DRAFT IS OVER'})),h('div','anx-res dnx-res',{'data-scroll':'dnx-res'},kids)],[
h('div','anx-btns',null,[K().btn('btn-primary anx-done',[h('span',null,{text:'CONTINUE'}),K().icon('next')],function(){close();},{fid:'dnx-done'})])
]);
var d=S.el.querySelector('.anx-done');
if(d)d.setAttribute('data-primary','');
}

function close(){
clearTimeout(S.t);S.t=0;clearInterval(S.ct);S.ct=0;
var el=S.el,cb=S.onDone;
S.skipEl=null;
S.el=null;S.show=null;S.steps=null;S.refs=null;S.onDone=null;S.player=null;S.next=null;S.i= -1;
if(el){
if(el.__ax){el.setAttribute('aria-hidden','true');el.__ax.close();}
el.classList.add('is-out');
setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el);},rm()?0:260);
}
if(typeof cb==='function'){try{cb();}catch(e){if(window.console)console.error(e);}}
}

var UI={};

UI.play=function(show,o){
o=o||{};
if(!show|| !DN()|| !Array.isArray(show.picks)|| !show.picks.length|| !K())return false;
if(S.el){var old=S.onDone;S.onDone=null;close();if(typeof old==='function'){try{old();}catch(e){}}}
S.show=show;S.steps=DN().steps(show);S.onDone=o.onDone||null;S.player=o.player||null;S.next=o.next||null;S.i= -1;
S.el=layer();
intro();
void S.el.offsetWidth;
S.el.classList.add('is-in');

if(TC.A11y&&typeof TC.A11y.dialog==='function'){try{S.el.__ax=TC.A11y.dialog(S.el,{});}catch(eA){}}
try{if(TC.Input&&TC.Input.enableBackTrap)TC.Input.enableBackTrap(true);}catch(e){}
return true;
};
UI.isPlaying=function(){return!!S.el;};
UI.backFirst=function(){
if(!S.el)return false;
if(S.mode==='res')close();else showResults();
return true;
};
UI.stop=function(){if(!S.el)return false;close();return true;};
UI.mode=function(){return S.el?S.mode:null;};
UI._seek=function(i){
if(!S.el)return null;
if(S.mode!=='show')startShow();
clearTimeout(S.t);S.t=0;clearInterval(S.ct);S.ct=0;
var n=S.steps.length;
i=i<0?n+i:i;
i=Math.max(0,Math.min(n-1,i));
S.i=i;
paint(i,false);
syncSkip();
return S.steps[i];
};
UI._steps=function(){return S.steps?S.steps.slice():null;};
UI._results=function(){if(S.el)showResults();};
UI._state=S;
TC.DraftNightUI=UI;
})(window.TC=window.TC||{});
