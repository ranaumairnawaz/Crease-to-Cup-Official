














































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var GI=TC.GullyInvite={};
var TUNE={max:2,gap:3,sixes:5,fresh:6,homeMax:3,homeAge:[15,17],echo:[4,12],keeper:[7,11]};
var HOSTS={
m:{name:'Rocky Lofthouse',nick:'Lofty',chan:'LOFTY\'S LANE',he:'he',his:'his',him:'him',He:'He',
who:'Rocky "Lofty" Lofthouse hit more sixes than anyone in his day. Now he films street cricket for his channel, LOFTY\'S LANE.'},
f:{name:'Pinky Highfield',nick:'Pinky',chan:'HIGH STREET CRICKET',he:'she',his:'her',him:'her',He:'She',
who:'Pinky Highfield hit more sixes than anyone in her day. Now she films street cricket for her channel, HIGH STREET CRICKET.'}
};
var KNOWN={u19:1,domestic:1,A:1,franchise:1,international:1};
GI.TUNE=TUNE;
GI.HOSTS=HOSTS;
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function str(v){return v===null||v===undefined?'':String(v);}
function upper(s){return str(s).toUpperCase();}
function hash(s){s=String(s);var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}



var LOCAL={};
function hostFor(p){
var g=p&&p.g==='f'?'f':'m',base=HOSTS[g],F=TC.HomeFolk,h=F&&p&&typeof F.host==='function'?F.host(p.nation,g):null;
if(!h)return base;
var key=p.nation+':'+g;
if(LOCAL[key])return LOCAL[key];
var o={},k;
for(k in base)if(Object.prototype.hasOwnProperty.call(base,k))o[k]=base[k];
o.name=h.name;o.nick=h.nick;
var first=h.name.split(' ')[0],last=h.name.split(' ').slice(1).join(' ');
o.who=(h.nick!==first?first+' "'+h.nick+'" '+last:h.name)+' hit more sixes than anyone in '+o.his+' day. Now '+o.he+' films street cricket for '+o.his+' channel, '+o.chan+'.';
LOCAL[key]=o;
return o;
}
GI.hostFor=hostFor;
function ensure(p){
if(!p)return null;
if(!isObj(p.gi)||p.gi.v!==1)p.gi={v:1,n:0,s: -99,pend:null,go:null,log:[]};
if(!Array.isArray(p.gi.log))p.gi.log=[];
if(p.gi.w!==undefined&& !isObj(p.gi.w))delete p.gi.w;
return p.gi;
}
function logOf(p){return p&&p.stats&&Array.isArray(p.stats.log)?p.stats.log:[];}
function firstName(p){return str(p&&p.name).trim().split(/\s+/)[0]||'You';}
function surname(p){var w=str(p&&p.name).trim().split(/\s+/);return upper(w[w.length-1]||'YOUR');}
function news(p,kind,text,title){
var X=TC.Pro,n=null;
try{n=X&&typeof X.addNews==='function'?X.addNews(p,kind,text,'gully'):null;}catch(e){n=null;}
if(!n&&Array.isArray(p.news)){n={id:'n'+(p.seq=num(p.seq,0)+1),season:p.season,match:p.stats?p.stats.matches:0,kind:kind,tag:'gully',text:text,read:false};p.news.unshift(n);}
if(n&&title)n.title=title;
return n;
}
function moment(p,text){
var X=TC.Pro;
try{if(X&&X._xr&&typeof X._xr.timelineAdd==='function'){X._xr.timelineAdd(p,'milestone',text);return;}}catch(e){}
if(Array.isArray(p.timeline))p.timeline.push({season:p.season,age:p.age,match:p.stats?p.stats.matches:0,kind:'milestone',text:text});
}

function eligible(p){
if(!p||p.retired||p.stage==='school')return false;
var L=logOf(p);
for(var i=0;i<L.length;i++)if(L[i]&&KNOWN[L[i].level])return true;
return false;
}
GI.eligible=eligible;
function busy(p){
return(isObj(p.tales)&& !!p.tales.pend)||(isObj(p.xr)&& !!p.xr.pend)||(isObj(p.fam)&&p.fam.pt==='o');
}
function seasonMatches(p){var L=logOf(p),n=0;for(var i=L.length-1;i>=0&&L[i]&&L[i].season===p.season;i--)n++;return n;}


var REASON={
six:'{nick} saw your {n} sixes against {opp}. {He} wants to see if you can do that in a lane.',
cap:'{nick} watched your first cap against {opp}. {He} wants to see what you can do in a lane.',
last:'{nick} saw you win it against {opp} with a six off the last ball. {He} wants to see that again, in a lane.'
};
var REASON2={
six:'{nick} saw your {n} sixes against {opp}. {He} wants a rematch.',
cap:'{nick} watched your first cap against {opp}. {He} wants a rematch.',
last:'{nick} saw your last-ball six against {opp}. {He} wants a rematch.'
};
var NUMW=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'];
var AGAIN={
won:'Last time you chased it down in {his} lane. The lane kids want another go.',
lost:'Last time the lane kids beat you. They have been practising.'
};
function fillH(t,H,v){
return String(t).replace(/\{(\w+)\}/g,function(m,k){return v&&v[k]!==undefined?String(v[k]):H[k]!==undefined?String(H[k]):m;});
}
var HOME_CARD={
first:'The kids on your street play every evening in {behind} in {city}. They want you in it. In the lane, everybody bats.',
heir:'The kids on your street play every evening in {behind} in {city}. Your {parent}\'s name is still on the wall there: {old}. They want you in it.',
again:'The kids on your street have a game going in {behind}. Your {best} is still on the wall. They want you back in the lane.'
};
var HOME_CHOSEN={yes:'Your bat was under the stairs. The kids were already in the lane.',no:'You stayed in. The game went on without you, loudly.'};
var CHOSEN={
yes:'{nick} sent the address and a pin on the map. "Bring your own bat. We have the ball."',
no:'You said you were busy this week. {nick} said the lane will still be there.'
};
var SAYS={
won:'"{name} chased it down in my lane. Subscribe. Then bring a better bowler."',
kid:'"{name} was got out by a twelve-year-old. On camera. That clip will be around longer than any of us."',
wall:'"{name} hit my neighbour\'s garden {n}. I am still knocking on the door."',
lost:'"{name} lost to the lane kids. They will never let it go."',
tied:'"Level. My lane, my rules: we call it a draw and get the chai."'
};
var ECHO={
out:'Your round on {chan} has passed {views} views. The kid who got you out has started a channel of his own.',
in:'Your round on {chan} has passed {views} views. {nick} says it is the most-watched round on the channel this year.'
};


var LANE={
mates:{title:'THE OLD LOT',eyebrow:'THE OFF-SEASON',me:'THE OLD LOT',them:'THE NEXT STREET',say:'The old lot from school, taller now. Everybody bats.',
head:'THE OLD LOT',diary:'The off-season: the lane with the old lot from school: {score}'},
last:{title:'ONE LAST ROUND',eyebrow:'YOUR LAST SEASON',me:'{SURNAME}\'S STREET',them:'THE LANE KIDS',say:'One last round in the lane where it started.',
head:'ONE LAST ROUND',diary:'One last round in the lane: {score}'},
plain:{title:'THE LANE',eyebrow:'HOME',me:'{SURNAME}\'S STREET',them:'THE NEXT STREET',say:'Six overs in the lane. Everybody bats, and you retire at 20.',head:'THE LANE',diary:null}
};
GI.LANE=LANE;
GI.WORDS={REASON:REASON,REASON2:REASON2,AGAIN:AGAIN,HOME_CARD:HOME_CARD,HOME_CHOSEN:HOME_CHOSEN,CHOSEN:CHOSEN,SAYS:SAYS,ECHO:ECHO};


function homeGround(p){var GG=TC.GullyGround;return GG&&typeof GG.forNation==='function'?GG.forNation(p&&p.nation):'gully-park';}
function behind(id){var GG=TC.GullyGround;return GG&&typeof GG.behind==='function'?GG.behind(id):'the lane behind the shop';}
function cityOf(p){return str(p&&p.homeCity)||'town';}
function scoreTxt(b,no){return b+(no?'*':'');}

GI.wallBest=function(p){var w=p&&isObj(p.gi)&&isObj(p.gi.w)?p.gi.w:null;return w&&typeof w.b==='number'?scoreTxt(w.b,w.no):null;};


GI.wallLines=function(p){
if(!p)return[];
var out=[],w=isObj(p.gi)&&isObj(p.gi.w)?p.gi.w:null,L=isObj(p.legacy)&&isObj(p.legacy.wall)?p.legacy.wall:null;
if(L&&typeof L.b==='number')out.push(upper(L.n)+' '+scoreTxt(L.b,L.no));
if(w&&typeof w.b==='number')out.push(upper(firstName(p))+' '+scoreTxt(w.b,w.no));
if(w&&num(w.g,0)>0)out.push('GATE SIXES: '+w.g);
return out.slice(0,2);
};

GI.legacyOf=function(p){
var w=p&&isObj(p.gi)&&isObj(p.gi.w)?p.gi.w:null;
return w&&typeof w.b==='number'?{n:upper(firstName(p)).slice(0,16),b:w.b|0,no:w.no?1:0}:undefined;
};


GI.keeper=function(p){
var Hr=TC.ProHeir,a=null;
try{a=Hr&&typeof Hr.alfieAge==='function'?Hr.alfieAge(p):null;}catch(e){a=null;}
var al=typeof a==='number'&&a>=TUNE.keeper[0]&&a<=TUNE.keeper[1];
var t=al?'Alfie, '+a+', from number 12 kept the score in chalk on the wall.':'A kid from number 12 kept the score in chalk on the wall.';
if(al&&Hr&&typeof Hr.her==='function'){try{t=Hr.her(p,t);}catch(e2){}}
return{alfie:al,age:al?a:null,text:t};
};

GI.originLine=function(p){
var Fm=TC.ProFamily,K=null;
if(!p||p.custom||p.cheat)return null;
try{K=Fm&&typeof Fm.cast==='function'?Fm.cast(p):null;}catch(e){K=null;}
if(!K|| !K.coach|| !K.coach.n)return null;
return K.coach.n+' first saw you in '+behind(homeGround(p))+'. Today it is the first XI.';
};




function sawIt(p,fm,ctx){
var L=logOf(p),e=L[L.length-1],rep=ctx&&ctx.report||{};
if(!e)return null;
if(lastSix(fm,rep))return{k:'last',n:6,opp:str(e.opp)};
if(e.bat&&num(e.bat.sixes,0)>=TUNE.sixes)return{k:'six',n:e.bat.sixes|0,opp:str(e.opp)};
if(e.level==='international'){
var intl=0;
for(var i=0;i<L.length;i++)if(L[i]&&L[i].level==='international')intl++;
if(intl===1)return{k:'cap',n:1,opp:str(e.opp)};
}
return null;
}

function lastSix(fm,rep){
var inns=fm&&Array.isArray(fm.innings)?fm.innings:null,log=fm&&Array.isArray(fm.log)?fm.log:null,last=inns&&inns.length?inns[inns.length-1]:null;
if(!last|| !log|| !log.length|| !(rep&&rep.won))return false;
var pid=fm.playerId,e=null;
for(var i=log.length-1;i>=0;i--)if(log[i]&&log[i].s===pid&&log[i].t!=='wide'){e=log[i];break;}
return!!e&&e.i===inns.length-1&&num(e.r,0)===6&&typeof e.ob==='number'&&e.ob+1===num(last.balls,-1);
}
function mayAsk(p,S){return S.n<TUNE.max&&num(p.season,0)-num(S.s,-99)>=TUNE.gap;}



GI.afterMatch=function(p,fm,ctx){
if(!p||p.retired)return null;
var S=isObj(p.gi)?ensure(p):null,out=null;
if(S&&S.pend&&S.pend.k==='home')S.pend=null;
if(S&&isObj(S.e)&&num(p.stats&&p.stats.matches,0)>=num(S.e.m,0)){
if(typeof S.e.t==='string'&&S.e.t)news(p,'milestone',S.e.t,hostFor(p).chan);
delete S.e;
out='echo';
}
if(!eligible(p))return out;
var seen=sawIt(p,fm,ctx);
if(!seen)return out;
S=ensure(p);
if(S.pend||S.go|| !mayAsk(p,S)||(isObj(S.why)&&S.why.k==='last'&&seen.k!=='last'))return out;
S.why={k:seen.k,n:seen.n,opp:seen.opp.slice(0,40),m:num(p.stats&&p.stats.matches,0),s:num(p.season,0)};
return'saw';
};

GI.offer=function(p){
var S=p&&isObj(p.gi)?ensure(p):null;
if(!S||S.pend||S.go|| !isObj(S.why)|| !mayAsk(p,S)|| !eligible(p)||busy(p))return false;
var m=num(p.stats&&p.stats.matches,0);
if(m-num(S.why.m,0)>TUNE.fresh){delete S.why;return false;}
S.pend={s:num(p.season,0),m:m,k:'lofty',why:S.why};
delete S.why;
S.s=num(p.season,0);S.n++;
return true;
};


GI.homeOffer=function(p){
if(!p||p.retired||busy(p))return false;
var age=num(p.age,0);
if(age<TUNE.homeAge[0]||age>TUNE.homeAge[1]|| !logOf(p).length||seasonMatches(p)>0)return false;
var S=ensure(p);
if(S.pend||S.go||num(S.h,0)>=TUNE.homeMax||S.hs===p.season)return false;
S.pend={s:num(p.season,0),m:num(p.stats&&p.stats.matches,0),k:'home'};
S.hs=p.season;S.h=num(S.h,0)+1;
return true;
};
function homeCard(p,S){
var id=homeGround(p),v={behind:behind(id),city:cityOf(p)},L=isObj(p.legacy)&&isObj(p.legacy.wall)?p.legacy.wall:null,best=GI.wallBest(p);
var text;
if(best){v.best=best;text=HOME_CARD.again;}
else if(L&&typeof L.b==='number'){v.parent=L.g==='f'||(p.legacy&&p.legacy.g==='f')?'mum':'dad';v.old=upper(L.n)+' '+scoreTxt(L.b,L.no);text=HOME_CARD.heir;}
else text=HOME_CARD.first;
return{id:'gully-home',key:'gh:'+(p.id||'pro')+':'+S.pend.s,kicker:'THE SUMMER HOLIDAYS',icon:'house',title:'BACK IN THE LANE',
text:fillH(text,{},v),
choices:[{id:'yes',label:'PLAY A ROUND',sub:'Six overs, the lane\'s rules'},{id:'no',label:'NOT TODAY',sub:'Nothing lost. The lane will be there.'}],
season:S.pend.s,auto:'no'};
}
GI.pending=function(p){
var S=p&&isObj(p.gi)?p.gi:null;
if(!S|| !S.pend||p.retired)return null;
if(S.pend.k==='home')return homeCard(p,S);
var H=hostFor(p),why=isObj(S.pend.why)?S.pend.why:null,prev=S.log.length?S.log[S.log.length-1]:null,text;
if(why&&REASON[why.k]){
var fv={n:NUMW[why.n]||why.n,opp:why.opp||'them'};
text=prev?fillH(prev.won?AGAIN.won:AGAIN.lost,H)+' '+fillH(REASON2[why.k],H,fv)+' Six overs, the same house rules.'
:H.who+' '+fillH(REASON[why.k],H,fv)+' Six overs, '+H.his+' house rules, and the kids from the lane bowling.';
}else text=H.who+' '+H.He+' has asked you to come and play a round in the lane on camera: six overs, '+H.his+' house rules, '+H.his+' tennis ball.';
return{id:'gully',key:'gi:'+(p.id||'pro')+':'+S.pend.s+':'+S.pend.m,kicker:'OFF THE FIELD',icon:'star',title:(prev?'ANOTHER INVITE FROM ':'AN INVITE FROM ')+H.chan,
text:text,
choices:[{id:'yes',label:'PLAY A ROUND',sub:'Six overs on the channel'},{id:'no',label:'NOT THIS TIME',sub:'Nothing lost. '+H.nick+' will understand.'}],
season:S.pend.s,auto:'no'};
};
GI.choose=function(p,id){
var S=p&&isObj(p.gi)?p.gi:null;
if(!S|| !S.pend)return{error:'none'};
if(id!=='yes'&&id!=='no')return{error:'choice'};
var home=S.pend.k==='home';
S.go=id==='yes'?{s:S.pend.s,k:home?'home':'lofty'}:null;
S.pend=null;
if(home)return{ok:true,id:'gully-home',choice:id,label:id==='yes'?'PLAY A ROUND':'NOT TODAY',title:'BACK IN THE LANE',text:HOME_CHOSEN[id],
chips:id==='yes'?[{k:'home',v:0,up:true,text:'A ROUND IN THE LANE'}]:[]};
var H=hostFor(p),text=CHOSEN[id].replace('{nick}',H.nick);
return{ok:true,id:'gully',choice:id,label:id==='yes'?'PLAY A ROUND':'NOT THIS TIME',title:'AN INVITE FROM '+H.chan,text:text,
chips:id==='yes'?[{k:'fans',v:0,up:true,text:'A ROUND ON '+H.chan}]:[]};
};
GI.auto=function(p){var S=p&&isObj(p.gi)?p.gi:null;return S&&S.pend?GI.choose(p,'no'):null;};


GI.setupFor=function(p,kind){
var S=p&&isObj(p.gi)?p.gi:null,k=kind||(S&&S.go&&S.go.k)||'lofty',H=hostFor(p),best=GI.wallBest(p);
var pro=p?{name:p.name,short:p.short,look:p.appearance||{},g:p.g==='f'?'f':null,seed:hash(p.id||p.name)}:null;
var wall=p?GI.wallLines(p):[];
if(k==='home'){
return{kind:'home',title:'BACK IN THE LANE',eyebrow:'THE SUMMER HOLIDAYS',g:pro&&pro.g?'f':'m',ground:homeGround(p),chalk:wall,
side:{me:surname(p)+'\'S STREET',them:'THE NEXT STREET'},
say:['In the lane, everybody bats, and you retire at 20. '+(best?'The wall says '+best+'.':'Your score goes on the wall in chalk.')],pro:pro,nation:p?p.nation:null};
}


var L2=LANE[k];
if(L2){
return{kind:k,title:L2.title,eyebrow:L2.eyebrow,g:pro&&pro.g?'f':'m',ground:homeGround(p),chalk:wall,
side:{me:L2.me.replace('{SURNAME}',surname(p)),them:L2.them},
say:[L2.say+' '+(best?'The wall says '+best+'.':'The score goes on the wall in chalk.')],pro:pro,nation:p?p.nation:null};
}
return{kind:'lofty',host:H.name,chan:H.chan,g:p&&p.g==='f'?'f':'m',title:H.chan,eyebrow:'AN INVITE',chalk:wall,
side:{me:H.nick.toUpperCase()+'\'S XI',them:'THE LANE KIDS'},
say:['The bowlers are the kids from the lane. They have watched your highlights.'],pro:pro,nation:p&&TC.HomeFolk&&TC.HomeFolk.southAsian(p.nation)?p.nation:null};
};

GI.views=function(r,t,p){
t=t||{};
var fol=p&&p.feed?num(p.feed.followers,120):120;
var v=38000+(r&&r.won?41000:12000)+23000*(t.gate|0)+17000*(t.wall|0)+9000*(t.tip|0)+Math.min(400000,fol*6);
return Math.round(v/1000)*1000;
};
function fmtK(n){return n>=1000000?(Math.round(n/100000)/10)+'M':Math.round(n/1000)+'K';}

function chalkUp(p,S,r,t,me){
var w=isObj(S.w)?S.w:(S.w={g:0});
var runs=me&&typeof me.runs==='number'?me.runs|0:r&&typeof r.runs==='number'?r.runs|0:0,no=me? !me.out:true,age=num(p.age,0);
var isNew=typeof w.b!=='number'||runs>w.b||(runs===w.b&&no&& !w.no);
if(isNew){w.b=runs;w.no=no?1:0;w.a=age;w.s=num(p.season,0);}
w.g=num(w.g,0)+(t.gate|0);
if(!Array.isArray(w.f))w.f=[age,runs,no?1:0];
return{isNew:isNew,best:scoreTxt(w.b,w.no)};
}
function scoreLine(me,r){
if(me&&typeof me.runs==='number')return me.runs+(me.out?'':'*')+' off '+(me.balls|0);
return(r&&r.runs|0)+' for '+(r&&r.wickets|0);
}
function gateWords(n){return n===1?'one through the gate':n===2?'two through the gate':n+' through the gate';}



GI.apply=function(p,r,t,me,kind,o){
var S=ensure(p);
if(!S|| !r)return null;
t=t||{};
var k=kind||(S.go&&S.go.k)||'lofty',wall=chalkUp(p,S,r,t,me),score=scoreLine(me,r);
S.go=null;


if(o&&o.extra){
var xl=['ANOTHER ROUND IN THE LANE',k==='home'?'Just for fun. Only the wall keeps the score.':'Off camera this time. Only the wall keeps the score.'];
if(wall.isNew)xl.push('The wall says '+upper(firstName(p))+' '+wall.best+' now.');
return{lines:xl,views:0,followers:0,wall:wall.isNew,best:wall.best,kind:k==='home'?'home':'lofty',more:false,extra:true};
}
if(LANE[k]){
var L3=LANE[k],kp3=GI.keeper(p);
if(L3.diary)moment(p,L3.diary.replace('{score}',score+((t.gate|0)?', '+gateWords(t.gate|0):'')));
var ln3=[L3.head+' · '+upper(cityOf(p)),kp3.text];
if(wall.isNew)ln3.push('The wall says '+upper(firstName(p))+' '+wall.best+' now.');
return{lines:ln3,views:0,followers:0,wall:wall.isNew,best:wall.best,kind:k,more:false};
}
if(k==='home'){
S.hr=num(S.hr,0)+1;
var kp=GI.keeper(p);
if(kp.alfie&& !num(S.w.ak,0))S.w.ak=kp.age;
moment(p,'Back in the lane for the holidays: '+score+((t.gate|0)?', '+gateWords(t.gate|0):''));
var Fm=TC.ProFamily,home=null;
try{home=Fm&&typeof Fm.lane==='function'?Fm.lane(p,{gate:t.gate|0,wall:t.wall|0,won: !!r.won}):null;}catch(e){home=null;}
var lines=['BACK IN THE LANE · '+upper(cityOf(p)),kp.text];
if(home&&home.text)lines.push(home.text);
if(wall.isNew)lines.push('The wall says '+upper(firstName(p))+' '+wall.best+' now.');
return{lines:lines,views:0,followers:0,wall:wall.isNew,best:wall.best,kind:'home',more:true};
}
var H=hostFor(p),views=GI.views(r,t,p),first=firstName(p);
var say=(r.won?SAYS.won:me&&me.out?SAYS.kid:(t.wall|0)>0?SAYS.wall:r.tied?SAYS.tied:SAYS.lost).replace('{name}',first).replace('{n}',(t.wall|0)===1?'once':(t.wall|0)+' times');
var gain=Math.max(20,Math.min(600,Math.round(views/1500)));
if(isObj(p.feed))p.feed.followers=Math.round(num(p.feed.followers,120)+gain);
S.log.push({s:num(p.season,0),won: !!r.won,views:views});
if(S.log.length>4)S.log.splice(0,S.log.length-4);
var n=news(p,'milestone','Your round on '+H.chan+' went up: '+fmtK(views)+' views. '+H.nick+': '+say,H.chan);
moment(p,'A round on '+H.chan+': '+score+((t.gate|0)?', '+gateWords(t.gate|0):''));

var m0=num(p.stats&&p.stats.matches,0),hh=hash((p.id||'pro')+':gully:echo:'+S.log.length);
var later=Math.max(views*5,1000000);
S.e={m:m0+TUNE.echo[0]+hh%(TUNE.echo[1]-TUNE.echo[0]+1),t:fillH(me&&me.out?ECHO.out:ECHO.in,H,{views:fmtK(Math.round(later/100000)*100000)})};

var Fd=TC.ProFeed;
try{if(Fd&&typeof Fd.onEvent==='function')Fd.onEvent(p,{kind:'gully_round'});}catch(e2){}
return{lines:[H.chan+' · '+fmtK(views)+' VIEWS',H.nick+': '+say,'+'+gain+' followers on your feed.'],views:views,followers:gain,wall:wall.isNew,best:wall.best,kind:'lofty',news:n?n.id:null,more:true};
};

GI.farewell=function(p){
var out=[],S=p&&isObj(p.gi)?p.gi:null,best=GI.wallBest(p);
if(!S)return out;
if(best)out.push({who:'lane',name:'THE LANE',text:'Your name is still on the wall in the lane: '+upper(firstName(p))+' '+best+'. Someone has written LEGEND under it, in a child\'s hand.'});
if(S.log.length){var H=hostFor(p);out.push({who:'host',name:upper(H.nick),text:'"The lane is open whenever you want it. Bring your own bat."'});}
return out;
};













var MORE={max:1,key:'tonk.gullyx.v1',name:'lane'};
GI.MORE=MORE;
function moreStorage(){
try{if(TC.Saves&&typeof TC.Saves.getItem==='function')return TC.Saves;}catch(e){}
try{return root.localStorage||null;}catch(e2){return null;}
}

function heldN(){
var s=moreStorage(),o=null;
try{o=s?JSON.parse(s.getItem(MORE.key)||'null'):null;}catch(e){o=null;}
return isObj(o)&&num(o.n,0)>=1?1:0;
}
function setHeld(n){var s=moreStorage();try{if(s)s.setItem(MORE.key,JSON.stringify({v:1,n:n?1:0}));}catch(e){}}
GI.moreHeld=heldN;
function ownsFull(S){try{return!!(S&&typeof S.has==='function'&&S.has('full'));}catch(e){return false;}}
var MREG=null;

GI.moreRegister=function(S){
if(!S||MREG===S||typeof S.placement!=='function')return!!S&&MREG===S;
var ok=false;
try{ok=S.placement(MORE.name,{ready:function(){return heldN()?'held':null;},grant:function(){setHeld(1);}});}catch(e){ok=false;}
if(ok)MREG=S;
return ok;
};


GI.moreOffer=function(res,S){
if(!res||res.more!==true||res.extra)return null;
if(ownsFull(S))return{how:'free',owned:true};
if(heldN())return{how:'free',held:true};
if(!S||typeof S.adReady!=='function')return{how:'advert',ok:false,why:'none'};
GI.moreRegister(S);
var r=null;
try{r=S.adReady(MORE.name);}catch(e){r=null;}
if(!r)return{how:'advert',ok:false,why:'none'};
return r.ok?{how:'advert',ok:true}:{how:'advert',ok:false,why:r.why||'none',ms:r.ms};
};

GI.moreTake=function(S){
var Pr=root.Promise;
if(ownsFull(S))return Pr.resolve({go:true,how:'owned'});
if(heldN()){setHeld(0);return Pr.resolve({go:true,how:'held'});}
if(!S||typeof S.watchAd!=='function')return Pr.resolve({go:false,why:'none',how:'advert'});
GI.moreRegister(S);
var p;
try{p=S.watchAd(MORE.name);}catch(e){p=null;}
if(!p||typeof p.then!=='function')return Pr.resolve({go:false,why:'failed',how:'advert'});
return p.then(function(x){
x=x||{};


if((x.granted||x.rewarded)&&heldN()){setHeld(0);return{go:true,how:'advert'};}
return{go:false,why:x.why||'skipped',how:'advert'};
},function(){return{go:false,why:'failed',how:'advert'};});
};


GI.moreSetup=function(p,kind){
var S=ensure(p);
if(!S)return null;
var k=kind==='home'?'home':'lofty';
S.go={s:num(p.season,0),k:k,x:1};
var inv=GI.setupFor(p,k);
inv.extra=1;
inv.eyebrow='ANOTHER ROUND';
inv.say=['One more round. Only the wall keeps the score.'];
return inv;
};
GI.moreRegister(TC.Store);


if(typeof root.document==='undefined'|| !root.document)return;
function report(e,w){try{if(TC.Game&&TC.Game.reportError)TC.Game.reportError(e,'gullyInvite.'+w);}catch(x){}}
function player(){try{return TC.ProFlow&&typeof TC.ProFlow.player==='function'?TC.ProFlow.player():null;}catch(e){return null;}}
function saveP(p){try{if(TC.Pro&&typeof TC.Pro.save==='function')TC.Pro.save(p);if(TC.Saves&&TC.Saves.flush)TC.Saves.flush();}catch(e){report(e,'save');}}

GI.result=function(inv,r,t,me){
var p=player();
if(!p|| !inv)return null;
var out=GI.apply(p,r,t,me,inv.kind||null,{extra: !!inv.extra});
saveP(p);
return out;
};


GI.more=function(kind,venue){
var p=player(),M=TC.Modes,GG=TC.GullyGround;
if(!p|| !M||typeof M.start!=='function')return false;
var inv=GI.moreSetup(p,kind);
if(!inv)return false;
if(venue&&GG&&typeof GG.isGully==='function'&&GG.isGully(venue))inv.ground=venue;
saveP(p);
return M.start('gully',M.setup('gully'),{from:'pro',invite:inv})!==false;
};
var NB=' ';




GI.moreEl=function(res,K,venue){
var S=TC.Store,SU=TC.StoreUI,sk=SU&&SU.kit?SU.kit:null;
if(!K|| !GI.moreOffer(res,S))return null;
var wrap=K.h('div','md-gully-more',{'data-fid':'gully-more'});
var said='',busy=false,timer=0,off=null,live=false;
var why=function(w){try{return sk&&sk.adWhy?sk.adWhy(w,false):'No adverts are ready right now. Try again later.';}catch(e){return'No adverts are ready right now. Try again later.';}};
var after=function(w){try{return sk&&sk.adAfter?sk.adAfter(w):'No reward that time. Nothing lost.';}catch(e){return'No reward that time. Nothing lost.';}};
var paint=function(){
var o=GI.moreOffer(res,S);
wrap.innerHTML='';
if(!o){wrap.hidden=true;return;}
wrap.hidden=false;
var free=o.how==='free',can=free||o.ok===true;
var ic=free?K.svg('replay'):sk&&sk.icon?sk.icon('advert'):null;
var b=K.btn('btn-secondary btn-block md-gully-more-b',[ic,K.h('span',null,{text:free?'ANOTHER ROUND':'WATCH AN ADVERT'+NB+'· ANOTHER ROUND'})],function(){
if(busy|| !can)return;
busy=true;said='';
try{if(sk&&sk.busy)sk.busy(b,true,free?'ANOTHER ROUND\u2026':'THE ADVERT\u2026');}catch(e0){}
GI.moreTake(S).then(function(x){
busy=false;
try{if(sk&&sk.busy)sk.busy(b,false);}catch(e1){}
if(x&&x.go){if(off){off();off=null;}root.clearTimeout(timer);GI.more(res.kind,venue);return;}
if(x&&x.why==='busy')return;
said=after(x&&x.why);
paint();
},function(){busy=false;try{if(sk&&sk.busy)sk.busy(b,false);}catch(e2){}said=after('failed');paint();});
},{label:free?'Another round in the lane':'Watch an advert for another round in the lane'});
b.setAttribute('data-fid','gully-more-b');
if(!can){b.disabled=true;b.setAttribute('aria-disabled','true');b.classList.add('is-disabled');}
var line=o.held?'Your advert from earlier pays for this one. Same lane, same sides, a fresh chase.'
:free?'Same lane, same sides, a fresh chase. Only the wall keeps the score.'
:'One advert, one more round: same lane, same sides, a fresh chase. Only the wall keeps the score.';
wrap.appendChild(b);


var A=TC.AdSkip,skip= !free&&can&&A&&typeof A.rewarded==='function'?A.rewarded(MORE.name,undefined,function(){
if(heldN())setHeld(0);
if(off){off();off=null;}root.clearTimeout(timer);GI.more(res.kind,venue);
},{cls:'btn-block md-gully-skip',fid:'gully-more-skip'}):null;
if(skip)wrap.appendChild(skip);
wrap.appendChild(K.h('p','md-gully-more-l',{text:line}));
var note=said||(can?'':why(o.why));
if(note)wrap.appendChild(K.h('p','md-gully-more-l md-gully-more-n',{role:'status',text:note}));
root.clearTimeout(timer);
if(!can&&o.ms)timer=root.setTimeout(function(){if(wrap.isConnected)paint();},o.ms+100);
};

if(S&&typeof S.on==='function')off=S.on(function(e){if(!wrap.isConnected){if(live&&off){off();off=null;}return;}live=true;if(e&&(e.what==='ads'||e.what==='lane'))paint();});
paint();
return wrap;
};

GI.play=function(p,kind){
var inv=GI.setupFor(p,kind),M=TC.Modes;
if(LANE[kind]&&p){ensure(p).go={s:num(p.season,0),k:kind};saveP(p);}
if(!M||typeof M.start!=='function')return false;
var go=function(){var s=M.setup('gully');M.start('gully',s,{from:'pro',invite:inv});};
if(TC.ProFlow&&typeof TC.ProFlow.leaveFor==='function')TC.ProFlow.leaveFor(go);else go();
return true;
};
var QUEUED={};





GI.queue=function(p,screen,first,o){
var SUI=TC.ProStoriesUI,stage=o&&o.stage;
if(!p||screen!=='hub'|| !stage|| !SUI||typeof SUI.tale!=='function')return false;
var S=ensure(p);
if(S.go)S.go=null;
if(S.pend&&S.pend.k==='home'&&seasonMatches(p)>0)S.pend=null;
var live=false;
try{live= !!(o&&typeof o.live==='function'&&o.live());}catch(eL){live=false;}
if(!first||live)return false;
if(!S.pend&&(GI.homeOffer(p)||GI.offer(p))){
if(o.save){try{o.save();}catch(e){report(e,'offer.save');}}
if(o.refresh){try{o.refresh();}catch(e2){report(e2,'offer.refresh');}}
return true;
}
return false;
};




var FROM={
mate:'{mate} here. I help run {chan} now, {nick}\'s street-cricket channel.',
six:'{nick} saw your {n} sixes against {opp} and wants you in the lane: six overs, {his} rules, the lane kids bowling.',
cap:'{nick} watched your first cap against {opp} and wants you in the lane: six overs, {his} rules, the lane kids bowling.',
last:'{nick} saw your last-ball six against {opp} and wants you in the lane: six overs, {his} rules, the lane kids bowling.',
none:'{nick} wants you in the lane: six overs, {his} rules, the lane kids bowling.',
won:'{nick} wants a rematch. Last time you chased it down, and the lane kids want another go.',
lost:'{nick} wants a rematch. Last time the lane kids beat you, and they have been practising.',
home:'The kids on the street have a game going in {behind}. They knocked to ask if you are coming out.',
homeBest:'The kids on the street have a game going in {behind}. Your {best} is still on the wall, and they knocked for you.',
homeHeir:'The kids on the street have a game going in {behind}. Your {parent}\'s {old} is still on the wall there. They knocked for you.',
lineMate:'{nick} wants you on {his} channel. Six overs in the lane.',
lineHome:'The street kids have a game on and knocked for you.'
};
GI.WORDS.FROM=FROM;
function castOf(p){try{return TC.ProFamily&&typeof TC.ProFamily.cast==='function'?TC.ProFamily.cast(p):null;}catch(e){return null;}}

function sender(p,home){
var K=castOf(p),nm;
if(home)nm=K&&K.par&&K.par.word==='dad'?'Dad':'Mum';
else nm=K&&K.mate&&K.mate.n?String(K.mate.n):'An old team-mate';
return{name:nm,kicker:'FROM '+upper(nm),title:'MESSAGE FROM '+upper(nm)};
}

GI.letter=function(p){
var c=GI.pending(p);
if(!c)return null;
var S=p.gi,home=c.id==='gully-home',who=sender(p,home),H=hostFor(p),text;
if(home){
var id=homeGround(p),v={behind:behind(id)},L=isObj(p.legacy)&&isObj(p.legacy.wall)?p.legacy.wall:null,best=GI.wallBest(p);
if(best){v.best=best;text=fillH(FROM.homeBest,{},v);}
else if(L&&typeof L.b==='number'){v.parent=L.g==='f'||(p.legacy&&p.legacy.g==='f')?'mum':'dad';v.old=upper(L.n)+' '+scoreTxt(L.b,L.no);text=fillH(FROM.homeHeir,{},v);}
else text=fillH(FROM.home,{},v);
}else{
var why=isObj(S.pend.why)?S.pend.why:null,prev=S.log.length?S.log[S.log.length-1]:null;
var fv={mate:who.name,n:why?NUMW[why.n]||why.n:'',opp:why&&why.opp||'them'},H2={nick:H.nick,chan:H.chan,his:H.his};
text=fillH(FROM.mate,H2,fv)+' '+fillH(prev?(prev.won?FROM.won:FROM.lost):FROM[why&&FROM[why.k]?why.k:'none'],H2,fv);
}
var o={};
for(var k in c)if(Object.prototype.hasOwnProperty.call(c,k))o[k]=c[k];
o.kicker=who.kicker;o.icon=home?'home':'news';o.text=text;o.from=who.name;
return o;
};



GI.message=function(p,o){
o=o||{};
var c=GI.letter(p),SUI=TC.ProStoriesUI;
if(!c|| !SUI||typeof SUI.tale!=='function')return null;
var home=c.id==='gully-home',who=sender(p,home),H=hostFor(p);
return{id:c.key,kind:home?'home':'message',icon:home?'home':'news',prio:2,title:who.title,
line:home?FROM.lineHome:fillH(FROM.lineMate,{nick:H.nick,chan:H.chan,his:H.his},{}),
open:function(){


var HU=TC.ProHomeUI;
if(home&&HU&&typeof HU.open==='function'){try{if(HU.open()!==false)return;}catch(eH){report(eH,'home.open');}}
GI.open(p,o);
}};
};

GI.open=function(p,o){
o=o||{};
var c=GI.letter(p),SUI=TC.ProStoriesUI;
if(!c|| !SUI||typeof SUI.tale!=='function'||QUEUED[c.key])return null;
var home=c.id==='gully-home',chose=null,key=c.key;
var undo=o.undo?o.undo(p,key):null;
QUEUED[key]=true;
return SUI.tale(c,p,{
onPick:function(id){
chose=id;
var r=GI.choose(p,id);
if(r&&r.ok&&id==='no'&&undo)undo(r);
try{if(o.save)o.save();}catch(e){report(e,'save');}
return r;
},
onLater:function(){},
onDone:function(){
delete QUEUED[key];
if(chose==='yes')root.setTimeout(function(){try{if(o.stage&&o.stage.clear)o.stage.clear();}catch(e){}GI.play(p,home?'home':'lofty');},0);
else if(o.refresh){try{o.refresh();}catch(e2){}}
}});
};
})(typeof window!=='undefined'?window:globalThis);
