


































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function str(v){return typeof v==='string'?v:'';}
function has(o,k){return!!o&&Object.prototype.hasOwnProperty.call(o,k);}
function PD(){return TC.ProData||null;}
function Pro(){return TC.Pro||null;}
function Cu(){return TC.ProCustom||null;}

var RC_KEY='career_challenges',RC_MAX=12000,MAX_REMOTE=12,AVG_MIN_INNS=6;
var LEVELS=['club','domestic','franchise','international'];
var ALL_ROLES=['batter','keeper','allrounder_pace','allrounder_spin','pace','spin'];
var GOALS={hundred:1,avg:1,cap:1,caps:1,trophy:1,level:1};

var REWARDS=['helmet_c_lasttour','stumps_c_eleven','stumps_c_recall','stumps_c_province','helmet_c_skipper','stumps_c_late','helmet_c_wonder',
'helmet_c_prodigy'];
var SEASON_WORDS=['','one season','two seasons','three seasons','four seasons','five seasons'];


var LIST=[
{id:'lasttour',title:'ONE LAST TOUR',
story:'Recalled at 33 for one last tour. The selectors call it experience. The physio calls it a risk.',
goal:{kind:'hundred',n:1,seasons:2,fmt:'TEST'},
start:{age:33,level:'international',preset:'star',roles:['batter','keeper','allrounder_pace','allrounder_spin']},
reward:'helmet_c_lasttour'},
{id:'eleven',title:'THE NUMBER ELEVEN',
story:'You bowl and you bat last. Your batting average starts with a nought and a decimal point.',
goal:{kind:'avg',n:20,seasons:3},
start:{age:26,level:'domestic',preset:'pro',roles:['pace','spin']},
reward:'stumps_c_eleven'},
{id:'dropped',title:'DROPPED AFTER ONE TEST',titleX:'DROPPED AFTER ONE CAP',
story:'One {test}, four runs, then a phone call from the selectors. The call lasted longer than your innings.',
goal:{kind:'cap',seasons:2},
start:{age:25,level:'domestic',preset:'star'},
reward:'stumps_c_recall'},
{id:'province',title:'THE PROVINCE PRO',
story:'Nine seasons for your province and not one call from the selectors. Your mum now rings them for you.',
goal:{kind:'cap',seasons:3,by:30},
start:{age:27,level:'domestic',preset:'star'},
reward:'stumps_c_province'},
{id:'captain',title:'CAPTAIN AT 24',
story:'Your province has made you captain at 24. Half the dressing room is older than you, and all of them have advice.',
goal:{kind:'trophy',n:1,seasons:2},
start:{age:24,level:'domestic',preset:'pro',captain:'dom'},
reward:'helmet_c_skipper'},
{id:'late',title:'THE LATE STARTER',
story:'Everyone else started at 15. You started at 22, on the day your club was one player short.',
goal:{kind:'level',level:'domestic',seasons:2},
start:{age:22,level:'club',preset:'rookie'},
reward:'stumps_c_late'},
{id:'wonderkid',title:'THE WONDERKID',
story:'Picked at 17 because one clip of you went round the internet. Now do it again, on television.',
goal:{kind:'caps',n:10,seasons:2},
start:{age:17,level:'international',preset:'pro'},
reward:'helmet_c_wonder'},




{id:'prodigy',title:'THE CHOSEN PRODIGY',
story:'You are 15 and your province has signed you. The franchise leagues will take your name too. You still need a lift to the ground.',
goal:{kind:'level',level:'franchise',seasons:2,by:17},
start:{age:15,level:'domestic',preset:'rookie',fr:15},
reward:'helmet_c_prodigy'}
];


function cleanText(t,max){t=str(t).replace(/\s+/g,' ').trim();return t&&t.length<=max?t:'';}

function checkOne(e,builtin){
if(!isObj(e))return{ok:false,why:'not an object'};
var id=str(e.id);
if(!/^[a-z0-9_]{2,24}$/.test(id))return{ok:false,why:'id'};
var title=cleanText(e.title,32),story=cleanText(e.story,180),titleX=e.titleX===undefined?'':cleanText(e.titleX,32);
if(!title|| !story||(e.titleX!==undefined&& !titleX))return{ok:false,why:'words'};
var g=e.goal,s=e.start;
if(!isObj(g)|| !GOALS[g.kind])return{ok:false,why:'goal'};
var seasons=num(g.seasons,0);
if(seasons!==Math.floor(seasons)||seasons<1||seasons>5)return{ok:false,why:'seasons'};
var goal={kind:g.kind,seasons:seasons};
if(g.kind==='hundred'||g.kind==='caps'||g.kind==='trophy'){
var n=num(g.n,1);
if(n!==Math.floor(n)||n<1||n>50)return{ok:false,why:'n'};
goal.n=n;
}
if(g.kind==='avg'){var a=num(g.n,0);if(a<5||a>80)return{ok:false,why:'n'};goal.n=a;}
if(g.kind==='hundred')goal.fmt=g.fmt==='TEST'?'TEST':'ANY';
if(g.kind==='level'){if(['domestic','franchise','international'].indexOf(g.level)<0)return{ok:false,why:'level'};goal.level=g.level;}
if(g.by!==undefined){var by=num(g.by,0);if(by!==Math.floor(by)||by<16||by>45)return{ok:false,why:'by'};goal.by=by;}
if(!isObj(s))return{ok:false,why:'start'};
var age=num(s.age,0);
if(age!==Math.floor(age)||age<(builtin?15:16)||age>40)return{ok:false,why:'age'};

if(s.fr!==undefined&&(!builtin||s.fr!==Math.floor(s.fr)||s.fr<15||s.fr>16))return{ok:false,why:'fr'};
if(LEVELS.indexOf(s.level)<0)return{ok:false,why:'level'};

if(s.level==='franchise'&&age<(s.fr===undefined?17:s.fr))return{ok:false,why:'age'};
var C=Cu(),presets=C&&C.PRESETS?C.PRESETS.map(function(p){return p.id;}):['rookie','pro','star','legend'];
if(presets.indexOf(s.preset)<0)return{ok:false,why:'preset'};
var roles=null;
if(s.roles!==undefined){
if(!Array.isArray(s.roles)|| !s.roles.length||s.roles.some(function(r){return ALL_ROLES.indexOf(r)<0;}))return{ok:false,why:'roles'};
roles=s.roles.slice();
}
if(s.captain!==undefined&&s.captain!=='dom')return{ok:false,why:'captain'};
if(s.captain==='dom'&&s.level!=='domestic')return{ok:false,why:'captain'};
if(REWARDS.indexOf(e.reward)<0)return{ok:false,why:'reward'};
var G=TC.NameGuard,hit=G&&typeof G.hit==='function'?G.hit(title+' '+titleX+' '+story):null;
if(hit)return{ok:false,why:'name'};
var start={age:age,level:s.level,preset:s.preset};
if(roles)start.roles=roles;
if(s.captain)start.captain=s.captain;
if(s.fr!==undefined)start.fr=s.fr;
var ch={id:id,title:title,story:story,goal:goal,start:start,reward:e.reward};
if(titleX)ch.titleX=titleX;
return{ok:true,ch:ch};
}

function check(raw){
var o=raw,problems=[],out=[];
if(typeof raw==='string'){
if(raw.length>RC_MAX)return{ok:false,problems:['too long'],list:[]};
try{o=JSON.parse(raw);}catch(e){return{ok:false,problems:['not JSON'],list:[]};}
}
if(!isObj(o)||o.v!==1|| !Array.isArray(o.challenges))return{ok:false,problems:['shape: {"v":1,"challenges":[...]}'],list:[]};
if(o.challenges.length>MAX_REMOTE)return{ok:false,problems:['more than '+MAX_REMOTE],list:[]};
var seen={};
LIST.forEach(function(c){seen[c.id]=1;});
o.challenges.forEach(function(e,i){
var r=checkOne(e);
if(!r.ok){problems.push('entry '+(i+1)+': '+r.why);return;}
if(seen[r.ch.id]){problems.push('entry '+(i+1)+': the id '+r.ch.id+' is taken');return;}
seen[r.ch.id]=1;
r.ch.remote=true;
out.push(r.ch);
});
return{ok: !problems.length,problems:problems,list:problems.length?[]:out};
}

var LOADED=null,OVERRIDE;
function load(){
if(LOADED)return LOADED;
var raw=null,extra=[],rej=[];
if(OVERRIDE!==undefined)raw=OVERRIDE;
else{try{var R=TC.Remote;raw=R&&typeof R.text==='function'?R.text(RC_KEY):null;}catch(e){raw=null;}}
if(raw!==null&&raw!==undefined&&raw!==''){var c=check(raw);if(c.ok)extra=c.list;else rej=c.problems.slice(0,20);}
var all=[];
LIST.forEach(function(c){var r=checkOne(c,true);if(r.ok)all.push(r.ch);});
LOADED={list:all.concat(extra),rejected:rej,source:extra.length?'remote':'builtin'};
return LOADED;
}
function list(){return load().list.slice();}
function get(id){var L=load().list;for(var i=0;i<L.length;i++)if(L[i].id===id)return L[i];return null;}



function playsTests(g,nation){
if(g==='f')return false;
var D=PD(),n=D&&typeof D.nation==='function'?D.nation(nation):null;
return!!(n&&n.testNation);
}
function seasonsWord(n){return SEASON_WORDS[n]||n+' seasons';}
function goalText(goal,tests){
var w=' within '+seasonsWord(goal.seasons)+'.';
switch(goal.kind){
case'hundred':return(goal.n>1?'Score '+goal.n+' ':'Score a ')+(goal.fmt==='TEST'&&tests?'Test hundred':'hundred for your country')+(goal.n>1?'s':'')+w;
case'avg':return'Average '+goal.n+' with the bat in a season ('+AVG_MIN_INNS+' innings or more)'+w;
case'cap':return goal.by?'Earn an international cap before you turn '+goal.by+'.':'Play for your country'+w;
case'caps':return'Play '+goal.n+' internationals'+w;
case'trophy':return'Win '+(goal.n>1?goal.n+' domestic trophies':'a domestic trophy')+' as captain'+w;
case'level':
if(goal.level==='franchise')return'Play a franchise league match'+(goal.by?' before you turn '+goal.by+'.':w);
return'Play for your '+(goal.level==='domestic'?'province':'country')+w;
}
return'';
}
var LEVEL_WORD={club:'CLUB',domestic:'PROVINCE',franchise:'FRANCHISE',international:'INTERNATIONAL'};
var ROLE_WORD={batter:'BATTER',keeper:'KEEPER',allrounder_pace:'ALL-ROUNDER',allrounder_spin:'ALL-ROUNDER',pace:'BOWLER',spin:'BOWLER'};
function roleWords(roles){
if(!roles)return'ANY ROLE';
var out=[];
roles.forEach(function(r){var w=ROLE_WORD[r];if(w&&out.indexOf(w)<0)out.push(w);});
return out.length>2?'NOT A BOWLER':out.join(' OR ');
}
function rewardOf(id){
var C=TC.Coins,it=null;
try{it=C&&typeof C.item==='function'?C.item(id):null;}catch(e){it=null;}
return{id:id,name:it?it.name:'',kind: /^helmet/.test(id)?'helmet':'stumps',line:it?it.line:''};
}

function words(ch,o){
o=o||{};
if(!ch)return null;
var tests=playsTests(o.g,o.nation);
var tw=tests?'Test':'international';
return{
title: !tests&&ch.titleX?ch.titleX:ch.title,
story:ch.story.replace(/\{test\}/g,tw),
goal:goalText(ch.goal,tests),
start:'AGE '+ch.start.age+' · '+LEVEL_WORD[ch.start.level]+(ch.start.captain?' CAPTAIN':'')+' · '+roleWords(ch.start.roles||null),
reward:rewardOf(ch.reward)
};
}
function roleOk(ch,role){return!!ch&&(!ch.start.roles||ch.start.roles.indexOf(role)>=0);}
function roleFor(ch,role){return roleOk(ch,role)?role:ch.start.roles[0];}


function canStart(){var C=Cu();try{return!!(C&&C.canStart());}catch(e){return false;}}

function customOpts(ch,o){
var C=Cu(),out={},k;
o=o||{};
for(k in o)if(has(o,k))out[k]=o[k];
out.role=roleFor(ch,o.role||'batter');
var D=PD(),R=D&&D.ROLES?D.ROLES[out.role]:null;
if(R&&Array.isArray(R.styles)&&R.styles.indexOf(out.style)<0)out.style=R.styles[0];
out.age=ch.start.age;
out.level=ch.start.level;
out.team='';
out.ratings=C?C.presetRatings(out.role==='keeper'?'keeper':out.role,ch.start.preset):null;
delete out.custom;delete out.cstart;delete out.challenge;
return out;
}

function start(o,id){
var ch=typeof id==='string'?get(id):isObj(id)?id:null;
if(!ch)return{error:'unknown'};
if(!canStart())return{error:'locked'};
var C=Cu(),p;
try{p=C.start(customOpts(ch,o));}catch(e){return{error:'failed'};}
if(!p||p.error)return p||{error:'failed'};
try{stamp(p,ch,o);}catch(e2){return{error:'failed'};}
return p;
}
function xr(){var P=Pro();return P&&P._xr?P._xr:null;}
function news(p,text,tag){var P=Pro();try{if(P&&typeof P.addNews==='function')P.addNews(p,'milestone',text,tag||'challenge');}catch(e){}}

function stamp(p,ch,o){
o=o||{};
var tests=playsTests(p.g==='f'?'f':'m',p.nation),w=words(ch,{g:p.g,nation:p.nation});
var goal={};
for(var k in ch.goal)if(has(ch.goal,k))goal[k]=ch.goal[k];
if(goal.kind==='hundred'&&goal.fmt==='TEST'&& !tests)goal.fmt='ANY';
p.challenge={v:1,id:ch.id,title:w.title,goal:goal,text:w.goal,s0:num(p.season,1),age0:num(p.age,ch.start.age),reward:ch.reward,won:null,lost:null};

if(ch.start.fr&& !ch.remote)p.challenge.fr=ch.start.fr;

if(ch.start.captain==='dom'&&TC.ProCaptain&&typeof TC.ProCaptain.ensure==='function'){
try{
TC.ProCaptain.ensure(p);
var dom=p.contracts&&p.contracts.domestic?p.contracts.domestic:null;
if(dom&&p.captaincy&&isObj(p.captaincy.roles)){
p.captaincy.roles.dom={team:dom.team,since:p.season,m:0,w:0,l:0,d:0,t:0,last:[]};
if(isObj(p.captaincy.offered))p.captaincy.offered['dom|'+dom.team]=p.season;
var X=xr();
if(X&&X.timelineAdd)X.timelineAdd(p,'captain','Appointed '+dom.teamName+' captain, aged '+p.age);
}
}catch(e){}
}
news(p,'CAREER CHALLENGE: '+w.title+'. '+w.goal+' Win it for a Locker item. Miss it and your career goes on.','challenge');
return p.challenge;
}
function isChallenge(p){return!!(p&&isObj(p.challenge)&&typeof p.challenge.id==='string');}


function lines(p){return p&&isObj(p.stats)&&isObj(p.stats.lines)?p.stats.lines:{};}
function intlHundreds(p,fmt){
var L=lines(p),n=0;
for(var k in L){
if(!has(L,k)|| !isObj(L[k]))continue;
var parts=k.split('|');
if(parts[1]!=='international'||(fmt==='TEST'&&parts[0]!=='TEST'))continue;
n+=num(L[k].bat&&L[k].bat.c100,0);
}
return n;
}
function capsOf(p){
var C=p&&p.intl&&isObj(p.intl.caps)?p.intl.caps:{},any=0,m=0;
for(var f in C)if(has(C,f)&&isObj(C[f])){any=1;m+=num(C[f].matches,0);}
return{any:any,m:m};
}
var SENIOR={club:1,domestic:1,franchise:1,international:1};

function seasonBat(p,s){
var S=p&&p.stats&&isObj(p.stats.seasons)?p.stats.seasons[s]:null,inns=0,no=0,runs=0;
if(isObj(S))for(var k in S){
if(!has(S,k)|| !isObj(S[k])|| !SENIOR[k.split('|')[1]])continue;
var b=S[k].bat||{};
inns+=num(b.inns,0);no+=num(b.no,0);runs+=num(b.runs,0);
}
var outs=inns-no;
return{inns:inns,runs:runs,avg:outs>0?runs/outs:(inns?runs:0)};
}
function seasonOver(p,s){return s<num(p.season,1)||(s===num(p.season,1)&& !!(p.cur&&p.cur.ended));}
function playedAt(p,level){
var L=lines(p);
for(var k in L)if(has(L,k)&&isObj(L[k])&&k.split('|')[1]===level&&num(L[k].m,0)>0)return 1;
return 0;
}
function domComp(id){var D=PD(),c=D&&D.COMPETITIONS?D.COMPETITIONS[id]:null;return!!(c&&c.level==='domestic');}
function captainIn(p,s){
var c=p&&isObj(p.captaincy)?p.captaincy:null;
if(!c)return false;
var r=isObj(c.roles)?c.roles.dom:null;
if(isObj(r)&&num(r.since,99)<=s)return true;
var H=Array.isArray(c.history)?c.history:[];
for(var i=0;i<H.length;i++){var x=H[i];if(isObj(x)&&x.key==='dom'&&num(x.from,99)<=s&&num(x.to,-1)>=s)return true;}
return false;
}
function trophies(p,s0,last){
var n=0;
(Array.isArray(p.awards)?p.awards:[]).forEach(function(a){
if(!isObj(a)||a.kind!=='team'|| !domComp(a.comp))return;
var s=num(a.season,0);
if(s>=s0&&s<=last&&captainIn(p,s))n++;
});
return n;
}

function measure(p,c){
var g=c.goal,s0=num(c.s0,1),last=s0+g.seasons-1;
switch(g.kind){
case'hundred':return{have:intlHundreds(p,g.fmt),need:g.n||1};
case'cap':return{have:capsOf(p).any,need:1};
case'caps':return{have:capsOf(p).m,need:g.n||1};
case'trophy':return{have:trophies(p,s0,last),need:g.n||1};
case'level':return{have:playedAt(p,g.level),need:1};
case'avg':{


var best=0,done=0;
for(var s=s0;s<=Math.min(last,num(p.season,1));s++){
var b=seasonBat(p,s);
if(b.inns<AVG_MIN_INNS)continue;
if(seasonOver(p,s)&&b.avg>=g.n)done=1;
best=Math.max(best,b.avg);
}
return{have:done?g.n:Math.min(best,g.n-0.01),need:g.n,done: !!done};
}
}
return{have:0,need:1};
}

function status(p){
if(!isChallenge(p))return null;
var c=p.challenge,g=c.goal||{},s0=num(c.s0,1),last=s0+num(g.seasons,1)-1;
var m=measure(p,c),done=g.kind==='avg'? !!m.done:m.have>=m.need;
var state=c.won?'won':c.lost?'lost':done?'won':(p.retired||num(p.season,1)>last||seasonOver(p,last))?'lost':'live';
return{id:c.id,title:c.title,goal:c.text||'',state:state,have:m.have,need:m.need,last:last,
left:Math.max(0,last-num(p.season,1)+1),reward:c.reward};
}

function commit(p){
if(!isChallenge(p)||p.challenge.won||p.challenge.lost)return null;
var st=status(p);
if(!st||st.state==='live')return null;
var c=p.challenge,at={season:num(p.season,1),age:num(p.age,0),match:p.stats?num(p.stats.matches,0):0};
var X=xr(),rw=rewardOf(c.reward);
if(st.state==='won'){
c.won=at;
var text='CHALLENGE WON: '+c.title;
try{if(X&&X.addMilestone)X.addMilestone(p,'challenge:'+c.id,'career',text);else if(X&&X.timelineAdd)X.timelineAdd(p,'milestone',text);}catch(e){}
news(p,text+'. '+(rw.name?'The '+rw.name+' '+(rw.kind==='helmet'?'helmet':'stumps')+' are in THE LOCKER.':''),'challenge');
grant(c.reward);
return'won';
}
c.lost=at;
news(p,'Career challenge missed: '+c.title+'. The goal has gone. The career goes on.','challenge');
return'lost';
}

function grant(id){
var C=TC.Coins;
try{
if(!C||typeof C.grantItem!=='function'||(typeof C.owns==='function'&&C.owns(id)))return false;
var g=C.grantItem(id,'earned');
if(g&&g.ok&&TC.Events&&typeof TC.Events.emit==='function')TC.Events.emit('locker:earned',{ids:[id]});
return!!(g&&g.ok);
}catch(e){return false;}
}


(function wire(){
var E=TC.Events,busy=0;
if(!E||typeof E.on!=='function')return;
E.on('pro:match',function(p){try{commit(p);}catch(e){}});
E.on('pro:save',function(p){
if(busy)return;
try{
if(commit(p)){busy=1;var P=Pro();if(P&&typeof P.save==='function')P.save(p);}
}catch(e){}finally{busy=0;}
});
})();

TC.ProChallenge={
RC_KEY:RC_KEY,GOALS:GOALS,REWARDS:REWARDS,AVG_MIN_INNS:AVG_MIN_INNS,
list:list,get:get,words:words,roleOk:roleOk,roleFor:roleFor,canStart:canStart,customOpts:customOpts,start:start,stamp:stamp,
isChallenge:isChallenge,status:status,commit:commit,check:check,
source:function(){return load().source;},rejected:function(){return load().rejected.slice();},

_override:function(raw){OVERRIDE=raw===null?undefined:raw;LOADED=null;}
};
})(typeof window!=='undefined'?window:globalThis);
