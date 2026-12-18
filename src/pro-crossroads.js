




























































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var VERSION=1,LOG=30;




var RULES={PER_SEASON:1,MIN:3,P:0.3,APART:3};


var ICC={years:3,stand:3};





var TRAIL={bat:{runs:350,avg:32},keep:{runs:300,avg:30},bowl:{wkts:14,avg:26},ar:{runs:250,wkts:14}};

var EDGE={big:1.5,loyal:1,fresh:1.5,role:2,atour:1,test:2},EDGE_MAX=3;



var GROW={academy:1.2,wage:0.5,white:1.25,fc:6,loyal:1.1,rest:0.8,restForm:6,proFee:3,proForm: -3,homeForm:4};





var KEEP={bothTeam:2,oneMorale:2};


var MOVES={NAM:'RSA',SCO:'ENG',NED:'ENG',USA:'WIN',IRE:'ENG',ZIM:'RSA',AFG:'PAK',RSA:'NAM',ENG:'SCO',
AUS:'NED',NZL:'SCO',IND:'USA',PAK:'USA',SRI:'USA',BAN:'USA',WIN:'USA',
NEP:'IND',CAN:'WIN',UAE:'PAK',OMA:'IND',ITA:'ENG',PNG:'AUS'};

var LEAGUE='the Rainy Counties League';
var ABROAD=['Little Puddleton CC','Upper Drizzleby CC','Greyford Town CC','Muddy Lane CC','Cloudsley Park CC','Low Mist CC'];


function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function clone(o){return o===undefined||o===null?o:JSON.parse(JSON.stringify(o));}
function hash(s){var U=TC.Util;if(U&&U.hashString)return U.hashString(String(s));var h=0x811c9dc5;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}return h;}
function rngOf(seed){var U=TC.Util;if(U&&U.makeRng)return U.makeRng((seed>>>0)||1);var a=seed>>>0||1;return function(){a=(a+0x6D2B79F5)>>>0;var t=Math.imul(a^(a>>>15),a|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
function upper(s){return s===null||s===undefined?'':String(s).toUpperCase();}
function PD(){return TC.ProData||null;}
function Pro(){return TC.Pro||null;}
function econPay(slot,v){var E=TC.ProEconomy;return E&&typeof E.payFor==='function'?E.payFor(slot,v):v;}
function H(){var P=Pro();return P&&P._xr?P._xr:null;}
function mean(a){if(!a.length)return 0;var s=0;for(var i=0;i<a.length;i++)s+=a[i];return s/a.length;}
function round1(v){return Math.round(v*10)/10;}
function commas(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,',');}
function moneyText(n){var E=TC.ProEconomy;return E&&typeof E.money==='function'?E.money(n):'T$'+commas(n);}
function nat(code){var D=PD();return D&&D.nation?D.nation(code):null;}
function natName(code){var n=nat(code);return n?n.name:String(code||'');}

var PRON_WORD= /^(he|him|his|hers|himself|man|lad|boy)$/i;
function fill(t,v,p){
v=v||{};
var s=String(t).replace(/\{(\w+)\}/g,function(m,k){return!PRON_WORD.test(k)&&v[k]!==undefined&&v[k]!==null?String(v[k]):m;});
if(!TC.Pron||s.indexOf('{')<0)return s;
return TC.Pron.fill(s,null,{own:p||v.$own||null});
}
function active(p,slot,season){var X=H();try{return X?X.activeContract(p,slot,season):null;}catch(e){return null;}}
function news(p,kind,text,tag){var P=Pro();try{return P&&typeof P.addNews==='function'?P.addNews(p,kind,text,tag):null;}catch(e){return null;}}
function timeline(p,kind,text){var X=H();try{if(X)X.timelineAdd(p,kind,text);}catch(e){}}
function feed(p,ev){var F=TC.ProFeed;try{return F&&typeof F.onEvent==='function'?F.onEvent(p,ev):null;}catch(e){return null;}}
function teamInfo(ref,p){var P=Pro();try{return P&&ref?P.teamInfo(ref,p):null;}catch(e){return null;}}
function capOf(p,k){var P=Pro();try{return P&&typeof P.capOf==='function'?P.capOf(p,k):99;}catch(e){return 99;}}
function ovr(p){var P=Pro();try{return P?P.ovr(p):0;}catch(e){return 0;}}
function isKeeper(p){return!!(p&&p.keeper===true&&p.role==='batter');}
function roleKind(p){return isKeeper(p)?'keep':p.role==='batter'?'bat':p.role==='pace'||p.role==='spin'?'bowl':'ar';}
function isAR(p){return p.role==='allrounder_pace'||p.role==='allrounder_spin';}
function capped(p){var c=p.intl&&p.intl.caps;return!!(c&&(c.T20I||c.ODI||c.Test));}
function everCapped(p){var X=p.xr;return capped(p)|| !!(X&&X.sw&&X.sw.capped);}
function schoolNow(p){return!!(p&&p.stage==='school');}


function youthWeek(p,fx){var Y=TC.ProU19;try{return!!(Y&&typeof Y.quiet==='function'&&Y.quiet(p,fx));}catch(e){return false;}}




function hubBusy(p,X){
var m=p.stats?num(p.stats.matches,0):0,T=isObj(p.tales)?p.tales:null,S=p.formState;
var now=function(x){return x&& !x.seen&&(x.match===m||x.m===m);};
if(Array.isArray(X.moments)&&X.moments.some(function(x){return x&&(!x.seen||m-num(x.m,-99)<RULES.APART);}))return true;
if(T&&(T.pend||(typeof T.last==='number'&&T.last>=0&&m-T.last<RULES.APART)))return true;
if(Array.isArray(p.callups)&&p.callups.some(now))return true;
return!!(S&&Array.isArray(S.moments)&&S.moments.some(now));
}
function tooYoung(p){var X=H();try{return X?X.tooYoung(p):schoolNow(p);}catch(e){return schoolNow(p);}}
function testsFor(p,code,season){var X=H();try{return X? !!X.natTests(p,code,season||p.season): !!(nat(code)&&nat(code).testNation);}catch(e){return false;}}
function threshold(p,code){
var P=Pro(),T=P&&P.TUNE?P.TUNE.select:{intlBase:60,intlSpread:14},n=nat(code||p.nation);
return T.intlBase+T.intlSpread*(n?n.strength:0.5);
}
function selOvr(p){var X=H();try{return X?X.selOvr(p):ovr(p);}catch(e){return ovr(p);}}

function bump(p,k,n){
var r=p.ratings;
if(!r||typeof r[k]!=='number')return 0;
var b=r[k],top=Math.min(99,capOf(p,k));
r[k]=Math.max(b,Math.min(top,b+n));
return r[k]-b;
}
var RATING_NAME={timing:'TIMING',power:'POWER',placement:'PLACEMENT',vsPace:'V PACE',vsSpin:'V SPIN',temperament:'TEMPERAMENT',
accuracy:'ACCURACY',pace:'PACE',movement:'MOVEMENT',variation:'VARIATION',stamina:'STAMINA',catching:'CATCHING',keeping:'KEEPING'};
function bumps(p,list){
var out=[];
list.forEach(function(x){var d=bump(p,x[0],x[1]);if(d)out.push({k:x[0],v:d,up:true,text:(RATING_NAME[x[0]]||upper(x[0]))+' +'+d});});
var X=H();try{if(X&&out.length)X.legendSync(p);}catch(e){}
return out;
}
function chip(k,text,up){return{k:k,v:0,up:up!==false,text:text};}


function fresh(){return{v:VERSION,done:{},n:{},pend:null,plan:{},eff:{},off:null,book:null,offLog:[],res:null,sw:null,trail:null,moments:[],log:[],act:null};}
function ensure(p){
if(!p||typeof p!=='object')return null;
var X=p.xr;
if(!isObj(X)||X.v!==VERSION){X=p.xr=fresh();return X;}
['done','n','plan','eff'].forEach(function(k){if(!isObj(X[k]))X[k]={};});
['offLog','moments','log'].forEach(function(k){if(!Array.isArray(X[k]))X[k]=[];});
if(X.log.length>LOG)X.log.length=LOG;
if(X.offLog.length>LOG)X.offLog.length=LOG;
if(X.moments.length>12)X.moments.splice(0,X.moments.length-12);
if(X.pend!==null&& !(isObj(X.pend)&&BY_ID[X.pend.id]&& !X.done[X.pend.id]))X.pend=null;
if(X.pend&& !isObj(X.pend.v))X.pend.v={};
if(X.off!==null&& !(isObj(X.off)&&typeof X.off.s==='number'&&OFF[X.off.pick]))X.off=null;
if(X.book!==null&& !(isObj(X.book)&&typeof X.book.s==='number'))X.book=null;
if(X.res!==null&& !(isObj(X.res)&&nat(X.res.code)&&typeof X.res.from==='number'))X.res=null;
if(X.sw!==null&& !(isObj(X.sw)&&nat(X.sw.from)&&nat(X.sw.to)&&typeof X.sw.s==='number'&&typeof X.sw.ready==='number'))X.sw=null;
if(X.trail!==null&& !(isObj(X.trail)&&typeof X.trail.at==='number'&&isObj(X.trail.need)&&isObj(X.trail.got)))X.trail=null;

if(X.act===undefined||(X.act!==null&& !(isObj(X.act)&&ACT_KINDS[X.act.k]&&typeof X.act.s==='number')))X.act=null;
if(X.act){
if(!isObj(X.act.base))X.act.base=tally(null);
if(!isObj(X.act.prev))X.act.prev=tally(null);
if(X.act.kid!==undefined&& !(isObj(X.act.kid)&&typeof X.act.kid.name==='string'&&X.act.kid.name))delete X.act.kid;
}
return X;
}

function bornIn(p){
if(p&&typeof p.born==='string'&&nat(p.born))return p.born;
var X=p&&isObj(p.xr)?p.xr:null;
return X&&X.sw?X.sw.from:p?p.nation:null;
}
function logIt(X,s,id,c,t){X.log.unshift({s:s,id:id,c:c,t:String(t||'').slice(0,200)});if(X.log.length>LOG)X.log.length=LOG;}
function moment(X,o,p){
o.id='xm'+(X.log.length+X.moments.length+1)+'-'+o.k+'-'+(o.s||0);
if(p&&p.stats)o.m=num(p.stats.matches,0);
X.moments.push(o);
return o;
}


function context(p,c){
c=c||{};
var cur=p.cur||{},wins=Array.isArray(cur.windows)?cur.windows:[],done={};
wins.forEach(function(w){if(w&&w.status==='done')done[w.id]=1;});
var dom=active(p,'domestic'),domNext=active(p,'domestic',p.season+1),frNext=active(p,'franchise',p.season+1);
var played=Array.isArray(cur.played)?cur.played.length:0,rep=c.report||{};
var nx=Array.isArray(cur.queue)?cur.queue[0]||null:null;
var prov=dom?PD().province(String(dom.team).split(':')[1]):PD().province(p.home);
return{s:num(p.season,1),age:num(p.age,18),m:p.stats?num(p.stats.matches,0):0,played:played,done:done,
dom:dom,domNext:domNext,frNext:frNext,prov:prov,intl:p.intl?p.intl.status:'none',capped:capped(p),ever:everCapped(p),
ovr:ovr(p),sel:selOvr(p),thr:threshold(p),last: !nx|| !!rep.seasonOver,wi:num(cur.wi,0)-ccupBefore(wins,num(cur.wi,0))};
}


function ccupBefore(wins,wi){
for(var i=0;i<wins.length&&i<wi;i++)if(wins[i]&&wins[i].id==='ccup')return 1;
return 0;
}

function provsOf(p){var n=nat(p.nation);return n?n.provinces.slice():[];}
function bigProv(p,C){
var mine=C.prov?C.prov.id:p.home,list=provsOf(p).filter(function(x){return x.id!==mine;}).sort(function(a,b){return b.strength-a.strength||(a.id<b.id? -1:1);});
return list[0]||null;
}
function weakProv(p,C){
var mine=C.prov?C.prov.id:p.home,list=provsOf(p).filter(function(x){return x.id!==mine;}).sort(function(a,b){return a.strength-b.strength||(a.id<b.id? -1:1);});
return list[0]||null;
}

function moveTarget(p){
var X=p.xr||{},b=bornIn(p);
if(X.sw)return null;
if(b&&b!==p.nation&&nat(b))return{code:b,how:'birth'};
var t=MOVES[p.nation];
return t&&nat(t)&&t!==p.nation?{code:t,how:'res'}:null;
}






function noFc(p){return!!(p&&p.g==='f');}
var CARDS=[
{id:'academy',icon:'book',title:'THE ACADEMY',age:[18,21],w:1,

when:function(p,C){
var P=Pro(),T=P&&P.TUNE?P.TUNE.select:{frOfferOvr:64};
return!C.ever&& !!C.dom&& !C.frNext&&C.sel>=T.frOfferOvr-6&& !(P&&P.formatRetired&&P.formatRetired(p,'TPL'));
},
text:'The national academy has offered you a scholarship for next season: a full year of coaching with the best young players in the country. The catch is the money. The academy pays a student\u2019s allowance, not a player\u2019s wage.',
auto:'stay',
choices:function(p){
var wf=noFc(p);
return[
{id:'take',label:'TAKE THE SCHOLARSHIP',sub:'Faster progress next season, half the wage, no franchise deal',
t:'You take it. Next season starts with a fitness test at six in the morning and a coach who writes everything down. You will improve faster. You will also eat a lot of instant noodles.'},
{id:'stay',label:'STAY IN THE FIRST TEAM',sub:wf?'Full wage, and your place in the first team':'Full wage, and a favoured place in the four-day side',
t:wf?'You stay. The first team keeps you in its plans next season. The academy sends a polite email and a free water bottle.':'You stay. The first team keeps you in its plans for the four-day side next season. The academy sends a polite email and a free water bottle.'}
];
},
apply:function(p,X,c){
if(c==='take'){X.plan.academy=1;return[chip('xp','XP +20% NEXT SEASON'),chip('wage','DOMESTIC WAGE \u221250% NEXT SEASON',false),chip('fr','NO FRANCHISE DEAL THIS WINTER',false)];}
X.plan.first=1;
return noFc(p)?[chip('wage','FULL WAGE')]:[chip('fc','FOUR-DAY PLACE: FAVOURED NEXT SEASON'),chip('wage','FULL WAGE')];
}},
{id:'province',icon:'up',title:'A BIGGER STAGE',age:[19,28],w:1,
when:function(p,C){
if(!C.dom||C.intl==='squad'|| !C.prov|| !(C.done.dom1||C.done.fc))return false;
var big=bigProv(p,C);
return!!big&&big.strength>=C.prov.strength+0.08;
},
vars:function(p,C){var big=bigProv(p,C);return{big:big.name,bigRef:'dom:'+big.id,mine:C.prov.name};},
text:'{big} have called your agent. They are the strongest side in the country and they want you next season: more TV cameras, more selectors in the stands, and a squad full of internationals fighting you for every place. {mine} would like you to stay, and they will pay to keep you.',
auto:'stay',
choices:function(p,v){
var wf=noFc(p);
return[
{id:'move',label:'MOVE TO '+upper(v.big),sub:'More selectors watching, a harder fight for a place, the same money',
t:'You sign for {big} from next season. The national selectors watch their games, so you will be seen. Their squad is full of internationals: unless your form is hot you will be rotated now and then'+(wf?'.':', and the four-day side is harder to get into.')},
{id:'stay',label:'STAY WITH '+upper(v.mine),sub:'A raise, a longer deal, a side built around you',
t:'{mine} give you a raise and an extra season on your contract. You are the first name on their team sheet and the '+(wf?'side':'four-day side')+' is built around you. The national selectors notice that kind of player.'}
];
},
apply:function(p,X,c,v){
if(c==='move'){X.plan.prov={ref:v.bigRef,kind:'big'};return[chip('sel','SELECTORS: MORE EYES ON YOU'),chip('fight','A HARDER FIGHT FOR A PLACE',false),chip('pay','THE SAME MONEY',false)];}
X.plan.loyal=1;
var d=active(p,'domestic',p.season+1)||active(p,'domestic');
if(d){d.salary=Math.round(num(d.salary,0)*GROW.loyal/500)*500;d.until=Math.max(num(d.until,p.season),p.season+1)+1;d.length=d.until-d.from+1;}
return[chip('pay','A 10% RAISE, ONE MORE SEASON')].concat(noFc(p)?[]:[chip('fc','FOUR-DAY PLACE: FAVOURED NEXT SEASON')],[chip('sel','SELECTORS: A SIDE BUILT AROUND YOU')]);
}},
{id:'redwhite',icon:'ball',title:'RED BALL OR WHITE BALL',age:[20,29],w:1.2,
when:function(p,C){
var P=Pro(),T=P&&P.TUNE?P.TUNE.select:{frOfferOvr:64};
return!!C.dom&& !C.frNext&& !(p.intl&&p.intl.caps&&p.intl.caps.Test)&& !!C.done.fc&&C.sel>=T.frOfferOvr-4&&
!(P&&P.formatRetired&&(P.formatRetired(p,'TPL')||P.formatRetired(p,'TEST')))&&
!(P&&P.pathOf&&P.pathOf(p)!=='all');
},
vars:function(p){var F=PD().FRANCHISES,f=F[hash(p.id+':rw:'+p.season)%F.length];return{fr:f.name,frRef:'tpl:'+f.id,mine:(teamInfo(active(p,'domestic').team,p)||{}).name||'your province'};},
text:'Two calls in one afternoon. {fr} want you on the T20 circuit for proper money. {mine} want you in whites for four-day cricket, the road to a Test cap. Your agent says you cannot do both properly next season. For once, the agent is right.',
auto:'both',
choices:function(){
return[
{id:'white',label:'TAKE THE FRANCHISE DEAL',sub:'More money and white-ball skills, no four-day cricket next season',
t:'You agree terms with {fr} for next season, on better money. You play white-ball cricket only: big hits, bright lights, no four-day games. Your power game will grow fast.'},
{id:'red',label:'FOCUS ON FIRST-CLASS',sub:'Red-ball skills, a Test chance on four-day form, no franchise deal this winter',
t:'You tell {fr} "not this year". Next season you are a regular in the four-day side, and the Test selectors will judge you on it: no white-ball caps needed first. The franchise money will still be there later.'},
{id:'both',label:'TRY TO DO BOTH',sub:'Both dressing rooms keep you. The offers and the selections come as they come',
t:'You keep both doors open and pack two kit bags. Both dressing rooms are glad you are staying. The offers and the selections come as they come.'}
];
},
apply:function(p,X,c,v){
if(c==='white'){X.plan.focus='white';X.plan.frRef=v.frRef;return[chip('fr','A FRANCHISE OFFER, +25%'),chip('white','WHITE-BALL SKILLS UP'),chip('fc','NO FOUR-DAY CRICKET NEXT SEASON',false)];}
if(c==='red'){X.plan.focus='red';return[chip('fc','A FOUR-DAY REGULAR NEXT SEASON'),chip('red','RED-BALL SKILLS UP'),chip('test','TESTS: NO WHITE-BALL CAPS NEEDED FIRST'),chip('fr','NO FRANCHISE DEAL THIS WINTER',false)];}

X.plan.both=1;
var d=relAdd(p,'team',KEEP.bothTeam);
return(d?[chip('team','TEAM-MATES +'+d)]:[]).concat([chip('both','BOTH KIT BAGS PACKED NEXT SEASON')]);
}},
{id:'abroad',icon:'globe',title:'THE OVERSEAS PRO',age:[19,27],w:1,
when:function(p,C){return!!C.dom&&C.intl!=='squad'&&C.s>=2&&C.wi>=5&&p.nation!=='ENG';},
vars:function(p){return{club:ABROAD[hash(p.id+':abroad')%ABROAD.length],league:LEAGUE};},
text:'A club in England\u2019s Rainy Counties League wants an overseas professional for the off-season: {club}. Green pitches, grey skies and a ball that swings all day. It is the best place in the world to learn about seam and swing, and they pay.',
auto:'home',
choices:function(){
return[
{id:'go',label:'GO TO ENGLAND',sub:'Your off-season booked: seam and swing, a good fee, a tired start to next season',
t:'You sign for {club} for the off-season. You will face a swinging ball on green pitches every weekend, and learn to use it when you bowl. You will start next season a little tired. Pack a sweater. Pack two.'},
{id:'home',label:'STAY HOME',sub:'A proper break first, then the off-season is yours to plan',
t:'You say no, thank you. A proper break at home first, so you start next season fresh. The rest of the off-season is yours to plan.'}
];
},
apply:function(p,X,c,v){
if(c==='go'){X.book={s:p.season,club:v.club};return[chip('off','OFF-SEASON: BOOKED'),chip('skill','SEAM AND SWING SKILLS UP'),chip('money','A GOOD FEE'),chip('form','A TIRED START',false)];}
X.plan.home=1;
return[chip('form','A FRESH START NEXT SEASON'),chip('off','OFF-SEASON: YOURS TO PLAN')];
}},

{id:'late',icon:'flag',title:'{AGEW} AND WAITING',age:[24,25],w:3,
when:function(p,C){return!C.ever&&C.intl!=='squad'&&C.played>=3;},
vars:function(p,C){
var w=weakProv(p,C),mv=moveTarget(p),aw=num(p.age,24)>=25?'twenty-five':'twenty-four';
var o={weak:w?w.name:'',weakRef:w?'dom:'+w.id:null,agew:aw,AGEW:aw.toUpperCase()};
if(mv){o.to=natName(mv.code);o.toCode=mv.code;o.how=mv.how;}
return o;
},
text:'You are {agew} and the national selectors have not picked you yet. Your coach has three serious ideas to change that. Each one changes your career, so read them properly.',
auto:'fresh',
choices:function(p,v){
var k=roleKind(p),out=[];
if(k==='bat')out.push({id:'role',label:'TAKE THE GLOVES',sub:'Become a wicketkeeper-batter: the selectors need one',
t:'From next season you keep wicket and bat. A keeper who can bat is the hardest player to find, and the selectors know it. Your knees have been informed.'});
else if(k==='keep')out.push({id:'role',label:'GIVE UP THE GLOVES',sub:'A specialist batter: more batting work, less diving',
t:'From next season you are a specialist batter. The hours you spent on glovework go into your batting, and the selectors are looking for runs.'});
else if(k==='bowl')out.push({id:'role',label:'BECOME AN ALL-ROUNDER',sub:'Bat in the middle order too: the selectors love balance',
t:'From next season you bat in the middle order as well as bowl. The batting coach has a plan: extra nets, every day. All-rounders get picked to balance a side.'});
else out.push({id:'role',label:'SPECIALISE',sub:'Pick your better skill and put everything into it',
t:'From next season you concentrate on what you do best. Fewer jobs, done better. The selectors like a clear role.'});
if(v.weakRef)out.push({id:'fresh',label:'A FRESH START',sub:'A guaranteed place at a province that needs you',
t:'{weak} have offered you a guaranteed place from next season, and a coach who rates you. New province, new chance, every week.'});
if(v.toCode&&v.how==='birth')out.push({id:'country',label:'PLAY FOR '+upper(v.to),sub:'You were born there: their selectors can pick you at once',
t:'You declare for {to}, the country you were born in. From next season you play your domestic cricket there, and their selectors can pick you straight away.'});
else if(v.toCode)out.push({id:'country',label:'MOVE TO '+upper(v.to),sub:'Domestic cricket there: you qualify for them in three seasons',
t:'You move to {to}. You play your domestic cricket there from next season, and after three seasons you qualify to play for them. It is a long road. Some of the best careers took it.'});
return out;
},
apply:function(p,X,c,v){
if(c==='role'){X.plan.role=roleKind(p);return[chip('role','NEW ROLE FROM NEXT SEASON'),chip('sel','SELECTORS: A GAP YOU CAN FILL')];}
if(c==='fresh'){X.plan.prov={ref:v.weakRef,kind:'fresh'};return[chip('place','A GUARANTEED PLACE'),chip('sel','A COACH WHO RATES YOU')];}
if(c==='country')return planMove(p,X,v.toCode,v.how);
return[];
}},
{id:'testdream',icon:'cap',title:'THE TEST DREAM',age:[22,29],w:2,
when:function(p,C){
var t=MOVES[p.nation],X=p.xr||{};
return!X.sw&&C.capped&& !!t&& !testsFor(p,p.nation)&&testsFor(p,t)&&C.sel>=threshold(p,t)-3;
},
vars:function(p){var b=bornIn(p),t=b!==p.nation&&nat(b)&&testsFor(p,b)?b:MOVES[p.nation];return{nation:natName(p.nation),to:natName(t),toCode:t,how:t===b?'birth':'res'};},
text:'{nation} do not play Test cricket yet. {to} do, and one of their provinces has offered you a contract. Play three seasons of domestic cricket there and you qualify to play for {to}. It means leaving the {nation} side.',
auto:'stay',
choices:function(p,v){
return[
{id:'move',label:'MOVE TO '+upper(v.to),sub:v.how==='birth'?'You were born there: no wait at all':'Three seasons to qualify, then Test cricket',
t:v.how==='birth'?'You declare for {to}, the country you were born in. From next season you play there, and their selectors can pick you at once. The {nation} captain sends a kind message.'
:'You move to {to} from next season. Three seasons of domestic cricket there, then you can be picked. The {nation} captain sends a kind message.'},
{id:'stay',label:'STAY WITH '+upper(v.nation),sub:'Help them earn Test status instead',
t:'You stay. {nation} are trying to earn Test status, and your runs and wickets count towards it. The fans have noticed. So has the board.'}
];
},
apply:function(p,X,c,v){
if(c==='move')return planMove(p,X,v.toCode,v.how);
var rel=relOf(p);
if(rel){rel.fans=clamp(num(rel.fans,30)+3,0,100);rel.morale=clamp(num(rel.morale,50)+2,0,100);}
return[chip('fans','FANS +3'),chip('morale','MORALE +2')];
}},

{id:'fewer',icon:'flag',title:'ONE FORMAT FEWER',age:[31,37],w:2,

when:function(p,C){
var P=Pro(),c=p.intl&&p.intl.caps||{};
if(C.intl!=='squad'|| !P||typeof P.retireFormat!=='function'||typeof P.formatRetired!=='function')return false;
if(P.formatRetired(p,'TEST')||P.formatRetired(p,'ODI')||P.formatRetired(p,'T20I'))return false;
if(P.pathOf&&P.pathOf(p)!=='all')return false;
return!!(c.Test&&c.Test.matches)&& !!((c.T20I&&c.T20I.matches)||(c.ODI&&c.ODI.matches));
},
vars:function(p){var c=p.intl&&p.intl.caps||{};return{short:c.T20I&&c.T20I.matches?'T20I':'ODI'};},
text:'The physio and the selectors have the same question after a long season: three formats is a lot for a body past thirty. Some players give one up and last longer in the others. The decision is yours.',
auto:'keep',
choices:function(p,v){
return[
{id:'keep',label:'KEEP PLAYING THEM ALL',sub:'All three, for as long as they pick you',
t:'You tell the selectors you want to play everything. They say they will pick you while you are worth picking, which is all anyone can ask.'},
{id:'test',label:'GIVE UP TEST CRICKET',sub:'White-ball cricket only from now on',
t:'You call the chairman of selectors and tell them first. The whites go in the loft. Your body sends a thank-you note.'},
{id:'white',label:v.short==='T20I'?'GIVE UP T20 INTERNATIONALS':'GIVE UP ONE-DAY INTERNATIONALS',sub:'Keep the Test cap',
t:'You call the chairman of selectors and tell them first. The Test side stays yours for as long as you can hold it.'}
];
},
apply:function(p,X,c,v){
var P=Pro(),r=null;
if(c==='keep'){
var rel=relOf(p);
if(rel)rel.morale=clamp(num(rel.morale,50)+2,0,100);
return[chip('morale','MORALE +2'),chip('plans','CAREER PLANS CAN CHANGE IT ANY TIME')];
}
try{r=P.retireFormat(p,c==='test'?'TEST':v.short);}catch(e){r=null;}
if(!r|| !r.ok)return[];
return[chip('fmt',c==='test'?'NO MORE TEST CRICKET':'NO MORE '+(v.short==='T20I'?'T20 INTERNATIONALS':'ONE-DAY INTERNATIONALS'),false),
chip('legs','FEWER DAYS IN THE FIELD'),chip('back','ONE COMEBACK ALLOWED IN CAREER PLANS')];
}},
{id:'lastdeal',icon:'contract',title:'THE LAST BIG CONTRACT',age:[32,36],w:1.5,

when:function(p,C){
var R=p.stories&&p.stories.retire;
return!!C.dom&& !C.domNext&& !(R&&R.plan)&& !(X0(p).plan&&X0(p).plan.prov);
},
vars:function(p){var d=active(p,'domestic'),t=d?teamInfo(d.team,p):null;return{mine:(t&&t.name)||(d&&d.teamName)||'your province'};},
text:'Your contract at {mine} ends this season. Your agent says the club will want to talk about one more year. You could ask for two, on less money: the security of knowing where you will be.',
auto:'one',
choices:function(){
return[
{id:'two',label:'ASK FOR TWO SEASONS',sub:'Their offer runs two seasons, at 15% less a season',
t:'You tell your agent to ask for two seasons. If {mine} offer you a deal, it will run two years. You will earn a little less, and you will know where you are.'},
{id:'one',label:'ONE SEASON AT A TIME',sub:'Back yourself for one more good year, on the full wage',
t:'One season at a time, as it has always been. You back yourself for one more good year. Your agent writes "one more year" on a notepad and underlines it.'}
];
},
apply:function(p,X,c){
if(c!=='two'){

X.plan.lastDeal='one';
var d=relAdd(p,'morale',KEEP.oneMorale);
return(d?[chip('morale','MORALE +'+d)]:[]).concat([chip('pay','THE FULL WAGE IF THEY OFFER')]);
}
X.plan.lastDeal='two';
return[chip('len','TWO SEASONS IF THEY OFFER'),chip('pay','PAY \u221215% A SEASON',false)];
}},



{id:'second',icon:'up',title:'THE SECOND ACT',age:[28,40],w:4,
when:function(p,C){return!retiring(p)&& !!actSide(p)&& !!declineOf(p);},
vars:function(p){return actVars(p);},
text:'{why} The coach wants to talk about the next part of your career: a new job in the side, or the old one done as well as ever. Whatever you pick, you keep doing it.',
auto:'carry',
choices:function(p,v){return actChoices(p,v);},
apply:function(p,X,c,v){return actApply(p,X,c,v);}}
];
function X0(p){return isObj(p.xr)?p.xr:{};}

var LASTDEAL={length:2,pay:0.85};
var BY_ID={};
CARDS.forEach(function(C){BY_ID[C.id]=C;});
function relOf(p){
var Sx=TC.ProStories;
if((!p.stories|| !isObj(p.stories.rel))&&Sx&&typeof Sx.ensure==='function'){try{Sx.ensure(p);}catch(e){}}
return p.stories&&isObj(p.stories.rel)?p.stories.rel:null;
}

function relAdd(p,k,n){
var rel=relOf(p);
if(!rel)return 0;
var b=num(rel[k],50);
rel[k]=clamp(b+n,0,100);
return Math.round(rel[k]-b);
}

function ballCount(p){
var L=p&&p.stats&&isObj(p.stats.lines)?p.stats.lines:{},o={r:0,w:0},k;
for(k in L){
if(!Object.prototype.hasOwnProperty.call(L,k)|| !isObj(L[k]))continue;
var f=String(k).split('|')[0],m=num(L[k].m,0);
if(f==='FC'||f==='TEST')o.r+=m;else o.w+=m;
}
return o;
}

function bothLine(r,w){
var rr=r+' four-day '+(r===1?'match':'matches'),ww=w+' white-ball '+(w===1?'game':'games'),A='A year ago you told your agent you would try to do both. ';
if(r&&w)return A+'You did: '+rr+' and '+ww+'. Both kit bags need a wash.';
if(w)return A+'You played '+ww+', but the four-day side never called. The red-ball kit bag is still packed.';
if(r)return A+'You played '+rr+', but no white-ball side picked you. The white-ball kit bag is still packed.';
return A+'Neither side picked you much. Both kit bags are still packed.';
}























var ACT={from:28,age:32,drop:0.7,peakFrom:22,minM:8,ovrDrop:3,kidAge:21,every:10,mentor:3,minRole:10,cool:3,carryMorale:2};
var ACT_KINDS={open:1,finish:1,death:1,lead:1,carry:1};
var KID_ROLE={batter:'batter',keeper:'wicketkeeper',pace:'fast bowler',spin:'spinner',allrounder_pace:'all-rounder',allrounder_spin:'all-rounder'};
var KID_SPARE=['Pip Haddock','Rory Fenwick','Kit Ashdown','Joss Penhallow'];
function plural(n,one,many){return n+' '+(n===1?one:many||one+'s');}
function fix1(v){return(Math.round(v*10)/10).toFixed(1);}
function actOf(p){var X=isObj(p&&p.xr)?p.xr:null;return X&&isObj(X.act)&&ACT_KINDS[X.act.k]?X.act:null;}

function declineOf(p){
var age=num(p&&p.age,0);
if(age<ACT.from)return null;
var Hs=Array.isArray(p.history)?p.history:[],last=Hs.length?Hs[Hs.length-1]:null;
if(isObj(last)&&isObj(last.summary)&&num(last.summary.m,0)>=ACT.minM){
var k=roleKind(p),best=0,pk=0;
var val=function(S){var m=num(S.m,0),r=m?num(S.runs,0)/m:0,w=m?num(S.wkts,0)/m:0;return k==='bowl'?w:k==='ar'?r+20*w:r;};
Hs.forEach(function(x){
if(!isObj(x))return;
pk=Math.max(pk,num(x.ovr,0));
if(x!==last&&isObj(x.summary)&&x.level===last.level&&num(x.summary.m,0)>=ACT.minM&&num(x.age,0)>=ACT.peakFrom)best=Math.max(best,val(x.summary));
});
if(best>0&&val(last.summary)<=best*ACT.drop)return{why:'form'};
if(pk&&num(last.ovr,pk)<=pk-ACT.ovrDrop)return{why:'ovr'};
}
return age>=ACT.age?{why:'age'}:null;
}

function actSide(p){
var d=active(p,'domestic'),c=p&&p.contracts&&p.contracts.club;
var ref=d?d.team:c&&c.team?c.team:null;
if(!ref)return null;
var t=teamInfo(ref,p);
return{key:d?'dom':'club',team:ref,name:(t&&t.name)||(d&&d.teamName)||(c&&c.teamName)||'your side'};
}

function natPos(p){
var P=Pro(),b=null;
try{b=P&&typeof P.batting==='function'?P.batting(p):null;}catch(e){b=null;}
if(b&&typeof b.natural==='number')return b.natural;
return p.batOrder==='lower'?6:p.batOrder==='middle'?4:isAR(p)?6:3;
}

function armOf(p,side){
var CP=TC.ProCaptain,c=null;
if(!side|| !CP||typeof CP.ensure!=='function')return'none';
try{c=CP.ensure(p);}catch(e){c=null;}
if(!c|| !isObj(c.roles))return'none';
var r=c.roles[side.key];
if(r&&r.team===side.team)return'kept';
var sp=isObj(c.stripped)?c.stripped[side.key+'|'+side.team]:undefined;
return typeof sp==='number'&&num(p.season,1)<sp+ACT.cool?'none':'take';
}


function pupilPick(p,side){
var Wd=TC.World,P=Pro(),best=null;
side=side||actSide(p);
try{
if(side&&Wd&&typeof Wd.isActive==='function'&&Wd.isActive(p.id)&&typeof Wd.roster==='function'){
Wd.roster(side.team).forEach(function(id){
var x=Wd.player(id);
if(!x||x.you||x.status!=='active'|| !(num(x.age,99)<=ACT.kidAge)|| !x.ratings)return;
var pot=num(x.potential,0);
if(!best||pot>best.pot||(pot===best.pot&&(x.age<best.x.age||(x.age===best.x.age&&String(id)<String(best.x.id)))))best={x:x,pot:pot};
});
}
}catch(e){best=null;}
if(best){
var x=best.x,rl=x.keeper?'keeper':x.role;
return{id:x.id,name:String(x.name),age:num(x.age,19),role:rl,r0:P?P.ovrOf(x.ratings,x.role):55};
}
var nm=null,h=hash(p.id+':pupil');
try{nm=P&&P._pw&&typeof P._pw.nameFor==='function'?P._pw.nameFor(p,p.id+':pupil'):null;}catch(e){nm=null;}
return{id:null,name:nm||KID_SPARE[h%KID_SPARE.length],age:18+(h%2),role:isKeeper(p)?'keeper':p.role,r0:50+(h%6)};
}

function pupilNow(p,kid){
var Wd=TC.World,P=Pro(),x=null;
if(kid.id!==null&&kid.id!==undefined&&Wd&&typeof Wd.player==='function'){try{x=Wd.isActive(p.id)?Wd.player(kid.id):null;}catch(e){x=null;}}
if(x){
var ss=null;
try{ss=typeof Wd.seasonStats==='function'?Wd.seasonStats(kid.id):null;}catch(e){ss=null;}
var lv=x.levels||{};
return{name:kid.name,age:num(x.age,kid.age),ovr:x.ratings&&P?P.ovrOf(x.ratings,x.role):kid.r0,ss:ss,team:x.team,teamName:x.teamName,
left:x.status!=='active',fr:lv.franchise&&lv.franchise>=kid.s?x.franchiseName||null:null,cap: !!(lv.national&&lv.national>=kid.s),world:true};
}

var yrs=Math.max(0,num(p.season,1)-num(kid.s,1));
return{name:kid.name,age:num(kid.age,18)+yrs,ovr:Math.min(80,num(kid.r0,52)+3*yrs),ss:null,team:null,left:false,fr:null,cap:false,world:false};
}

function kidMentor(p,kid){
var Wd=TC.World;
if(!kid||kid.done||kid.id===null||kid.id===undefined|| !Wd||typeof Wd.mentor!=='function')return false;
try{return Wd.isActive(p.id)?Wd.mentor(kid.id,num(kid.s,num(p.season,1))+ACT.mentor):false;}catch(e){return false;}
}
function kidVars(p){
var side=actSide(p),kid=pupilPick(p,side),arm=armOf(p,side);
return{kid:kid.name,kidAge:kid.age,kidRole:KID_ROLE[kid.role]||'player',kidId:kid.id,kidR0:kid.r0,kidRl:kid.role,side:side?side.name:'your side',arm:arm};
}
function actVars(p){
var d=declineOf(p)||{why:'age'},v=kidVars(p);
v.why=d.why==='form'?'Last season was well below your best.':d.why==='ovr'?'The numbers say you are not quite the player you were at your best.':'You are '+p.age+'.';
return v;
}
function actChoices(p,v){
v=v&&v.kid?v:kidVars(p);
var k=roleKind(p),nat=natPos(p),out=[],bowl=k==='bowl';
if((k==='bat'||k==='keep')&&nat>2)out.push({id:'open',label:'OPEN THE BATTING',sub:'From the next match, for the rest of your career',
t:'From the next match you open the batting. The new ball, the slips waiting, and no batter in before you to say what the pitch is doing. You find out first.'});
if((k==='bat'&&nat<6)||k==='ar')out.push({id:'finish',label:'BAT AT SIX AND FINISH',sub:'Come in late, score fast, see the side home',
t:'From the next match you bat at six. You come in late with one job: finish it. You will spend a lot more time with your pads on, waiting.'});
if(k==='bowl'||k==='ar')out.push({id:'death',label:'BOWL AT THE DEATH',sub:'The last overs of every white-ball innings',
t:'From the next white-ball match you bowl the last overs: yorkers, slower balls, and batters swinging at everything. Your figures may look worse. The coach says the scoreboard will look better.'});
var who=v.kid+', a '+v.kidAge+'-year-old '+v.kidRole+' with plenty of talent and no idea how good they could be. Extra nets, twice a week. You will hear how it goes.';
out.push(v.arm==='take'?{id:'lead',label:'TAKE THE ARMBAND AND A PUPIL',sub:v.side+' captain, and extra nets with '+v.kid,
t:v.side+' make you captain, and the coach hands you '+who}
:v.arm==='kept'?{id:'lead',label:'LEAD, AND TAKE A PUPIL',sub:'Keep the armband, and extra nets with '+v.kid,
t:'You keep the '+v.side+' armband, and the coach hands you '+who}
:{id:'lead',label:'TAKE A PUPIL',sub:'Extra nets with '+v.kid+', '+v.kidAge,
t:'The coach hands you '+who});
out.push({id:'carry',label:'CARRY ON AS YOU ARE',sub:'Same place, same job. A year on, the numbers decide',
t:'You tell the coach you are staying as you are, and that the '+(bowl?'wickets':'runs')+' will come. The coach says that is fine, as long as they do. A year from now you will both know.'});
return out;
}

function tally(lines,white){
var o={m:0,inns:0,runs:0,outs:0,bf:0,wkts:0,balls:0,rc:0},k;
if(!isObj(lines))return o;
for(k in lines){
if(!Object.prototype.hasOwnProperty.call(lines,k)|| !isObj(lines[k]))continue;
var f=String(k).split('|')[0],L=lines[k],b=L.bat||{},w=L.bowl||{};
if(white&&(f==='FC'||f==='TEST'))continue;
o.m+=num(L.m,0);o.inns+=num(b.inns,0);o.runs+=num(b.runs,0);o.outs+=num(b.inns,0)-num(b.no,0);o.bf+=num(b.bf,0);
o.wkts+=num(w.wkts,0);o.balls+=num(w.balls,0);o.rc+=num(w.runs,0);
}
return o;
}
function minus(a,b){var o={};for(var k in a)if(Object.prototype.hasOwnProperty.call(a,k))o[k]=Math.max(0,num(a[k],0)-num(b&&b[k],0));return o;}
function actApply(p,X,c,v){
var white=c==='death',s=num(p.season,1),S=p.stats&&isObj(p.stats.seasons)?p.stats.seasons:{};
var o={k:c,s:s,at:p.stats?num(p.stats.matches,0):0,base:tally(p.stats&&p.stats.lines,white),prev:tally(S[s-1],white),told:0};
X.act=o;
if((c==='open'||c==='finish')&&Pro()&&typeof Pro().batWishClear==='function')Pro().batWishClear(p);
if(c==='open')return[chip('pos','OPENING FROM THE NEXT MATCH'),chip('long','FOR THE REST OF YOUR CAREER'),chip('later','YOUR NUMBERS IN A YEAR')];
if(c==='finish')return[chip('pos','NUMBER SIX FROM THE NEXT MATCH'),chip('long','FOR THE REST OF YOUR CAREER'),chip('later','YOUR NUMBERS IN A YEAR')];
if(c==='death')return[chip('death','THE DEATH OVERS ARE YOURS'),chip('long','WHITE-BALL CRICKET, FOR GOOD'),chip('quota','YOUR FULL QUOTA OF OVERS')];
if(c==='lead'){
var side=actSide(p),kid=v&&v.kid?{id:v.kidId===undefined?null:v.kidId,name:String(v.kid),age:num(v.kidAge,19),role:v.kidRl||p.role,r0:num(v.kidR0,52)}:pupilPick(p,side);
kid.s=s;kid.at=o.at;kid.n=0;kid.done=0;
o.kid=kid;
kidMentor(p,kid);
o.arm=armOf(p,side);
o.side=side?side.team:null;
var out=[];
if(o.arm==='take'){
var c0=TC.ProCaptain.ensure(p);
c0.roles[side.key]={team:side.team,since:s,m:0,w:0,l:0,d:0,t:0,last:[]};
if(isObj(c0.offered))c0.offered[side.key+'|'+side.team]=s;
timeline(p,'captain','Appointed '+side.name+' captain, aged '+p.age);
o.arm='took';
out.push(chip('arm',upper(side.name)+' CAPTAIN'));
}else if(o.arm==='kept')out.push(chip('arm','THE ARMBAND STAYS YOURS'));
return out.concat([chip('kid','YOUR PUPIL: '+upper(kid.name)),chip('news','NEWS OF THEM IN YOUR INBOX')]);
}
o.bowl=roleKind(p)==='bowl';
var d=relAdd(p,'morale',ACT.carryMorale);
return(d?[chip('morale','MORALE +'+d)]:[]).concat([chip('same','SAME PLACE, SAME JOB'),chip('later','THE VERDICT IN A YEAR')]);
}

function actPos(p,pos,kind){
var A=actOf(p);
if(!A)return null;
if(A.k==='open'&&kind==='bat')return num(pos,2)<=1?1:2;
if(A.k==='finish'&&(kind==='bat'||kind==='ar'))return 6;
return null;
}

function actPromise(p){
var A=actOf(p),k=p?roleKind(p):null;
if(!A)return null;
if(A.k==='open'&&(k==='bat'||k==='keep'))return'opener';
if(A.k==='finish'&&(k==='bat'||k==='ar'))return'finisher';
if(A.k==='death'&&(k==='bowl'||k==='ar'))return'death_bowler';
return null;
}

function actDeath(p,format){var A=actOf(p);return!!(A&&A.k==='death'&&format!=='TEST'&&p&&(roleKind(p)==='bowl'||roleKind(p)==='ar'));}

function actLine(A,d,b){
var avg=function(o){return o.outs?fix1(o.runs/o.outs):String(o.runs);},sr=function(o){return o.bf?String(Math.round(o.runs*100/o.bf)):'0';};
var econ=function(o){return o.balls?fix1(o.rc*6/o.balls):'0.0';},bav=function(o){return o.wkts?fix1(o.rc/o.wkts):'-';};
var has=b.m>0;
if(A.k==='open')return'Since you moved up to open: '+plural(d.runs,'run')+' at '+avg(d)+' in '+plural(d.inns,'innings','innings')+'.'+
(has?' Your last full season before it: '+plural(b.runs,'run')+' at '+avg(b)+'.':'')+' You still find out first what the pitch is doing.';
if(A.k==='finish')return'Since you moved down to six: '+plural(d.runs,'run')+' at a strike rate of '+sr(d)+' in '+plural(d.inns,'innings','innings')+'.'+
(has?' Your last full season before it: '+plural(b.runs,'run')+' at '+sr(b)+'.':'')+' You have spent a lot of it with your pads on, waiting.';
if(A.k==='death'){
var worse=has&&b.balls&&d.balls&&d.rc/d.balls>b.rc/b.balls;
return'Since you took the death overs: '+plural(d.wkts,'wicket')+' at an economy of '+econ(d)+' in white-ball cricket.'+
(has&&b.balls?' Your last full season before it: '+plural(b.wkts,'wicket')+' at '+econ(b)+'.'+(worse?' Your figures look worse, as the coach said they would. The coach says the scoreboard looks better.':' Your figures look better too. The coach did not see that coming.'):'');
}
var bowl=A.bowl,better=bowl?(d.m?d.wkts/d.m:0)>=(b.m?b.wkts/b.m:0):(d.m?d.runs/d.m:0)>=(b.m?b.runs/b.m:0);
var now=bowl?plural(d.wkts,'wicket')+' at '+bav(d):plural(d.runs,'run')+' at '+avg(d),then=bowl?plural(b.wkts,'wicket')+' at '+bav(b):plural(b.runs,'run')+' at '+avg(b);
return'A year ago you told the coach you would carry on as you were. Since then: '+now+'.'+
(has?' The last full season before it: '+then+'.'+(better?' Last season was a blip.':' It was not a blip. The coach wants to talk again.'):'');
}
function actNews(p,text,title){var nw=news(p,'note',text,'xroads');if(nw)nw.title=title;return nw;}

var KID_TAIL=['The extra nets continue, twice a week.','{kid} now gets to the nets before you do.',
'The coach says some of it is your influence and some of it is talent. The coach will not say how much of each.'];
function kidTick(p,A){
var kid=A.kid,m=p.stats?num(p.stats.matches,0):0;
if(!kid||kid.done||m-num(kid.last,kid.at)<ACT.every)return null;
kid.last=m;
kidMentor(p,kid);
var v=pupilNow(p,kid),ss=v.ss,nm=kid.name,t,tail=KID_TAIL[num(kid.n,0)%KID_TAIL.length].replace('{kid}',nm),bowler=kid.role==='pace'||kid.role==='spin';
kid.n=num(kid.n,0)+1;
if(v.left){kid.done=1;t=nm+' has left the game. The nets are quieter now.';}
else if(!v.world)t=nm+' is in the nets with you twice a week. The coach says the improvement is real.';
else if(!ss|| !(num(ss.m,0)>0))t=nm+' has not played a first-team match this season yet. The extra nets continue, twice a week.';
else t=nm+' has '+(bowler?plural(num(ss.wkts,0),'wicket'):plural(num(ss.runs,0),'run')+(kid.role.indexOf('allrounder')===0?' and '+plural(num(ss.wkts,0),'wicket'):''))+
' in '+plural(num(ss.m,0),'match','matches')+' this season. '+tail;
return actNews(p,t,'YOUR PUPIL');
}

function actTurn(p,A){
var s=num(p.season,1);
if(A.k==='lead'&&A.kid&& !A.kid.done){
var kid=A.kid,v=pupilNow(p,kid),yrs=s-num(kid.s,s),nm=kid.name;
if(yrs<1)return;
var t;
if(v.left){kid.done=1;t=nm+' has left the game. The nets are quieter now.';}
else if(yrs>ACT.mentor){kid.done=1;t=nm+' does not need the extra nets any more, and says so politely. '+nm+' still turns up, out of habit.';}
else{
var up=v.ovr-num(kid.r0,v.ovr);
t=(yrs===1?'A season with you: ':yrs+' seasons with you: ')+nm+' is '+v.age+' and rated '+v.ovr+(up>0?', up from '+kid.r0+' when you started.':', the same as when you started. The coach says the next step is the hard one.');
if(v.cap&& !kid.cap){kid.cap=s;t+=' '+nm+' has been picked for '+natName(p.nation)+'. The first call '+nm+' made was to you.';}
else if(v.fr&& !kid.fr){kid.fr=s;t+=' '+v.fr+' have signed '+nm+' for the Premier T20 League.';}
}
actNews(p,t,'YOUR PUPIL');
return;
}
if(A.k==='lead'||A.told)return;
var d=minus(tally(p.stats&&p.stats.lines,A.k==='death'),A.base);

if(d.m<ACT.minRole&&s-num(A.s,s)<2)return;
A.told=s;
if(d.m>0)actNews(p,actLine(A,d,A.prev||tally(null)),'THE SECOND ACT');
}

function actThread(p){
var A=actOf(p);
if(!A|| !p||p.retired)return null;
if(A.k==='lead'){
if(!A.kid||A.kid.done)return null;
var v=pupilNow(p,A.kid),ss=v.ss,bowler=A.kid.role==='pace'||A.kid.role==='spin';
var what=ss&&num(ss.m,0)>0?(bowler?plural(num(ss.wkts,0),'wicket'):plural(num(ss.runs,0),'run'))+' in '+plural(num(ss.m,0),'match','matches')+' this season':'rated '+v.ovr;
return{k:'YOUR PUPIL',t:A.kid.name+', '+v.age+': '+what+'.',id:'pupil'};
}
if(A.k==='carry'||A.told||num(p.season,1)-num(A.s,1)>1)return null;
var d=minus(tally(p.stats&&p.stats.lines,A.k==='death'),A.base);
if(!d.m)return null;
if(A.k==='death')return{k:'THE SECOND ACT',t:'At the death: '+plural(d.wkts,'wicket')+' in '+plural(d.m,'white-ball match','white-ball matches')+' so far.',id:'act'};
return{k:'THE SECOND ACT',t:(A.k==='open'?'Opening the batting: ':'Batting at six: ')+plural(d.runs,'run')+' in '+plural(d.inns,'innings','innings')+' so far.',id:'act'};
}

function actEffect(p){
var A=actOf(p);
if(!A)return null;
var since=' (since season '+A.s+').';
if(A.k==='open')return'The second act: you open the batting'+since;
if(A.k==='finish')return'The second act: you bat at six and finish'+since;
if(A.k==='death')return'The second act: the death overs are yours in white-ball cricket'+since;
if(A.k==='lead')return A.kid&& !A.kid.done?'The second act: '+A.kid.name+' is your pupil'+(A.arm==='took'?', and you took the armband':'')+since:null;
return A.told?null:'The second act: carrying on as you were. A year on, the numbers decide.';
}

function planMove(p,X,code,how){
if(!nat(code)||X.sw)return[];
var n=nat(code),pv=n.provinces[hash(p.id+':move:'+code)%n.provinces.length];
X.plan.nat={code:code,how:how==='birth'?'birth':'res',prov:'dom:'+pv.id};
var chips=[chip('nat','PLAYING IN '+upper(n.name)+' FROM NEXT SEASON')];
chips.push(how==='birth'?chip('ready','ELIGIBLE AT ONCE (BORN THERE)'):chip('ready','ELIGIBLE IN '+ICC.years+' SEASONS',false));
chips.push(chip('caps','YOUR OLD CAPS STAY IN THE BOOK'));
return chips;
}


function fits(p,C,X2){
if(X2.age<C.age[0]||X2.age>C.age[1])return false;
try{return!!C.when(p,X2);}catch(e){return false;}
}
function eligible(p,C2){
var X=ensure(p);
return CARDS.filter(function(C){return!X.done[C.id]&&fits(p,C,C2);}).map(function(C){return C.id;});
}
function factsOf(p,C,X2){
var v={};
if(C.vars){try{var o=C.vars(p,X2)||{};for(var k in o)if(Object.prototype.hasOwnProperty.call(o,k))v[k]=o[k];}catch(e){}}
return v;
}
function view(p,P){
var C=BY_ID[P.id],v=P.v||{};
var list=C.choices(p,v)||[];
return{id:C.id,key:C.id+':'+P.s+':'+P.m,kicker:'CROSSROADS',icon:C.icon||'flag',title:fill(C.title,v,p),text:fill(C.text,v,p),
choices:list.map(function(c){return{id:c.id,label:upper(fill(c.label,v,p)),sub:fill(c.sub||'',v,p)};}),season:P.s,match:P.m,auto:C.auto};
}
function pending(p){var X=ensure(p);return X&&X.pend?view(p,X.pend):null;}
function choose(p,cid){
var X=ensure(p);
if(!X|| !X.pend)return{error:'none'};
var P=X.pend,C=BY_ID[P.id],v=P.v||{},c=null;
(C.choices(p,v)||[]).forEach(function(x){if(x.id===cid)c=x;});
if(!c)return{error:'choice'};
var chips=[];
try{chips=C.apply(p,X,c.id,v)||[];}catch(e){chips=[];}
var title=fill(C.title,v,p),text=fill(c.t,v,p),label=upper(fill(c.label,v,p));
X.done[C.id]={s:P.s,m:P.m,c:c.id};
X.pend=null;
logIt(X,P.s,C.id,c.id,text);
var nw=news(p,'note',text,'xroads');
if(nw)nw.title=title;
if(c.id!==C.auto)timeline(p,'contract',title.charAt(0)+title.slice(1).toLowerCase()+': '+label.charAt(0)+label.slice(1).toLowerCase());
return{ok:true,id:C.id,choice:c.id,label:label,title:title,text:text,chips:chips};
}


function auto(p){
var X=ensure(p);
if(!X|| !X.pend)return null;
var r=choose(p,BY_ID[X.pend.id].auto);
if(isObj(X.plan))X.plan.agent=p.season;
return r;
}


function trailKind(p){var k=roleKind(p);return k==='bowl'?'bowl':k==='ar'?'ar':k==='keep'?'keep':'bat';}
function trailNeed(kind){return clone(TRAIL[kind]);}

function needText(T){
var n=T.need;
if(T.kind==='bowl')return n.wkts+' domestic wickets at an average under '+n.avg;
if(T.kind==='ar')return n.runs+' domestic runs and '+n.wkts+' wickets';
return n.runs+' domestic runs at an average of '+n.avg+' or better';
}
function trailState(T){
var g=T.got,n=T.need,avg=g.outs?g.runs/g.outs:g.runs,bavg=g.wkts?g.rc/g.wkts:null;
var parts=[];
if(T.kind==='bowl'){
parts.push({k:'wkts',have:g.wkts,need:n.wkts,ok:g.wkts>=n.wkts,label:'WICKETS'});
parts.push({k:'avg',have:bavg===null?null:round1(bavg),need:n.avg,ok:bavg!==null&&bavg<n.avg,label:'AVERAGE',under:true});
}else if(T.kind==='ar'){
parts.push({k:'runs',have:g.runs,need:n.runs,ok:g.runs>=n.runs,label:'RUNS'});
parts.push({k:'wkts',have:g.wkts,need:n.wkts,ok:g.wkts>=n.wkts,label:'WICKETS'});
}else{
parts.push({k:'runs',have:g.runs,need:n.runs,ok:g.runs>=n.runs,label:'RUNS'});
parts.push({k:'avg',have:g.outs?round1(avg):null,need:n.avg,ok:g.outs?avg>=n.avg:g.runs>0,label:'AVERAGE'});
}

var main=parts[0],frac=clamp(main.have/Math.max(1,main.need),0,1);
if(T.kind==='ar')frac=clamp((Math.min(1,parts[0].have/parts[0].need)+Math.min(1,parts[1].have/parts[1].need))/2,0,1);
var ok=parts.every(function(x){return x.ok;});
if(frac>=1&& !ok)frac=0.95;
return{parts:parts,frac:ok?1:frac,ok:ok,avg:g.outs?round1(avg):null,bavg:bavg===null?null:round1(bavg)};
}
function gotText(T){
var g=T.got,st=trailState(T);
if(T.kind==='bowl')return g.wkts+' wickets'+(st.bavg!==null?' at '+st.bavg:'')+' in '+g.m+' '+(g.m===1?'match':'matches');
if(T.kind==='ar')return g.runs+' runs and '+g.wkts+' wickets in '+g.m+' '+(g.m===1?'match':'matches');
return g.runs+' runs'+(st.avg!==null?' at '+st.avg:'')+' in '+g.m+' '+(g.m===1?'match':'matches');
}
function newTrail(p,X){
var kind=trailKind(p);
X.trail={at:p.intl.dropAt,s:p.season,kind:kind,need:trailNeed(kind),got:{m:0,runs:0,outs:0,wkts:0,rc:0},done:null,recalled:false};
moment(X,{k:'trail',s:p.season},p);
return X.trail;
}

function retiring(p){var Hh=H();try{return!!(Hh&&Hh.retiringNow&&Hh.retiringNow(p));}catch(e){return false;}}

function trailTick(p,X,fx){
var I=p.intl||{};


if(retiring(p))return null;
if(I.status==='dropped'&&typeof I.dropAt==='number'&& !(X.sw&&p.season<X.sw.ready)){
if(!X.trail||X.trail.at!==I.dropAt)newTrail(p,X);
}
var T=X.trail;
if(!T||T.done||T.recalled)return null;
if(I.status==='squad'){T.recalled=true;return null;}
if(!fx||fx.level==='international'||fx.level==='school'||fx.level==='club')return null;
var log=p.stats&&Array.isArray(p.stats.log)?p.stats.log:[],e=log[log.length-1];
if(!e||e.key!==fx.key)return null;
var g=T.got;
g.m++;
if(e.bat){
var inns=Array.isArray(e.bat.inns)?e.bat.inns:[[e.bat.runs,e.bat.balls,e.bat.notOut?1:0]];
inns.forEach(function(x){g.runs+=num(x[0],0);if(!x[2])g.outs++;});
}
if(e.bowl){g.wkts+=num(e.bowl.wkts,0);g.rc+=num(e.bowl.runs,0);}
var st=trailState(T);
if(st.ok){
T.done={s:p.season,m:p.stats.matches};
moment(X,{k:'trail_done',s:p.season,text:gotText(T)},p);
news(p,'milestone',fill('THE COMEBACK TRAIL: done, with '+gotText(T)+'. The selectors asked for '+needText(T)+', in writing. {own.He} will be in the next squad they name.',{},p),'trail');
timeline(p,'callup','The comeback trail done: '+gotText(T));
feed(p,{kind:'trail_done',runs:g.runs});
return{done:true};
}
return{tick:true};
}


function trailRecall(p){
var X=isObj(p&&p.xr)?p.xr:null,T=X&&X.trail;
return!!(T&&T.done&& !T.recalled&&p.intl&&p.intl.status==='dropped'&&T.at===p.intl.dropAt);
}
function trailView(p){
var X=isObj(p&&p.xr)?p.xr:null,T=X&&X.trail,P=Pro();
if(!T||T.recalled|| !p.intl||(p.intl.status!=='dropped'&& !T.done))return null;
if(p.intl.status==='squad'||p.retired||retiring(p))return null;

try{if(P&&P.formatRetired&&P.formatRetired(p,'TEST')&&P.formatRetired(p,'ODI')&&P.formatRetired(p,'T20I'))return null;}catch(e){}
var st=trailState(T);
return{kind:T.kind,need:clone(T.need),needText:needText(T),got:clone(T.got),gotText:gotText(T),parts:st.parts,frac:st.frac,done: !!T.done,
since:T.s,line:T.done?'COMEBACK TRAIL DONE: BACK IN THE NEXT SQUAD':trailLine(T,st)};
}


function trailCount(have,need,word){return have>=need?need+' OF '+need+' '+word+' DONE':have+' OF '+need+' '+word;}
function trailLine(T,st){
var g=T.got,n=T.need;
if(T.kind==='bowl'){
if(g.wkts>=n.wkts)return'COMEBACK TRAIL: '+trailCount(g.wkts,n.wkts,'WICKETS')+' · AVERAGE '+(st.bavg!==null?st.bavg:'\u2014')+' (UNDER '+n.avg+')';
return'COMEBACK TRAIL: '+g.wkts+' OF '+n.wkts+' WICKETS'+(st.bavg!==null?' AT '+st.bavg:'')+' (UNDER '+n.avg+')';
}
if(T.kind==='ar')return'COMEBACK TRAIL: '+trailCount(g.runs,n.runs,'RUNS')+', '+trailCount(g.wkts,n.wkts,'WICKETS');
if(g.runs>=n.runs)return'COMEBACK TRAIL: '+trailCount(g.runs,n.runs,'RUNS')+' · AVERAGE '+(st.avg!==null?st.avg:'\u2014')+' ('+n.avg+'+)';
return'COMEBACK TRAIL: '+g.runs+' OF '+n.runs+' RUNS'+(st.avg!==null?' AT '+st.avg:'')+' ('+n.avg+'+)';
}


var OFF={
club:{id:'club',icon:'globe',title:'A CLUB SEASON ABROAD',line:'Play for a club in England\u2019s Rainy Counties League. The ball swings all day, and you learn to deal with it.'},
camp:{id:'camp',icon:'skills',title:'A COACHING CAMP',line:'Two weeks with a specialist coach, on one skill you choose.'},
atour:{id:'atour',icon:'flag',title:'THE A TOUR',line:'The national A side is touring, and you are in the squad. The selectors read every report.'},
rest:{id:'rest',icon:'heart',title:'REST AND RECOVER',line:'Proper time off: sleep, family, no cricket. You come back fresh.'}
};
var OFF_IDS=['club','camp','atour','rest'];


function clubKeys(p){
var k=roleKind(p);
return k==='bowl'?['movement','accuracy']:k==='ar'?['vsPace','movement']:k==='keep'?['vsPace','keeping']:['vsPace','temperament'];
}

function campKeys(p){
var D=PD(),rid=isKeeper(p)?'keeper':p.role,R=D.ROLES[rid]||D.ROLES.batter,r=p.ratings||{};
var keys=(R.primary||[]).slice();
if(keys.indexOf('temperament')<0&&(rid==='batter'||rid==='keeper'))keys.push('temperament');
return keys.filter(function(k){return typeof r[k]==='number'&&r[k]<Math.min(99,capOf(p,k));})
.sort(function(a,b){return r[a]-r[b]||(a<b? -1:1);});
}

function campGain(p,k){return num(p.ratings&&p.ratings[k],50)<70?2:1;}
function atourKeys(p){
var D=PD(),rid=isKeeper(p)?'keeper':p.role,R=D.ROLES[rid]||D.ROLES.batter,w=R.weights||{},r=p.ratings||{};
return Object.keys(w).filter(function(k){return typeof r[k]==='number'&&r[k]<Math.min(99,capOf(p,k));})
.sort(function(a,b){return w[b]-w[a]||(a<b? -1:1);}).slice(0,2);
}


function atourPicked(p){
if(!p||p.retired||tooYoung(p)||schoolNow(p)||(p.intl&&p.intl.status==='squad'))return false;
if(aGate(p))return false;

var A=TC.ProPathway;
if(A&&typeof A.aCase==='function'){try{var a=A.aCase(p);if(a&&typeof a.ok==='boolean')return a.ok;}catch(e){}}
var P=Pro(),T=P&&P.TUNE?P.TUNE.select:{atourGap:5,atourForm:45};
if(!active(p,'domestic'))return false;
return selOvr(p)+edge(p)>=threshold(p)-T.atourGap-1&&num(p.form,50)>=T.atourForm-5;
}
function moneyLevel(p){var t=TC.ProTales;return t&&t.MONEY?t.MONEY:{club:250,domestic:2500,franchise:10000,international:25000};}
function levelOf(p){
var c=p.contracts||{};
if(p.intl&&p.intl.status==='squad')return'international';
if(c.franchise&&num(c.franchise.until,99)>=p.season)return'franchise';
if(c.domestic&&num(c.domestic.until,99)>=p.season)return'domestic';
return'club';
}
function feeOf(p,pro){var lv=levelOf(p),M=moneyLevel(p);return Math.round(num(M[lv],250)*(pro?GROW.proFee:1)*(TC.ProEconomy&&TC.ProEconomy.TUNE&&TC.ProEconomy.TUNE.income?TC.ProEconomy.TUNE.income:1)/50)*50;}


function offDefault(p){
var inj= !!(p.formState&&p.formState.inj);
if(inj||num(p.age,20)>=32)return{pick:'rest',skill:null,why:inj?'You are carrying an injury: rest it properly.':'At '+p.age+', the legs need the break more than the nets do.'};
if(atourPicked(p))return{pick:'atour',skill:null,why:'The A side picked you. You do not turn the selectors down.'};
var keys=campKeys(p);


var X0=isObj(p.xr)?p.xr:null,last=X0&&X0.off&&X0.off.s===p.season-1&&X0.off.pick==='camp'?X0.off.skill:null;
if(last&&keys[0]===last&&keys.length>1&&num(p.ratings[keys[1]],0)-num(p.ratings[last],0)<=2){
var nx=keys[1],nm=function(k){return(RATING_NAME[k]||k).toLowerCase();};
if(num(p.age,20)<=23)return{pick:'camp',skill:nx,why:'Last year\'s camp was your '+nm(last)+'. This year: your '+nm(nx)+', the next weakest.'};
}
if(num(p.age,20)<=23&&keys.length)return{pick:'camp',skill:keys[0],why:'Your '+(RATING_NAME[keys[0]]||keys[0]).toLowerCase()+' is the skill holding you back. Fix it now.'};
return{pick:'club',skill:null,why:'A season on green pitches teaches you things the nets cannot.'};
}

function offView(p){
var X=ensure(p);
if(!X|| !p.cur||p.retired||schoolNow(p))return null;
var s=p.season,def=offDefault(p),book=X.book&&X.book.s===s?X.book:null,ck=clubKeys(p),keys=campKeys(p),ak=atourKeys(p);
var picked=X.off&&X.off.s===s?clone(X.off):null;
var opts=OFF_IDS.map(function(id){
var O=OFF[id],o={id:id,icon:O.icon,title:O.title,line:O.line,available:true,why:'',effects:[]};

if(id==='club'){o.line='Play for '+ABROAD[(hash(p.id+':club')+s)%ABROAD.length]+' in England\u2019s Rainy Counties League. The ball swings all day, and you learn to deal with it.';o.effects=ck.map(function(k){return'+1 '+RATING_NAME[k];}).concat(['+'+moneyText(feeOf(p,false))+' FEE']);}
if(id==='camp'){o.effects=['+2 IN THE SKILL YOU PICK (+1 FROM 70)'];o.skills=keys.map(function(k){return{id:k,label:RATING_NAME[k]||upper(k),value:p.ratings[k],gain:campGain(p,k)};});}
if(id==='atour'){
o.available=atourPicked(p);
o.effects=ak.map(function(k){return'+1 '+RATING_NAME[k];}).concat(['THE SELECTORS WATCH']);
if(!o.available)o.why=p.intl&&p.intl.status==='squad'?'You are in the national squad: no A tour needed.':'Not picked this time. The A side takes players close to the national squad.';
}
if(id==='rest')o.effects=['INJURY RISK \u2212'+Math.round((1-GROW.rest)*100)+'% NEXT SEASON','FORM +'+GROW.restForm,'+1 STAMINA'];
return o;
});
return{season:s,next:s+1,options:opts,def:def,picked:picked,booked:book?{club:book.club,league:LEAGUE,effects:ck.map(function(k){return'+1 '+RATING_NAME[k];}).concat(['+'+moneyText(feeOf(p,true))+' FEE',{t:'FORM \u2212'+Math.abs(GROW.proForm)+': A TIRED START',bad:true}])}:null,
open: !picked&& !book&& !!(p.cur&&p.cur.ended)};
}

function offPick(p,pick,skill,by){
var X=ensure(p);
if(!X|| !p.cur||p.retired)return{error:'season'};
if(!OFF[pick])return{error:'pick'};
if(X.book&&X.book.s===p.season)return{error:'booked'};
if(pick==='atour'&& !atourPicked(p))return{error:'unavailable'};
var keys=campKeys(p);
if(pick==='camp'&&keys.indexOf(skill)<0)skill=keys[0]||null;
X.off={s:p.season,pick:pick,skill:pick==='camp'?skill:null,by:by==='coach'?'coach':'you'};
return{ok:true,pick:pick,skill:X.off.skill};
}

function applyOff(p,X,s0){
var book=X.book&&X.book.s===s0?X.book:null,off=X.off&&X.off.s===s0?X.off:null,chips=[],s=p.season,pick,by;
if(book){pick='pro';by='you';}
else{
if(!off){var d=offDefault(p);off={s:s0,pick:d.pick,skill:d.skill,by:'coach'};if(d.pick==='atour'&& !atourPicked(p))off.pick='club';}
pick=off.pick;by=off.by;
}
if(pick==='pro'||pick==='club'){
chips=bumps(p,clubKeys(p).map(function(k){return[k,1];}));
var amt=feeOf(p,pick==='pro'),E=TC.ProEconomy,moved=0;
try{moved=E&&typeof E.award==='function'?E.award(p,amt,pick==='pro'?'The overseas pro: '+book.club:'A club season abroad'):0;}catch(e){moved=0;}
if(moved)chips.push(chip('money','+'+moneyText(moved)));
if(pick==='pro'){var f0=num(p.form,50);p.form=clamp(f0+GROW.proForm,0,100);if(p.form!==f0)chips.push(chip('form','FORM \u2212'+(f0-p.form),false));}
}else if(pick==='camp'){
var k=off.skill&&typeof p.ratings[off.skill]==='number'?off.skill:campKeys(p)[0];
if(k)chips=bumps(p,[[k,campGain(p,k)]]);
}else if(pick==='atour'){
chips=bumps(p,atourKeys(p).map(function(k2){return[k2,1];}));
if(p.intl)p.intl.atours=num(p.intl.atours,0)+1;
X.eff.atour=s;
chips.push(chip('sel','THE SELECTORS READ THE REPORT'));
}else if(pick==='rest'){
X.eff.rest=s;
var fb=num(p.form,50);p.form=clamp(fb+GROW.restForm,0,100);
chips=[chip('inj','INJURY RISK \u2212'+Math.round((1-GROW.rest)*100)+'%'),chip('form','FORM +'+(p.form-fb))].concat(bumps(p,[['stamina',1]]));
}
var title=pick==='pro'?'THE OVERSEAS PRO':OFF[pick].title;
X.offLog.unshift({s:s0,pick:pick,skill:off?off.skill:null,by:by,chips:chips.map(function(c){return c.text;})});
if(X.offLog.length>LOG)X.offLog.length=LOG;
var what=chips.map(function(c){return c.text;}).join(', ');
news(p,'note',(pick==='pro'?'The off-season as the overseas pro at '+book.club+' ('+LEAGUE+')':by==='coach'?'The off-season, the coach\u2019s pick: '+title.toLowerCase():'The off-season: '+title.toLowerCase())+(what?'. '+what+'.':'.'),'offseason');
return{pick:pick,by:by,title:title,chips:chips};
}



function lastIntl(p){
var S=p.stats&&isObj(p.stats.seasons)?p.stats.seasons:{},last=0;
for(var s in S){
if(!isObj(S[s]))continue;
for(var k in S[s])if(/\|international$/.test(k)&&S[s][k]&&num(S[s][k].m,0)>0&& +s>last)last= +s;
}
return last;
}



function readyFor(p,code,how,s0){
var L=lastIntl(p),amToFm= !testsFor(p,p.nation)&&testsFor(p,code);
var stand=L&& !amToFm?L+ICC.stand:0;
var res=how==='birth'?s0:s0+ICC.years;
var ready=Math.max(s0,stand,res);
var why=how==='birth'?'born there':ICC.years+' seasons of domestic cricket there';
if(stand>res&&stand>s0)why=ICC.stand+' seasons after your last international for '+natName(p.nation);
return{ready:ready,stand:stand,res:res,amToFm:amToFm,why:why};
}

function switchNation(p,X,pl){
var from=p.nation,to=pl.code,n=nat(to);
if(!n||to===from||X.sw)return null;
var R=readyFor(p,to,pl.how,p.season),L=lastIntl(p);
var lines={};
for(var k in p.stats.lines)if(/\|international$/.test(k))lines[k]=clone(p.stats.lines[k]);
X.sw={from:from,to:to,s:p.season,age:p.age,how:pl.how,ready:R.ready,why:R.why,last:L,capped:capped(p),
caps:clone(p.intl.caps||{}),lines:lines,
intl:{status:p.intl.status,drops:num(p.intl.drops,0),recalls:num(p.intl.recalls,0),atours:num(p.intl.atours,0)},
flags:{testStatus:p.flags&&p.flags.testStatus||null}};
if(pl.how==='res')X.res={code:to,from:p.season};

var pv=PD().province(String(pl.prov||'').split(':')[1]);
if(!pv||pv.nation!==to)pv=n.provinces[hash(p.id+':move:'+to)%n.provinces.length];
p.nation=to;
p.home=pv.id;
p.homeCity=n.cities[hash(p.id+':city:'+to)%n.cities.length];
var Hh=H(),o=ovr(p),ti=teamInfo('dom:'+pv.id,p);
p.contracts.domestic={team:'dom:'+pv.id,teamName:ti?ti.name:pv.name,level:'domestic',salary:econPay('domestic',Math.round((12000+o*450)/500)*500),
promise:Hh?Hh.naturalPromise(p):'squad',from:p.season,until:p.season+1,length:2,perk:'a map of the city and a phrasebook'};
p.contracts.central=null;


p.intl={status:'none',caps:{T20I:null,ODI:null},atours:0,atourSeason:0,selectedSeason:0,drops:0,recalls:0,sinceDrop:0,droppedSeason:0,recent:[]};
if(isObj(p.callupEver))for(var ck in p.callupEver)if(/^national:/.test(ck))delete p.callupEver[ck];
(p.milestones||[]).forEach(function(m){if(m&& /^(cap|youngest):/.test(m.id)&&m.id.split(':').length===2)m.id+=':'+from;});
if(isObj(p.flags)){delete p.flags.testStatus;delete p.flags.firstTestSeen;delete p.flags.firstTestFor;}
X.trail=null;
var nm=p.name,fromN=natName(from);
if(pl.how==='birth'){
news(p,'press',fill('Official: '+nm+' has declared for '+n.name+', the country {own.he} was born in. '+fromN+' have wished {own.him} well in a short statement. It was very short.',{},p),'switch');
timeline(p,'contract','Declared for '+n.name+' (born there), aged '+p.age);
}else{
news(p,'press',fill(nm+' has moved to '+n.name+' to play domestic cricket for '+(ti?ti.name:pv.name)+'. After '+ICC.years+' seasons there {own.he} qualifies to play for them.',{},p),'switch');
timeline(p,'contract','Moved to '+n.name+' ('+(ti?ti.name:pv.name)+'), aged '+p.age);
}
try{if(Hh)Hh.emitCallup(p,{level:'domestic',format:null,team:'dom:'+pv.id,teamName:ti?ti.name:pv.name,host:to,squad:ti?ti.name:pv.name,move:true});}catch(e){}
feed(p,{kind:'nat_switch',was:fromN,team:n.name});
if(R.ready<=p.season)eligibleNow(p,X);
return X.sw;
}
function eligibleNow(p,X){
var sw=X.sw;
if(!sw||sw.told)return;
sw.told=p.season;
moment(X,{k:'eligible',s:p.season},p);
if(sw.how==='res'||sw.ready>sw.s){
news(p,'milestone',fill('ELIGIBLE: '+p.name+' can now be picked for '+natName(sw.to)+'. '+(sw.how==='res'?ICC.years+' seasons of domestic cricket there, as the rules ask.':'The wait after {own.his} last '+natName(sw.from)+' match is over.')+' The selectors have the forms.',{},p),'eligible');
feed(p,{kind:'nat_eligible',was:natName(sw.from),team:natName(sw.to)});
}
timeline(p,'callup','Eligible for '+natName(sw.to));
}

function eligibility(p){
if(!p)return null;
var X=ensure(p),b=bornIn(p),sw=X.sw,plan=X.plan.nat||null,out={born:b,bornName:natName(b),nation:p.nation,nationName:natName(p.nation),
used: !!sw,sw:null,can:null,plan:plan?{code:plan.code,name:natName(plan.code),how:plan.how}:null,years:ICC.years,stand:ICC.stand};
if(sw){
var left=Math.max(0,sw.ready-p.season);
out.sw={from:sw.from,fromName:natName(sw.from),to:sw.to,toName:natName(sw.to),s:sw.s,how:sw.how,ready:sw.ready,left:left,eligible:left===0,
res:sw.how==='res'?Math.min(ICC.years,Math.max(0,p.season-sw.s+(p.cur&&p.cur.ended?1:0))):null,why:sw.why};
}else if(b&&b!==p.nation&& !p.retired&& !schoolNow(p)){
var R=readyFor(p,b,'birth',p.season+1);
out.can={code:b,name:natName(b),ready:R.ready,wait:Math.max(0,R.ready-(p.season+1)),amToFm:R.amToFm,tests:testsFor(p,b,p.season+1),
what:switchWhat(p,b,R)};
}
return out;
}
function switchWhat(p,code,R){
var to=natName(code),from=natName(p.nation),out=[];
out.push('From next season you play for '+to+': their provinces, their calendar, their selectors.');
out.push(R.ready>p.season+1?'You can be picked for '+to+' from season '+R.ready+' ('+ICC.stand+' seasons after your last international for '+from+').':'Their selectors can pick you straight away: you were born there.');
if(capped(p))out.push('Your '+from+' caps stay in the book, under '+from+'. The next cap is a '+to+' one, with a new number.');
out.push('Once a career: there is no switching back.');
return out;
}

function declare(p,code){
var X=ensure(p),b=bornIn(p);
if(!X|| !p||p.retired)return{error:'retired'};
if(X.sw)return{error:'used'};
if(schoolNow(p))return{error:'school'};
if(!code||code!==b||code===p.nation)return{error:'qualify'};
planMove(p,X,code,'birth');
var R=readyFor(p,code,'birth',p.season+1),to=natName(code);
news(p,'press',fill(p.name+' will play for '+to+', the country {own.he} was born in, from next season.',{},p),'switch');
var q=testsFor(p,code,p.season+1)?'\u201cI was born in '+to+'. My family still lives there. I want to play Test cricket, and I want to play it for them.\u201d'
:'\u201cI was born in '+to+'. My family still lives there. If I am going to play for a country, it should be that one.\u201d';
return{ok:true,card:{kind:'switch',kicker:'PRESS CONFERENCE',title:'DECLARED FOR '+upper(to),stat:'FROM SEASON '+(p.season+1)+(R.ready>p.season+1?' · ELIGIBLE IN SEASON '+R.ready:' · ELIGIBLE AT ONCE'),
quote:q,lines:switchWhat(p,code,R)}};
}


function nations(p){
var X=isObj(p&&p.xr)?p.xr:null,sw=X&&X.sw,out=[];
function capsList(c){var l=[];['T20I','ODI','Test'].forEach(function(f){var x=c&&c[f];if(x)l.push({format:f,number:num(x.number,null),matches:num(x.matches,0)});});return l;}
function capsM(l){return l.reduce(function(a,x){return a+x.matches;},0);}
function tot(lines,minus){
var t={m:0,runs:0,wkts:0};
for(var k in lines){
if(!/\|international$/.test(k)|| !lines[k])continue;
var L=lines[k],M=minus&&minus[k]?minus[k]:null;
t.m+=num(L.m,0)-(M?num(M.m,0):0);
t.runs+=num(L.bat&&L.bat.runs,0)-(M?num(M.bat&&M.bat.runs,0):0);
t.wkts+=num(L.bowl&&L.bowl.wkts,0)-(M?num(M.bowl&&M.bowl.wkts,0):0);
}
return t;
}
var lines=p&&p.stats&&isObj(p.stats.lines)?p.stats.lines:{};

if(sw){
var a=tot(sw.lines,null),ca=capsList(sw.caps);
out.push({code:sw.from,name:natName(sw.from),current:false,caps:ca,m:Math.max(a.m,capsM(ca)),runs:a.runs,wkts:a.wkts,until:sw.s-1});
var b=tot(lines,sw.lines),cb=capsList(p.intl&&p.intl.caps);
out.push({code:sw.to,name:natName(sw.to),current:true,caps:cb,m:Math.max(b.m,capsM(cb)),runs:b.runs,wkts:b.wkts,from:sw.s,ready:sw.ready});
}else if(p){
var c=tot(lines,null),cc=capsList(p.intl&&p.intl.caps);
out.push({code:p.nation,name:natName(p.nation),current:true,caps:cc,m:Math.max(c.m,capsM(cc)),runs:c.runs,wkts:c.wkts});
}
return out;
}



function afterMatch(p,fm,c){
var X=ensure(p);
if(!X||p.retired)return null;
c=c||{};
var out={},tr=trailTick(p,X,c.fx);
if(tr)out.trail=tr;

if(X.act&&X.act.k==='lead'){try{kidTick(p,X.act);}catch(e){}}
if(X.pend||schoolNow(p)||youthWeek(p,c.fx)||hubBusy(p,X))return out;
var C2=context(p,c);
if(C2.last||C2.played<RULES.MIN||num(X.n[C2.s],0)>=RULES.PER_SEASON)return out;
var rng=rngOf(hash(String(p.id)+':xr:'+C2.m+':'+C2.s));
if(rng()>=RULES.P)return out;
var ids=eligible(p,C2);
if(!ids.length)return out;
var tot=0,i;
for(i=0;i<ids.length;i++)tot+=num(BY_ID[ids[i]].w,1);
var x=rng()*tot,id=ids[ids.length-1];
for(i=0;i<ids.length;i++){x-=num(BY_ID[ids[i]].w,1);if(x<0){id=ids[i];break;}}
X.pend={id:id,s:C2.s,m:C2.m,v:factsOf(p,BY_ID[id],C2)};
X.n[C2.s]=num(X.n[C2.s],0)+1;
out.card=id;
return out;
}

function afterSeason(p){
var X=ensure(p);
if(!X)return null;
return{card:X.pend?auto(p):null};
}

function offers(p,list){
var X=isObj(p&&p.xr)?p.xr:null;
if(!X|| !Array.isArray(list))return list;
var pl=X.plan||{},Hh=H(),out=list.slice(),rng=rngOf(hash(p.id+':xroffers:'+p.season));
if(pl.nat)out=out.filter(function(o){return o.slot!=='domestic'&&o.slot!=='central';});
if(pl.academy||pl.focus==='red')out=out.filter(function(o){return o.slot!=='franchise';});
if(pl.focus==='white'&&Hh){
var fr=out.filter(function(o){return o.slot==='franchise';})[0];
if(fr)fr.salary=Math.round(fr.salary*GROW.white/500)*500;
else if(!active(p,'franchise',p.season+1)){
try{
var o2=Hh.makeOffer(p,'franchise',pl.frRef||'tpl:'+PD().FRANCHISES[0].id,(90000+Math.pow(Math.max(0,selOvr(p)-55),2)*2600)*GROW.white,2,Hh.naturalPromise(p),rng,
pl.agent?'The deal your agent agreed for you: two seasons, white-ball cricket, better money.':'The deal you agreed: two seasons, white-ball cricket, better money.');
out.push(o2);
}catch(e){}
}
}
if(pl.prov&&Hh&& !pl.nat){
var base=12000+selOvr(p)*450;
try{
var o3=Hh.makeOffer(p,'domestic',pl.prov.ref,base*(pl.prov.kind==='big'?1:1.05),2,pl.prov.kind==='big'?'squad':Hh.naturalPromise(p),rng,
pl.prov.kind==='big'?(pl.agent?'The move your agent agreed for you. More cameras, more competition.':'The move you agreed. More cameras, more competition.')
:(pl.agent?'The fresh start your agent agreed for you: a place every week.':'The fresh start you agreed: a place every week.'));
out=out.filter(function(o){return o.slot!=='domestic';});
out.unshift(o3);
}catch(e2){}
}

if(pl.lastDeal==='two'){
var mine=active(p,'domestic');
out.forEach(function(o){
if(o.slot!=='domestic'|| !mine||o.team!==mine.team)return;
o.length=Math.max(num(o.length,1),LASTDEAL.length);
o.salary=Math.round(num(o.salary,0)*LASTDEAL.pay/500)*500;
o.blurb='The two seasons you asked for, on a little less money.';
});
}

if(pl.lastDeal==='one'){
var mine1=active(p,'domestic');
out.forEach(function(o){if(o.slot==='domestic'&&mine1&&o.team===mine1.team)o.blurb='One more season, as you told your agent. The full wage.';});
}
return out;
}


function seasonTurn(p,o){
var X=ensure(p);
if(!X||p.retired)return null;
o=o||{};
var s=p.season,s0=s-1,pl=X.plan||{},out={chips:[]};

var E=X.eff;
['academy','focus','fc','atour','pro','rest'].forEach(function(k){if(E[k]!==undefined&&num(isObj(E[k])?E[k].s:E[k],0)<s)delete E[k];});
['big','edge','role','test'].forEach(function(k){if(isObj(E[k])&&num(E[k].until,0)<s)delete E[k];});

if(isObj(E.both)&&num(E.both.s,s)<s){
var bc=ballCount(p),nb=news(p,'note',bothLine(Math.max(0,bc.r-num(E.both.r,0)),Math.max(0,bc.w-num(E.both.w,0))),'xroads');
if(nb)nb.title='RED BALL OR WHITE BALL';
delete E.both;
}
if(pl.both){var b0=ballCount(p);E.both={s:s,r:b0.r,w:b0.w};}

if(X.act){try{actTurn(p,X.act);}catch(e){}}
if(pl.academy){E.academy=s;timeline(p,'contract','A season at the national academy');}
if(pl.first||pl.loyal)E.fc={s:s,v:GROW.fc};
if(pl.loyal)E.edge={v:EDGE.loyal,until:s+1,k:'loyal'};
if(pl.prov){
var d=active(p,'domestic');
if(d&&d.team===pl.prov.ref){
if(pl.prov.kind==='big')E.big={ref:pl.prov.ref,until:s+1};
else{E.edge={v:EDGE.fresh,until:s+1,k:'fresh'};E.fc={s:s,v:GROW.fc};}
}
}
if(pl.focus==='white'||pl.focus==='red'){
E.focus={s:s,k:pl.focus};
if(pl.focus==='red')E.test={until:s+1};
var k=roleKind(p);
var grow=pl.focus==='white'?(k==='bowl'?[['variation',2],['pace',1]]:k==='ar'?[['power',1],['variation',1],['placement',1]]:[['power',2],['placement',1]])
:(k==='bowl'?[['accuracy',2],['stamina',1]]:k==='ar'?[['temperament',1],['accuracy',1],['vsPace',1]]:[['temperament',2],['vsPace',1]]);
out.chips=out.chips.concat(bumps(p,grow));
}
if(pl.home){var hf=num(p.form,50);p.form=clamp(hf+GROW.homeForm,0,100);if(p.form!==hf)out.chips.push(chip('form','FORM +'+(p.form-hf)));}
if(pl.role){out.role=switchRole(p,X,pl.role);}
if(pl.nat)out.nat=switchNation(p,X,pl.nat);
X.plan={};

out.off=o.school?null:applyOff(p,X,s0);
X.off=null;
if(X.book&&X.book.s<=s0)X.book=null;

if(X.sw&& !X.sw.told&&X.sw.ready<=s)eligibleNow(p,X);
return out;
}

function switchRole(p,X,kind){
var r=p.ratings,Hh=H(),was=isKeeper(p)?'keeper':p.role,now=was;
if(kind==='bat'&&p.role==='batter'&& !p.keeper){
p.keeper=true;
r.keeping=clamp(Math.round((num(r.timing,50)+num(r.placement,50)+num(r.catching,50))/3)-2,40,85);
bump(p,'catching',2);
if(p.batOrder==='lower')p.batOrder='middle';
now='keeper';
}else if(kind==='keep'&&isKeeper(p)){
delete p.keeper;delete r.keeping;
if(isObj(p.ageCap))delete p.ageCap.keeping;
bump(p,'timing',2);bump(p,'placement',2);
now='batter';
}else if(kind==='bowl'&&(p.role==='pace'||p.role==='spin')){
p.role=p.role==='pace'?'allrounder_pace':'allrounder_spin';
var st=PD().ROLES[p.role].styles;
if(st.indexOf(p.style)<0)p.style=st[0];
['timing','power','placement','vsPace','vsSpin','temperament'].forEach(function(k){bump(p,k,4);});
now=p.role;
}else if(kind==='ar'&&isAR(p)){
var P=Pro(),bat=0,bowl=0;
try{bat=P.ovrOf(r,'batter');bowl=P.ovrOf(r,p.role==='allrounder_pace'?'pace':'spin');}catch(e){bat=bowl=0;}
if(bat>=bowl){p.role='batter';p.style='medium';p.batOrder='middle';}
else{p.role=p.role==='allrounder_pace'?'pace':'spin';var st2=PD().ROLES[p.role].styles;if(st2.indexOf(p.style)<0)p.style=st2[0];delete p.batOrder;}
now=p.role;
}else return null;
X.eff.role={v:EDGE.role,until:p.season+1};
try{if(Hh){Hh.legendEnsure(p);Hh.legendSync(p);}}catch(e){}
var RN=PD().ROLES[now]||PD().ROLES.batter;
news(p,'press',fill(p.name+' starts the season as a '+RN.name.toLowerCase()+'. The coach says the side has a gap and {own.he} fits it.',{},p),'role');
timeline(p,'contract','New role: '+RN.name.toLowerCase()+', aged '+p.age);
return{from:was,to:now};
}

function edge(p,w){
var X=isObj(p&&p.xr)?p.xr:null;
if(!X)return 0;

if(!w&&p.cur&&Array.isArray(p.cur.windows))w=p.cur.windows[p.cur.wi]||null;
var E=X.eff||{},s=p.season,e=0;
if(isObj(E.big)&&num(E.big.until,0)>=s){var d=active(p,'domestic');if(d&&d.team===E.big.ref)e+=EDGE.big;}
if(isObj(E.edge)&&num(E.edge.until,0)>=s)e+=num(E.edge.v,0);
if(isObj(E.role)&&num(E.role.until,0)>=s)e+=num(E.role.v,0);
if(E.atour===s)e+=EDGE.atour;
if(w&&isObj(E.test)&&num(E.test.until,0)>=s&&p.cur&&p.cur.comps&&p.cur.comps[w.comp]&&p.cur.comps[w.comp].compId==='test')e+=EDGE.test;
return Math.min(EDGE_MAX,e);
}

function gate(p){
var X=isObj(p&&p.xr)?p.xr:null;
if(!X)return false;
if(X.sw&&p.nation===X.sw.to&&p.season<X.sw.ready)return true;



return!!(isObj(X.plan)&&isObj(X.plan.nat)&&X.plan.nat.code!==p.nation);
}




function aGate(p){
var X=isObj(p&&p.xr)?p.xr:null;
return!!(X&&X.sw&&X.sw.how==='res'&&p.nation===X.sw.to&&p.season<X.sw.ready);
}

function gateWhy(p){
var X=isObj(p&&p.xr)?p.xr:null;
if(!X)return null;
if(X.sw&&p.nation===X.sw.to&&p.season<X.sw.ready)return{short:'WAIT: '+(X.sw.ready-p.season)+(X.sw.ready-p.season===1?' SEASON':' SEASONS'),text:'Not eligible for '+natName(p.nation)+' until season '+X.sw.ready+': '+(X.sw.why||'the qualifying rule')+'.'};
if(isObj(X.plan)&&isObj(X.plan.nat)&&X.plan.nat.code!==p.nation)return{short:'LEAVING',text:'Moving to '+natName(X.plan.nat.code)+' at the season\'s end: '+natName(p.nation)+'\'s selectors are looking elsewhere.'};
return null;
}


function fcBonus(p){
var X=isObj(p&&p.xr)?p.xr:null;
if(!X)return 0;
var E=X.eff||{},s=p.season,b=0;
if(isObj(E.focus)&&E.focus.s===s)b+=E.focus.k==='red'?99: -99;
if(isObj(E.fc)&&E.fc.s===s)b+=num(E.fc.v,0);

if(isObj(E.big)&&num(E.big.until,0)>=s){var d=active(p,'domestic');if(d&&d.team===E.big.ref)b-=GROW.fc;}
return b;
}


var ROTATE=3;
function rotated(p,fx){
var X=isObj(p&&p.xr)?p.xr:null,E=X&&X.eff;
if(!E|| !isObj(E.big)||num(E.big.until,0)<p.season|| !fx)return null;
if(fx.level!=='domestic'||fx.format==='TEST'||fx.ko||fx.team!==E.big.ref)return null;
var d=active(p,'domestic');
if(!d||d.team!==E.big.ref||num(p.form,50)>=60||hash(p.id+':rot:'+fx.key)%ROTATE)return null;
return{reason:'rotated',left:null,repl:null,text:'Rotated out: the squad is full of internationals, and today it is somebody else\u2019s turn. HOT form keeps you in the side.'};
}
function xpMul(p){var X=isObj(p&&p.xr)?p.xr:null;return X&&X.eff&&X.eff.academy===p.season?GROW.academy:1;}

function testRelief(p){var X=isObj(p&&p.xr)?p.xr:null,E=X&&X.eff;return E&&isObj(E.test)&&num(E.test.until,0)>=p.season?99:0;}
function pay(p,slot,amount){var X=isObj(p&&p.xr)?p.xr:null;return X&&X.eff&&X.eff.academy===p.season&&slot==='domestic'?Math.round(amount*GROW.wage):amount;}
function injuryMul(p){var X=isObj(p&&p.xr)?p.xr:null;return X&&X.eff&&X.eff.rest===p.season?GROW.rest:1;}

function onCallup(p,c){
var X=isObj(p&&p.xr)?p.xr:null;
if(!X|| !c||c.level!=='national')return c;
var T=X.trail;
if(c.recall&&T&&T.done&& !T.recalled){c.trail={need:needText(T),got:gotText(T)};T.recalled=true;}
if(X.sw&&p.nation===X.sw.to&& !X.sw.firstCall){
X.sw.firstCall=p.season;
var a=nations(p)[0]||{};
c.xnat={from:X.sw.from,fromName:natName(X.sw.from),m:num(a.m,0),caps:a.caps||[],how:X.sw.how};
}
return c;
}


function moments(p,all){
var X=isObj(p&&p.xr)?p.xr:null;
if(!X|| !Array.isArray(X.moments))return[];
return X.moments.filter(function(m){return all|| !m.seen;}).map(function(m){
var o=clone(m);
if(m.k==='trail'||m.k==='trail_done')o.trail=trailView(p)||(X.trail?{needText:needText(X.trail),gotText:gotText(X.trail),parts:trailState(X.trail).parts,frac:trailState(X.trail).frac,done: !!X.trail.done,kind:X.trail.kind}:null);


if(m.k==='trail')o.drop=dropView(p);
if(m.k==='eligible')o.elig=eligibility(p);
return o;
});
}


var DROP_LINES={
repl:['\u201cWe have gone with {repl} for the {fmts}. {Work} in the domestic game and you are back in the conversation.\u201d',
'\u201cIt was close, and it went the other way. {repl} gets the next series. Make it hard for us to leave you out again.\u201d',
'\u201cYour last few matches were not good enough at this level, so {repl} comes in. {Work} in the domestic game is the way back.\u201d',
'\u201cThe panel picked {repl}. That is the decision, and I wanted you to hear it from me first.\u201d'],
none:['\u201cYour last few matches were not good enough at this level. {Work} in the domestic game is the way back.\u201d',
'\u201cIt was close, and it went the other way. Make it hard for us to leave you out again.\u201d',
'\u201cThe panel has left you out. I wanted you to hear it from me first.\u201d']
};
function dropView(p){
var I=p&&p.intl,D=I&&isObj(I.dropX)?I.dropX:{},P=Pro();
var f=D.f==='TEST'||D.f==='ODI'?D.f:'T20',kind=roleKind(p);
var chair='';
try{chair=P&&typeof P.chairman==='function'?P.chairman(p):'';}catch(e){chair='';}
var repl=typeof D.r==='string'?D.r:'';
var work=kind==='bowl'?'Wickets':kind==='ar'?'Runs and wickets':'Runs';
var L=repl?DROP_LINES.repl:DROP_LINES.none,t=L[hash(p.id+':dropline:'+num(I&&I.drops,0))%L.length];
var fmts=f==='TEST'?'Tests':f==='ODI'?'ODIs':'T20Is';
return{nation:p.nation,natName:natName(p.nation),f:f,fmtName:f==='TEST'?'TEST':f==='ODI'?'ODI':'T20I',repl:repl,chair:chair,kind:kind,
line:t.replace(/\{repl\}/g,repl).replace('{fmts}',fmts).replace('{Work}',work)};
}
function markMoment(p,id){
var X=isObj(p&&p.xr)?p.xr:null,hit=false;
if(X&&Array.isArray(X.moments))X.moments.forEach(function(m){if(m.id===id&& !m.seen){m.seen=true;hit=true;}});
return hit;
}

function hubLine(p){
var t=trailView(p);
if(t)return{k:'trail',text:t.line,frac:t.frac,done:t.done};
var X=isObj(p&&p.xr)?p.xr:null,sw=X&&X.sw;
if(sw&&p.nation===sw.to&&p.season<sw.ready){
var left=sw.ready-p.season;
return{k:'qualify',text:'QUALIFYING FOR '+upper(natName(sw.to))+': ELIGIBLE IN SEASON '+sw.ready+' ('+left+' TO GO)',frac:clamp((p.season-sw.s)/Math.max(1,sw.ready-sw.s),0,1),done:false};
}
return null;
}

function effects(p){
var X=isObj(p&&p.xr)?p.xr:null,out=[];
if(!X)return out;
var E=X.eff||{},s=p.season,pl=X.plan||{};
if(E.academy===s)out.push('At the national academy: XP +20%, half the domestic wage, no franchise deal this winter.');
if(isObj(E.focus)&&E.focus.s===s)out.push(E.focus.k==='red'?'A red-ball season: a four-day regular, and the Test selectors can pick you on it (no white-ball caps needed first).':'A white-ball season: no four-day cricket.');
else if(isObj(E.test)&&E.test.until>=s)out.push('The Test selectors still judge you on your red-ball season.');
if(isObj(E.big)&&E.big.until>=s)out.push('At the country\u2019s strongest province: more selectors watching.');
if(isObj(E.edge)&&E.edge.until>=s)out.push(E.edge.k==='loyal'?'Loyal to your province: a side built around you, and the selectors notice.':'A fresh start: a coach who rates you.');
if(isObj(E.role)&&E.role.until>=s)out.push('A new role: the selectors see a gap you fill.');
if(E.atour===s)out.push('The A tour\u2019s report is on the selectors\u2019 desk.');
if(E.rest===s)out.push('Rested: injury risk down '+Math.round((1-GROW.rest)*100)+'% this season.');
if(pl.academy)out.push('Next season: the academy.');
if(pl.focus)out.push(pl.focus==='red'?'Next season: first-class cricket first.':'Next season: the franchise deal.');
if(pl.prov)out.push('Next season: '+((teamInfo(pl.prov.ref,p)||{}).name||'a new province')+'.');
if(pl.role)out.push('Next season: a new role.');
if(pl.nat)out.push('Next season: '+natName(pl.nat.code)+'.');

if(isObj(E.both)&&E.both.s===s)out.push('Trying to do both: four-day cricket and the white ball, two kit bags.');
if(pl.both)out.push('Next season: both, as you told your agent.');

var ae=actEffect(p);
if(ae)out.push(ae);
return out;
}



function force(p,id){
var X=ensure(p),C=BY_ID[id];
if(!X|| !C)return null;
delete X.done[id];
var C2=context(p,{});
X.pend={id:id,s:num(p.season,1),m:p.stats?num(p.stats.matches,0):0,v:factsOf(p,C,C2)};
X.n[X.pend.s]=RULES.PER_SEASON;
if(id==='province'&& !X.pend.v.big){var bp=bigProv(p,C2),mp=C2.prov||provsOf(p)[0];X.pend.v={big:bp?bp.name:'the big province',bigRef:bp?'dom:'+bp.id:null,mine:mp?mp.name:'your province'};}
return view(p,X.pend);
}

function forceTrail(p,frac){
var X=ensure(p);
if(!p.intl)return null;
p.intl.status='dropped';p.intl.dropAt=p.stats.matches;p.intl.drops=num(p.intl.drops,0)+1;p.intl.sinceDrop=0;p.intl.droppedSeason=p.season;
var T=newTrail(p,X),f=clamp(num(frac,0),0,1);
if(T.kind==='bowl'){T.got.wkts=Math.round(T.need.wkts*f);T.got.rc=Math.round(T.got.wkts*(T.need.avg-3));T.got.m=Math.round(8*f);}
else if(T.kind==='ar'){T.got.runs=Math.round(T.need.runs*f);T.got.wkts=Math.round(T.need.wkts*f);T.got.outs=Math.max(1,Math.round(T.got.runs/32));T.got.rc=T.got.wkts*24;T.got.m=Math.round(9*f);}
else{T.got.runs=Math.round(T.need.runs*f);T.got.outs=Math.max(1,Math.round(T.got.runs/(T.need.avg+6)));T.got.m=Math.round(10*f);}
if(f>=1){T.done={s:p.season,m:p.stats.matches};moment(X,{k:'trail_done',s:p.season,text:gotText(T)},p);}
return trailView(p);
}

TC.ProXroads={
VERSION:VERSION,RULES:RULES,ICC:ICC,TRAIL:TRAIL,EDGE:EDGE,EDGE_MAX:EDGE_MAX,GROW:GROW,MOVES:MOVES,OFF:OFF,OFF_IDS:OFF_IDS,CARDS:CARDS,LEAGUE:LEAGUE,ABROAD:ABROAD,
ensure:ensure,bornIn:bornIn,afterMatch:afterMatch,afterSeason:afterSeason,offers:offers,seasonTurn:seasonTurn,
edge:edge,gate:gate,gateWhy:gateWhy,aGate:aGate,trailRecall:trailRecall,fcBonus:fcBonus,xpMul:xpMul,testRelief:testRelief,rotated:rotated,pay:pay,injuryMul:injuryMul,onCallup:onCallup,
pending:pending,choose:choose,auto:auto,eligible:eligible,context:context,
offView:offView,offPick:offPick,offDefault:offDefault,atourPicked:atourPicked,
trail:trailView,eligibility:eligibility,declare:declare,nations:nations,readyFor:readyFor,lastIntl:lastIntl,
moments:moments,markMoment:markMoment,hubLine:hubLine,effects:effects,
ACT:ACT,decline:declineOf,act:actOf,actPos:actPos,actPromise:actPromise,actDeath:actDeath,actThread:actThread,pupilNow:pupilNow,
_force:force,_forceTrail:forceTrail,_fill:fill
};
})(typeof window!=='undefined'?window:globalThis);
