






































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var VERSION=1;
var LIM={keep:40,log:80};
var KINDS=['hundred','fivefor','potm','wc','farewell'];

var TRIBUTES=[{id:'9994',value:99.94,min:20,what:'TEST BATTING AVERAGE',fmt:'TEST'}];


var UNREACHABLE=[
{id:'18426',record:18426,what:'ODI runs',best:2921,why:'about 45 ODIs in a 22-season career'},
{id:'34357',record:34357,what:'international runs',best:9618,why:'about 200 internationals, most of them T20Is'},
{id:'100x100',record:100,what:'international hundreds',best:25,why:'the same calendar: a quarter of the way'},
{id:'534',record:534,what:'ODI wickets',best:125,why:'about 50 ODIs'},
{id:'1347',record:1347,what:'international wickets',best:799,why:'a spinner\'s whole career, two-thirds of the way'}
];


function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function str(v){return v===null||v===undefined?'':String(v);}
function upper(s){return str(s).toUpperCase();}
function hash(s){
var U=TC.Util;
if(U&&typeof U.hashString==='function')return U.hashString(String(s))>>>0;
s=String(s);
var h=2166136261;
for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}
return h>>>0;
}
function pick(list,seed){return list[hash(seed)%list.length];}
function fill(t,v){
var out=String(t).replace(/\{(\w+)\}/g,function(m,k){return v[k]!==undefined&&v[k]!==null?String(v[k]):m;});
return TC.Pron&&out.indexOf('{')>=0?TC.Pron.fill(out,null,{own:v&&v.$own||null}):out;
}
function Pro(){return TC.Pro||null;}
function Cal(){return TC.ProCal||null;}
function PD(){return TC.ProData||null;}
function proper(s){s=str(s);return/[a-z]/.test(s)?s:s.toLowerCase().replace(/(^|[\s'-])\S/g,function(x){return x.toUpperCase();});}
function firstName(p){var n=str(p&&p.name).trim();return n.split(/\s+/)[0]||n;}
function shortOf(p){return proper((p&&(p.short||p.name))||'He');}
function news(p,kind,text,extra){
var P=Pro(),n=P&&typeof P.addNews==='function'?P.addNews(p,kind,text,extra&&extra.tag?extra.tag:'care'):null;
if(!n&&p&&Array.isArray(p.news)){
n={id:'n'+(p.seq=num(p.seq,0)+1),season:p.season,match:p.stats?p.stats.matches:0,kind:kind,tag:'care',text:text,read:false};
p.news.unshift(n);
}
if(n&&extra)for(var k in extra)if(k!=='tag'&&extra[k]!==undefined)n[k]=extra[k];
return n;
}
function feed(p,ev){
var F=TC.ProFeed;
if(!F||typeof F.onEvent!=='function')return null;
try{return F.onEvent(p,ev);}catch(e){return null;}
}
function timeline(p,kind,text,extra){
if(!p|| !Array.isArray(p.timeline))return null;
var e={season:p.season,age:p.age,match:p.stats?p.stats.matches:0,kind:kind,text:text};
if(extra)for(var k in extra)e[k]=extra[k];
p.timeline.push(e);
return e;
}


function fresh(){
return{v:VERSION,seen:{},keep:[],f:{},log:[],bday:0,sp:{w:0,s:0,last:0,boo:{},ump:0},trib:{},coach:0};
}
function ensure(p){
if(!p||typeof p!=='object')return null;
var c=p.care,f=fresh();
if(!isObj(c)||c.v!==VERSION){p.care=f;return f;}
['seen','f','trib'].forEach(function(k){if(!isObj(c[k]))c[k]={};});
['keep','log'].forEach(function(k){if(!Array.isArray(c[k]))c[k]=[];});
c.keep=c.keep.filter(function(x){return isObj(x)&&typeof x.id==='string';});
c.log=c.log.filter(function(x){return isObj(x)&&num(x.m,0)>0;});
if(!isObj(c.sp))c.sp=f.sp;
['w','s','last','ump'].forEach(function(k){c.sp[k]=Math.max(0,num(c.sp[k],0)|0);});
if(!isObj(c.sp.boo))c.sp.boo={};
c.bday=num(c.bday,0)|0;c.coach=num(c.coach,0)|0;
return c;
}
function seen(p,kind){var c=p&&isObj(p.care)?p.care:null;return!!(c&&isObj(c.seen)&&c.seen[kind]);}
function markSeen(p,kind){
var c=ensure(p);
if(!c||KINDS.indexOf(kind)<0)return false;
if(!c.seen[kind])c.seen[kind]=Math.max(1,num(p.season,1));
return true;
}


var DIM=[31,28,31,30,31,30,31,31,30,31,30,31];
var MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];

function playedWeek(p,key){
var pl=p&&p.cur&&Array.isArray(p.cur.played)?p.cur.played:[];
for(var i=pl.length-1;i>=0;i--)if(pl[i]&&(key===undefined||pl[i].key===key))return typeof pl[i].wk==='number'?pl[i].wk:null;
return null;
}
function dateText(wk){
var C=Cal();
if(!C|| !wk)return'';
try{return C.dateOf(wk,0).long;}catch(e){return'';}
}

function groundOf(fm,p,fx){
var g=str(fm&&(fm.venueName||(fm.config&&fm.config.venueName)));
var P=Pro();
if(!g&&p&&fx&&P&&typeof P.venueOf==='function'){try{g=str(P.venueOf(p,fx));}catch(e){g='';}}
g=g.split(', ')[0].trim();
return g||'the ground';
}

function birthday(p){
var n=hash('bday:'+str(p&&p.id))%365,m=0;
while(n>=DIM[m]){n-=DIM[m];m++;}
var C=Cal(),out={m:m+1,d:n+1,long:(n+1)+' '+MONTHS[m],day:null};
if(C&&typeof C.doyOf==='function'){try{out.day=C.doyOf(m+1,n+1);}catch(e){out.day=null;}}
return out;
}
function inBirthdayWeek(p,wk){
var b=birthday(p);
if(b.day===null|| !wk)return false;
var a=(wk-1)*7;
return b.day>=a&&b.day<=a+6;
}

function birthdayDue(p){
if(!p|| !p.cur|| !Array.isArray(p.cur.queue)|| !p.cur.queue.length)return false;
var c=isObj(p.care)?p.care:null,P=Pro();
if(c&&c.bday===p.season)return false;
var now=null;
try{now=P&&typeof P.calendarNow==='function'?P.calendarNow(p):null;}catch(e){now=null;}
return!!(now&&inBirthdayWeek(p,now.week));
}


var CLUB_NOTE=[
'Everyone at {club} will be watching. Don\'t make us look bad. The committee.',
'The whole of {club} will be in front of the television. The tea ladies have asked for the afternoon off. Don\'t make us look bad.',
'We have moved the club meeting so everyone can watch. It was a short meeting anyway. Don\'t make us look bad. Everyone at {club}.',
'Your photo is going up in the pavilion, next to the honours board. Don\'t make us take it down. Everyone at {club}.'
];
var CLUB_AFTER=[
'Everyone at {club} watched. Nobody made a cup of tea for three hours, which has not happened since the floods. Well played. Keep going.',
'Everyone at {club} was watching. We are very proud, and slightly hoarse. Your photo is going up in the pavilion.'
];
var CAKE=[
'Happy birthday. There was a cake on your peg after the match: chocolate, your name on it, spelled nearly right. The physio cut it with a stump.',
'Somebody found a cake, somebody else found one candle, and the twelfth man led the singing. It was your birthday. The dressing room remembered.',
'A birthday cake in the dressing room, from the team. The captain made a speech. It was mostly about the cake.',
'Your team-mates remembered your birthday. There was a cake, a card everyone signed, and a candle the groundsman lit with great ceremony.'
];
var COACH=[
'Your best day this season: {date}, {opp}. {figs}{rated}. Watch it back. Then do it again next season. Coach.',
'Season {season} in one line: {date}, {opp}. {figs}{rated}. That is the standard now. Coach.',
'If you only remember one day from this season, make it {date}, {opp}. {figs}{rated}. The rest was homework. Coach.',
'The best of you this season was {date}, {opp}. {figs}{rated}. Keep the scorecard. I have. Coach.'
];
var WALK_PRESS=[
'{short} walked at {ground}. A thin edge, the umpire unmoved, and {short} went anyway. The papers call it the walk of the season. The umpires have noticed.',
'Fair play: {short} walked at {ground} for a faint edge that nobody else heard. The match referee mentioned it twice. The umpires will remember.',
'The spirit of cricket, alive and well at {ground}: {short} tucked {own.his} bat under {own.his} arm and walked. The umpire looked grateful. Then a bit embarrassed.'
];
var STAY_PRESS=[
'{short} stood {own.his} ground at {ground} after a thin edge the umpire missed. The umpire did not see it. Everyone else did.',
'{own.He} nicked it, {own.he} knew it, and {own.he} stayed. {short} at {ground}, waiting for a finger that never came. The crowd will remember. So will the press.',
'The umpire missed it at {ground}. {short} did not help him. The replays have been on a loop since.'
];
var UMP_LETTER=['A letter from the umpires\' panel: "Thank you for walking at {ground}. It does not happen often. It has been noted." It has been framed, too.'];
var BOO_NOTE=[
'Back at {ground}, they had not forgotten. Booed to the crease, booed every run. They have cast you as the villain.',
'The crowd at {ground} remembered the edge. They booed {own.him} all the way to the middle, and most of the way back.'
];
var NICK_NOTE={
honest:'The papers have a name for {own.him} now: {nick}. It has stuck. Even the umpires use it.',
villain:'The papers have a name for {own.him} now: {nick}. The crowd have the boos to go with it.'
};



function spiritOk(p,fm){
if(!p|| !fm)return false;
var c=ensure(p);
if(!c||c.sp.last===p.season)return false;
var stage=str(fm.knockout||(fm.config&&fm.config.knockout)||fm.stage);
if(/final/i.test(stage)&& !/semi|quarter/i.test(stage))return false;
var P=Pro(),st=null;
try{st=P&&typeof P.matchStakes==='function'?P.matchStakes(p,fm):null;}catch(e){st=null;}
if(st&&(st.final||(st.event&&st.event.final)))return false;
return true;
}

function spiritAsked(p){var c=ensure(p);if(c)c.sp.last=num(p.season,0);return!!c;}
function nickname(p){
var c=p&&isObj(p.care)?p.care:null,sp=c&&isObj(c.sp)?c.sp:null;
if(!sp||(sp.w|0)+(sp.s|0)===0)return null;
if((sp.w|0)>=(sp.s|0))return'HONEST '+upper(firstName(p));
return'THE PANTO VILLAIN';
}

function booedAt(p,ground){
var c=p&&isObj(p.care)?p.care:null,g=str(ground).split(', ')[0].trim();
return!!(c&&isObj(c.sp)&&isObj(c.sp.boo)&&g&&c.sp.boo[g]);
}

function matchFacts(p,fm){
var c=p&&isObj(p.care)?p.care:null,g=groundOf(fm);
return{birthday:birthdayDue(p),booed:booedAt(p,g),walked: !!(c&&c.sp&&c.sp.w>0&&c.sp.ump),nick:nickname(p),ground:g};
}


function testLine(p){
var P=Pro();
if(!P||typeof P.stats!=='function')return null;
try{var s=P.stats(p,{level:'international',format:'TEST'}).batting;return{runs:s.runs|0,inns:s.inns|0,no:s.no|0};}catch(e){return null;}
}
function avgOf(L){var outs=L.inns-L.no;return outs>0?L.runs/outs:null;}
function tributeView(T,v){
var t=v.toFixed(2);
return{id:T.id,value:t,record:T.value.toFixed(2),what:T.what,title:t+'. THE MOST EVER.',
line:'Thank you to the legend who inspired this moment.',
text:t+'. The most ever. Thank you to the legend who inspired this moment.'};
}


function tributeLive(p,live){
if(!p|| !live)return null;
var c=ensure(p),L0=testLine(p);
if(!c|| !L0)return null;
for(var i=0;i<TRIBUTES.length;i++){
var T=TRIBUTES[i];
if(c.trib[T.id])continue;
var L={runs:L0.runs+(live.runs|0),inns:L0.inns+(live.inns|0),no:L0.no+Math.max(0,(live.inns|0)-(live.outs|0))};
var a=avgOf(L);
if(L.inns>=T.min&&a!==null&&a>T.value)return tributeView(T,a);
}
return null;
}

function tributeShown(p,id,value){
var c=ensure(p);
if(!c||c.trib[id])return false;
c.trib[id]={s:num(p.season,0),live:1,v:str(value)};
return true;
}
function tributesAfter(p,fx,out){
var c=ensure(p),L=testLine(p);
if(!c|| !L)return;
TRIBUTES.forEach(function(T){
var x=c.trib[T.id],a=avgOf(L);
var passed=L.inns>=T.min&&a!==null&&a>T.value;
if(x&& !x.live)return;
if(!x&& !passed)return;
var v=passed?a.toFixed(2):str(x.v)||T.value.toFixed(2);
c.trib[T.id]={s:num(p.season,0),m:p.stats.matches,v:v};
var text=v+'. The most ever. Thank you to the legend who inspired this moment.';
news(p,'milestone','A Test batting average of '+text,{title:'THE MOST EVER'});
if(Array.isArray(p.milestones)&& !p.milestones.some(function(m){return m&&m.id==='tribute:'+T.id;})){
p.milestones.push({id:'tribute:'+T.id,kind:'record',text:'Test batting average '+v+': the most ever',season:p.season,age:p.age,match:p.stats.matches});
}
timeline(p,'record','Test batting average '+v+': the most ever. Thank you to the legend who inspired it');
out.keep=1;
out.tribute=T.id;
});
}


function addKeep(p,k){
var c=ensure(p);
if(!c||c.keep.some(function(x){return x.id===k.id;}))return null;
c.keep.push(k);
if(c.keep.length>LIM.keep)c.keep.splice(0,c.keep.length-LIM.keep);
return k;
}
var KEEP_SHAPE={bat:'bat',ball:'ball',stump:'stump',signed:'signed'};

function keepsakes(p){
var c=p&&isObj(p.care)?p.care:null;
if(!c|| !Array.isArray(c.keep))return[];
return c.keep.map(function(k){
return{id:k.id,kind:k.kind,shape:KEEP_SHAPE[k.kind]||'ball',name:k.name,sub:k.sub||'',text:k.text||'',season:k.season,
date:k.date||'',ground:k.ground||'',match:k.match||null,card:k.match?'m'+k.match:null};
});
}
function figsOf(rep){
var b=rep&&rep.yourBatting,w=rep&&rep.yourBowling,out=[];
if(b&&(b.runs>0||b.balls>0))out.push((b.text||(b.runs+(b.notOut?'*':'')))+' off '+(b.balls|0));
if(w&&typeof w.wkts==='number'&&(w.wkts>0||w.overs))out.push(w.text||(w.wkts+'/'+w.runs));
return out.join(', ');
}




function hasMs(rep,id,p){
if((rep&&Array.isArray(rep.milestones)?rep.milestones:[]).some(function(m){return m&&m.id===id;}))return true;
var n=p&&p.stats?p.stats.matches: -1;
return!!(p&&Array.isArray(p.milestones)&&p.milestones.some(function(m){return m&&m.id===id&&m.match===n;}));
}
function capsCount(p){
var caps=p.intl&&isObj(p.intl.caps)?p.intl.caps:{},n=0;
for(var k in caps)if(caps[k])n+=caps[k].matches|0;
return n;
}
function clubName(p){
var id=str(p.startClub).split(':')[1],D=PD(),C=D&&typeof D.club==='function'?D.club(id):null;
return C?C.name:null;
}

function clubNote(p,after){
var c=ensure(p),club=clubName(p);
if(!c||c.f.club|| !club)return null;
var P=Pro(),next=null;
if(!after){
if(capsCount(p)>0)return null;
try{next=P&&typeof P.nextEvent==='function'?P.nextEvent(p):null;}catch(e){next=null;}
if(!next||next.level!=='international')return null;
}else if(capsCount(p)!==1)return null;
c.f.club=num(p.season,1);
var text=fill(pick(after?CLUB_AFTER:CLUB_NOTE,p.id+':club'),{club:club});
return news(p,'note',text,{title:'A MESSAGE FROM '+upper(club),from:club});
}
function afterMatch(p,fm,ctx){
ctx=ctx||{};
var c=ensure(p),out={keep:0,notes:[]};
if(!c|| !p.stats)return out;
var fx=ctx.fx||{},rep=ctx.report||{},n=p.stats.matches|0,wk=playedWeek(p,fx.key),date=dateText(wk),ground=groundOf(fm,p,fx.key?fx:null);
var opp=rep.event&&rep.event.opponent?str(rep.event.opponent.name):str(fm&&fm.oppName);
var base={season:p.season,date:date,ground:ground,match:n};
function keep(k){var x={};for(var a in base)x[a]=base[a];for(var b in k)x[b]=k[b];if(addKeep(p,x)){out.keep=1;out.notes.push(x.kind);}}

if(fx.level==='international'&&capsCount(p)===1)clubNote(p,true);

if(hasMs(rep,'firstpotm',p)&& !c.f.signed){
c.f.signed=n;
keep({id:'signed',kind:'signed',name:'THE FIRST AUTOGRAPH',sub:'PLAYER OF THE MATCH',text:'Signed: '+ground+(date?', '+date:'')+'.'});
feed(p,{kind:'autograph',ground:ground});
}

var b=rep.yourBatting,w=rep.yourBowling;
if(hasMs(rep,'first100',p)&& !c.f.bat){
c.f.bat=n;
var bb=b&&b.best?b.best:b;
keep({id:'bat',kind:'bat',name:'THE BAT',sub:'FIRST HUNDRED',text:(bb?bb.runs+(bb.notOut?'*':'')+' ':'')+(opp?'v '+opp:'')});
}
if(hasMs(rep,'first5w',p)&& !c.f.ball){
c.f.ball=n;
var wb=w&&w.best?w.best:w;
keep({id:'ball',kind:'ball',name:'THE BALL',sub:'FIRST FIVE-FOR',text:(wb?wb.wkts+'/'+wb.runs+' ':'')+(opp?'v '+opp:'')});
}

if(fx.ko==='final'&&rep.won){
var comp=str(fx.compId||(rep.event&&rep.event.competition)||'final'),title=rep.trophy&&rep.trophy.title?str(rep.trophy.title):'';
if(!c.f['stump:'+comp]){
c.f['stump:'+comp]=n;
keep({id:'stump:'+comp,kind:'stump',name:'THE STUMP',sub:upper(title||'THE FINAL'),text:'From the winning runs'+(opp?', v '+opp:'')+'.'});
}

(p.awards||[]).forEach(function(a){if(a&&a.season===p.season&&a.comp===fx.compId&&(a.kind==='team'||a.kind==='event')&& !a.m)a.m=n;});
}

if(rep.potm&&rep.potm.isYou){
(p.awards||[]).forEach(function(a){if(a&&a.kind==='potm'&&a.id==='potm:'+fx.key&& !a.m)a.m=n;});
if(!out.keep)out.keep=3;
}

var r=rep.stories&&typeof rep.stories.rating==='number'?rep.stories.rating:null;
if(r!==null){
var best=0;
c.log.forEach(function(x){if(x.s===p.season&&x.r>best)best=x.r;});
c.log.push({m:n,s:p.season,wk:wk||0,r:r,t:figsOf(rep),opp:opp});
if(c.log.length>LIM.log)c.log.splice(0,c.log.length-LIM.log);
if(r>=best&& !out.keep)out.keep=3.5;
}

var sp=fm&&isObj(fm.care)?fm.care.spirit:null,before=nickname(p);
if(sp==='walk'||sp==='stay'){
var v={short:shortOf(p),ground:ground,$own:p};
if(sp==='walk'){
c.sp.w++;c.sp.ump=num(p.season,1);
news(p,'press',fill(pick(WALK_PRESS,p.id+':walk:'+n),v),{title:'THE SPIRIT OF CRICKET'});
news(p,'note',fill(UMP_LETTER[0],v),{title:'FROM THE UMPIRES'});
timeline(p,'milestone','Walked for a thin edge the umpire missed, at '+ground);
}else{
c.sp.s++;
c.sp.boo[ground]=num(p.season,1);
news(p,'press',fill(pick(STAY_PRESS,p.id+':stay:'+n),v),{title:'THE EDGE'});
timeline(p,'milestone',fill('Stood {own.his} ground after a thin edge the umpire missed, at ',{$own:p})+ground);
}
feed(p,{kind:sp==='walk'?'walked':'stayed',ground:ground});
var now=nickname(p);
if(now&&now!==before)news(p,'press',fill(NICK_NOTE[c.sp.w>=c.sp.s?'honest':'villain'],{nick:proper(now)}),{title:'THE NICKNAME'});
out.spirit=sp;
}else if(booedAt(p,ground)&& !(fm&&fm.care&&fm.care.spirit)){

delete c.sp.boo[ground];
news(p,'press',fill(pick(BOO_NOTE,p.id+':boo:'+n),{ground:ground}),{title:'BOOED'});
out.booed=ground;
}

if(c.bday!==p.season&&inBirthdayWeek(p,wk)){
c.bday=p.season;
news(p,'note',pick(CAKE,p.id+':cake:'+p.season),{title:'HAPPY BIRTHDAY'});
feed(p,{kind:'birthday',ground:ground});
out.birthday=true;
}

if(fx.format==='TEST'&&fx.level==='international')tributesAfter(p,fx,out);

clubNote(p,false);
return out;
}


function afterSeason(p,review){
var c=ensure(p);
if(!c||c.coach===p.season)return null;
var best=null,B=isObj(p.book)?p.book:null;
c.log.forEach(function(x){if(x.s===p.season&&(!best||x.r>best.r||(x.r===best.r&&x.m>best.m)))best=x;});

if(B&&isObj(B.keep))c.log.forEach(function(x){if(x.s===p.season&&(!best||x.m!==best.m)&&B.keep[x.m]===3.5)delete B.keep[x.m];});
c.log=c.log.filter(function(x){return x.s>p.season;});
if(!best)return null;
c.coach=p.season;
if(B&&isObj(B.keep)&&(B.keep[best.m]===undefined||B.keep[best.m]>2))B.keep[best.m]=2;
var v={date:dateText(best.wk)||'one day',opp:best.opp?'v '+best.opp:'that match',figs:best.t?best.t:'Everything you did',
rated:typeof best.r==='number'?', rated '+best.r.toFixed(1):'',season:p.season};
var n=news(p,'note',fill(pick(COACH,p.id+':coach:'+p.season),v),{title:'THE COACH\'S NOTE',card:'m'+best.m});
return n?{match:best.m,card:'m'+best.m,text:n.text}:null;
}


var STANDS=['the members\' stand','the grass bank','the top tier','the family stand','the old stand','the scoreboard end','the north terrace','the hill'];
var CATCH_T=[['TAKEN ONE-HANDED','In {stand}'],['CAUGHT IN THE CROWD','In {stand}'],['A CLEAN TAKE','In {stand}. One hand.'],['HELD','In {stand}. He did not spill his tea.']];
var CATCH_LINES=[
'Taken one-handed in {stand}. Safer hands than our slips today.',
'Caught in {stand}! He is holding it up. Somebody sign him.',
'A clean catch in {stand}. A bigger cheer than the six got.',
'In {stand}, a dad drops his sandwich and takes it with one hand.',
'Caught in {stand}. The fella next to him is still applauding.',
'One hand, in {stand}. The crowd are on their feet for the catch.'
];


function crowdCatch(seed,x,z){
var h=hash('crowd:'+seed);
if(h%100>=22)return null;
var a=Math.atan2(num(x,0),num(z,1)),i=Math.floor(((a+Math.PI)/(Math.PI*2))*STANDS.length)%STANDS.length;
var stand=STANDS[(i+STANDS.length)%STANDS.length],t=CATCH_T[(h>>>8)%CATCH_T.length];
return{stand:stand,text:t[0],sub:fill(t[1],{stand:stand}).replace(/^in the/,'In the'),
line:fill(CATCH_LINES[(h>>>12)%CATCH_LINES.length],{stand:stand})};
}

TC.ProCare={
VERSION:VERSION,KINDS:KINDS,TRIBUTES:TRIBUTES,UNREACHABLE:UNREACHABLE,LIM:LIM,
ensure:ensure,seen:seen,markSeen:markSeen,
birthday:birthday,birthdayDue:birthdayDue,inBirthdayWeek:inBirthdayWeek,
spiritOk:spiritOk,spiritAsked:spiritAsked,nickname:nickname,booedAt:booedAt,matchFacts:matchFacts,
tributeLive:tributeLive,tributeShown:tributeShown,
keepsakes:keepsakes,afterMatch:afterMatch,afterSeason:afterSeason,clubNote:clubNote,
crowdCatch:crowdCatch,dateText:dateText,groundOf:groundOf
};
})(typeof window!=='undefined'?window:globalThis);
