
















































































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var U=TC.Util;
function Pro(){return TC.Pro;}
function PD(){return TC.ProData;}
function St(){var S=TC.ProStories;return S&&typeof S.ensure==='function'?S:null;}

var VERSION=1;
var KEYS=['club','dom','tpl','nat:white','nat:test'];
var LABEL={club:'CLUB',dom:'DOMESTIC',tpl:'FRANCHISE','nat:white':'WHITE-BALL','nat:test':'TEST'};





var BAR={club:62,dom:68,tpl:72,'nat:white':84,'nat:test':86};
var KEEP_BAR={club:62,dom:68,tpl:72,'nat:white':78,'nat:test':80};
var KEEP=12,REVIEW_EVERY=8,MIN_GAMES={club:10,dom:14,tpl:14,'nat:white':30,'nat:test':15};







var COOL=3,RETURN_GAP=4,STICK=16,LOSE={n:12,w:3,l:8};




var FLOOR_AGE={club:19,dom:22,tpl:23,'nat:white':24,'nat:test':25};
var FLOOR_YEARS={club:2,dom:2,tpl:2};
var SLOT={club:'club',dom:'domestic',tpl:'franchise'};

var OFFER_LINE='{team} want you as captain. Say yes and the toss, the team talk and the field are yours from the next match. Say no and you stay in the side as you are.';
var OFFER_AGAIN_LINE='The selectors have short memories. {team} want you as captain again. Say yes and the toss is yours from the next match. Say no and you stay in the side as you are.';
var DECLINE_LINE='You said no to the {team} captaincy. They have named someone else. You keep your place in the side.';
var ASK=false;

function asks(on){if(on!==undefined)ASK= !!on;return ASK;}

var RETURN_LINES=['The selectors have short memories. You are {team} captain again.',
'The selectors have short memories. {team} hand you the toss coin back. Try to keep it this time.',
'The selectors have short memories, and {team} need a captain. The captaincy is yours again.'];
var PERSONA={goodegg:6,assassin:5,believer:3,deadpan:2,rookie:0,cannon: -3,cocky: -3,closedbook: -4,firebrand: -9};
var OPTIONS={
toss:['auto','bat','bowl'],
field:['auto','attacking','standard','defensive'],
fieldTest:['auto','test','test_old','attacking','standard','defensive'],
spin:['early','auto','late'],self:['less','auto','more'],when:['auto','new','middle','death'],
policy:['auto','aggressive','solid'],declare:['auto','attacking','safe'],review:['auto','bold','careful'],
followOn:['auto','enforce','bat'],
tweaks:['slip2','gully','shortLeg','thirdMan','fineLeg','deepSquareLeg','deepMidwicket','longOn','longOff','deepCover','deepPoint']
};
var PLAN={toss:{T20:'auto',ODI:'auto',TEST:'auto',T10:'auto'},
field:{pp:'auto',middle:'auto',death:'auto',test:'auto',tweak:[]},
bowl:{newBall:[],death:[],spin:'auto',self:'auto',when:'auto'},
order:{policy:'auto',self:0},declare:'auto',review:'auto',followOn:'auto',prompts:true,

style:'balanced',calls:'key',v:2};
var PLAN_V=2;
OPTIONS.style=['attacking','balanced','defensive'];
OPTIONS.calls=['all','key','none'];

var STYLE_PLAN={
attacking:{field:{pp:'attacking',middle:'attacking',death:'standard',test:'test'},declare:'attacking',followOn:'enforce',review:'bold'},
balanced:{field:{pp:'auto',middle:'auto',death:'auto',test:'auto'},declare:'auto',followOn:'auto',review:'auto'},
defensive:{field:{pp:'standard',middle:'defensive',death:'defensive',test:'test_old'},declare:'safe',followOn:'bat',review:'careful'}
};
var LIM={history:20,log:24,pending:8,last:12};


function clone(o){return o===undefined?undefined:JSON.parse(JSON.stringify(o));}
function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function round1(v){return Math.round(v*10)/10;}
function hash(s){return U.hashString(String(s));}
function pick(list,seed){return list[hash(seed)%list.length];}
function fill(tpl,vars){return String(tpl).replace(/\{(\w+)\}/g,function(m,k){return vars&&vars[k]!==undefined?String(vars[k]):m;});}
function pressLine(p,key,vars,salt){
var list=PD()&&PD().PRESS_LINES&&PD().PRESS_LINES[key];
if(!list|| !list.length)return'';
var v={name:p.name,short:p.short};
for(var k in vars)v[k]=vars[k];
return fill(pick(list,p.id+':'+key+':'+p.season+':'+(p.stats?p.stats.matches:0)+':'+(salt||'')),v);
}
function news(p,kind,text,tag){
if(!text)return;
var n={id:'n'+(++p.seq),season:p.season,match:p.stats.matches,kind:kind,tag:tag||kind,text:text,read:false};
p.news.unshift(n);

if(TC.Pro&&typeof TC.Pro.trimNews==='function')TC.Pro.trimNews(p);
else if(p.news.length>80)p.news.length=80;
}



function tl(p,kind,text,move){
var T=p.timeline;
for(var i=T.length-1;i>=0&&T[i]&&T[i].season===p.season;i--){
if(T[i].kind===kind&&(T[i].text===text||(move&&T[i].cap===move))){T.splice(i,1);break;}
}
var row={season:p.season,age:p.age,match:p.stats.matches,kind:kind,text:text};
if(move)row.cap=move;
T.push(row);
}
function feed(p,ev){try{if(TC.ProFeed&&typeof TC.ProFeed.onEvent==='function')TC.ProFeed.onEvent(p,ev);}catch(e){}}

function freshPlan(){return clone(PLAN);}
function fixPlan(pl){
var out=freshPlan();
if(!isObj(pl))return out;
var ok=function(v,list){return list.indexOf(v)>=0;};
if(isObj(pl.toss))for(var f in out.toss)if(ok(pl.toss[f],OPTIONS.toss))out.toss[f]=pl.toss[f];
if(isObj(pl.field)){
['pp','middle','death'].forEach(function(k){if(ok(pl.field[k],OPTIONS.field))out.field[k]=pl.field[k];});
if(ok(pl.field.test,OPTIONS.fieldTest))out.field.test=pl.field.test;
if(Array.isArray(pl.field.tweak))out.field.tweak=pl.field.tweak.filter(function(x){return ok(x,OPTIONS.tweaks);}).slice(0,2);
}
if(isObj(pl.bowl)){
['newBall','death'].forEach(function(k){if(Array.isArray(pl.bowl[k]))out.bowl[k]=pl.bowl[k].filter(function(x){return typeof x==='string'||typeof x==='number';}).map(String).slice(0,2);});
if(ok(pl.bowl.spin,OPTIONS.spin))out.bowl.spin=pl.bowl.spin;
if(ok(pl.bowl.self,OPTIONS.self))out.bowl.self=pl.bowl.self;
if(ok(pl.bowl.when,OPTIONS.when))out.bowl.when=pl.bowl.when;
}
if(isObj(pl.order)){
if(ok(pl.order.policy,OPTIONS.policy))out.order.policy=pl.order.policy;
out.order.self=clamp(Math.round(num(pl.order.self,0)),0,7);
}
if(ok(pl.declare,OPTIONS.declare))out.declare=pl.declare;
if(ok(pl.review,OPTIONS.review))out.review=pl.review;
if(ok(pl.followOn,OPTIONS.followOn))out.followOn=pl.followOn;

if(pl.v!==PLAN_V)migrate(out,pl);
else{
out.style=ok(pl.style,OPTIONS.style)?pl.style:'balanced';
out.calls=ok(pl.calls,OPTIONS.calls)?pl.calls:pl.prompts===false?'none':'key';
}
out.prompts=out.calls!=='none';
out.v=PLAN_V;
return out;
}



function migrate(out,pl){
var vote=0,v=function(x,up,down){vote+=x===up?1:x===down? -1:0;};
['pp','middle','death'].forEach(function(k){v(out.field[k],'attacking','defensive');});
v(out.field.test,'attacking','defensive');v(out.declare,'attacking','safe');v(out.followOn,'enforce','bat');v(out.review,'bold','careful');
out.style=vote>0?'attacking':vote<0?'defensive':'balanced';
styleInto(out,out.style);
out.field.tweak=[];
out.bowl={newBall:[],death:[],spin:'auto',self:'auto',when:'auto'};
out.order={policy:'auto',self:0};
var picks=[];
for(var f in out.toss)if(out.toss[f]!=='auto'&&picks.indexOf(out.toss[f])<0)picks.push(out.toss[f]);
var one=picks.length===1?picks[0]:'auto';
for(var g in out.toss)out.toss[g]=one;
out.calls=pl.prompts===false?'none':'key';
}
function styleInto(pl,style){
var S0=STYLE_PLAN[style]||STYLE_PLAN.balanced;
['pp','middle','death','test'].forEach(function(k){pl.field[k]=S0.field[k];});
pl.declare=S0.declare;pl.followOn=S0.followOn;pl.review=S0.review;
pl.style=STYLE_PLAN[style]?style:'balanced';
}

function ensure(p){
if(!p)return null;
var c=p.captaincy;
if(!isObj(c)||c.v!==VERSION)c=p.captaincy={v:VERSION,roles:{},history:[],plan:freshPlan(),saved:null,offered:{},stripped:{},log:[],pending:[],seq:0,at:0};
if(!isObj(c.roles))c.roles={};
for(var k in c.roles){var r=c.roles[k];if(KEYS.indexOf(k)<0|| !isObj(r)||typeof r.team!=='string')delete c.roles[k];else{['m','w','l','d','t','since'].forEach(function(x){r[x]=Math.max(0,Math.round(num(r[x],0)));});if(!Array.isArray(r.last))r.last=[];}}
if(!Array.isArray(c.history))c.history=[];
c.plan=fixPlan(c.plan);
if(c.saved!==null&& !isObj(c.saved))c.saved=null;
if(!isObj(c.offered))c.offered={};
if(!isObj(c.stripped))c.stripped={};

if(!isObj(c.offer)||KEYS.indexOf(c.offer.key)<0||typeof c.offer.team!=='string')delete c.offer;
if(!isObj(c.declined))c.declined={};
if(!isObj(c.with))c.with={};
if(!Array.isArray(c.log))c.log=[];
if(!Array.isArray(c.pending))c.pending=[];
c.seq=Math.max(0,Math.round(num(c.seq,0)));
c.at=Math.max(0,Math.round(num(c.at,0)));
return c;
}


function activeContract(p,slot){
var c=p.contracts&&p.contracts[slot];
return c&&c.from<=p.season&&(c.until===null||c.until===undefined||c.until>=p.season)?c:null;
}

function keyFor(p,ref,format){
var kind=String(ref||'').split(':')[0];
if(kind==='club')return'club';
if(kind==='dom')return'dom';
if(kind==='tpl')return'tpl';
if(kind==='nat')return format==='TEST'?'nat:test':'nat:white';
return null;
}

function sidesNow(p){
var out=[];
if(!p||p.retired)return out;
var dom=activeContract(p,'domestic'),fr=activeContract(p,'franchise');
if(!dom&&p.contracts&&p.contracts.club)out.push({key:'club',team:p.contracts.club.team,level:'club'});
if(dom)out.push({key:'dom',team:dom.team,level:'domestic'});

var gone=function(f){var P=Pro();try{return!!(P&&typeof P.formatRetired==='function'&&P.formatRetired(p,f));}catch(e){return false;}};
if(fr&& !gone('TPL'))out.push({key:'tpl',team:fr.team,level:'franchise'});
if(p.intl&&p.intl.status==='squad'){
if(!(gone('ODI')&&gone('T20I')))out.push({key:'nat:white',team:'nat:'+p.nation,level:'international'});
if(p.intl.caps&&p.intl.caps.Test&& !gone('TEST'))out.push({key:'nat:test',team:'nat:'+p.nation,level:'international'});
}
return out;
}
function teamName(p,ref){try{var i=Pro().teamInfo(ref,p);return i?i.name:ref;}catch(e){return ref;}}
function levelMean(p,key){
var L=PD().LEVELS;
if(key==='nat:white'||key==='nat:test'){try{return Pro().intlThreshold(p)+2;}catch(e){return 74;}}
return key==='club'?L.club.mean:key==='dom'?L.domestic.mean:L.franchise.mean;
}
function matchesAt(p,key){
var lines=p.stats&&p.stats.lines||{},n=0;
var lv=key==='club'?'club':key==='dom'?'domestic':key==='tpl'?'franchise':'international';
for(var k in lines){
var parts=k.split('|');
if(parts[1]!==lv)continue;
if(key==='nat:test'&&parts[0]!=='TEST')continue;
if(key==='nat:white'&&parts[0]==='TEST')continue;
n+=lines[k].m|0;
}
return n;
}


function floorOf(p,key,team){
if(num(p.age,0)<FLOOR_AGE[key])return'age';
if(!FLOOR_YEARS[key])return null;
return num(p.season,1)-joined(p,key,team)>=FLOOR_YEARS[key]?null:'new';
}


function joined(p,key,team){
var c=p.captaincy,w=isObj(c)&&isObj(c.with)?c.with[key+'|'+team]:undefined;
if(typeof w==='number')return w;
var ct=p.contracts?p.contracts[SLOT[key]]:null;
return isObj(ct)&&ct.team===team?Math.min(num(p.season,1),num(ct.since,num(ct.from,p.season))):num(p.season,1);
}


function caseFor(p,key,side){
var c=ensure(p),S=St(),st=S?S.ensure(p)&&p.stories:null,rel=st&&st.rel?st.rel:{lead:10,team:50,selectors:50,morale:55,fans:30};
var ovr=0;
try{ovr=Pro().ovr(p);}catch(e){ovr=50;}
var parts=[],add=function(label,v){v=round1(v);parts.push({label:label,value:v});return v;};
var score=50;
score+=add('ABILITY',clamp((ovr-levelMean(p,key))*0.6,-15,12));
var m=matchesAt(p,key);
var natK=key==='nat:white'||key==='nat:test';
score+=add('EXPERIENCE',Math.min(10,m*0.15)+(p.age>=27?3:0)+(p.age>=30?2:0)-(p.age<21?15:p.age<23?10:p.age<25?4:0)-
(natK?(p.age<25?8:p.age<27?4:0):0));
score+=add('LEADERSHIP',clamp((num(rel.lead,10)-25)*0.4,-8,16));
var pid='rookie';
try{pid=S?S.persona(p).id:'rookie';}catch(e){pid='rookie';}
score+=add('PERSONA',PERSONA[pid]||0);
score+=add('THE DRESSING ROOM',clamp((num(rel.team,50)-50)*0.3,-8,8));
score+=add('THE SELECTORS',clamp((num(rel.selectors,50)-50)*0.3,-8,8));
var rt=null;
try{rt=S&&typeof S.ratings==='function'?S.ratings(p):null;}catch(e){rt=null;}
var ss=rt&&rt.season;
score+=add('RATINGS',ss&&ss.n>=3&&ss.avg!==null?clamp((ss.avg-6.4)*5,-6,8):0);
score+=add('FORM',clamp((num(p.form,50)-50)*0.1,-5,5));
var role=c.roles[key];
if(role&&role.m>=4)score+=add('RESULTS AS CAPTAIN',clamp((role.w-role.l)*1.2,-10,10));
var bar=BAR[key],sideRef=side?side.team:role?role.team:null;
var kb=(KEEP_BAR[key]||bar)-KEEP;

var sp0= !role&&sideRef&&c.stripped?c.stripped[key+'|'+sideRef]:undefined,cool=typeof sp0==='number'&&p.season<sp0+COOL?sp0+COOL:null;
var floor= !role&&sideRef?floorOf(p,key,sideRef):null;
var asked= !role&& !!c.offer&&c.offer.key===key&&c.offer.team===sideRef;
var verdict=role?(score>=kb+6?'SECURE':score>=kb?'UNDER PRESSURE':'ON THE BRINK')
:cool?'NOT YET':m<MIN_GAMES[key]||(floor&& !asked)?'TOO EARLY TO SAY':score>=bar?'IN THE FRAME':score>=bar-8?'ONE TO WATCH':'NOT YET';
return{key:key,label:LABEL[key],team:sideRef,teamName:sideRef?teamName(p,sideRef):'',level:side?side.level:null,cool:cool,floor:floor,floorAge:FLOOR_AGE[key],offer:asked,
score:Math.round(score),bar:bar,keep:(KEEP_BAR[key]||bar)-KEEP,captain: !!role,matches:m,minGames:MIN_GAMES[key],parts:parts,verdict:verdict,
record:role?{m:role.m,w:role.w,l:role.l,d:role.d,t:role.t,since:role.since}:null};
}
function cases(p){return sidesNow(p).map(function(s){return caseFor(p,s.key,s);});}

function moment(p,kind,key,team,text){
var c=ensure(p);
var mo={id:'cap'+(++c.seq),kind:kind,key:key,team:team,teamName:teamName(p,team),season:p.season,text:text,seen:false};
c.pending.push(mo);
while(c.pending.length>LIM.pending)c.pending.shift();
c.log.unshift({season:p.season,match:p.stats.matches,kind:kind,key:key,text:text});
if(c.log.length>LIM.log)c.log.length=LIM.log;
return mo;
}
function endRole(p,key,why){
var c=ensure(p),r=c.roles[key];
if(!r)return;
c.history.unshift({key:key,team:r.team,teamName:teamName(p,r.team),from:r.since,to:p.season,m:r.m,w:r.w,l:r.l,d:r.d,t:r.t,why:why});
if(c.history.length>LIM.history)c.history.length=LIM.history;
delete c.roles[key];
}

function appoint(p,key,team,again){
var c=ensure(p);
c.roles[key]={team:team,since:p.season,m:0,w:0,l:0,d:0,t:0,last:[]};
c.offered[key+'|'+team]=p.season;
if(again)delete c.stripped[key+'|'+team];
delete c.declined[key+'|'+team];
var nm3=teamName(p,team),fmtTag=key==='nat:test'?' (Test)':key==='nat:white'?' (white-ball)':'';
var text=again?fill(pick(RETURN_LINES,p.id+':capback:'+key+':'+p.season),{team:nm3+fmtTag})
:pressLine(p,/^nat:/.test(String(team))&&PD().PRESS_LINES.captain_appointed_nat?'captain_appointed_nat':'captain_appointed',{team:nm3+fmtTag});
var mo=moment(p,'appointed',key,team,text);
if(again)mo.again=true;
news(p,'callup',text,'captain');
tl(p,'captain',(again?'Captain of '+nm3+' again':'Appointed '+nm3+' captain')+fmtTag,team);
feed(p,{kind:'captain',team:nm3,teamRef:team,key:key});
return mo;
}

function closeOffer(c){
var id=c.offer?c.offer.id:null;
delete c.offer;
c.pending.forEach(function(m){if(m.kind==='offer'&&(!id||m.id===id))m.seen=true;});
}
function offer(p){var c=ensure(p);return c&&c.offer?clone(c.offer):null;}

function accept(p,key){
var c=ensure(p),o=c?c.offer:null;
if(!o||o.key!==key)return{error:'none'};
var side=sidesNow(p).filter(function(s){return s.key===key&&s.team===o.team;})[0];
closeOffer(c);
if(!side||c.roles[key])return{error:'none'};
var mo=appoint(p,key,o.team,!!o.again);
mo.seen=true;
return{ok:true,text:mo.text};
}


function decline(p,key){
var c=ensure(p),o=c?c.offer:null;
if(!o||o.key!==key)return{error:'none'};
closeOffer(c);
c.offered[key+'|'+o.team]=p.season;
c.declined[key+'|'+o.team]=p.season;
var nm=teamName(p,o.team)+(key==='nat:test'?' (Test)':key==='nat:white'?' (white-ball)':'');
var text=fill(DECLINE_LINE,{team:nm});
c.log.unshift({season:p.season,match:p.stats.matches,kind:'declined',key:key,text:text});
if(c.log.length>LIM.log)c.log.length=LIM.log;
news(p,'press',text,'captain');
tl(p,'captain','Said no to the '+nm+' captaincy',o.team);
return{ok:true,text:text};
}

function review(p,why){
if(!p|| !p.stats)return[];
var c=ensure(p),out=[],now=sidesNow(p),keyed={},ended={};
now.forEach(function(s){keyed[s.key]=s;});

var withNow={};
now.forEach(function(s){if(FLOOR_YEARS[s.key])withNow[s.key+'|'+s.team]=joined(p,s.key,s.team);});
c.with=withNow;

if(c.offer&&(p.retired|| !keyed[c.offer.key]||keyed[c.offer.key].team!==c.offer.team||(why==='season'&&c.offer.season<p.season)))closeOffer(c);

Object.keys(c.roles).forEach(function(k){
var r=c.roles[k],s=keyed[k];
if(p.retired){endRole(p,k,'retired');return;}
if(!s||s.team!==r.team){
var dropped=(k==='nat:white'||k==='nat:test')&&p.intl&&p.intl.status!=='squad';
var nm=teamName(p,r.team);
endRole(p,k,dropped?'dropped':'moved');
ended[k]=1;
if(dropped)c.stripped[k+'|'+r.team]=p.season;
var t=dropped?'Dropped, and with it the '+nm+' captaincy. The armband was handed back in the car park.':(TC.ProStanding&&TC.ProStanding.released(p,r.team)?nm+' let you go, so they have named a new captain.':'You have moved on from '+nm+'. Somebody else has the armband and the coin.');

if(why==='format'&& !dropped)t='You have stepped back from '+(k==='nat:test'?'Test cricket':k==='tpl'?'the Premier T20 League':'white-ball internationals')+': the '+nm+(k==='nat:test'?' Test':'')+' captaincy goes to someone else. The armband was handed over with a firm handshake.';




var twin=dropped&&out.some(function(x){return x.kind==='dropped'&&x.team===r.team;});
var mv=moment(p,dropped?'dropped':'moved',k,r.team,t);
if(!dropped||twin)mv.seen=true;
out.push(mv);
if(twin)return;
news(p,'dropped',t,'captain');
tl(p,'captain',(dropped?'Lost the ':'Left the ')+nm+' captaincy',r.team);
}
});


var cases={};
now.forEach(function(s){
var cs=cases[s.key]=caseFor(p,s.key,s),r=c.roles[s.key];
if(r){



var lastN=r.last.slice(-LOSE.n),lost=lastN.filter(function(x){return x==='L';}).length,won=lastN.filter(function(x){return x==='W';}).length;

var losing=lastN.length>=LOSE.n&&won<=LOSE.w&&lost>=LOSE.l&&cs.score<cs.bar;



var midSeason=why==='matches';
if(midSeason&&(num(r.m,0)<STICK|| !losing))return;


var under=cs.score<cs.keep;
if(under&& !losing&&why==='season'&&r.warn!==p.season-1&&r.warn!==p.season){r.warn=p.season;return;}
if(!under&&why==='season')delete r.warn;
if(under||losing){
var nm2=teamName(p,s.team);
endRole(p,s.key,'stripped');
var tx=pressLine(p,'captain_stripped',{team:nm2});
out.push(moment(p,'stripped',s.key,s.team,tx));
news(p,'dropped',tx,'captain');
tl(p,'captain','Relieved of the '+nm2+' captaincy',s.team);
feed(p,{kind:'captain_stripped',team:nm2,teamRef:s.team});
c.offered[s.key+'|'+s.team]=p.season;
c.stripped[s.key+'|'+s.team]=p.season;
ended[s.key]=1;
}
}
});
now.forEach(function(s){
var cs=cases[s.key];
if(c.roles[s.key]||ended[s.key])return;
if(c.offer)return;
if(floorOf(p,s.key,s.team))return;


if(out.some(function(x){return!x.seen;}))return;
if(cs.matches<MIN_GAMES[s.key]||cs.score<cs.bar)return;
if(c.offered[s.key+'|'+s.team]===p.season)return;

var sp=c.stripped[s.key+'|'+s.team],again=typeof sp==='number';
if(again&&(p.season<sp+COOL||cs.score<cs.bar+RETURN_GAP))return;

var chance=clamp(0.25+(cs.score-cs.bar)/20,0.25,0.9);
if((hash(p.id+':cap:'+s.key+':'+p.season+':'+p.stats.matches)%1000)/1000>=chance)return;

if(ASK){
var nmO=teamName(p,s.team)+(s.key==='nat:test'?' (Test)':s.key==='nat:white'?' (white-ball)':'');
var mO=moment(p,'offer',s.key,s.team,fill(again?OFFER_AGAIN_LINE:OFFER_LINE,{team:nmO}));
c.offer={key:s.key,team:s.team,season:p.season,match:p.stats.matches,again:again,id:mO.id};
c.offered[s.key+'|'+s.team]=p.season;
out.push(mO);
return;
}
out.push(appoint(p,s.key,s.team,again));
});
c.at=p.stats.matches;
return out;
}
function resign(p,key){
var c=ensure(p),r=c.roles[key];
if(!r)return{error:'none'};
var nm=teamName(p,r.team);
endRole(p,key,'resigned');
c.offered[key+'|'+r.team]=p.season;
var text=pressLine(p,'captain_resigned',{team:nm});
news(p,'press',text,'captain');
tl(p,'captain','Stepped down as '+nm+' captain',r.team);
feed(p,{kind:'captain_resigned',team:nm,teamRef:r.team});
return{ok:true};
}
function pending(p){return ensure(p).pending.filter(function(m){return!m.seen;}).map(clone);}
function markSeen(p,id){var hit=false;ensure(p).pending.forEach(function(m){if(m.id===id&& !m.seen){m.seen=true;hit=true;}});return hit;}


function roleFor(p,fx){
if(!p|| !fx|| !p.captaincy)return null;
var key=keyFor(p,fx.team&&fx.team.ref?fx.team.ref:fx.team,fx.format),r=key?p.captaincy.roles[key]:null;
var team=fx.team&&fx.team.ref?fx.team.ref:fx.team;
return r&&r.team===team?{key:key,role:r}:null;
}
function isCaptainFor(p,fx){return!!roleFor(p,fx);}
function matchConfig(p,fx){
var rf=roleFor(p,fx);
if(!rf)return null;
var pl=ensure(p).plan;

return{side:'A',id:p.id,name:p.name,short:p.short,key:rf.key,plan:clone(pl),prompts:pl.prompts!==false,calls:pl.calls||'key'};
}
function batScore(pl,kind){
var r=pl.ratings||{};
if(kind==='power')return num(r.power,40)*0.6+num(r.timing,40)*0.4;
return num(r.temperament,40)*0.45+num(r.timing,40)*0.35+num(r.vsPace,40)*0.2;
}

function applyOrder(p,fx,team){
var rf=roleFor(p,fx);
if(!rf|| !team|| !Array.isArray(team.players))return null;
var pl=ensure(p).plan,list=team.players,mine= -1,i;
var keeperId=list[team.keeper]?list[team.keeper].id:null;

var manual=fx.order&&fx.order.key===fx.key&&Array.isArray(fx.order.ids)?fx.order.ids:null;
if(manual){
var byId={};
list.forEach(function(x){byId[x.id]=x;});
var next=manual.map(function(id){return byId[id];}).filter(Boolean);
list.forEach(function(x){if(next.indexOf(x)<0)next.push(x);});
if(next.length===list.length)team.players=list=next;
}else if(pl.order.policy!=='auto'&&fx.format!=='TEST'&&list.length>=7){

var top=list.slice(0,7),rest=list.slice(7),kind=pl.order.policy==='aggressive'?'power':'solid';
var bats=top.filter(function(x){return!x.isPlayer;}).sort(function(a,b){return batScore(b,kind)-batScore(a,kind);});
var you=top.filter(function(x){return x.isPlayer;});
var at=top.indexOf(you[0]);
var merged=bats.slice();
if(you.length)merged.splice(Math.min(at,merged.length),0,you[0]);
team.players=list=merged.concat(rest);
}
for(i=0;i<list.length;i++)if(list[i].isPlayer||list[i].id===p.id)mine=i;

if(mine>=0&&pl.order.self>=1&& !manual){
var me=list.splice(mine,1)[0];
list.splice(clamp(pl.order.self-1,0,list.length),0,me);
mine=list.indexOf(me);
}

list.forEach(function(x){if(x.captain)x.captain=false;});
if(mine>=0){list[mine].captain=true;team.captain=mine;}
for(i=0;i<list.length;i++)if(list[i].id===keeperId)team.keeper=i;
return mine>=0?mine+1:null;
}
function setOrder(p,ids){
var fx=p&&p.cur&&p.cur.queue[0];
if(!fx|| !isCaptainFor(p,fx))return{error:'not_captain'};
if(!Array.isArray(ids)||ids.length<2){delete fx.order;return{ok:true,cleared:true};}
fx.order={key:fx.key,ids:ids.map(String)};
return{ok:true};
}
var BOWL_FIRST={T10:0.62,T20:0.62,ODI:0.42,TEST:0.22};

function toss(p,call,choose){
var fx=p&&p.cur&&p.cur.queue[0];
if(!fx|| !isCaptainFor(p,fx))return{error:'not_captain'};
if(fx.toss&&fx.toss.key===fx.key&&fx.toss.coin){

if(fx.toss.won&&(choose==='bat'||choose==='bowl')){fx.toss.choose=choose;fx.toss.battingFirst=choose==='bat'?'A':'B';}
return clone(fx.toss);
}
call=call==='tails'?'tails':'heads';
var coin=hash(fx.key+':coin:'+p.id)%2?'heads':'tails',won=coin===call;
var pl=ensure(p).plan,pref=pl.toss[fx.format==='TEST'?'TEST':fx.format==='ODI'?'ODI':fx.format==='T10'?'T10':'T20'];
var aiBowl=(hash(fx.key+':call')%1000)/1000<(BOWL_FIRST[fx.format]||0.5);
var ch=won?(choose==='bat'||choose==='bowl'?choose:pref!=='auto'?pref:aiBowl?'bowl':'bat'):(aiBowl?'bowl':'bat');
var bf=won?(ch==='bat'?'A':'B'):(ch==='bat'?'B':'A');
fx.toss={key:fx.key,call:call,coin:coin,won:won,choose:ch,winner:won?'A':'B',battingFirst:bf};
return clone(fx.toss);
}

function afterMatch(p,fx,rep){
var c=ensure(p),rf=roleFor(p,fx),out={captain: !!rf,key:rf?rf.key:null,record:null,changes:[]};
if(rf){
var r=rf.role,res=rep&&rep.won?'W':rep&&rep.drawn?'D':rep&&rep.tied?'T':'L';
r.m++;
if(res==='W')r.w++;else if(res==='L')r.l++;else if(res==='D')r.d++;else r.t++;
r.last.push(res);
if(r.last.length>LIM.last)r.last.splice(0,r.last.length-LIM.last);
out.record={m:r.m,w:r.w,l:r.l,d:r.d,t:r.t};

var S=St();
if(S&&p.stories&&p.stories.rel)p.stories.rel.lead=clamp(round1(num(p.stories.rel.lead,10)+(res==='W'?0.6:0.2)),0,100);
if(res==='W'&&(fx.ko==='final'||(rep&&rep.trophy)))tl(p,'captain','Captained '+teamName(p,r.team)+' to the title');
}
if(p.stats.matches-c.at>=REVIEW_EVERY)out.changes=review(p,'matches');
return out;
}


function plan(p){return clone(ensure(p).plan);}
function setPlan(p,path,value){
var c=ensure(p),pl=clone(c.plan),parts=String(path||'').split('.');

if(path==='style'){
if(OPTIONS.style.indexOf(value)<0)return{error:'value'};
styleInto(pl,value);
c.plan=fixPlan(pl);
return{ok:true,plan:clone(c.plan)};
}
if(path==='toss'&&typeof value==='string'){
if(OPTIONS.toss.indexOf(value)<0)return{error:'value'};
for(var f in pl.toss)pl.toss[f]=value;
c.plan=fixPlan(pl);
return{ok:true,plan:clone(c.plan)};
}
var o=pl;
for(var i=0;i<parts.length-1;i++){if(!isObj(o[parts[i]]))return{error:'path'};o=o[parts[i]];}
var last=parts[parts.length-1];
if(!(last in o))return{error:'path'};
o[last]=value;
var fixed=fixPlan(pl),kept=getPath(fixed,parts);

if(JSON.stringify(kept)!==JSON.stringify(value)&& !(Array.isArray(value)&&Array.isArray(kept)&&(kept.length|| !value.length)))return{error:'value'};
c.plan=fixed;
return{ok:true,plan:clone(fixed)};
}
function getPath(o,parts){for(var i=0;i<parts.length;i++){if(!o)return undefined;o=o[parts[i]];}return o;}
function isAuto(pl){
var a=true;
['T20','ODI','TEST','T10'].forEach(function(f){if(pl.toss[f]!=='auto')a=false;});
['pp','middle','death','test'].forEach(function(f){if(pl.field[f]!=='auto')a=false;});
if(pl.field.tweak.length||pl.bowl.newBall.length||pl.bowl.death.length||pl.bowl.spin!=='auto'||pl.bowl.self!=='auto'||pl.bowl.when!=='auto')a=false;
if(pl.order.policy!=='auto'||pl.order.self||pl.declare!=='auto'||pl.review!=='auto'||pl.followOn!=='auto')a=false;
return a;
}

function autoCaptain(p,on){
var c=ensure(p);
if(on){if(!isAuto(c.plan))c.saved=clone(c.plan);var keep=c.plan.calls;c.plan=freshPlan();c.plan.calls=keep;c.plan.prompts=keep!=='none';}
else if(c.saved){c.plan=fixPlan(c.saved);c.saved=null;}
return{ok:true,plan:clone(c.plan),auto:isAuto(c.plan)};
}

function book(p){
var pl=ensure(p).plan,t=null,same=true;
for(var f in pl.toss){if(t===null)t=pl.toss[f];else if(pl.toss[f]!==t)same=false;}
return{style:pl.style||'balanced',toss:same&&t?t:'auto',calls:pl.calls||'key',when:pl.bowl.when||'auto'};
}


function sideOfInn(inn,which){return which==='bat'?inn.battingSide:inn.bowlingSide;}
function fig(e){return U.formatOvers(e.balls|0)+'-'+(e.maidens|0)+'-'+(e.runs|0)+'-'+(e.wickets|0);}
function matchupNote(bw,st){
if(!bw|| !st|| !st.player)return'';
var b=st.player,r=b.ratings||{},hand=b.bat==='L'?'L':'R',style=bw.style||(bw.player&&bw.player.style);

var arm=bw.arm||(bw.player&&bw.player.arm),dir=TC.Sim&&TC.Sim.spinDir?TC.Sim.spinDir(style,arm):(style==='legspin'?1:style==='offspin'? -1:0)*(arm==='L'? -1:1);
if(bw.type==='spin'&&dir*(hand==='L'? -1:1)>0)return'TURNS AWAY FROM '+(b.short||'HIM');
if(bw.type==='spin'&&num(r.vsSpin,50)<num(r.vsPace,50)-6)return(b.short||'HE')+' STRUGGLES AGAINST SPIN';
if(bw.type!=='spin'&&num(r.vsPace,50)<num(r.vsSpin,50)-6)return(b.short||'HE')+' STRUGGLES AGAINST PACE';
if(bw.type!=='spin'&&(st.balls|0)<6)return TC.Pron?TC.Pron.fill('A NEW BATTER: TEST {HIM}',b):'A NEW BATTER: TEST HIM';
return'';
}
function prompt(fm,ctx){
ctx=ctx||{};
var cap=fm&&fm.captain,FM=TC.FullMatch;
if(!cap|| !FM||fm.result)return null;
var inn=FM.currentInnings(fm);
if(!inn)return null;
var mine=cap.side,plan=cap.plan||PLAN,want=ctx.kind||null;

if(ctx.appeal&&(!want||want==='review')){
var ap=ctx.appeal,revSide=ap.reviewer==='fielding'?inn.bowlingSide:inn.battingSide;
if(revSide!==mine|| !ap.canReview)return null;
var conf=ap.ai?num(ap.ai.confidence,0.5):0.5,bar=ap.ai?num(ap.ai.bar,0.55):0.55;
bar+=plan.review==='bold'? -0.1:plan.review==='careful'?0.1:0;
var rec=conf>=bar?'review':'accept';
return{kind:'review',title:'REVIEW?',text:(ap.kind==='lbw'?'LBW':'CAUGHT')+': given '+(ap.onField==='out'?'OUT':'NOT OUT')+'. '+(ap.left|0)+' review'+(ap.left===1?'':'s')+' left. The keeper '+(conf>=0.7?'is sure.':conf>=0.5?'thinks so.':'shrugs.'),
options:[{id:'review',label:'REVIEW',sub:'Confidence '+Math.round(conf*100)+'%',recommended:rec==='review'},
{id:'accept',label:ap.onField==='out'?'WALK':'ACCEPT',sub:'Keep the review',recommended:rec==='accept'}],
auto:rec,apply:{fn:'TC.Match.drsStep',args:['state','ap','{review}']}};
}
var bowling=inn.bowlingSide===mine,test=fm.format==='TEST';

if(bowling&&(!want||want==='bowler')&&inn.balls%6===0&&inn.status==='in_progress'){
var st=TC.Match.striker(inn),prev=inn.lastBowlerIdx,opts=[];
inn.bowlers.forEach(function(e,i){
if(i===prev&&inn.bowlers.length>1)return;
if(!test&&fm.maxOversPerBowler&&e.oversBowled>=(e.quota!==undefined?Math.min(e.quota,fm.maxOversPerBowler):fm.maxOversPerBowler))return;
var note=matchupNote(e,st),tags=[];
if(e.isPlayer)tags.push('YOU');
if(note)tags.push(note);
opts.push({id:i,label:(e.player&&(e.player.short||e.player.name))||e.short||('BOWLER '+(i+1)),sub:fig(e)+' · '+(e.type==='spin'?'SPIN':e.type==='fast'?'PACE':'SEAM'),
tags:tags,recommended:i===inn.bowlerIdx});
});
if(opts.length>1&&(!want?inn.balls>0||inn.inningsNo>0:true)){
return{kind:'bowler',title:'WHO BOWLS THE '+ordinal(Math.floor(inn.balls/6)+1).toUpperCase()+' OVER?',text:'Your call, captain. Your vice-captain would go with '+(opts.filter(function(o){return o.recommended;})[0]||opts[0]).label+'.',
options:opts,auto:inn.bowlerIdx,apply:{fn:'TC.FullMatch.chooseBowler',args:['fm','{id}']}};
}
}

if(bowling&&want==='field'){
var ph=test?'test':(TC.FullMatch.phaseOf?TC.FullMatch.phaseOf(fm,Math.floor(inn.balls/6)):'middle');
var list=test?['test','test_old','attacking','standard','defensive']:['attacking','standard','defensive'];
var cur=fm.capField&&fm.capField.inn===inn.inningsNo?fm.capField.preset:plan.field[ph]&&plan.field[ph]!=='auto'?plan.field[ph]:null;
return{kind:'field',title:'SET THE FIELD',text:'The '+(ph==='pp'?'powerplay':ph==='death'?'death overs':ph==='test'?'session':'middle overs')+'. Where do you want them?',
options:[{id:'auto',label:'AUTO',sub:'Your vice-captain\'s field',recommended: !cur}].concat(list.map(function(k){
return{id:k,label:FIELD_WORD[k],sub:FIELD_SUB[k],recommended:cur===k};
})),auto:'auto',apply:{fn:'TC.FullMatch.setField',args:['fm','{id}']}};
}

if(test&& !bowling&&inn.battingSide===mine&&inn.inningsNo<3&&(want==='declare'||(!want&&inn.balls%6===0))){
var ts=FM.testState?FM.testState(fm,inn):null,lead=ts?ts.lead:0,sug=FM.declareAdvice?FM.declareAdvice(fm):null;
if(want==='declare'||(sug&&sug.ask)){
return{kind:'declare',title:'DECLARE?',text:inn.runs+'/'+inn.wickets+(lead>0?', a lead of '+lead:lead<0?', '+(-lead)+' behind':'')+'. '+(sug?sug.line:''),
options:[{id:'yes',label:'DECLARE',sub:'Bowl at them',recommended: !!(sug&&sug.declare)},{id:'no',label:'BAT ON',sub:'More runs, less time',recommended: !(sug&&sug.declare)}],
auto:sug&&sug.declare?'yes':'no',apply:{fn:'TC.FullMatch.declare',args:['fm']}};
}
}

if(test&&(!want||want==='followon')&&FM.followOnChoice){
var fo=FM.followOnChoice(fm);
if(fo&&fo.side===mine){
return{kind:'followon',title:'ENFORCE THE FOLLOW-ON?',text:'A lead of '+fo.lead+'. '+fo.line,
options:[{id:'enforce',label:'ENFORCE',sub:'Make them bat again',recommended:fo.enforce},{id:'bat',label:'BAT AGAIN',sub:'Rest the bowlers',recommended: !fo.enforce}],
auto:fo.enforce?'enforce':'bat',apply:{fn:'TC.FullMatch.setFollowOn',args:['fm','{id === enforce}']}};
}
}
return null;
}

var FIELD_WORD={attacking:'SLIPS IN',standard:'STANDARD',defensive:'ON THE ROPE',test:'SLIP CORDON',test_old:'OLD BALL'};
var FIELD_SUB={attacking:'Slips, gully, the ring up',standard:'A slip, a sweeper each side',defensive:'Five on the rope',test:'Two slips, a gully, catchers',test_old:'A slip, a gully, a man out'};
function ordinal(n){var s=['th','st','nd','rd'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0]);}


function FMx(){return TC.FullMatch;}
function fmtKey(f){return f==='TEST'?'TEST':f==='ODI'?'ODI':f==='T10'?'T10':'T20';}
function otherSide(s){return s==='A'?'B':'A';}
function seedPick(list,fm,salt){return list[hash(String((fm&&fm.seed)||0)+':'+salt)%list.length];}








var READ={green:1.8,flat: -0.5,dry: -1.0,cracked: -1.4,testDry: -1.0,swing:{overcast:1.4,damp:1.4,humid:0.6,cloudy:0.3},sunny: -0.1,
hot: -0.8,dew:2.4,dusk:1.0,test: -1.0,odi:0.2,short:0.45,k:1.4,strong:1.6};
var READ_LINES={
greenCloud:['Green and cloudy. Bowl.','Grass on it, cloud over it. Bowl.','Green underneath, grey on top. Bowl.'],
green:['Grass on it. Bowl.','Green as a snooker table. Bowl first.'],
cloud:['Heavy cloud. It will swing. Bowl.','Grey skies, a new ball. Bowl.'],
humid:['Humid. The ball will talk. Bowl.'],
dew:['Dew later. Chase under the lights.','It gets wet later. Bowl, then chase.'],
cracked:['Cracks like a dropped plate. Bat first.','Cracked already. Bat, and let it break up for them.'],
dry:['Dry. It will turn later. Bat.','Dusty. Bat first, bowl last.'],
baking:['Flat and baking. Bat. Let the bowlers suffer later.','Flat and baking. Bat. Then put your feet up.','Hot and flat. Bat, and make them field in it.'],
flatBat:['Nothing in it. Bat, and make them chase.','A road. Bat first and pile it on.'],
flatBowl:['Nothing in it. Chase: you will know the target.','Nothing in it. Bowl, and see what they set.'],
testBowl:['Nothing in it. Bowl, and see what the morning does.']
};





var READ_PROF={seam:[0.5,1.6],moist:[0.3,1.4],turn:[0.5,1.6],pink: -0.7};

function tossScore(c,fmt){
c=c||{};fmt=fmtKey(fmt);
var test=fmt==='TEST',pk=c.pitch&&c.pitch.kind,sky=c.sky||'sunny',s=0;
if(pk==='green')s+=READ.green;
else if(pk==='flat')s+=READ.flat;
else if(pk==='cracked')s+=READ.cracked+(test?READ.testDry:0);
else if(pk==='dry')s+=READ.dry+(test?READ.testDry:0);
s+=READ.swing[sky]||0;
if(sky==='hot')s+=READ.hot;
else if(sky==='sunny')s+=READ.sunny;
var dw=num(c.dew,0),dew= !test&&((c.time==='night'&&dw>=0.5)||(c.time==='dusk'&&dw>=0.5));
if(dew)s+=c.time==='night'?READ.dew:READ.dusk;
s+=test?READ.test:fmt==='ODI'?READ.odi:READ.short;
var pr=c.prof,R=READ_PROF;
if(pr&&typeof pr==='object'){
s+=R.seam[1]*(num(pr.seam,R.seam[0])-R.seam[0]);
if(sky==='overcast'||sky==='damp'||sky==='cloudy')s+=R.moist[1]*Math.max(0,num(pr.moist,0)-R.moist[0]);
if(test)s-=R.turn[1]*Math.max(0,(num(pr.spin,0.5)+num(pr.wear,0.4))/2-R.turn[0]);
if(test&&c.ball&&c.ball.kind==='pink')s+=R.pink;
}
return s;
}

function tossP(s){return 1/(1+Math.exp(-READ.k*s));}
function tossRead(fm,lean){
var c=(fm&&fm.conditions)||{},fmt=fmtKey(fm&&fm.format),test=fmt==='TEST';
var pk=c.pitch&&c.pitch.kind,sky=c.sky||'sunny',s=tossScore(c,fmt);
var dw=num(c.dew,0),dew= !test&&((c.time==='night'&&dw>=0.5)||(c.time==='dusk'&&dw>=0.5));
var pBowl=tossP(s),u=(hash(String((fm&&fm.seed)||0)+':tossRead')%10000)/10000;
var strong=Math.abs(s)>=READ.strong,call=strong?(s>0?'bowl':'bat'):u<pBowl?'bowl':'bat';
void lean;
var swingSky=sky==='overcast'||sky==='damp'||sky==='cloudy';
var key=call==='bowl'
?(pk==='green'&&swingSky?'greenCloud':pk==='green'?'green':dew?'dew':sky==='overcast'||sky==='damp'?'cloud':sky==='humid'?'humid':test?'testBowl':'flatBowl')
:(pk==='cracked'?'cracked':pk==='dry'?'dry':sky==='hot'||sky==='sunny'?(strong||test?'baking':'flatBat'):'flatBat');

if(call==='bat'&& /^(greenCloud|green|cloud|humid|dew|testBowl|flatBowl)$/.test(key))key='flatBat';
return{call:call,strong:strong,score:round1(s),line:seedPick(READ_LINES[key],fm,'read:'+key)};
}



function tossBook(fm){
var cap=fm&&fm.captain,FM=FMx();
if(!cap|| !FM||typeof FM.setToss!=='function'|| !fm.toss||fm.toss.call||fm.result||num(fm.balls,0)>0||num(fm.current,0)!==0)return null;
if(fm.toss.winner!==cap.side)return{won:false};
var pref=cap.plan&&cap.plan.toss?cap.plan.toss[fmtKey(fm.format)]:'auto';
var want=pref==='bat'||pref==='bowl'?pref:tossRead(fm,fm.toss.decision).call,changed=false;
if(want!==fm.toss.decision){try{changed= !!FM.setToss(fm,{winner:cap.side,choice:want});}catch(e){changed=false;}}
return{won:true,choice:fm.toss.decision,changed:changed};
}


function tossMade(p,t){
var fx=p&&p.cur&&p.cur.queue&&p.cur.queue[0];
if(!fx|| !t|| !isCaptainFor(p,fx))return null;
var call=t.call==='tails'?'tails':'heads',won= !!t.won;
fx.toss={key:fx.key,call:call,coin:t.coin==='tails'||t.coin==='heads'?t.coin:(won?call:call==='heads'?'tails':'heads'),
won:won,choose:t.choose==='bat'?'bat':'bowl',winner:won?'A':'B',battingFirst:t.battingFirst==='B'?'B':'A'};
return clone(fx.toss);
}




var KEY={coolWhite:3,coolTest:10,hitPower:6};
function nameOf(e){var pl=e&&(e.player||e);return String((pl&&(pl.short||pl.name))||'').toUpperCase();}
function quotaLeft(fm,e){
if(fm.format==='TEST')return true;
var cap=Math.min(num(e.quota,fm.maxOversPerBowler||99),fm.maxOversPerBowler||99);
return(e.oversBowled|0)<cap;
}
function phaseNow(fm,inn){
var FM=FMx(),o=Math.floor(inn.balls/6);
if(fm.format==='TEST'){var ts=inn.test||(FM.testState?FM.testState(fm,inn):null);return ts&&ts.ballOvers<12?'pp':'middle';}
return FM.phaseOf?FM.phaseOf(fm,o):'middle';
}

function realMatchup(e,st){var n=matchupNote(e,st);return!!n&& !/^A NEW BATTER/.test(n);}

function bowlWord(fm,inn,e,st,phase,isPick){
var o=Math.floor(inn.balls/6),test=fm.format==='TEST';
var last=e.lastOver===o?num(e.prevLast,-9):num(e.lastOver,-9);
if(e.isPlayer&& !isPick)return'YOU';
if(!test&&phase==='death'&&e.alloc&&e.alloc.death>0)return'DEATH';
if(phase==='pp'&&e.type!=='spin'&&last<0)return'NEW BALL';
if(realMatchup(e,st))return'MATCHUP';
if(isPick&&num(e.spell,1)>1)return'RHYTHM';
if(last<0||o-last>=4)return'FRESH';
if(!test&&phase==='death'&&num(e.deathSkill,0)>=0.6)return'DEATH';
return e.type==='spin'?'SPIN':'PACE';
}


function bowlerCall(fm){
var FM=FMx(),inn=FM&&fm?FM.currentInnings(fm):null,cap=fm&&fm.captain;
if(!inn|| !cap||fm.result||inn.status!=='in_progress'||inn.bowlingSide!==cap.side||inn.balls%6!==0||(inn.thisOver&&inn.thisOver.length))return null;
var pickI=inn.bowlerIdx,pick=inn.bowlers[pickI],prev=inn.lastBowlerIdx;
if(!pick)return null;
var st=TC.Match.striker(inn),phase=phaseNow(fm,inn),o=Math.floor(inn.balls/6);

var sur=function(n){var w=String(n||'').trim().split(/\s+/);return w[w.length-1].toUpperCase();},seen={};
inn.bowlers.forEach(function(e){var k=sur(nameOf(e));seen[k]=(seen[k]||0)+1;});
var label=function(e){
var n=nameOf(e),pl=e&&(e.player||e),full=String((pl&&pl.name)||'').trim().split(/\s+/);
if(seen[sur(n)]>1&&n.indexOf(' ')<0&&full.length>1&&full[0])n=full[0].charAt(0).toUpperCase()+' '+n;
return n;
};
var row=function(e,i,isPick){return{idx:i,name:e.isPlayer?'YOU':label(e),fig:(e.balls|0)>0?fig(e):'YET TO BOWL',word:bowlWord(fm,inn,e,st,phase,isPick),you: !!e.isPlayer,type:e.type};};
var cands=[];
inn.bowlers.forEach(function(e,i){
if(i===pickI||(i===prev&&inn.bowlers.length>1)|| !quotaLeft(fm,e))return;
var last=num(e.lastOver,-9),s=num(e.skill,0.5)*3+(realMatchup(e,st)?1:0)+(o-last>=4?0.4:0)+(e.isPlayer?0.3:0);
if(phase==='death')s+=num(e.deathSkill,0)*2+(e.alloc&&e.alloc.death>(e.used?e.used.death:0)?0.8:0);
if(phase==='pp')s+=num(e.newBall,0)*1.5;
if(e.balls>=12&&fm.format!=='TEST')s-=Math.max(0,e.runs*6/e.balls-9)*0.15;
cands.push({e:e,i:i,s:s});
});
cands.sort(function(a,b){return b.s-a.s||a.i-b.i;});
var alts=cands.slice(0,3).map(function(c){return row(c.e,c.i,false);});
return{change:num(pick.spell,1)<=1,over:o+1,phase:phase,pick:row(pick,pickI,true),alts:alts};
}



function callWanted(fm,kind,level,memo){
if(level==='none'|| !fm|| !fm.captain)return false;
memo=memo||{};
var all=level==='all',FM=FMx(),inn=FM?FM.currentInnings(fm):null;
if(!inn)return false;
if(kind==='bowler'){
var bc=bowlerCall(fm);
if(!bc|| !bc.alts.length)return false;
if(all)return true;
if(!bc.change)return false;


var o=bc.over-1,test=fm.format==='TEST';
var phaseStart= !test&&o>0&&FM.phaseOf&&FM.phaseOf(fm,o-1)!==bc.phase;
return phaseStart||memo.bowlerAt===undefined||o-memo.bowlerAt>=(test?KEY.coolTest:KEY.coolWhite);
}
if(kind==='followon')return!!(FM.followOnChoice&&FM.followOnChoice(fm));
if(kind==='declare'){
var adv=FM.declareAdvice?FM.declareAdvice(fm):null,ts=inn.test||{};
if(!adv|| !adv.ask)return false;
var at=inn.inningsNo+':'+ts.day+':'+ts.session;
if(adv.declare)return memo.declare!==at;
return all&&(memo.declareOv===undefined||inn.balls-memo.declareOv>=30);
}
if(kind==='nightwatch'){
var t2=inn.test;
if(fm.format!=='TEST'|| !t2||t2.dayOversLeft>3||memo.nightwatch===t2.day)return false;
return!!nextInCall(fm,'nightwatch');
}
if(kind==='hitter'){
if(fm.format==='TEST'||phaseNow(fm,inn)!=='death')return false;
return!!nextInCall(fm,'hitter');
}
if(kind==='next')return all&& !!nextInCall(fm,'next');
return false;
}

function declareCall(fm){
var FM=FMx(),inn=FM?FM.currentInnings(fm):null,adv=FM&&FM.declareAdvice?FM.declareAdvice(fm):null;
if(!inn|| !adv)return null;
var ts=inn.test||(FM.testState?FM.testState(fm,inn):null)||{},lead=num(ts.lead,0);
var facts=inn.inningsNo===0?inn.runs+'/'+inn.wickets+' · DAY '+(ts.day||1)
:(lead>=0?'LEAD '+lead:'TRAIL '+(-lead))+' · '+adv.oversLeft+(adv.oversLeft===1?' OVER LEFT':' OVERS LEFT');
var line=adv.declare?seedPick(['Enough. Declare and bowl at them.','That will do. Wave them in.','Plenty. Time to bowl them out.'],fm,'dec:'+inn.balls)
:seedPick(['Bat on. '+adv.want+(inn.inningsNo===0?' is the number.':' ahead is the number.'),'Not yet. More runs, less time for them.'],fm,'dec:'+inn.balls);
return{facts:facts,line:line,rec:adv.declare?'yes':'no',score:inn.runs+'/'+inn.wickets};
}

function followOnCall(fm){
var FM=FMx(),fo=FM&&FM.followOnChoice?FM.followOnChoice(fm):null;
if(!fo|| !fm.captain||fo.side!==fm.captain.side)return null;
var days=fm.test?Math.max(0,fm.test.days-fm.test.day+1):0;
var short=fo.oversLeft<0.45*(fm.days||5)*90;
var line=fo.enforce?(short?'Time is short. Make them bat again.':fo.lead>=330?'A huge lead. Enforce it while they are wobbling.':'Enforce it. The bowlers can rest when it is won.')
:'The bowlers are exhausted. Bat again and set them a mountain.';
return{facts:'LEAD '+fo.lead+' · '+fo.oversLeft+(fo.oversLeft===1?' OVER LEFT':' OVERS LEFT')+(days?' · DAY '+fm.test.day:''),line:line,rec:fo.enforce?'enforce':'bat',lead:fo.lead};
}
function batPower(pl){var r=(pl&&pl.ratings)||{};return num(r.power,40)*0.65+num(r.timing,40)*0.35;}
function batTech(pl){var r=(pl&&pl.ratings)||{};return num(r.temperament,40)*0.5+num(r.timing,40)*0.3+num(r.vsPace,40)*0.2;}



function nextInCall(fm,mode){
var FM=FMx(),inn=FM?FM.currentInnings(fm):null,cap=fm&&fm.captain;
if(!inn|| !cap||inn.battingSide!==cap.side||inn.status!=='in_progress'||fm.result)return null;
var next=inn.nextBatIdx,list=[];
if(!(next>=0)||next>=inn.batters.length)return null;
for(var i=next;i<inn.batters.length;i++){
var b=inn.batters[i];
if(!b||b.out||b.balls>0||i===inn.strikerIdx||i===inn.nonStrikerIdx)continue;
list.push({i:i,b:b,pl:b.player||{}});
}
if(list.length<2)return null;
var row=function(x,sub){return{idx:x.i,name:x.pl.isPlayer?'YOU':nameOf(x.b),sub:sub,you: !!x.pl.isPlayer};};
var first=list[0];
if(mode==='hitter'){
var pw=function(x){return num(x.pl.ratings&&x.pl.ratings.power,40);};
var big=list.slice().sort(function(a,c){return pw(c)-pw(a)||a.i-c.i;})[0];
if(big===first||pw(big)<pw(first)+KEY.hitPower)return null;
var bl=TC.Match.ballsLeft?TC.Match.ballsLeft(inn):null,need=inn.target!==null&&inn.target!==undefined?Math.max(0,inn.target-inn.runs):null;
return{mode:mode,pick:row(first,'NEXT IN'),alts:[row(big,'HITTER')],facts:need!==null?'NEED '+need+' OFF '+bl:bl+(bl===1?' BALL LEFT':' BALLS LEFT'),
line:seedPick(['Send the big hitter up?','Time for some violence?','Promote the slogger?'],fm,'hit:'+inn.balls)};
}
if(mode==='nightwatch'){
if(batTech(first.pl)<52|| /pace|spin/.test(first.pl.role||'')&& !/allrounder/.test(first.pl.role||''))return null;
var nw=list.slice(1).filter(function(x){return/^(pace|spin)$/.test(x.pl.role||'');})
.sort(function(a,c){return batTech(c.pl)-batTech(a.pl)||a.i-c.i;})[0];
if(!nw)return null;
var ts=inn.test||{};
return{mode:mode,pick:row(first,'NEXT IN'),alts:[row(nw,'NIGHTWATCHMAN')],facts:(ts.dayOversLeft||0)+(ts.dayOversLeft===1?' OVER TO STUMPS':' OVERS TO STUMPS'),
line:'A nightwatchman keeps '+nameOf(first.b)+' for the morning.'};
}
var hitter=list.slice(1).sort(function(a,c){return batPower(c.pl)-batPower(a.pl)||a.i-c.i;})[0];
var you=list.filter(function(x){return x.pl.isPlayer&&x!==first;})[0];
var alts=[];
if(you)alts.push(row(you,'YOU'));
if(hitter&&hitter!==you)alts.push(row(hitter,'HITTER'));
return alts.length?{mode:'next',pick:row(first,'NEXT IN'),alts:alts.slice(0,2),facts:inn.runs+'/'+inn.wickets,line:'Next in, captain?'}:null;
}


var SPOT_IDS=['slip','slip2','gully','shortLeg','point','cover','midOff','midOn','midwicket','squareLeg','thirdMan','fineLeg',
'deepPoint','deepCover','longOff','longOn','deepMidwicket','deepSquareLeg'];
function posLabel(id){
var P=TC.Fielding&&TC.Fielding.POSITIONS;
try{if(P&&P[id])return String(P[id]().label).toUpperCase();}catch(e){}
return String(id).replace(/Up$/,'').replace(/([A-Z])/g,' $1').toUpperCase();
}
function ringOut(f){return TC.Util.outsideRing(f.x,f.z);}



function fieldModel(fm,opts){
opts=opts||{};
var FM=FMx(),Sm=TC.Sim,inn=FM&&fm?FM.currentInnings(fm):null,cap=fm&&fm.captain;
if(!inn|| !cap|| !Sm||typeof Sm.fieldFor!=='function'||inn.bowlingSide!==cap.side)return null;
if(!cap.plan)cap.plan=clone(PLAN);
if(!cap.plan.field)cap.plan.field=clone(PLAN.field);
var plan=cap.plan,tw=Array.isArray(plan.field.tweak)?plan.field.tweak.slice(0,2):[];
var bw=TC.Match.currentBowler(inn),type=opts.type||(bw?bw.type:'medium');
var with2=function(list){var keep=plan.field.tweak;plan.field.tweak=list;try{return Sm.fieldFor(fm,type,inn);}finally{plan.field.tweak=keep;}};
var now=with2(tw),ids=now.map(function(f){return f.id;});
var sig=function(f){return f.id+'@'+Math.round(f.x*10)+','+Math.round(f.z*10);};
var nowSig=now.map(sig);
var sit=TC.Match.situation(inn),pp=sit&&sit.powerplay?sit.powerplay:null;
var fielders=now.map(function(f,i){
return{i:i,id:f.id,label:f.label?String(f.label).toUpperCase():posLabel(f.id),x:f.x,z:f.z,out:ringOut(f),moved: !!f.tweak,up: !!f.up,spots:[]};
});

var moves=[];
tw.forEach(function(t){
if(ids.indexOf(t)<0)return;
var before=with2(tw.filter(function(x){return x!==t;}));
var gone=before.filter(function(f){return nowSig.indexOf(sig(f))<0&&f.id!==t;})[0];
var m={to:t,toLabel:posLabel(t),from:gone?gone.id:null,fromLabel:gone?(gone.label?String(gone.label).toUpperCase():posLabel(gone.id)):null,
fx:gone?gone.x:null,fz:gone?gone.z:null};
moves.push(m);
fielders.forEach(function(fd){if(fd.id===t){fd.from=m.from;fd.fromLabel=m.fromLabel;fd.fx=m.fx;fd.fz=m.fz;}});
});

if(tw.length<2){
SPOT_IDS.forEach(function(s){
if(ids.indexOf(s)>=0||ids.indexOf(s+'Up')>=0)return;
var f2=null;
try{f2=with2(tw.concat([s]));}catch(e){f2=null;}
if(!f2|| !f2.some(function(f){return f.id===s;}))return;
var f2Sig=f2.map(sig);
var gone=now.filter(function(f){return f2Sig.indexOf(sig(f))<0;});
var mover=gone.filter(function(f){return!f.up;})[0]||gone[0];
if(!mover)return;
var spot=f2.filter(function(f){return f.id===s;})[0],P=TC.Fielding.POSITIONS[s]?TC.Fielding.POSITIONS[s]():spot;

var extra=gone.length>1||f2.some(function(f){return(f.up||f.moved==='leg_rule')&&nowSig.indexOf(sig(f))<0&&f.id!==s;});
var leg=f2.some(function(f){return f.moved==='leg_rule'&&nowSig.indexOf(sig(f))<0;});
var fd=fielders.filter(function(x){return x.id===mover.id;})[0];
if(!fd)return;
fd.spots.push({id:s,label:posLabel(s),x:P.x,z:P.z,ok: !extra,out:ringOut(P),
why:extra?(leg?'NO MORE THAN TWO BEHIND SQUARE ON THE LEG SIDE':'POWERPLAY: ONLY '+(pp?pp.maxOut:2)+' OUTSIDE THE RING'):null});
});
}
var hand=handOn(fm,inn),Fi=TC.Fielding;
var cur=fm.capField&&fm.capField.inn===inn.inningsNo?fm.capField.preset:null;
var st=TC.Match.striker(inn),bat=st&&st.player&&st.player.bat==='L'?'L':'R';
if(hand)fielders.forEach(function(fd){fd.spots=[];});
return{format:fm.format,inn:inn.inningsNo,preset:now.preset||null,picked:cur,auto: !cur&& !tw.length&& !hand,hand:hand,

name:hand?'YOUR OWN':Fi&&Fi.nameOf?Fi.nameOf(now.preset||cur,type):'',
fielders:fielders,moves:hand?[]:moves,tweak:tw,canMove:tw.length<2&& !hand,bat:bat,type:type,
maxOut:pp?pp.maxOut:null,ppLabel:pp&&pp.label?String(pp.label).toUpperCase():null,outNow:fielders.filter(function(f){return f.out;}).length,
striker:TC.Config&&TC.Config.POS?{x:TC.Config.POS.STRIKER.x,z:TC.Config.POS.STRIKER.z}:{x:0,z:10}};
}


function fieldApply(fm,o){
var FM=FMx(),cap=fm&&fm.captain;
if(!cap|| !FM|| !o)return{error:'none'};
if(o.preset!==undefined||Array.isArray(o.tweak))handOff(fm);
if(o.preset!==undefined){try{FM.setField(fm,o.preset||null);}catch(e){return{error:'preset'};}}
if(Array.isArray(o.tweak)){
if(!cap.plan)cap.plan=clone(PLAN);
if(!cap.plan.field)cap.plan.field=clone(PLAN.field);
var P=TC.Fielding&&TC.Fielding.POSITIONS;
cap.plan.field.tweak=o.tweak.filter(function(x,i,a){return typeof x==='string'&&(!P||P[x])&&a.indexOf(x)===i;}).slice(0,2);
}
return{ok:true};
}


function handOn(fm,inn){
var H=fm&&fm.handField;
return!!(H&&inn&&H.cap&&H.inn===inn.inningsNo&&H.side===inn.bowlingSide);
}
function handOff(fm){if(fm&&fm.handField&&fm.handField.cap)fm.handField=null;}


function handApply(fm,field){
var FM=FMx(),cap=fm&&fm.captain,inn=FM&&fm?FM.currentInnings(fm):null,MF=TC.ManagerFields;
if(!cap|| !inn||inn.bowlingSide!==cap.side|| !Array.isArray(field)||field.length!==9)return{error:'none'};
var f=[];
for(var i=0;i<9;i++){
var q=field[i],x=q? +q.x:NaN,z=q? +q.z:NaN;
if(!isFinite(x)|| !isFinite(z)||(MF&& !MF.isLegal(x,z)))return{error:'spot'};
f.push({id:'fielder',label:'Fielder',x:Math.round(x*100)/100,z:Math.round(z*100)/100});
}
if(MF){var nm=MF.named(f);for(var k=0;k<9;k++){f[k].id=nm[k].id;f[k].label=nm[k].label;}}
fm.handField={inn:inn.inningsNo,side:inn.bowlingSide,id:'cap',cap:true,f:f};
return{ok:true};
}



function record(p){
var c=p&&p.captaincy,out={m:0,w:0,l:0,d:0,t:0,sides:0};
if(!c)return out;
var add=function(r){['m','w','l','d','t'].forEach(function(k){out[k]+=Math.max(0,r[k]|0);});};
for(var k in c.roles)if(isObj(c.roles[k])){add(c.roles[k]);out.sides++;}
(c.history||[]).forEach(function(h){if(isObj(h)){add(h);out.sides++;}});
return out;
}



function pressFor(p,fm,rep){
var cap=fm&&fm.captain;
if(!cap|| !rep|| !fm.toss|| !fm.innings)return null;
var big=fm.level==='international'||fm.knockout||rep.trophy||fm.format==='TEST';
if(!big)return null;
var won= !!rep.won,drawn= !!(rep.drawn||rep.tied),mine=cap.side,i0=fm.innings[0],salt=(fm.eventKey||'')+':press';
var dec=fm.innings.filter(function(inn){return inn&&inn.declared&&inn.battingSide===mine;})[0];
if(dec)return{w:6,k:won?'dec_won':drawn?'dec_drawn':'dec_lost',q:seedPick(won?['The declaration came off. Planned all along?','You declared and it worked. Did you sleep on it?']
:drawn?['You declared and ran out of time. Too cautious, or too greedy?']:['You declared and lost. Would you do it again?'],fm,salt)};
if(fm.test&&fm.test.followOn&&i0&&i0.battingSide===mine){
return{w:6,k:won?'fo_won':'fo_lost',q:seedPick(won?['You enforced the follow-on. Was that ever in doubt?']:['You enforced the follow-on and it did not come off. Regrets?'],fm,salt)};
}
if(fm.toss.winner===mine){
var bowlFirst=fm.toss.decision==='bowl',opp=fm.innings.filter(function(inn){return inn&&inn.battingSide!==mine;})[0];
var their=opp?opp.runs:null;
var q=bowlFirst?(won?['You put them in and it worked. Read the pitch, or a lucky guess?','Bowl first, win the match. Simple game?']
:['You won the toss and bowled. They made '+their+'. Talk us through that.','You put them in. Would you do it again?'])
:(won?['You won the toss and batted. Old-fashioned?','Bat first, win. Is it that simple?']
:['You chose to bat and it went wrong. Would you do it again?']);
return{w:5,k:(bowlFirst?'bowl_':'bat_')+(won?'won':'lost'),q:seedPick(q,fm,salt)};
}
return null;
}

TC.ProCaptain={
VERSION:VERSION,KEYS:KEYS,LABEL:LABEL,BAR:BAR,OPTIONS:OPTIONS,PLAN:PLAN,FIELD_WORD:FIELD_WORD,FIELD_SUB:FIELD_SUB,
ensure:ensure,keyFor:keyFor,sidesNow:sidesNow,caseFor:caseFor,cases:cases,review:review,resign:resign,
asks:asks,offer:offer,accept:accept,decline:decline,FLOOR_AGE:FLOOR_AGE,FLOOR_YEARS:FLOOR_YEARS,
pending:pending,markSeen:markSeen,isCaptainFor:isCaptainFor,matchConfig:matchConfig,applyOrder:applyOrder,
setOrder:setOrder,toss:toss,afterMatch:afterMatch,plan:plan,setPlan:setPlan,autoCaptain:autoCaptain,isAuto:isAuto,
prompt:prompt,matchupNote:matchupNote,

STYLE_PLAN:STYLE_PLAN,book:book,tossRead:tossRead,tossScore:tossScore,tossP:tossP,tossBook:tossBook,tossMade:tossMade,
bowlerCall:bowlerCall,callWanted:callWanted,declareCall:declareCall,followOnCall:followOnCall,nextInCall:nextInCall,
fieldModel:fieldModel,fieldApply:fieldApply,handApply:handApply,handOn:handOn,record:record,pressFor:pressFor
};
})(typeof window!=='undefined'?window:globalThis);
