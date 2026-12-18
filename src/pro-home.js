





































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var H=TC.ProHome={};
var VERSION=1;
var TUNE={family:17,own:26,ownCapped:23,alfie:30,alfieAfter:3,mates:18};
H.TUNE=TUNE;
H.force=null;
var LETTER={holiday:'h',last:'l',visit:'v',rest:'r',wet:'w',alfie:'a',mates:'o'};
var SIBS={m:['Benji','Ollie','Theo','Rafi','Ned','Sol'],f:['Maisie','Rosa','Tilly','Noor','Effie','Lula']};

function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function str(v){return v===null||v===undefined?'':String(v);}
function upper(s){return str(s).toUpperCase();}
function hash(s){s=String(s);var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function logOf(p){return p&&p.stats&&Array.isArray(p.stats.log)?p.stats.log:[];}
function cap1(s){s=str(s);return s.charAt(0).toUpperCase()+s.slice(1);}
function fill(t,v){return String(t).replace(/\{(\w+)\}/g,function(m,k){return v[k]!==undefined?String(v[k]):m;});}
function released(){return!!root.TC_RELEASE;}




var WORDS={
holiday:{who:'kids',btn:'PLAY A ROUND',tag:'THE STREET KIDS KNOCKED'},
last:{who:'kids',btn:'ONE LAST ROUND',tag:'ONE LAST ROUND',
bank:['Word has got round that this is your last season. The kids in the lane have chalked a fresh crease, and your old score is still on the wall.'],
plain:'The kids in the lane have chalked a fresh crease for you. One last round.'},
visit:{who:'par',btn:'TO THE GARDEN',tag:'{PAR} IS ROUND',
bank:['{Par} has set out the targets in the back garden before {big}. "Same as when you were nine. Hit the shed roof."',
'{Par} wants you calm before {big}. The targets are out in the garden and the kettle is on.',
'{Par} has put the paddling pool out as a target again. "You never hit it at nine. You can hit it now."'],
plain:'{Par} has the targets out in the back garden before {big}.'},
rest:{who:'par',btn:'TO THE GARDEN',tag:'RESTING AT HOME',
bank:['The physio said no running for a while. {Par} has put the targets out in the garden: you can hit a ball without running anywhere.',
'Resting again. {Par} has the three tennis balls and says the garden is for standing still and hitting things.',
'{Par} read the physio\'s note twice. "No running. It says nothing about the garden."'],
plain:'{Par} has the targets out in the garden. No running.',
away:'{Par} has come round to look after you. '},
wet:{who:'sib',btn:'TO THE HALLWAY',tag:'{SIB} WANTS A GAME',
bank:['Rained off. {Sib} has moved the coats and marked a crease on the hall carpet with tape.',
'Another washout. {Sib} has the tennis ball and says the front door is the boundary.',
'{Sib} heard the match was rained off and has set up the hallway already. The stairs are fine leg.'],
plain:'{Sib} wants a game in the hallway while it rains.',

bankSA:['Rained off. {Sib} has pushed the sofa back and marked a crease on the floor tiles with tape.',
'Another washout. {Sib} has the tennis ball out and says the fan is out.',
'{Sib} heard the match was rained off and has cleared the hall already. The balcony door is four.'],
plainSA:'{Sib} wants a game in the hall while it rains.',
away:'{Sib} is staying for the weekend. '},
alfie:{who:'kid',btn:'TO THE GARDEN',tag:'{KID} IS ROUND',
bank:['{Kid} is here for {kidhis} session. {Kidhe} wants to watch you hit the targets in the garden first, then it is {kidhis} turn.',
'{Kid} has brought {kidhis} own tennis balls this time. {Kidhe} says yours are too soft.',
'{Kid} is in the garden already and has moved the targets further back.'],
plain:'{Kid} is round for a session in the garden.'},
mates:{who:'mate',btn:'JOIN THE OLD LOT',tag:'{MATE} IS ROUND',
bank:['The season is over. {Mate} has got the old lot together in the lane: the same faces from school, taller now.',
'{Mate} says the old lot are in the lane on Sunday. Two of them have kids now, and the kids are bowling.',
'{Mate} has found the old taped ball. The lane, Sunday, the old lot. "Same rules as school."'],
plain:'{Mate} and the old lot are in the lane. You are in if you want.'}
};

var NOTICE={
visit:'{Par} here. I am coming round before {big}. The targets are in the car.',
alfie:'Can I come round after your next match? I have been practising.'
};

var IDLE={
par:{family:['{Par} has your kit on the line already.','{Par} has the radio on for the scores.','{Par} has put your last scorecard on the fridge.'],
flat:['{Par} rings on Sundays. The fridge at home still has your scorecards on it.','{Par} has sent a box of food. It will feed the whole flat.'],
own:['{Par} rings on Sundays to ask about the garden.','{Par} has cut your last interview out of the paper and posted it to you.']},
sib:['{Sib} is doing homework and asking you about the nets.','{Sib} has your old bat and has written {sibhis} name on it.','{Sib} wants to know if you have met anyone famous.'],
mate:['{Mate} has left the dishes again.','{Mate} has the cricket on with the sound down.','{Mate} wants to know when you are next on the telly.'],

mateOld:['{Mate} comes round on Sundays to watch the cricket.','{Mate} has come round with a takeaway.','{Mate} has brought the old school team photo round.'],
pt:['{Pt} is home. {Pthe} {ptjob}.','{Pt} has the kettle on.'],
kid:['{Kid} has sent a video of {kidhis} cover drive. {Kidhe} wants to know what you think.','{Kid} has asked if {kidhe} can come round again soon.'],
kids:['The street kids are in the lane. You can hear the ball on the wall.','The street kids are arguing about whether it was out.']
};
var MEM={
wet:{who:'sib',t:'{Sib} still talks about the hallway game in the rain.'},
rest:{who:'par',t:'{Par} still has the physio\'s note on the fridge. "No running."'},
visit:{who:'par',t:'{Par} still has the targets in the shed from the day before {lastbig}.'},
alfie:{who:'kid',t:'{Kid} says {kidhe} has hit the shed roof every day since the last session.'},
mates:{who:'mate',t:'{Mate} says the old lot want a rematch in the lane next off-season.'}
};
H.WORDS={MOMENTS:WORDS,NOTICE:NOTICE,IDLE:IDLE,MEM:MEM};


function ensure(p){
if(!p)return null;
if(!isObj(p.hm)||p.hm.v!==VERSION)p.hm={v:VERSION,k:{},i:{},n:{},d:{},m:''};
var S=p.hm;
['k','i','n','d'].forEach(function(x){if(!isObj(S[x]))S[x]={};});
if(typeof S.m!=='string')S.m='';
return S;
}
function peek(p){return p&&isObj(p.hm)&&p.hm.v===VERSION?p.hm:null;}


function capped(p){
var c=p&&p.intl&&p.intl.caps;
if(isObj(c))for(var k in c)if(Object.prototype.hasOwnProperty.call(c,k)&&c[k])return true;
var L=logOf(p);
for(var i=0;i<L.length;i++)if(L[i]&&L[i].level==='international')return true;
return false;
}

var HOMES={
mansion:{name:'THE MANSION',short:'THE MANSION',line:'A mansion with its own cricket ground.'},
villa:{name:'THE VILLA',short:'THE VILLA',line:'A villa with a pool shaped like a bat.'},
semi:{name:'YOUR HOUSE',short:'YOUR HOUSE',line:'A house with a striped lawn and your own back garden.'},
flat:{name:'YOUR FLAT',short:'YOUR FLAT',line:'Your own flat above the bakery. Everything smells of fresh bread.'}
};
var HOME_ORDER=['mansion','villa','semi','flat'];
H.HOMES=HOMES;

function bought(p){
try{
var E=p&&isObj(p.economy)?p.economy:null,L=E&&isObj(E.life)?E.life:null,order=HOME_ORDER,best= -1,id='';
if(!L)return'';
var EC=TC.ProEconomy,list=EC&&Array.isArray(EC.LIFESTYLE)?EC.LIFESTYLE:null;
if(list)list.forEach(function(Li){if(Li&&Li.group==='home'&&HOMES[Li.id]&&L[Li.id]&&num(Li.price,0)>best){best=num(Li.price,0);id=Li.id;}});
else for(var i=0;i<order.length&& !id;i++)if(L[order[i]])id=order[i];
return id;
}catch(e){return'';}
}
H.bought=bought;


H.place=function(p){
var age=num(p&&p.age,18),b=age>TUNE.family?bought(p):'';
if(b)return{id:'own',home:b,name:HOMES[b].name,short:HOMES[b].short,line:HOMES[b].line};
var id=age<=TUNE.family?'family':age>=TUNE.own||(age>=TUNE.ownCapped&&capped(p))?'own':'flat';
var K=famCast(p),mate=K&&K.mate?K.mate.n:'';
if(id==='family')return{id:id,name:'THE FAMILY HOUSE',short:'FAMILY HOUSE',line:'Where you grew up, in '+city(p)+'. The lane is out the back.'};
if(id==='flat')return{id:id,name:'THE FLAT',short:'THE FLAT',line:mate?'Two bedrooms and a small garden, shared with '+mate+' from school.':'Two bedrooms and a small garden.'};
return{id:id,name:'YOUR HOUSE',short:'YOUR HOUSE',line:'Your own place, with a back garden.'};
};
function city(p){return str(p&&p.homeCity)||'town';}
function famCast(p){try{return TC.ProFamily&&typeof TC.ProFamily.cast==='function'?TC.ProFamily.cast(p):null;}catch(e){return null;}}

H.sibling=function(p){
var h=hash(str(p&&p.id)+':sib'),g=h%2?'f':'m',F=TC.HomeFolk,own=F&&F.sibs?F.sibs(p&&p.nation):null,list=(own||SIBS)[g];
return{n:list[(h>>>3)%list.length],g:g,word:g==='f'?'sister':'brother',age:Math.max(6,num(p&&p.age,16)-4-(h>>>9)%4),
he:g==='f'?'she':'he',his:g==='f'?'her':'his'};
};
function kidName(p){var Hr=TC.ProHeir;try{return Hr&&typeof Hr.kidName==='function'?Hr.kidName(p):'Alfie';}catch(e){return'Alfie';}}
function coaching(p){return!!(p&&isObj(p.heir)&&p.heir.st==='on');}

H.cast=function(p){
var K=famCast(p),par=K&&K.par?K.par:{g:'f',word:'mum'},s=H.sibling(p),mate=K&&K.mate?K.mate.n:'Your old team-mate',kid=kidName(p),girl= !!(p&&p.g==='f');
var pt=K&&K.pt&&K.pt.on?K.pt:null,ptG=pt?hash(str(p&&p.id)+':ptg')%2:0;
return{Par:cap1(par.word),par:par.word,he:par.g==='f'?'she':'he',his:par.g==='f'?'her':'his',
Sib:s.n,sibhe:s.he,sibhis:s.his,Mate:mate,Kid:kid,Kidhe:girl?'She':'He',kidhe:girl?'she':'he',kidhis:girl?'her':'his',
Pt:pt?pt.n:'',Pthe:ptG?'She':'He',ptjob:pt?pt.job:'',city:city(p),PAR:upper(par.word),SIB:upper(s.n),MATE:upper(mate),KID:upper(kid)};
};



H.firstSeason=function(p){var L=logOf(p);return!L.length||num(L[0]&&L[0].season,p.season)===num(p.season,1);};
function retiring(p){var X=TC.Pro&&TC.Pro._xr;try{return!!(X&&typeof X.retiringNow==='function'&&X.retiringNow(p));}catch(e){return false;}}
function queue(p){return p&&p.cur&&Array.isArray(p.cur.queue)?p.cur.queue:[];}
function seasonOver(p){return!!(p&&p.cur&& !p.retired&&(p.cur.ended|| !queue(p).length));}
function seasonMatches(p){var L=logOf(p),n=0;for(var i=L.length-1;i>=0&&L[i]&&L[i].season===p.season;i--)n++;return n;}
function injury(p){var S=p&&p.formState,j=S&&S.inj;return j&&j.phase==='out'&&j.out>0?j:null;}

function bigOf(p,fx){
if(!fx)return'';
var ko=fx.ko||fx.knockout;
if(ko==='final')return'the final';
if(fx.level==='international'&& !capped(p))return'your first international';
return'';
}

function hallSA(p){var F=TC.HomeFolk,HG=TC.HallwayGround;return!!(p&&F&&F.southAsian(p.nation)&&HG&&HG.home&&HG.home('colony'));}
H.hallFor=function(p){return hallSA(p)?'colony':'family';};
H.hallwayOn=function(){var Hw=TC.Hallway;return!!(Hw&&typeof Hw.start==='function');};
function giHome(p){var GI=TC.GullyInvite,c=null;try{c=GI&&typeof GI.pending==='function'?GI.pending(p):null;}catch(e){c=null;}return c&&c.id==='gully-home'?c:null;}
function done(p,id,key){var S=peek(p);return!!(S&&S.d[id]===key);}

var DUE={
holiday:function(p){var c=giHome(p);return c?c.key:null;},
last:function(p){return retiring(p)&& !(peek(p)&&peek(p).m.indexOf(LETTER.last)>=0)?'last':null;},
visit:function(p){var fx=queue(p)[0],b=bigOf(p,fx);return b?'v:'+p.season:null;},
rest:function(p){var j=injury(p);return j?'r:'+p.season+':'+str(j.id||j.kind||''):null;},
wet:function(p){var L=logOf(p),e=L[L.length-1];return H.hallwayOn()&&e&&e.nr&&e.season===p.season?'w:'+p.season+':'+num(e.n,L.length):null;},
alfie:function(p){return num(p.age,0)>=TUNE.alfie&&coaching(p)&& !seasonOver(p)&&seasonMatches(p)>=TUNE.alfieAfter?'a:'+p.season:null;},
mates:function(p){return num(p.age,0)>=TUNE.mates&&seasonOver(p)&&(num(p.season,0)+hash(str(p.id)+':mates'))%2===0?'o:'+p.season:null;}
};
var ORDER=['holiday','last','visit','rest','wet','alfie','mates'];
H.ORDER=ORDER;

H.due=function(p){
if(!p||p.retired|| !p.stats)return null;
var f= !released()&&H.force&&WORDS[H.force]?H.force:null;
if(f)return make(p,f,f==='holiday'?(DUE.holiday(p)||'qa'):'qa:'+f);
if(H.firstSeason(p))return null;
for(var i=0;i<ORDER.length;i++){
var id=ORDER[i],key=null;
try{key=DUE[id](p);}catch(e){key=null;}
if(key&& !done(p,id,key))return make(p,id,key);
}
return null;
};
function make(p,id,key){
var W=WORDS[id],v=vars(p);
return{id:id,key:key,who:W.who,btn:W.btn,tag:fill(W.tag,v),big:v.big};
}
function vars(p){
var v=H.cast(p),fx=queue(p)[0];
v.big=bigOf(p,fx)||'the big match';
var S=peek(p);
v.lastbig=S&&S.lb?S.lb:'the big match';
v.behind='the lane';
try{var GG=TC.GullyGround;if(GG&&typeof GG.behind==='function'&&typeof GG.forNation==='function')v.behind=GG.behind(GG.forNation(p.nation));}catch(e){}
return v;
}

H.notice=function(p){
if(!p||p.retired|| !p.stats||H.firstSeason(p)||H.due(p))return null;
var q=queue(p),v=vars(p),out=null;
var nb=bigOf(p,q[1]);
if(nb&& !done(p,'visit','v:'+p.season)){v.big=nb;out={id:'visit',key:'n:v:'+p.season,who:'par',line:fill(NOTICE.visit,v)};}
else if(num(p.age,0)>=TUNE.alfie&&coaching(p)&&seasonMatches(p)===TUNE.alfieAfter-1&& !done(p,'alfie','a:'+p.season))out={id:'alfie',key:'n:a:'+p.season,who:'kid',line:fill(NOTICE.alfie,v)};
return out;
};



H.lineFor=function(p,m){
if(!m)return'';
var W=WORDS[m.id],v=vars(p),S=peek(p),t;
if(m.id==='holiday'){var GI=TC.GullyInvite,c=null;try{c=GI&&GI.letter?GI.letter(p):null;}catch(e){c=null;}return c&&c.text?c.text:'The kids on the street have a game going in the lane. They knocked to ask if you are coming out.';}
var sa=hallSA(p),bank=(sa&&W.bankSA)||W.bank||[],idx;
if(S&&S.k[m.id]===m.key&&typeof S.i[m.id]==='number')idx=S.i[m.id];
else idx=num(S&&S.n[m.id],0);
t=idx<bank.length?bank[idx]:(sa&&W.plainSA)||W.plain;
var pre=W.away&&H.place(p).id!=='family'&&(m.who==='par'||m.who==='sib')?fill(W.away,v):'';
return pre+fill(t,v);
};

H.seen=function(p,m){
if(!p|| !m||m.id==='holiday')return false;
var S=ensure(p);
if(S.k[m.id]===m.key)return false;
S.i[m.id]=num(S.n[m.id],0);
S.n[m.id]=S.i[m.id]+1;
S.k[m.id]=m.key;
return true;
};
function timeline(p,text){
var X=TC.Pro;
try{if(X&&X._xr&&typeof X._xr.timelineAdd==='function'){X._xr.timelineAdd(p,'milestone',text);return;}}catch(e){}
if(Array.isArray(p.timeline))p.timeline.push({season:p.season,age:p.age,match:p.stats?p.stats.matches:0,kind:'milestone',text:text});
}
var DIARY={
visit:'Before {big}: the targets in the back garden with {par}.',
rest:'Resting at home: the back garden with {par}, no running.',
wet:'Rained off: hallway cricket with {Sib}.',
alfie:'{Kid} came round for a session in the garden.'
};


H.played=function(p,m){
if(!p|| !m)return false;
var S=ensure(p),v=vars(p);
S.d[m.id]=m.key;
if(LETTER[m.id]&&S.m.indexOf(LETTER[m.id])<0)S.m+=LETTER[m.id];
if(m.id==='visit')S.lb=v.big;
if(DIARY[m.id])timeline(p,fill(DIARY[m.id],v));
return true;
};


H.people=function(p){
if(!p)return[];
var pl=H.place(p),v=vars(p),m=H.due(p),out=[],S=peek(p),sib=H.sibling(p),K=famCast(p);
var season=num(p.season,1),pick=function(list,salt){return list.length?fill(list[hash(str(p.id)+':'+salt+':'+season)%list.length],v):'';};
var mem=function(who){
if(!S|| !S.m)return'';
for(var id in MEM)if(Object.prototype.hasOwnProperty.call(MEM,id)&&MEM[id].who===who&&S.m.indexOf(LETTER[id])>=0&&hash(str(p.id)+':mem:'+id+':'+season)%2===0)return fill(MEM[id].t,v);
return'';
};
var add=function(id,name,role,line){out.push({id:id,name:name,role:role,line:line});};
var parRole=v.par==='mum'?'YOUR MUM':'YOUR DAD';
if(pl.id==='family'){
add('par',v.Par,parRole,mem('par')||pick(IDLE.par.family,'par'));
add('sib',sib.n,'YOUR '+upper(sib.word)+', '+sib.age,mem('sib')||pick(IDLE.sib,'sib'));
add('kids','THE STREET KIDS','IN THE LANE',pick(IDLE.kids,'kids'));
}else if(pl.id==='flat'){
add('mate',v.Mate,'FROM SCHOOL, YOUR FLATMATE',mem('mate')||pick(IDLE.mate,'mate'));
add('par',v.Par,parRole+', ON THE PHONE',mem('par')||pick(IDLE.par.flat,'par'));
}else{
if(v.Pt)add('pt',v.Pt,'AT HOME',pick(IDLE.pt,'pt'));
if(pl.home)add('mate',v.Mate,'AN OLD FRIEND FROM SCHOOL',mem('mate')||pick(IDLE.mateOld,'mate'));
add('par',v.Par,parRole+', ON THE PHONE',mem('par')||pick(IDLE.par.own,'par'));
if(coaching(p))add('kid',v.Kid,'THE KID YOU COACH',mem('kid')||pick(IDLE.kid,'kid'));
}
if(m){
var who=m.who,row=null;
out.forEach(function(x){if(x.id===who)row=x;});
if(!row){
var names={par:[v.Par,parRole],sib:[sib.n,'YOUR '+upper(sib.word)+', '+sib.age],kids:['THE STREET KIDS','IN THE LANE'],mate:[v.Mate,'FROM SCHOOL'],kid:[v.Kid,'THE KID YOU COACH']}[who]||[who,''];
if(who==='par'){names[1]=parRole+', ROUND FOR THE DAY';}
if(who==='sib'&&pl.id!=='family')names[1]='YOUR '+upper(sib.word)+', STAYING THE WEEKEND';
if(who==='mate'&&pl.id!=='flat')names[1]='FROM SCHOOL, WITH THE OLD LOT';
if(who==='kids'&&pl.id!=='family')names[1]='IN THE LANE AT HOME';
row={id:who,name:names[0],role:names[1],line:''};
out.unshift(row);
}else{out.splice(out.indexOf(row),1);out.unshift(row);if(who==='par'&& / ON THE PHONE$/.test(row.role))row.role=parRole+', ROUND FOR THE DAY';}
row.line=H.lineFor(p,m);
row.moment=m;
}
void K;
return out;
};
})(typeof window!=='undefined'?window:globalThis);
