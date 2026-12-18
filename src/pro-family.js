








































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var VERSION=1;
var TUNE={
season:2,
big:3,
mum:0.65,
pt:{lo:21,hi:26,after:4},
cret:29
};

var MOMENTS={
first:{c:'a',big:false,who:['par']},
club:{c:'b',big:false,who:['coach']},
f50:{c:'c',big:false,who:['par']},
h100:{c:'d',big:true,who:['par']},
w5:{c:'e',big:false,who:['coach']},
prov:{c:'f',big:false,who:['mate']},
cap:{c:'g',big:true,who:['par','coach']},
wc:{c:'h',big:false,who:['pt|mate']},
cup:{c:'i',big:true,who:['pt|par']},
wcw:{c:'j',big:true,who:['par','coach']},
inj:{c:'k',big:true,who:['pt|par']},
drop:{c:'l',big:true,who:['par']},
t100:{c:'m',big:false,who:['coach']},
c100:{c:'n',big:false,who:['mate']},
cret:{c:'o',big:false,who:['coach']}
};
var COACHES=[{n:'Mr Thistlewood',g:'m'},{n:'Mrs Penhaligon',g:'f'},{n:'Mr Quennell',g:'m'},{n:'Miss Fairweather',g:'f'},
{n:'Mr Ledbetter',g:'m'},{n:'Mrs Okafor',g:'f'},{n:'Mr Abernethy',g:'m'},{n:'Mrs Castellano',g:'f'}];
var MATES={m:['Tariq','Kofi','Rory','Tomasz','Arjun','Callum'],f:['Priya','Ama','Niamh','Hana','Imogen','Zara']};
var PARTNERS=['Sam','Robin','Jo','Alex','Charlie','Frankie','Jamie','Kit'];
var JOBS=['teaches maths at a secondary school','is a vet','repairs bicycles','works at the city library','is training to be a nurse',
'designs bridges','runs a bakery','drives a bus'];
var LV={school:'s',club:'c',u19:'u',domestic:'d',franchise:'f',international:'i',A:'a'};




var LINES={
first:{
par:['Your {par.dad|mum} was at your first match for {team}, in the same seat by the scorebox all day. {par.He} has kept the team sheet.',
'Your {par.dad|mum} washed your whites the night before your first match for {team}, then washed them again in the morning to be safe.'],
parL:['Your {par.dad|mum} watched your first match for {team} from the spot where {par.he} used to pad up. {par.He} gave you no advice at all, and it took a lot of effort.']
},
club:{
coach:['{coach}, who ran the cricket at {at}, has heard you are in the {team} first XI. {coach.He} has pinned the news to the board outside the staff room.',
'{coach} from {at} came to watch your first match for {team}. {coach.He} stood behind the bowler\'s arm and nodded at every leave.']
},
f50:{
par:['Your {par.dad|mum} rang about your first fifty, {runs} against {opp}. The scorecard is already on the fridge.',
'Your {par.dad|mum} has put the scorecard from your first fifty, {runs} against {opp}, on the fridge. It is held up by four magnets, to be safe.']
},
h100:{
par:['Your {par.dad|mum} rang about your first hundred, {runs} against {opp}. {par.He} listened to the last ten runs on the car radio, parked outside the house.',
'Your {par.dad|mum} heard about your first hundred from a neighbour, then rang to check. {par.He} wanted to hear you say it.'],
parM:['Your {par.dad|mum} rang about your first hundred. The scorecard from your first {f50where}fifty, {f50runs} against {f50opp}, is still on the fridge. This one is going next to it.']
},
w5:{
coach:['{coach}, your first coach at {at}, saw your first five-for, {fig} against {opp}, in the paper. {coach.He} says it was the same length {coach.he} asked you to bowl when you were {age0}.',
'{coach} from {at} sent a card about your first five-for, {fig} against {opp}. It says: "Told you. Line and length."']
},
prov:{
mate:['{mate}, from your school team, sent a message about your {team} debut: "I tell everyone at work we played in the same school team. Today they finally believe me."',
'{mate} from your school team watched your {team} debut on a phone at the bus stop and missed two buses.']
},
cap:{
par:['Your {par.dad|mum} was at the ground for your first {nation} cap. {par.He} took a photo of the scoreboard with your name on it, then two more in case the first one was blurred.',
'Your {par.dad|mum} rang the night you got your {nation} cap and did not say much. Then {par.he} asked if you had eaten.'],
parL:['Your {par.dad|mum} has moved {par.his} own {nation} cap along the shelf to make room for yours.'],
coach:['{coach}, your first coach at {at}, wrote to say well done on your {nation} cap. {coach.He} still has the team sheet from your first match there, in pencil.',
'A card from {coach}, your first coach at {at}: "You were the one who stayed behind to help with the covers. Well done on the cap."']
},
wc:{
pt:['{pt} has taken the week off work for the World Cup and bought a book on the rules. {pt} is up to the chapter on wides.',
'{pt} watched your first World Cup match from the sofa with a notebook, writing down every word the commentators used that needed explaining.'],
mate:['{mate} from your school team has put your first World Cup match on the big screen at work. {mate.His} manager has stopped asking why.',
'{mate} from your school team sent a photo: the whole family in front of the TV for your first World Cup match, and the cat in your old school cap.']
},
cup:{
pt:['{pt} was in the crowd when you lifted the trophy and waved at the wrong end of the ground for a whole minute.',
'{pt} has put the photo of you with the trophy on the fridge at home. There is a list of cricket words beside it, with the meanings.'],
par:['Your {par.dad|mum} rang after the final. {par.He} had watched it standing up, because sitting down felt like bad luck.',
'Your {par.dad|mum} has asked for a photo of you with the trophy, for the hallway. {par.He} has already bought the frame.']
},
wcw:{
par:['Your {par.dad|mum} rang after the World Cup final and could not talk for a while. Then {par.he} said well done, twice.',
'Your {par.dad|mum} watched the World Cup final at {club0} with half the town. They had the clubhouse TV on with the doors open, so the car park could hear.'],
coach:['{coach}, your first coach at {at}, has put up a sign in the nets there: "{first} practised here." The sign is bigger than the nets.',
'{coach} rang from {at}. The whole school watched the final in the hall. {coach.He} says it was the quietest that hall has ever been, until the last ball.'],
coachC:['{coach}, your first coach at {at}, watched the final in the clubhouse with the juniors. {coach.He} says they all bowled your run-up at nets the next evening.']
},
inj:{
pt:['{pt} has moved everything you need to one end of the sofa. The physio\'s list is on the fridge, in {pt}\'s handwriting.',
'{pt} drives you to every rehab session and has learned the names of the exercises. {pt} counts your repetitions out loud.'],
par:['Your {par.dad|mum} came round with enough food for a week and a book of crosswords. {par.He} says the {injury} will heal faster if you sit still.',
'Your {par.dad|mum} rang about the {injury} with two questions: does it hurt, and are you eating properly?']
},
drop:{
par:['Your {par.dad|mum} rang when the {nation} squad came out without your name in it. {par.He} did not mention cricket at all. {par.He} asked when you were coming home for tea.',
'Your {par.dad|mum} keeps every newspaper with your name in it. {par.He} says there will be more, and has kept space in the drawer.']
},
t100:{
coach:['{coach}, your first coach at {at}, watched your first Test hundred at home. {coach.He} counted the forward defence {coach.he} taught you: 41 times.',
'{coach} from {at} sent a card about your first Test hundred: "I always said you had the patience for it. You had none at {age0}."']
},
c100:{
mate:['{mate} from your school team sent a message for your 100th cap: "I have watched all of them. Some of them at work."',
'{mate} from your school team has framed the old team photo for your 100th cap. You are in the back row, half hidden behind {mate}.']
},
cret:{
coach:['{coach} has retired after thirty years at {at}. {coach.He} kept one scorebook from all of them: the one with your first match in it.',
'{coach} has retired from {at}. In {coach.his} last assembly {coach.he} read out {coach.his} report on you at {age0}: "Keen. Must stop running out the captain."'],
coachC:['{coach} has stopped coaching the juniors at {at} after thirty years. {coach.He} kept one scorebook from all of them: the one with your first match in it.']
},

bye:{
par:['Your {par.dad|mum} came to your last match with the team sheet from your first one, at {age0}, kept in a plastic sleeve all these years.',
'Your {par.dad|mum} says {par.he} will miss the cricket and will not miss the nerves. {par.He} has already asked when you are coming for Sunday lunch.'],
coach:['{coach}, your first coach at {at}, wrote: "I saw your first match and your last. Everything in between was a bonus."'],
mate:['{mate} from your school team sent a message: "The old school team plays on Sundays. We are always one short."'],
pt:['{pt} says you can go to summer weddings now, and has three invitations ready.'],
alfie:['Alfie came to your last match in the shirt he wore when he was nine. Alfie has grown a lot since then, and wore it anyway.']
},


lane:{
par:['Your {par.dad|mum} watched the whole round from the balcony. {par.He} says the window is fine.'],
parG:['Your {par.dad|mum} watched from the balcony and saw the six go through the gate. {par.He} has told the whole street.'],
parW:['Your {par.dad|mum} watched from the balcony and counted the balls over the wall. {par.He} says the window is fine, this time.'],
parL:['Your {par.dad|mum} watched from the balcony and said nothing about your footwork. It was hard for {par.him}.']
},
hof:{
par:['Your {par.dad|mum} went to see your place in the Hall of Fame and read every word on it, then read it again to the people behind {par.him}.'],
coach:['{coach} has asked {at} for a board of old pupils in the Hall of Fame. So far it has one name on it.'],
coachC:['{coach} has asked {at} to put your Hall of Fame plaque by the nets, where you first batted for them.']
}
};


function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function str(v){return v===null||v===undefined?'':String(v);}
function upper(s){return str(s).toUpperCase();}
function Pro(){return TC.Pro||null;}
function PD(){return TC.ProData||null;}
function hash(s){var U=TC.Util;if(U&&U.hashString)return U.hashString(String(s))>>>0;var h=0x811c9dc5;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}return h>>>0;}
function call(o,fn,args,def){try{return o&&typeof o[fn]==='function'?o[fn].apply(o,args||[]):def;}catch(e){return def;}}
function pick(list,seed){return list&&list.length?list[hash(seed)%list.length]:'';}
function first(name){return str(name).trim().split(/\s+/)[0]||'';}


var PRON_WORD= /^(he|him|his|hers|himself|man|lad|boy)$/i;
function fill(t,v,roles){
v=v||{};
var s=String(t).replace(/\{(\w+)\}/g,function(m,k){return!PRON_WORD.test(k)&&v[k]!==undefined&&v[k]!==null?String(v[k]):m;});
if(!TC.Pron||s.indexOf('{')<0)return s;
return TC.Pron.fill(s,null,roles||{});
}
function nationName(p){var n=PD()&&PD().nation?call(PD(),'nation',[p.nation],null):null;return n?n.name:'your country';}
function clubName(p){var id=str(p.startClub).split(':')[1],C=id&&PD()&&PD().club?call(PD(),'club',[id],null):null;return C?C.name:'your first club';}
function schoolName(p){var C=isObj(p.cls)?p.cls:null;return C&&typeof C.sch==='string'&&C.sch?C.sch:'';}

function schoolStart(p){
if(schoolName(p))return true;
var M=Array.isArray(p.milestones)?p.milestones:[];
for(var i=0;i<M.length;i++)if(M[i]&&M[i].id==='debut:school')return true;
return false;
}
function milestone(p,id){
var M=Array.isArray(p.milestones)?p.milestones:[];
for(var i=0;i<M.length;i++)if(M[i]&&M[i].id===id)return M[i];
return null;
}

function age0(p){
var T=Array.isArray(p.timeline)&&p.timeline[0]?p.timeline[0]:null;
return T&&typeof T.age==='number'?T.age:schoolStart(p)?15:17;
}


function legacyParent(p){
var L=p&&isObj(p.legacy)?p.legacy:null;
return L&&(L.relation==='son'||L.relation==='daughter')?L:null;
}
function classMate(p){
var C=p&&isObj(p.cls)&&Array.isArray(p.cls.m)?p.cls.m:[],best=null;
for(var i=0;i<C.length;i++){
var x=C[i];
if(!x||typeof x.n!=='string'|| !x.n)continue;
if(x.f!=='pro'&&x.f!=='quit')return x;
if(!best)best=x;
}
return best;
}
function cast(p){
if(!p)return null;
var h=hash(str(p.id)+':fam'),L=legacyParent(p),own=p.g==='f'?'f':'m';
var par=L?{g:L.g==='f'?'f':'m',played:true,name:L.name}:{g:(h%1000)/1000<TUNE.mum?'f':'m',played:false};
par.word=par.g==='f'?'mum':'dad';
var C=COACHES[(h>>>5)%COACHES.length],sch=schoolName(p);
var school= !!sch||schoolStart(p),coach={n:C.n,g:C.g,at:sch||(school?'your school':clubName(p)),school:school};
var cm=classMate(p),mate=cm?{n:first(cm.n),g:cm.g==='f'?'f':own}:{n:MATES[own][(h>>>11)%MATES[own].length],g:own};
var F=isObj(p.fam)?p.fam:null;
var pt={n:PARTNERS[(h>>>15)%PARTNERS.length],job:JOBS[(h>>>19)%JOBS.length],on: !!(F&&F.pt==='y')};
return{par:par,coach:coach,mate:mate,pt:pt};
}
function rolesOf(p,K){return{par:K.par.g,coach:K.coach.g,mate:K.mate.g,own:p};}
function baseVars(p,K){
return{coach:K.coach.n,at:K.coach.at,mate:K.mate.n,pt:K.pt.n,ptjob:K.pt.job,nation:nationName(p),club0:clubName(p),
first:first(p.name)||'You',age0:age0(p)};
}




function fresh(p){
var F={v:VERSION,d:'',n:[num(p.season,1),0]},L=p.stats&&Array.isArray(p.stats.log)?p.stats.log:[];
if(p.intl&&num(p.intl.drops,0)>0)F.dr=num(p.intl.drops,0);
for(var i=0;i<L.length;i++)if(L[i]&&WC[L[i].comp]&&L[i].level==='international'){F.d+=MOMENTS.wc.c;break;}
return F;
}
function ensure(p){
if(!p||typeof p!=='object')return null;
var F=p.fam;
if(!isObj(F)||F.v!==VERSION)F=p.fam=fresh(p);
if(typeof F.d!=='string')F.d='';
if(!(Array.isArray(F.n)&&F.n.length===2))F.n=[num(p.season,1),0];
if(F.pt!==undefined&&['o','y','n'].indexOf(F.pt)<0)delete F.pt;
return F;
}
function had(F,m){return F.d.indexOf(MOMENTS[m].c)>=0;}
function seasonCount(p,F){if(F.n[0]!==p.season)F.n=[num(p.season,1),0];return F.n[1];}

function may(p,F,m){
if(had(F,m))return false;
return seasonCount(p,F)<(MOMENTS[m].big?TUNE.big:TUNE.season);
}
function addHome(p,text,from){
var X=Pro(),n=X&&typeof X.addNews==='function'?call(X,'addNews',[p,'home',text,'family'],null):null;
if(!n&&Array.isArray(p.news)){
n={id:'n'+(p.seq=num(p.seq,0)+1),season:p.season,match:p.stats?p.stats.matches:0,kind:'home',tag:'family',text:text,read:false};
p.news.unshift(n);
}
if(n&&from)n.title=from;
return n;
}

function nameOf(K,who){return{par:'YOUR '+upper(K.par.word),coach:upper(K.coach.n),mate:upper(K.mate.n),pt:upper(K.pt.n),alfie:'ALFIE'}[who]||'FROM HOME';}

function whoNow(slot,K){var w=slot.split('|');return w.length>1?(K.pt.on?w[0]:w[1]):w[0];}

function lineFor(p,m,who,K,v,salt){
var B=LINES[m]||{},list=B[who]||[];
if(who==='par'&&K.par.played&&B.parL)list=B.parL;
if(who==='par'&&v.$mem&&B.parM)list=B.parM;
if(who==='coach'&& !K.coach.school&&B.coachC)list=B.coachC;
if(!list.length)return'';
return fill(pick(list,p.id+':fam:'+m+':'+who+':'+(salt||'')),v,rolesOf(p,K));
}

function speak(p,F,m,facts){
var K=cast(p),v=baseVars(p,K),out=[];
if(facts)for(var k in facts)if(Object.prototype.hasOwnProperty.call(facts,k))v[k]=facts[k];
MOMENTS[m].who.forEach(function(slot){
var who=whoNow(slot,K),t=lineFor(p,m,who,K,v);
if(t&&addHome(p,t,nameOf(K,who)))out.push({who:who,text:t});
});
F.d+=MOMENTS[m].c;
seasonCount(p,F);
F.n[1]++;
return out.length?{m:m,lines:out}:null;
}


var WC={t20wc:1,odiwc:1};
function injuryWord(label){var s=str(label).toLowerCase().replace(/\s*\([^)]*\)/g,'').replace(/,.*$/,'').trim();return s||'injury';}

function momentsOf(p,F,rep,fx){
var ids={},out=[],ev=rep.event||{},lvl=ev.level||fx.level||'',comp=ev.competition||fx.compId||'';
(Array.isArray(rep.milestones)?rep.milestones:[]).forEach(function(x){if(x&&x.id)ids[x.id]=x;});
var team=ev.team&&ev.team.name?ev.team.name:'',opp=ev.opponent&&ev.opponent.name?ev.opponent.name:'them';
var bat=rep.yourBatting||null,bowl=rep.yourBowling||null,bb=bat&&(bat.best||bat),wb=bowl&&(bowl.best||bowl);
var runs=bb?num(bb.runs,0):0,fig=wb?num(wb.wkts,0)+'/'+num(wb.runs,0):'';
var capNow=Object.keys(ids).some(function(k){return k.indexOf('cap:')===0;})&& !milestoneBefore(p,'cap:',ids);
var wc= !!WC[comp]&&lvl==='international';
if(rep.trophy&&wc)out.push(['wcw',{}]);
if(rep.trophy&&lvl!=='school')out.push(['cup',{team:team}]);
if(capNow)out.push(['cap',{team:team,opp:opp}]);
if(ids.first100){
var f50=milestone(p,'first50'),mem=f50&&(f50.season!==p.season||f50.match!==num(p.stats&&p.stats.matches,-1))?f50:null;
var mt=mem? /(\d+)\*? v (.+)$/.exec(str(mem.text)):null;
out.push(['h100',mt?{runs:runs,opp:opp,$mem:true,f50runs:mt[1],f50opp:mt[2],f50where:F.f5==='s'?'school ':F.f5==='c'?'club ':''}:{runs:runs,opp:opp}]);
}
var inj=rep.formInfo&&rep.formInfo.injury?rep.formInfo.injury:null,Fm=TC.ProForm;
if(inj&&(Fm&&typeof Fm.isBig==='function'?call(Fm,'isBig',[inj.kind],false):num(inj.out,0)>=6))out.push(['inj',{injury:injuryWord(inj.label)}]);
if(ids.test100)out.push(['t100',{runs:runs,opp:opp}]);
if(ids['caps:100'])out.push(['c100',{}]);
if(wc&& !had(F,'wc'))out.push(['wc',{team:team}]);
if(ids.first5w)out.push(['w5',{fig:fig,opp:opp}]);
if(ids.first50)out.push(['f50',{runs:runs,opp:opp}]);
var deb=null;
Object.keys(ids).forEach(function(k){if(k.indexOf('debut:')===0)deb=ids[k];});
if(deb&&deb.level==='domestic')out.push(['prov',{team:team}]);
if(deb&&deb.level==='club'&&schoolStart(p))out.push(['club',{team:team}]);
if(num(p.stats&&p.stats.matches,0)===1)out.push(['first',{team:team}]);
return out;
}

function milestoneBefore(p,pre,now){
var M=Array.isArray(p.milestones)?p.milestones:[];
for(var i=0;i<M.length;i++)if(M[i]&&str(M[i].id).indexOf(pre)===0&& !now[M[i].id])return true;
return false;
}
function afterMatch(p,fm,ctx){
if(!p||p.retired)return null;
var F=ensure(p),rep=(ctx&&ctx.report)||{},fx=(ctx&&ctx.fx)||{};
if(!F)return null;

var ids=Array.isArray(rep.milestones)?rep.milestones:[];
ids.forEach(function(x){if(x&&x.id==='first50'&& !F.f5)F.f5=LV[(rep.event&&rep.event.level)||fx.level]||'c';});
var out=[];

var drops=p.intl?num(p.intl.drops,0):0;
if(drops>num(F.dr,0)){F.dr=drops;if(may(p,F,'drop')){var d=speak(p,F,'drop',{});if(d)out.push(d);}}

var list=out.length?[]:momentsOf(p,F,rep,fx);
for(var i=0;i<list.length;i++){
if(!may(p,F,list[i][0]))continue;
var r=speak(p,F,list[i][0],list[i][1]);
if(r)out.push(r);
if(list[i][0]==='wcw'&& !had(F,'cup'))F.d+=MOMENTS.cup.c;
break;
}
offer(p,F);
return out.length?out:null;
}


function afterSeason(p){
if(!p)return null;
var F=ensure(p),out=null;
if(!F)return null;
if(F.pt==='o')auto(p);
var drops=p.intl?num(p.intl.drops,0):0;
if(drops>num(F.dr,0)&& !p.retired){F.dr=drops;if(may(p,F,'drop'))out=speak(p,F,'drop',{});}

if(!out&& !p.retired&&num(p.age,0)>=TUNE.cret&& !had(F,'cret')&& /[begjm]/.test(F.d)&&seasonCount(p,F)<TUNE.season)out=speak(p,F,'cret',{});
return out;
}


function canOffer(p,F){
if(!p||p.retired||F.pt||p.stage==='school')return false;
var a=num(p.age,0);
if(a<TUNE.pt.lo||a>TUNE.pt.hi)return false;
var L=p.stats&&Array.isArray(p.stats.log)?p.stats.log:[],played=0;
for(var i=L.length-1;i>=0&&L[i]&&L[i].season===p.season;i--)played++;
if(played<TUNE.pt.after)return false;

if(isObj(p.tales)&&p.tales.pend)return false;
if(isObj(p.xr)&&p.xr.pend)return false;
return true;
}
function offer(p,F){
if(!canOffer(p,F))return false;
F.pt='o';F.ps=p.season;
return true;
}
function pending(p){
var F=p&&isObj(p.fam)?p.fam:null;
if(!F||F.pt!=='o'||p.retired)return null;
var K=cast(p),v=baseVars(p,K);
return{id:'partner',key:'fam:'+p.id+':'+num(F.ps,0),kicker:'OFF THE FIELD',icon:'heart',title:'A COFFEE',
text:fill('At a friend\'s birthday you got talking to {pt}, who {ptjob} and has never watched a whole cricket match. Before you left, {pt} asked if you would like to get a coffee this week.',v),
choices:[{id:'yes',label:'GO FOR THE COFFEE',sub:'Someone to ring after the big days'},{id:'no',label:'NOT NOW',sub:'Cricket comes first for now'}],
season:num(F.ps,0),auto:'no'};
}
var CHOSEN={
yes:'You went. {pt} asked what a maiden over is and wrote the answer on a napkin. You have been seeing each other since.',
no:'You said cricket was taking up all your time. {pt} wished you luck with it, and meant it.'
};
function choose(p,id){
var F=p&&isObj(p.fam)?p.fam:null;
if(!F||F.pt!=='o')return{error:'none'};
if(id!=='yes'&&id!=='no')return{error:'choice'};
F.pt=id==='yes'?'y':'n';
var K=cast(p),text=fill(CHOSEN[id],baseVars(p,K));
addHome(p,text,id==='yes'?upper(K.pt.n):'A COFFEE');
if(id==='yes'){var X=Pro();if(X&&X._xr&&typeof X._xr.timelineAdd==='function')call(X._xr,'timelineAdd',[p,'milestone','Met '+K.pt.n+', at '+num(p.age,0)+'.'],null);}
return{ok:true,id:'partner',choice:id,label:id==='yes'?'GO FOR THE COFFEE':'NOT NOW',title:'A COFFEE',text:text,
chips:id==='yes'?[{k:'home',v:1,up:true,text:upper(K.pt.n)+' WILL HEAR ABOUT THE BIG DAYS'}]:[]};
}
function auto(p){var F=p&&isObj(p.fam)?p.fam:null;return F&&F.pt==='o'?choose(p,'no'):null;}




function farewell(p){
if(!p)return[];
var K=cast(p),v=baseVars(p,K),R=rolesOf(p,K),out=[];
var B=LINES.bye,say=function(who,list,i){out.push({who:who,name:nameOf(K,who),text:fill(list[i%list.length],v,R)});};
say('par',B.par,Array.isArray(p.timeline)&&p.timeline.length?0:1);
say('coach',B.coach,0);
if(K.pt.on)say('pt',B.pt,0);else say('mate',B.mate,0);
var H=isObj(p.heir)&&p.heir.st==='on';
if(H)say('alfie',B.alfie,0);

var Hr=TC.ProHeir;
if(H&&Hr&&typeof Hr.her==='function'&&(p.g==='f'||(Hr.renamed&&Hr.renamed(p))))out.forEach(function(x){if(x.who==='alfie'){x.name=Hr.her(p,x.name);x.text=Hr.her(p,x.text);}});
return out;
}

function hofLine(p,hof){
if(!p)return null;
var K=cast(p),v=baseVars(p,K),lvl=hof&&hof.level;
if(lvl==='club')return null;
return fill(hash(p.id+':fam:hof')%2?LINES.hof.par[0]:K.coach.school?LINES.hof.coach[0]:LINES.hof.coachC[0],v,rolesOf(p,K));
}



function lane(p,facts){
if(!p)return null;
var K=cast(p),v=baseVars(p,K),f=facts||{},B=LINES.lane;
var list=K.par.played?B.parL:(f.gate|0)>0?B.parG:(f.wall|0)>0?B.parW:B.par;
var t=fill(pick(list,p.id+':fam:lane:'+p.season),v,rolesOf(p,K));
if(!t)return null;
addHome(p,t,nameOf(K,'par'));
return{who:'par',name:nameOf(K,'par'),text:t};
}

function log(p){return(p&&Array.isArray(p.news)?p.news:[]).filter(function(n){return n&&n.kind==='home';});}



function _force(p,what,facts){
var F=ensure(p);
if(!F)return null;
if(what==='card'){F.pt='o';F.ps=p.season;return pending(p);}
if(what==='partner'){F.pt='y';return cast(p).pt;}
if(!MOMENTS[what])return null;
F.d=F.d.replace(MOMENTS[what].c,'');
var v={team:'Westville CC',opp:'Docks XI',runs:104,fig:'5/31',injury:'calf tear'};
if(facts)for(var k in facts)if(Object.prototype.hasOwnProperty.call(facts,k))v[k]=facts[k];
return speak(p,F,what,v);
}

TC.ProFamily={
VERSION:VERSION,TUNE:TUNE,MOMENTS:MOMENTS,LINES:LINES,COACHES:COACHES,MATES:MATES,PARTNERS:PARTNERS,JOBS:JOBS,CHOSEN:CHOSEN,
ensure:ensure,cast:cast,afterMatch:afterMatch,afterSeason:afterSeason,
pending:pending,choose:choose,auto:auto,farewell:farewell,hofLine:hofLine,log:log,lane:lane,
_fill:fill,_force:_force
};
})(typeof window!=='undefined'?window:globalThis);
