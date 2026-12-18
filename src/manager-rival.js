
































(function(root){
'use strict';
var TC=root.TC=root.TC||{};
function M(){return TC.Manager||null;}
function X(){var m=M();return m&&m._x?m._x:null;}
function isObj(v){return!!v&&typeof v==='object'&& !Array.isArray(v);}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function arr(v){return Array.isArray(v)?v:[];}
function has(o,k){return!!o&&Object.prototype.hasOwnProperty.call(o,k);}
function upper(s){return s===null||s===undefined?'':String(s).toUpperCase();}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function surname(n){var s=String(n||'').split('. ');return s[s.length-1];}
var PERS=['mind','old','money','copy'];
var TUNE={gap:3,chance:0.55,first:3},LOG_N=12,PAST_N=4,MEN_N=80,KEEP_N=10;


var REHIRE={gap:2,wait:3,retireAge:60};
var NUMW=['None','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve'];





var WORDS={
kick:'THE RIVAL MANAGER',
intro:'THE RIVAL MANAGER: {rival} of {opp}, {pname}. {pline}',
eveNews:'{rival} ({opp}) on the match: {quote}',
h2h:'Head to head: you {yw}, {rivalS} {hw}',
h2hFirst:'Your first meeting.',
drawn:', {n} drawn',
derbyEve:'THE RIVAL MANAGER, before the derby. ',
eve:{
mind:{
first:['"I have heard a lot about {coach}. Most of it from {coach}."','"New faces are good for the game. We will see how long this one lasts."',
'"I wish {team} all the best. Not on the day, obviously."'],
ahead:['"I like playing {team}. It is relaxing."','"{coach} is learning. We all were once. Some of us learned quicker."',
'"I have a good record against {coach}. I keep it on the fridge."','"I always sleep well the night before we play {team}."'],
behind:['"Records are for statisticians."','"They have had some luck against us. Luck runs out. I have checked."',
'"I am not thinking about {coach}. I have not thought about {coach} all week."','"The head to head says what it says. I have stopped reading it."'],
level:['"{n} each. Someone has to go in front. It will be us."','"Level. I prefer it when it is not level."','"All square. I am not a fan of all square."']
},
old:{
first:['"Respect to {team}. Play the ball, not the coach."','"A new face across the way. I hope they like the nets. I always have."',
'"I am told {coach} likes laptops. Good luck to them. I mean it."'],
ahead:['"{coach} has done a good job. Not quite good enough, but good."','"It is a game of cricket. We have just been better at it, lately."',
'"Good side, {team}. We have the measure of them, for now."'],
behind:['"Fair play to {coach}. They have had the better of us. That will be discussed in the nets."','"{coach} knows the game. I will say that once and not again."',
'"We have been second best. The nets start at six tomorrow."'],
level:['"Even. That is how it should be between two decent sides."','"Level. The nets will decide it, as they always do."']
},
money:{
first:['"We looked at hiring {coach}. Then we looked at the price of a new scoreboard."','"We wish them well. We have also costed their squad."',
'"Welcome. Our chairman says hello, and that he could buy your ground."'],
ahead:['"We are winning this one. Money well spent, as the chairman keeps saying."','"Our record against {team} cost a lot. It was worth it."',
'"The chairman likes this fixture. He has had the head to head framed."'],
behind:['"Results will come. The chairman has ordered some."','"We have spent a lot of money to lose to {team}. The chairman would like it to stop."',
'"Money is not everything. The chairman disagrees, loudly."'],
level:['"Level. The chairman says that is not what he paid for."','"All square. The chairman has asked for a receipt."']
},
copy:{
first:['"I have watched {coach}\'s sides closely. Very closely."','"I like what {team} do. I may do some of it myself."',
'"We have our own ideas." The papers say they look familiar.'],
ahead:['"We beat them doing what they do. Only better."','"Copying is a compliment. Winning is a bigger one."',
'"We do what {team} do, a week later. It works."'],
behind:['"We will have a new plan." The papers say it is {team}\'s old plan.','"I am studying them. I study them a lot."',
'"Their plan is good. We are working on ours. It looks like theirs."'],
level:['"Level. We will do what works. Whatever they did last week."','"All square. We have studied their last match very carefully."']
}
},
res:{
won:['{rival} left before the presentations. A train to catch, apparently.','{rival} shook hands, then looked at the scoreboard for a long time.',
'{rival} said the pitch suited you. It was the same pitch.','A win over {rival}. The office whiteboard has been updated.',
'{rival} was asked about the result and talked about the weather.','{rival} congratulated you in writing. The writing was very small.'],
lost:['{rival} shook your hand for slightly too long.','{rival} waved at your dressing room. Your dressing room did not wave back.',
'{rival} thanked you for the game, and for the points.','{rival} said it was never in doubt. It was, for about an over.',
'A defeat to {rival}. The office whiteboard has been updated, unwillingly.','{rival} was gracious in victory. Too gracious.'],
drawn:['A draw with {rival}. Both of you claimed it at the press conference.','Honours even with {rival}. Neither of you looked pleased about it.',
'No winner. {rival} still found something to smile about.']
},
move:['{rival} has left {from} for {to}. Your fixture list has noticed.','{rival} is the new coach of {to}. {from} have started looking for another.',
'{rival} has moved to {to}. Someone at {from} has already taken the name off the door.'],
sacked:['{from} have sacked {rival}. The head to head stops at you {yw}, {rivalS} {hw}.','{rival} has been sacked by {from}. Your head to head ends at you {yw}, {rivalS} {hw}.'],
sackedWait:['{from} have sacked {rival}. The head to head stands at you {yw}, {rivalS} {hw}, for now.','{rival} has been sacked by {from}. Your head to head stands at you {yw}, {rivalS} {hw}. For now.'],
back:['{rival} is back in work, as the new coach of {to}. The head to head is where it was: you {yw}, {rivalS} {hw}.','{to} have appointed {rival}. The head to head picks up where it stopped: you {yw}, {rivalS} {hw}.'],
retired:['{rival} has retired from coaching. The head to head ends at you {yw}, {rivalS} {hw}.','{rival} has retired. {rivalS} says there is nothing left to prove. The head to head says you {yw}, {rivalS} {hw}.'],
yourMove:{
mind:['{rival} on your move to {team}: "Good luck to them. They will need it."','{rival} on your move to {team}: "Interesting. I hear the parking is terrible."'],
old:['{rival} on your move to {team}: "A good appointment. I mean that, mostly."','{rival} on your move to {team}: "Good luck. Keep the nets open late."'],
money:['{rival} on your move to {team}: "We were going to hire {coach}. Then we saw the fee."','{rival} on your move to {team}: "Our chairman says he could have paid more."'],
copy:['{rival} on your move to {team}: "Interesting move. I may make one like it."','{rival} on your move to {team}: "A bold choice. I have written it down."']
},
season:'The rivalry this season: you {w}, {rivalS} {l}',
verdict:{yours:'Yours this year.',his:'{rivalS}\'s this year.',level:'Level this year.'},
card:{you:'YOU',drawn:'DRAWN',first:'FIRST MEETING',said:'BEFORE THE MATCH',since:'YOUR RIVAL SINCE SEASON {s}',now:'NOW AT {opp}',out:'OUT OF THE GAME',past:'BEFORE {rival}'}
};


var Q={
who:'PAT CLIPBOARD · A WORD',
note:'Say nothing and nothing changes. The question goes once the {opp} match is played.',
hub:'A WORD',
silent:'You did not answer {player}. Nothing has changed.',
higher:{title:'BAT HIGHER?',ask:'{player} has made {r} runs in {i} innings at number {pos}. {He} would like to bat higher. {He} has said so twice, once to you.',
a:{label:'MOVE {HIM} UP',sub:'Two places up the order. {He} is happier.',done:'{player} bats at number {new} from the next match.'},
b:{label:'KEEP THE ORDER',sub:'{He} stays at number {pos}, a little less happy.',done:'{player} stays at number {pos}.'},
back:{a:{good:'{player} at number {new}: {runs} runs in {inns} innings since the move. It has worked.',poor:'{player} at number {new}: {runs} runs in {inns} innings since the move. {He} has asked to go back down, quietly.'},
b:{good:'{player} has made {runs} in {inns} innings since, at number {pos}. {He} has stopped asking.',poor:'{player}: {runs} runs in {inns} innings since. {He} has started asking again.'}}},
rest:{title:'A REST?',ask:'{player} is {age}. {He} asks for one match off. {His} knees have been asking for longer.',
a:{label:'REST {HIM}',sub:'Out for the next match, back after it. {He} is grateful.',done:'{player} sits out the {opp} match. {sub} comes in.'},
b:{label:'{HE} PLAYS',sub:'{He} plays. {He} understands, mostly.',done:'{player} plays. The knees have been told.'},
back:{a:{good:'Back from {his} rest, {player}: {did}. {He} recommends it.',poor:'Back from {his} rest, {player}: {did}. {He} says the knees are fine. The knees have not commented.'},
b:{good:'{player} played on: {did}. {He} has not mentioned the knees since.',poor:'{player} played on: {did}. {He} has mentioned the knees.'}}},
debut:{title:'A GAME FOR THE KID?',ask:'{player} is {age} and has not played a senior match. {He} would like one. {He} has also cleaned everyone\'s boots, unasked.',
a:{label:'GIVE {HIM} A GAME',sub:'In for the weakest man of {his} kind. SELECTION can change it back.',done:'{player} is in the XI for the {opp} match. {out} makes way.'},
b:{label:'NOT YET',sub:'{He} waits, a bit less keen.',done:'{player} waits for {his} chance.'},
back:{a:{good:'{player}\'s first matches: {did}. The boots are still clean.',poor:'{player}\'s first matches: {did}. {He} has learned a lot, {he} says, mostly about the short ball.'},
b:{any:'{player} is still waiting. {He} has started cleaning the coaches\' boots too.'}}},
armband:{title:'THE ARMBAND',ask:'{player} would like to captain the side. {He} has been reading a book about it.',
a:{label:'GIVE {HIM} THE ARMBAND',sub:'{He} captains from the next match. {other} will not love it.',done:'{player} captains the side from the {opp} match.'},
b:{label:'KEEP THE CAPTAIN',sub:'{He} goes back to the book, a little less happy.',done:'{other} keeps the armband.'},
back:{a:{any:'Matches with {player} as captain: {wl}. {He} has finished the book.'},
b:{any:'{player} has stopped mentioning the armband. {He} has lent the book to someone else.'}}},
homesick:{title:'HOMESICK',ask:'{player} is homesick. {He} would like to fly home for one match. {His} family have bought the ticket already.',
a:{label:'LET {HIM} GO',sub:'Out for the next match, back after it. {He} comes back happier.',done:'{player} flies home for the {opp} match. {sub} comes in.'},
b:{label:'WE NEED {HIM}',sub:'{He} stays, and is less happy about it.',done:'{player} stays. The ticket has been changed.'},
back:{a:{any:'{player} is back, with photographs. Since then: {did}.'},b:{any:'{player} stayed. Since then: {did}. {He} phones home after every match.'}}},
run:{title:'A RUN IN THE SIDE',ask:'{player} has sat out {n} matches running. {He} would like a run in the side, not a speech.',
a:{label:'PROMISE {HIM} GAMES',sub:'{need} of the next {of} matches. Break it and {he} goes at the season\'s end.',done:'You promised {player} games: {need} of the next {of}.'},
b:{label:'TELL {HIM} TO WAIT',sub:'{He} waits, not happily.',done:'{player} has been told to wait.'},
back:{a:{good:'You kept your word: {player} has played {x} of the last {n}.',poor:'You promised {player} games. {He} has played {x} of the last {n}, and has noticed.'},
b:{any:'Since {he} asked, {player} has played {x} of {n} matches.'}}},
veteran:{title:'NEXT SEASON?',ask:'{player} is {age}. {He} would like to know if {he} is in your plans for next season. {He} has asked the kit man too.',
a:{label:'YOU ARE IN MY PLANS',sub:'{He} is happier. {He} will remember you said it.',done:'You told {player} {he} is in your plans.'},
b:{label:'BE STRAIGHT WITH {HIM}',sub:'It depends on {his} form. {He} takes it well, nearly.',done:'You told {player} it depends on {his} form.'},
back:{a:{good:'{player} has played {x} of the last {n}. {He} believes you.',poor:'You told {player} {he} was in your plans. {He} has played {x} of the last {n}. {He} has noticed.'},
b:{any:'{player} has played {x} of the last {n} since your talk. {He} appreciated the honesty, eventually.'}}},
turner:{title:'THE GROUNDSMAN',ask:'The groundsman would like to prepare a turner for {opp}. The watering can has already been hidden.',
a:{label:'A TURNER, PLEASE',sub:'The brief for this match: dry, for the spinners.{cost}',done:'The groundsman is preparing a turner for {opp}.'},
b:{label:'AS IT COMES',sub:'The pitch as the weather makes it.',done:'The pitch for {opp} comes as it comes.'},
back:{a:{any:'The turner against {opp}: you {res}. The groundsman is taking the credit either way.'},b:{any:'The pitch against {opp} came as it came. The groundsman says it would have turned.'}}},
green:{title:'THE GROUNDSMAN',ask:'The groundsman would like to leave some grass on for {opp}. {quick} has offered to help water it.',
a:{label:'A GREEN ONE, PLEASE',sub:'The brief for this match: grass, for the seamers.{cost}',done:'The groundsman is leaving the grass on for {opp}.'},
b:{label:'AS IT COMES',sub:'The pitch as the weather makes it.',done:'The pitch for {opp} comes as it comes.'},
back:{a:{any:'The green one against {opp}: you {res}. The mower is back in its shed.'},b:{any:'The pitch against {opp} came as it came. The groundsman still talks about the grass he had to cut.'}}},
nets:{title:'EXTRA BOWLING',ask:'{player} would like to spend {his} training on {his} bowling. {He} has been practising in the car park.',
a:{label:'BOWLING IT IS',sub:'TRAINING: {he} works on {his} bowling from today.',done:'{player} works on {his} bowling in training.'},
b:{label:'KEEP THE PLAN',sub:'The coaches\' plan stays. {He} keeps the car park.',done:'{player} stays on the coaches\' plan.'},
back:{a:{any:'{player} since the bowling work: {wkts} wickets in {n} matches. The car park is quiet again.'},b:{any:'{player} has stuck to the coaches\' plan. The car park has a new dent.'}}},
fitness:{title:'FITTER',ask:'{player} wants to do extra fitness work. {He} has bought a skipping rope and is using it in the corridor.',
a:{label:'FITNESS IT IS',sub:'TRAINING: {he} works on {his} fitness from today.',done:'{player} works on {his} fitness in training.'},
b:{label:'KEEP THE PLAN',sub:'The coaches\' plan stays. The rope stays too.',done:'{player} stays on the coaches\' plan.'},
back:{a:{any:'{player} has done the extra fitness work. The corridor is safe again.'},b:{any:'{player} still skips in the corridor. The physio has put up a sign.'}}},
field:{title:'CATCHES',ask:'{player} wants more fielding practice. {He} has asked the coaches to hit {him} catches until it is dark.',
a:{label:'FIELDING IT IS',sub:'TRAINING: {he} works on {his} fielding from today.',done:'{player} works on {his} fielding in training.'},
b:{label:'KEEP THE PLAN',sub:'The coaches\' plan stays. The coaches go home on time.',done:'{player} stays on the coaches\' plan.'},
back:{a:{any:'{player} has taken a lot of catches in practice. The coaches have taken a lot of ice for their arms.'},b:{any:'{player} catches in the car park now, off the wall.'}}},
feud:{title:'A FALLING-OUT',ask:'{player} and {other} have fallen out over a parking space. The dressing room has picked sides.',
a:{label:'SIT THEM DOWN',sub:'Both a little happier. It takes an hour of your day.',done:'You sat {player} and {other} down. The parking space now belongs to the physio.'},
b:{label:'LET THEM SORT IT',sub:'Both a little grumpier, for now.',done:'{player} and {other} are sorting it out themselves.'},
back:{a:{any:'{player} and {other} share a lift now. The parking space is still empty.'},b:{any:'{player} and {other} have sorted it out. It took a while. It also took a second parking space.'}}},
wedding:{title:'A WEDDING',ask:'{player}\'s sister is getting married on the day of the {opp} match. {He} is meant to give a speech.',
a:{label:'GO TO THE WEDDING',sub:'Out for the next match, back after it. {He} is very grateful.',done:'{player} goes to the wedding. {sub} comes in.'},
b:{label:'THE MATCH FIRST',sub:'{He} plays, and sends a video of the speech.',done:'{player} plays. The speech will be a video.'},
back:{a:{any:'{player} is back from the wedding. Since then: {did}. The speech went well, {he} says.'},b:{any:'{player} played on the day. Since then: {did}. The video of the speech has been watched twice.'}}},
shirt:{title:'THE SHIRT',ask:'{player} would like the number 7 shirt. {other} has it, and has had it for years.',
a:{label:'GIVE {HIM} SEVEN',sub:'{player} happier, {other} less so.',done:'{player} wears number 7 from the next match.'},
b:{label:'SEVEN STAYS PUT',sub:'{He} keeps {his} own number, a little sulky.',done:'{other} keeps number 7.'},
back:{a:{any:'{player} in the number 7 shirt: {did}. {other} has a new number and a new sulk.'},b:{any:'{player} has stopped asking about the shirt. {He} has been seen measuring it.'}}},
media:{title:'THE CAMERAS',ask:'A TV channel wants {player} for an interview before the {opp} match. {He} has had a haircut, just in case.',
a:{label:'LET {HIM} DO IT',sub:'{He} enjoys it. The rest of the XI watch it twice.',done:'{player} does the interview. The haircut was worth it.'},
b:{label:'FOCUS ON THE MATCH',sub:'{He} focuses. The haircut goes to waste.',done:'No interview for {player}. The channel will try again.'},
back:{a:{any:'The interview went out. {player} since: {did}. {He} has a fan club now, of four.'},b:{any:'{player} since: {did}. The haircut has grown out.'}}},
mentor:{title:'A MENTOR',ask:'{player} has offered to look after {other}, the youngest in the squad. Lifts, advice, and where to sit at lunch.',
a:{label:'GOOD IDEA',sub:'Both a little happier.',done:'{player} looks after {other} from today.'},
b:{label:'NOT NOW',sub:'{player} is a little put out.',done:'{other} will find the way to lunch alone, for now.'},
back:{a:{any:'{other} since the lifts started: {did}. {player} says it is all {his} advice.'},b:{any:'{other} has found the way to lunch. It took two wrong turns.'}}},
school:{title:'THE OLD SCHOOL',ask:'{player}\'s old school has asked {him} to give out the prizes on the eve of the {opp} match. It is two hours on the bus.',
a:{label:'LET {HIM} GO',sub:'{He} enjoys it. A long day before a match.',done:'{player} gives out the prizes at {his} old school.'},
b:{label:'NOT THIS WEEK',sub:'{He} stays, a little put out.',done:'{player} has promised the school next year.'},
back:{a:{any:'The school has sent a thank-you card to the whole squad. {player} has put it on the wall.'},b:{any:'{player} has promised the school next year. The school has written it down.'}}},
meeting:{title:'A QUIET ROOM',ask:'{player} says the dressing room has gone quiet after {n} defeats in a row. {He} thinks a team meeting would help.',
a:{label:'CALL A MEETING',sub:'The XI a little happier. It goes on for an hour.',done:'You called a team meeting. It went on for an hour. Everyone stayed awake.'},
b:{label:'LET THE CRICKET TALK',sub:'{player} is a little put out.',done:'No meeting. The cricket will do the talking.'},
back:{a:{any:'Since the meeting: {wl}. {player} says it was the meeting.'},b:{any:'Since then: {wl}. {player} still thinks there should have been a meeting.'}}},
late:{title:'LATE FOR THE BUS',ask:'{player} was forty minutes late for the team bus. {He} says it was the traffic. There was no traffic.',
a:{label:'DROP {HIM} FOR A MATCH',sub:'Out for the next match, back after it. {He} is not happy.',done:'{player} sits out the {opp} match. {sub} comes in.'},
b:{label:'LET IT GO',sub:'{He} is relieved, and a little embarrassed.',done:'You let it go. {player} has bought an alarm clock.'},
back:{a:{any:'{player} has been early for every bus since. Twenty minutes early.'},b:{any:'{player} was late again last week. Ten minutes this time. Progress.'}}}
};
WORDS.q=Q;





var KINDS={
higher:{need:'xi',mood:{a:6,b: -3},back:3,fx:'up'},
rest:{need:'xi',mood:{a:5,b: -3},back:2,fx:'rest'},
debut:{need:'xi',mood:{a:10,b: -4},back:3,fx:'in'},
armband:{need:'xi',mood:{a:0,b: -3},back:3,fx:'armband'},
homesick:{need:'xi',mood:{a:8,b: -5},back:2,fx:'rest'},
run:{need:'',mood:{a:10,b: -4},back:4,fx:'promise'},
veteran:{need:'',mood:{a:6,b: -2,broken: -4},back:3,fx:''},
turner:{need:'prep',mood:{a:0,b:0},back:1,fx:'prep',prep:'turner'},
green:{need:'prep',mood:{a:0,b:0},back:1,fx:'prep',prep:'green'},
nets:{need:'train',mood:{a:3,b: -2},back:4,fx:'train',track:'bowl'},
fitness:{need:'train',mood:{a:3,b: -2},back:4,fx:'train',track:'fit'},
field:{need:'train',mood:{a:3,b: -2},back:4,fx:'train',track:'field'},
feud:{need:'',mood:{a:4,b: -2},o:{a:4,b: -2},back:3,fx:''},
wedding:{need:'xi',mood:{a:8,b: -5},back:2,fx:'rest'},
shirt:{need:'',mood:{a:4,b: -2},o:{a: -3,b:0},back:3,fx:''},
media:{need:'',mood:{a:5,b: -2},back:2,fx:''},
mentor:{need:'',mood:{a:4,b: -2},o:{a:4,b:0},back:3,fx:''},
school:{need:'',mood:{a:5,b: -3},back:2,fx:''},
meeting:{need:'',mood:{a:0,b: -2},xi:{a:2,b:0},back:3,fx:''},
late:{need:'xi',mood:{a: -6,b:2},back:3,fx:'rest'}
};
var ORDER=Object.keys(KINDS);

function grpOf(k){var n=KINDS[k]?KINDS[k].need:'';return n==='train'||n==='prep'?n:k;}


function vw(id){var x=X();return x?x.pview(id):null;}
function nm(ref){var x=X(),t=x?x.teamInfo(ref):null;return t?t.name:String(ref||'');}
function persOf(name){var x=X();return PERS[(x?x.hash('rival:'+(x.nameKey?x.nameKey(name):name)):0)%PERS.length];}
function persWords(p){var D=(TC.ManagerData&&TC.ManagerData.DERBY&&TC.ManagerData.DERBY.personas)||{};return D[p]||{name:upper(p),line:''};}

function say(mgr,key,list,vars,seed){
var m=M();
if(!list|| !list.length)return null;
if(m&&m._fresh&&typeof m._fresh.pick==='function'){var b=m._fresh.pick(mgr,key,list,vars,seed);if(b)return b.t;}
var x=X();
for(var i=0;i<list.length;i++){var t=x?x.fill(list[i],vars):null;if(t)return t;}
return null;
}
function fillOne(t,vars){var x=X();return x?x.fill(t,vars):null;}
function news(mgr,kind,text){var x=X();return text&&x?x.news(mgr,kind,text):null;}
function coachSurname(mgr){return mgr.short||surname(mgr.name);}


function fixRv(v){
if(!isObj(v)||typeof v.id!=='string'||typeof v.nm!=='string')return null;
var o={v:1,id:v.id,nm:v.nm,p:PERS.indexOf(v.p)>=0?v.p:'old',s0:Math.max(1,Math.floor(num(v.s0,1))),at:typeof v.at==='string'?v.at:null,
h:arr(v.h).length===3?v.h.map(function(n){return Math.max(0,Math.floor(num(n,0)));}):[0,0,0],
lg:arr(v.lg).filter(function(e){return Array.isArray(e)&&e.length>=2;}).slice(-LOG_N),
mine:arr(v.mine).filter(function(r){return typeof r==='string';}).slice(0,4),
past:arr(v.past).filter(isObj).slice(-PAST_N)};
if(isObj(v.gone)){
o.gone={s:num(v.gone.s,0),k:String(v.gone.k||'gone'),from:typeof v.gone.from==='string'?v.gone.from:null};
if(v.gone.wait){o.gone.wait=1;o.gone.a=Math.floor(num(v.gone.a,50));}
}
if(isObj(v.c))o.c={a:Math.floor(num(v.c.a,50)),r:Math.floor(num(v.c.r,30)),st:typeof v.c.st==='string'?v.c.st:null};
if(num(v.rh,0)>0)o.rh=Math.floor(v.rh);
if(typeof v.ev==='string')o.ev=v.ev;
if(typeof v.q==='string')o.q=v.q;
if(v.met)o.met=1;
return o;
}

function coachAt(mgr,rv){
if(!rv)return null;
if(rv.id.indexOf('nc:')===0){
var code=rv.id.slice(3),n=mgr.derby&&isObj(mgr.derby.nc)?mgr.derby.nc[code]:null;
return isObj(n)&&n.name===rv.nm?{ref:'nat:'+code,c:n}:null;
}
var C=mgr.market&&isObj(mgr.market.coaches)?mgr.market.coaches:null;
if(!C)return null;
for(var ref in C)if(has(C,ref)&&isObj(C[ref])&&C[ref].id===rv.id)return{ref:ref,c:C[ref]};
return null;
}

function coachOf(mgr,ref){
var C=mgr.market&&isObj(mgr.market.coaches)?mgr.market.coaches:null,c=C&&isObj(C[ref])?C[ref]:null;
if(c&&c.id&&c.name)return{id:c.id,name:c.name};
if(String(ref).indexOf('nat:')===0&&mgr.derby&&isObj(mgr.derby.nc)){
var n=mgr.derby.nc[String(ref).slice(4)];
if(isObj(n)&&n.name)return{id:'nc:'+String(ref).slice(4),name:n.name};
}
return null;
}


function pickRival(mgr){
var x=X(),posts=arr(mgr.posts).slice().sort(function(a,b){return(a.kind==='national')-(b.kind==='national');});
var past={};
if(mgr.rv){past[mgr.rv.id]=1;arr(mgr.rv.past).forEach(function(q){past[q.id]=1;});}
for(var i=0;i<posts.length;i++){


var p=posts[i],d=x.derbyOf?x.derbyOf(p.ref):null,cur=mgr.cur,mine=x.teamInfo(p.ref)||{},best=null,bd=1e9;
if(cur&&isObj(cur.comps))Object.keys(cur.comps).sort().forEach(function(k){
var cp=cur.comps[k];
if(!cp||cp.type!=='league'||arr(cp.teams).indexOf(p.ref)<0)return;
cp.teams.forEach(function(r){
if(r===p.ref||x.postFor(mgr,r)||(d&&d.ref===r))return;
var co=coachOf(mgr,r),t=x.teamInfo(r)||{};
if(!co||past[co.id])return;
var dd=Math.abs(num(t.strength,0.5)-num(mine.strength,0.5))+(x.hash(mgr.id+':rvp:'+r)%100)/1e5;
if(dd<bd){bd=dd;best={id:co.id,name:co.name,ref:r};}
});
});
if(best)return best;
var c=d?coachOf(mgr,d.ref):null;
if(c&& !past[c.id]&& !x.postFor(mgr,d.ref))return{id:c.id,name:c.name,ref:d.ref};
}
return null;
}

function rvOf(mgr){
if(mgr.rv&& !mgr.rv.gone)return mgr.rv;
if(mgr.rv&&mgr.rv.gone)return null;
var r=pickRival(mgr);
if(!r)return null;
mgr.rv={v:1,id:r.id,nm:r.name,p:persOf(r.name),s0:mgr.season,at:r.ref,h:[0,0,0],lg:[],mine:postRefs(mgr),past:[]};
return mgr.rv;
}
function postRefs(mgr){return arr(mgr.posts).map(function(p){return p.ref;}).sort();}
function rvVars(mgr,rv,extra){
var v={rival:rv.nm,rivalS:surname(rv.nm),yw:rv.h[0],hw:rv.h[1],coach:coachSurname(mgr)};
for(var k in extra)if(has(extra,k))v[k]=extra[k];
return v;
}
function drawnBit(n){return n?fillOne(WORDS.drawn,{n:n}):'';}
function h2hLine(mgr,rv){return rv.h[0]+rv.h[1]+rv.h[2]?fillOne(WORDS.h2h,rvVars(mgr,rv))+drawnBit(rv.h[2])+'.':WORDS.h2hFirst;}

function track(mgr){
var rv=mgr.rv;
if(!rv||rv.gone)return;
var at=coachAt(mgr,rv),x=X();
if(at&&rv.id.indexOf('nc:')!==0)rv.c={a:Math.floor(num(at.c.age,50)),r:Math.floor(num(at.c.rep,30)),st:typeof at.c.style==='string'?at.c.style:null};
if(at&&at.ref!==rv.at){
var from=rv.at;
rv.at=at.ref;
if(from)news(mgr,'rival',say(mgr,'rv:mv',WORDS.move,rvVars(mgr,rv,{from:nm(from),to:nm(at.ref)}),mgr.id+':rvmv:'+mgr.season+':'+at.ref));
}else if(!at){
var log=mgr.market&&Array.isArray(mgr.market.log)?mgr.market.log:[],k='retired',from2=rv.at;
for(var i=log.length-1;i>=0;i--)if(log[i]&&log[i].name===rv.nm&&(log[i].k==='sacked'||log[i].k==='retired')){k=log[i].k;from2=log[i].ref||from2;break;}
rv.gone={s:mgr.season,k:k,from:from2||null};


var age=(rv.c?rv.c.a:50)+1;
if(k==='sacked'&&rv.id.indexOf('nc:')!==0&&age+REHIRE.gap-1<REHIRE.retireAge){rv.gone.wait=1;rv.gone.a=age;}
news(mgr,'rival',say(mgr,'rv:mv',k==='sacked'?(rv.gone.wait?WORDS.sackedWait:WORDS.sacked):WORDS.retired,rvVars(mgr,rv,{from:nm(from2)}),mgr.id+':rvgo:'+mgr.season));
}
var mine=postRefs(mgr),had=arr(rv.mine),fresh=mine.filter(function(r){return had.indexOf(r)<0;});
rv.mine=mine;
if(fresh.length&& !rv.gone&&x)news(mgr,'rival',say(mgr,'rv:mv',WORDS.yourMove[rv.p]||WORDS.yourMove.old,rvVars(mgr,rv,{team:nm(fresh[0])}),mgr.id+':rvym:'+mgr.season+':'+fresh[0]));
}
function stateOf(rv){var a=rv.h[0],b=rv.h[1];return!(a+b+rv.h[2])?'first':b>a?'ahead':a>b?'behind':'level';}

function sides(mgr,fx){
var x=X();
if(!fx|| !fx.a|| !fx.b||fx.kind==='auction')return null;
var mine=x.postFor(mgr,fx.a)?fx.a:x.postFor(mgr,fx.b)?fx.b:null;
return mine?{mine:mine,opp:mine===fx.a?fx.b:fx.a,p:x.postFor(mgr,mine)}:null;
}

function rvEve(mgr,fx){
var sd=sides(mgr,fx),rv=mgr.rv;
if(!sd|| !rv||rv.gone||rv.at!==sd.opp||rv.ev===fx.k)return;
var st=stateOf(rv),E=WORDS.eve[rv.p]||WORDS.eve.old,P=persWords(rv.p);
var vars=rvVars(mgr,rv,{team:nm(sd.mine),opp:nm(sd.opp),n:NUMW[rv.h[0]]||String(rv.h[0])});

var D=mgr.derby&&isObj(mgr.derby.press)?mgr.derby.press['s'+mgr.season+':'+fx.k]:null,quote,t;
if(D&& !D.none&&D.by===rv.nm&&D.t){quote=D.t;t=(rv.met?WORDS.derbyEve:'')+h2hLine(mgr,rv);}
else{
quote=say(mgr,'rv:eve',E[st]||E.level,vars,mgr.id+':rveve:'+mgr.season+':'+fx.k)||'"No comment."';
t=fillOne(WORDS.eveNews,rvVars(mgr,rv,{opp:nm(sd.opp),quote:quote}))+' '+h2hLine(mgr,rv);
}
rv.ev=fx.k;rv.q=quote;
if(!rv.met)t=fillOne(WORDS.intro,rvVars(mgr,rv,{opp:nm(sd.opp),pname:P.name,pline:P.line}))+' '+t;
rv.met=1;
news(mgr,'rival',t);
}

function rvMatch(mgr,fm,side,fx,mine){
var rv=mgr.rv;
if(!rv||rv.gone)return null;
var opp=fm.teams[side==='A'?'B':'A'].ref,at=coachAt(mgr,rv);
if(!at||at.ref!==opp)return null;
var res=fm.result||{},won=res.winner===side,lost= !!res.winner&& !won,r=won?'W':lost?'L':'D';
rv.h[won?0:lost?1:2]++;
rv.lg.push([mgr.season,r,mine,opp]);
if(rv.lg.length>LOG_N)rv.lg.splice(0,rv.lg.length-LOG_N);
var text=say(mgr,'rv:res',WORDS.res[won?'won':lost?'lost':'drawn'],rvVars(mgr,rv,{opp:nm(opp),team:nm(mine)}),mgr.id+':rvres:'+mgr.season+':'+(fx?fx.k:''));
if(text)news(mgr,'rival',text+' '+h2hLine(mgr,rv));
var P=persWords(rv.p),sn=seasonOf(rv,mgr.season);
return{name:rv.nm,short:surname(rv.nm),persona:rv.p,personaName:P.name,team:nm(opp),r:r,you:rv.h[0],him:rv.h[1],d:rv.h[2],line:text||'',
season:sn,quote:rv.ev===(fx&&fx.k)?rv.q||null:null};
}
function seasonOf(rv,s){var o={w:0,l:0,d:0};rv.lg.forEach(function(e){if(e[0]===s)o[e[1]==='W'?'w':e[1]==='L'?'l':'d']++;});return o;}
function rvEnd(mgr){
var rv=mgr.rv;
if(!rv)return;
var o=seasonOf(rv,mgr.season);
if(o.w+o.l+o.d){
var vars=rvVars(mgr,rv,{w:o.w,l:o.l});
news(mgr,'rival',fillOne(WORDS.season,vars)+drawnBit(o.d)+'. '+fillOne(WORDS.verdict[o.w>o.l?'yours':o.l>o.w?'his':'level'],vars));
}
track(mgr);
}


function freshChairs(mgr,rv){
var x=X(),Mk=mgr.market,out=[],from=rv.gone?rv.gone.from:null,avoid={};
if(!Mk|| !isObj(Mk.coaches))return out;
arr(mgr.posts).forEach(function(p){avoid[p.ref]=1;var d=x.derbyOf?x.derbyOf(p.ref):null;if(d)avoid[d.ref]=1;});
var named={};
arr(Mk.log).forEach(function(e){if(e&&e.k==='appointed')named[e.ref+'|'+e.name]=1;});
arr(Mk.vacancies).forEach(function(v){
var c=v&&Mk.coaches[v.ref];
if(!c||v.open|| !isObj(v.filled)||v.filled.you||v.filled.from||v.filled.name!==c.name||avoid[v.ref]||v.ref===from||v.ref.indexOf('nat:')===0)return;
if(c.since!==mgr.season||c.seasons||c.w||c.l||named[v.ref+'|'+c.name]||x.postFor(mgr,v.ref))return;
out.push({ref:v.ref,c:c,v:v});
});
var kind=function(r){return String(r).split(':')[0];},tier={club:0,dom:1,tpl:2},k0=from?kind(from):'dom';
out.sort(function(a,b){
var da=Math.abs(num(tier[kind(a.ref)],1)-num(tier[k0],1)),db=Math.abs(num(tier[kind(b.ref)],1)-num(tier[k0],1));
return da-db||num(tier[kind(a.ref)],1)-num(tier[kind(b.ref)],1)||(a.ref<b.ref? -1:1);
});
return out;
}

function nameTaken(mgr,name){
var Mk=mgr.market,k,taken=false;
if(Mk&&isObj(Mk.coaches))for(k in Mk.coaches)if(has(Mk.coaches,k)&&isObj(Mk.coaches[k])&&Mk.coaches[k].name===name)taken=true;
if(mgr.dyn&&isObj(mgr.dyn.posts))for(k in mgr.dyn.posts)if(has(mgr.dyn.posts,k)&&isObj(mgr.dyn.posts[k])&&isObj(mgr.dyn.posts[k].staff)){
var st=mgr.dyn.posts[k].staff;
for(var r in st)if(has(st,r)&&isObj(st[r])&&st[r].name===name)taken=true;
}
if(mgr.derby&&isObj(mgr.derby.nc))for(k in mgr.derby.nc)if(has(mgr.derby.nc,k)&&isObj(mgr.derby.nc[k])&&mgr.derby.nc[k].name===name)taken=true;
return taken;
}


function rvWait(mgr,rv){
var g=rv.gone,out=mgr.season-g.s,age=num(g.a,50)+out-1;
if(out<REHIRE.gap)return;
var ch=age<REHIRE.retireAge&& !nameTaken(mgr,rv.nm)?freshChairs(mgr,rv)[0]:null;
if(ch){
var c0=ch.c,Mk=mgr.market;
Mk.coaches[ch.ref]={id:rv.id,name:rv.nm,age:age,rep:rv.c?clamp(rv.c.r,1,99):c0.rep,style:rv.c&&rv.c.st?rv.c.st:c0.style,since:mgr.season,seasons:0,w:0,l:0};
ch.v.filled={name:rv.nm};
Mk.log.push({s:mgr.season,w:0,k:'appointed',ref:ch.ref,name:rv.nm,back:1});
delete rv.gone;delete rv.ev;delete rv.q;
rv.at=ch.ref;rv.rh=(rv.rh|0)+1;
rv.c={a:age,r:Mk.coaches[ch.ref].rep,st:Mk.coaches[ch.ref].style};
news(mgr,'rival',say(mgr,'rv:mv',WORDS.back,rvVars(mgr,rv,{to:nm(ch.ref)}),mgr.id+':rvback:'+mgr.season));
return;
}
if(age>=REHIRE.retireAge||out>=REHIRE.gap+REHIRE.wait-1){
delete g.wait;delete g.a;
g.k='retired';
news(mgr,'rival',say(mgr,'rv:mv',WORDS.retired,rvVars(mgr,rv,{}),mgr.id+':rvret:'+mgr.season));
}
}
function rvAdvance(mgr){
var rv=mgr.rv;
if(rv&&rv.gone&&rv.gone.wait){rvWait(mgr,rv);rv=mgr.rv;}
if(rv&&rv.gone&&rv.gone.wait){}
else if(rv&&rv.gone&&rv.gone.s<mgr.season){
var past=arr(rv.past).concat([{id:rv.id,nm:rv.nm,p:rv.p,h:rv.h.slice(),s0:rv.s0,s1:rv.gone.s,k:rv.gone.k}]).slice(-PAST_N);
mgr.rv=null;
var nx=rvOf(mgr);
if(nx)nx.past=past;
else mgr.rv=fixRv({v:1,id:rv.id,nm:rv.nm,p:rv.p,s0:rv.s0,at:null,h:rv.h,lg:rv.lg,mine:rv.mine,past:arr(rv.past),gone:rv.gone});
}else if(!rv)rvOf(mgr);
track(mgr);
}

function rivalView(mgr){
var rv=mgr&&mgr.rv;
if(!rv)return null;
var P=persWords(rv.p);
return{name:rv.nm,short:surname(rv.nm),persona:rv.p,personaName:P.name,personaLine:P.line,team:rv.at?nm(rv.at):null,ref:rv.at,gone:rv.gone?rv.gone.k:null,
waiting: !!(rv.gone&&rv.gone.wait),rehired:rv.rh|0,
since:rv.s0,you:rv.h[0],him:rv.h[1],d:rv.h[2],played:rv.h[0]+rv.h[1]+rv.h[2],log:rv.lg.slice(-6).map(function(e){return{s:e[0],r:e[1],team:nm(e[3])};}),
season:seasonOf(rv,mgr.season),past:arr(rv.past).map(function(q){return{name:q.nm,personaName:persWords(q.p).name,you:q.h[0],him:q.h[1],d:q.h[2],s0:q.s0,s1:q.s1,why:q.k};})};
}

function versus(mgr,opp){
var rv=mgr&&mgr.rv;
if(!rv||rv.gone|| !opp||rv.at!==opp)return null;
var at=coachAt(mgr,rv);
if(!at||at.ref!==opp)return null;
var v=rivalView(mgr);
v.quote=rv.q&&rv.ev&&mgr.cur&&mgr.cur.pending&&mgr.cur.pending.k===rv.ev?rv.q:null;
v.first= !v.played;
return v;
}


function fixSq(v){
if(!isObj(v))return null;
var o={v:1,seq:Math.max(0,Math.floor(num(v.seq,0))),n:Math.max(0,Math.floor(num(v.n,0))),last:Math.floor(num(v.last,-99)),
l:arr(v.l).filter(function(q){return isObj(q)&&KINDS[q.k]&&typeof q.id==='string'&&typeof q.pid==='string';}).slice(-KEEP_N),
men:arr(v.men).filter(function(s){return typeof s==='string';}).slice(-MEN_N),ks:{}};
if(isObj(v.ks))for(var k in v.ks)if(has(v.ks,k)&&(KINDS[k]||k==='train'||k==='prep'))o.ks[k]=num(v.ks[k],0);
if(isObj(v.top)&&typeof v.top.id==='string')o.top={id:v.top.id,ref:String(v.top.ref||''),n:num(v.top.n,0)};
return o;
}
function sqOf(mgr){if(!isObj(mgr.sq))mgr.sq={v:1,seq:0,n:0,last: -99,l:[],men:[],ks:{}};return mgr.sq;}
function openQ(mgr){var s=mgr.sq;if(!s)return null;for(var i=s.l.length-1;i>=0;i--)if(s.l[i].st==='open')return s.l[i];return null;}
function kindOfMan(v){return!v?'':v.keeper?'wk':v.role==='batter'?'bat':v.role==='allrounder_pace'||v.role==='allrounder_spin'?'ar':'bowl';}

function benchFor(mgr,ref,fk,xi,id){
var x=X(),pool=x.poolOf(mgr,ref,fk),want=kindOfMan(vw(id)),best=null,bs= -1e9,any=null,as= -1e9;
pool.forEach(function(b){
if(xi.indexOf(b)>=0||b===id||x.injury(mgr,b))return;
var v=vw(b);
if(!v)return;
var s=x.worthOf(v);
if(kindOfMan(v)===want&&s>bs){bs=s;best=b;}
if(want!=='wk'&&s>as){as=s;any=b;}
});
return best||any;
}

function seasonBat(mgr,ref,id){var cs=mgr.cur&&mgr.cur.stats&&mgr.cur.stats[ref];var q=cs&&cs.bat?cs.bat[id]:null;return q?{r:num(q[0],0),i:num(q[1],0)}:{r:0,i:0};}
function seniorPlayed(mgr,id){var x=X(),r=x.recOf?x.recOf(id):null;return!!(r&&r.S&&(r.S.T20||r.S.FC||r.S.ODI||r.S.TEST||r.S.T10));}

var TRIG={
higher:function(c){
var out=null;
c.xi.forEach(function(id,i){
if(out||i<4||i>6||c.used[id])return;
var v=vw(id),b=seasonBat(c.mgr,c.ref,id);
if(!v|| !(v.role==='batter'||kindOfMan(v)==='ar')||b.i<3||b.r/b.i<20)return;
out={pid:id,vars:{r:b.r,i:b.i,pos:i+1,'new':Math.max(1,i-1)}};
});
return out;
},
rest:function(c){return firstOf(c,c.xi,function(v,id){return v.age>=31&&c.xi.indexOf(id)>=0&&benchFor(c.mgr,c.ref,c.fk,c.xi,id);},function(v){return{age:v.age};});},
debut:function(c){return firstOf(c,c.pool,function(v,id){return v.age<=21&&c.xi.indexOf(id)<0&& !seniorPlayed(c.mgr,id)&&weakestFor(c,id);},function(v){return{age:v.age};});},
armband:function(c){
var x=X(),cap=null;
try{cap=M().xiRoles(c.mgr,c.ref,c.fk).captain;}catch(e){cap=null;}
if(!cap)return null;
var cv=vw(cap),top=c.xi.slice().sort(function(a,b){return x.worthOf(vw(b))-x.worthOf(vw(a));}).slice(0,3);
var r=firstOf(c,top,function(v,id){return id!==cap&&v.age>=29&& !v.keeper;},function(){return{other:cv?cv.name:'The captain'};});
if(r)r.o=cap;
return r;
},
homesick:function(c){var nat=(X().teamInfo(c.ref)||{}).nation;return nat?firstOf(c,c.xi,function(v,id){return v.nation&&v.nation!==nat&&benchFor(c.mgr,c.ref,c.fk,c.xi,id);},null):null;},
run:function(c){
var P=c.mgr.mor&&c.mgr.mor.p?c.mgr.mor.p:{};
return firstOf(c,c.pool,function(v,id){var J=P[id];return c.xi.indexOf(id)<0&&J&&(J.out|0)>=2&& !J.prom&& !J.ask&& !J.go&&num(J.m,60)<60;},
function(v,id){var T=X().TUNE.mor;return{n:P[id].out|0,need:T.promised[0],of:T.promised[1]};});
},
veteran:function(c){return c.mgr.cur&&c.mgr.cur.week>=8?firstOf(c,c.pool,function(v){return v.age>=33;},function(v){return{age:v.age};}):null;},
turner:function(c){return prepTrig(c,'turner',function(v){return v.role==='spin'||v.role==='allrounder_spin';});},
green:function(c){return prepTrig(c,'green',function(v){return v.role==='pace'||v.role==='allrounder_pace';});},
nets:function(c){return trainTrig(c,'bowl',function(v){return kindOfMan(v)==='ar'||v.role==='batter';});},
fitness:function(c){return trainTrig(c,'fit',function(v){return v.age>=28;});},
field:function(c){return trainTrig(c,'field',function(v){return kindOfMan(v)==='bowl';});},
feud:function(c){return pairTrig(c,c.xi,c.xi,function(a,b){return Math.abs(a.age-b.age)<=6;});},
wedding:function(c){return firstOf(c,c.xi,function(v,id){return v.age>=22&&v.age<=34&&benchFor(c.mgr,c.ref,c.fk,c.xi,id);},null);},
shirt:function(c){return pairTrig(c,c.xi,c.xi,function(a,b){return a.age+3<=b.age;});},
media:function(c){
var L=c.mgr.sq&&c.mgr.sq.top&&c.mgr.sq.top.ref===c.ref?c.mgr.sq.top.id:null;
return L?firstOf(c,[L],function(){return true;},null):null;
},
mentor:function(c){return pairTrig(c,c.pool,c.pool,function(a,b){return a.age>=30&&b.age<=20;});},
school:function(c){return firstOf(c,c.xi,function(v){return v.age<=26;},null);},
meeting:function(c){
var run=c.mgr.story&&c.mgr.story.run?num(c.mgr.story.run[c.ref],0):0;
if(run<2)return null;
var x=X(),sen=c.xi.slice().sort(function(a,b){return num((vw(b)||{}).age,0)-num((vw(a)||{}).age,0);});
var r=firstOf(c,sen,function(v){return v.age>=27;},null);
if(r)r.vars.n=run;
return r;
},
late:function(c){return firstOf(c,c.xi,function(v,id){return v.age<=27&&benchFor(c.mgr,c.ref,c.fk,c.xi,id);},null);}
};

function firstOf(c,list,ok,vars){
var x=X(),n=list.length,at=n?x.hash(c.mgr.id+':sqm:'+c.mgr.sq.seq+':'+c.k)%n:0;
for(var i=0;i<n;i++){
var id=list[(at+i)%n],v=vw(id);
if(!v||c.used[id]||x.injury(c.mgr,id)|| !ok(v,id))continue;
return{pid:id,vars:vars?vars(v,id)||{}:{}};
}
return null;
}
function pairTrig(c,la,lb,ok){
var a=firstOf(c,la,function(v,id){return lb.some(function(o){var w=vw(o);return o!==id&&w&& !c.used[o]&& !X().injury(c.mgr,o)&&ok(v,w);});},null);
if(!a)return null;
var va=vw(a.pid),o=null;
lb.forEach(function(b){var w=vw(b);if(!o&&b!==a.pid&&w&& !c.used[b]&& !X().injury(c.mgr,b)&&ok(va,w))o=b;});
if(!o)return null;
a.o=o;a.vars.other=vw(o).name;
return a;
}
function weakestFor(c,id){
var x=X(),want=kindOfMan(vw(id)),out=null,low=1e9;
c.xi.forEach(function(b){var w=vw(b);if(!w||w.keeper||kindOfMan(w)!==want)return;var s=x.worthOf(w);if(s<low){low=s;out=b;}});
return out;
}
function prepTrig(c,kind,isK){
var x=X(),fx=c.fx;
if(!TC.Pitch|| !fx||fx.neutral||(fx.home||fx.a)!==c.ref||(c.mgr.prep&&c.mgr.prep.k===fx.k))return null;
var n=c.xi.filter(function(id){var v=vw(id);return v&&isK(v);}).length;
if(n<2)return null;
var quick=null;
c.xi.forEach(function(id){var v=vw(id);if(!quick&&v&&(v.role==='pace'||v.role==='allrounder_pace'))quick=v.name;});
var info=null;
try{info=M().prepInfo(c.mgr,fx);}catch(e){info=null;}
if(!info|| !info.can)return null;
var cost=0;
arr(info.options).forEach(function(o){if(o.k===kind)cost=num(o.cost,0);});
return{pid:'#ground',vars:{quick:quick||'The opening bowler',cost:cost?' It costs '+x.money(cost)+' on THE BOOKS.':''}};
}
function trainTrig(c,track,ok){
var x=X();
if(!x.hasDyn(c.p))return null;
var tv=null;
try{tv=M().dynasty.training(c.mgr,c.ref);}catch(e){tv=null;}
if(!tv)return null;
var cur={};
arr(tv.players).forEach(function(r){cur[r.id]=r.track;});
return firstOf(c,c.pool,function(v,id){return has(cur,id)&&cur[id]!==track&&ok(v);},null);
}

function sqEve(mgr,fx){
var x=X(),sd=sides(mgr,fx),s=sqOf(mgr);
if(!sd|| !sd.p||sd.p.auto||sd.p.kind==='national'||openQ(mgr))return null;
if(s.n<TUNE.first||s.n-s.last<TUNE.gap)return null;
if(mgr.story&&mgr.story.dec&&mgr.story.dec.st==='open')return null;
if(x.hash(mgr.id+':sq:'+s.n+':'+fx.k)%1000>=TUNE.chance*1000)return null;
var fk=M().formatKey(sd.p,fx.f),pool=x.poolOf(mgr,sd.mine,fk),xi=x.xiFor(mgr,sd.mine,fk).slice(),used={};

var dx=(x.delegated?x.delegated(mgr,'xi'):false)||x.formatsOf(sd.p).indexOf(fk)<0;
s.men.forEach(function(id){used[id]=1;});
var kinds=ORDER.filter(function(k){return num(s.ks[grpOf(k)],-9)<mgr.season&& !(KINDS[k].need==='xi'&&dx);});
if(!kinds.length)return null;
var at=x.hash(mgr.id+':sqk:'+mgr.season+':'+s.n)%kinds.length;
for(var i=0;i<kinds.length;i++){
var k=kinds[(at+i)%kinds.length],c={mgr:mgr,p:sd.p,ref:sd.mine,fk:fk,fx:fx,opp:sd.opp,xi:xi,pool:pool,used:used,k:k},t=null;
try{t=TRIG[k](c);}catch(e){t=null;}
if(!t)continue;
s.seq++;
var q={id:'q'+s.seq,k:k,pid:t.pid,o:t.o||null,ref:sd.mine,fk:fk,fx:fx.k,opp:sd.opp,s:mgr.season,w:mgr.cur?mgr.cur.week:0,n0:s.n,st:'open',v:t.vars||{}};
s.l.push(q);
if(s.l.length>KEEP_N)s.l.splice(0,s.l.length-KEEP_N);
s.last=s.n;s.ks[grpOf(k)]=mgr.season;
if(t.pid.charAt(0)!=='#')s.men.push(t.pid);
if(s.men.length>MEN_N)s.men.splice(0,s.men.length-MEN_N);
news(mgr,'moment',upper(Q[k].title)+': '+(qText(mgr,q,Q[k].ask)||''));
return q;
}
return null;
}
function qVars(mgr,q,extra){
var v=vw(q.pid),o=q.o?vw(q.o):null,s=q.sub?vw(q.sub):null,out=q.out?vw(q.out):null;
var vars={player:v?v.name:'The groundsman',pron:v||undefined,other:o?o.name:q.v.other,opp:nm(q.opp),team:nm(q.ref),sub:s?s.name:null,out:out?out.name:null};
for(var k in q.v)if(has(q.v,k)&&vars[k]===undefined)vars[k]=q.v[k];
if(q.v.other&& !vars.other)vars.other=q.v.other;
for(var e in extra)if(has(extra,e))vars[e]=extra[e];
if(!v)delete vars.pron;
return vars;
}
function qText(mgr,q,t,extra){var x=X();return t?x.fill(t,qVars(mgr,q,extra)):null;}
function pronBig(mgr,q,t){
var v=vw(q.pid),x=X(),s=x.fill(t,qVars(mgr,q))||t;
if(TC.Pron&&v){try{s=TC.Pron.fill(s,v);}catch(e){}}
return s;
}

function momentView(mgr){
var q=mgr?openQ(mgr):null;
if(!q)return null;
var W=Q[q.k],v=vw(q.pid),x=X(),mood=null;
try{mood=v?x.moodWord(x.moodNum(mgr,q.pid)):null;}catch(e){mood=null;}
var lab=function(a){return upper(pronBig(mgr,q,W[a].label));};
return{id:q.id,k:q.k,title:W.title,who:Q.who,name:v?v.name:null,short:v?v.short:null,pid:v?q.pid:null,age:v?v.age:null,mood:mood,
team:nm(q.ref),opp:nm(q.opp),text:qText(mgr,q,W.ask)||'',a:{label:lab('a'),sub:qText(mgr,q,W.a.sub)||''},b:{label:lab('b'),sub:qText(mgr,q,W.b.sub)||''},
note:x.fill(Q.note,{opp:nm(q.opp)})||''};
}
function moodIf(mgr,id,d,ref){var x=X();if(id&&id.charAt(0)!=='#'&&d)x.moodShift(mgr,id,d,ref);}

function apply(mgr,q,a){
var x=X(),K=KINDS[q.k],W=Q[q.k],p=x.postFor(mgr,q.ref),err=null;
if(!p)return{error:'post'};
if(a==='a'){
if(K.fx==='up'||K.fx==='in'||K.fx==='rest'||K.fx==='armband'){
var ids=x.xiFor(mgr,q.ref,q.fk).slice(),at=ids.indexOf(q.pid),roles=null;
if(K.fx==='up'){if(at<0)err='xi';else{ids.splice(at,1);ids.splice(Math.max(0,at-2),0,q.pid);q.v['new']=Math.max(1,at-1);}}
else if(K.fx==='in'){
if(at>=0)err='xi';
else{var wk=weakestFor({xi:ids},q.pid);if(!wk)err='xi';else{ids[ids.indexOf(wk)]=q.pid;q.out=wk;}}
}else if(K.fx==='rest'){
var sub=at>=0?benchFor(mgr,q.ref,q.fk,ids,q.pid):null;
if(!sub)err='xi';else{ids[at]=sub;q.sub=sub;q.at=at;q.rs=1;}
}else if(K.fx==='armband'){if(at<0)err='xi';else roles={captain:q.pid};}
if(!err){var r=M().setXI(mgr,q.ref,q.fk,ids,roles);if(!r||r.error)err='xi';}
if(err)return{error:err,text:'That does not fit the XI now. Change it in SELECTION.'};
}else if(K.fx==='promise'){
var J=x.morOf(mgr).p[q.pid]||(x.morOf(mgr).p[q.pid]={m:x.TUNE.mor.start,out:0,xi:{}}),T=x.TUNE.mor;
if(J.prom||J.go)return{error:'promise'};
J.ask=null;J.prom={s:mgr.season,need:T.promised[0],left:T.promised[1],got:0};
}else if(K.fx==='train'){
var tr=null;
try{tr=M().dynasty.setTraining(mgr,q.pid,K.track);}catch(e){tr=null;}
if(tr&&tr.error)return{error:'train'};
}else if(K.fx==='prep'){
var pr=null;
try{pr=M().setPrep(mgr,K.prep);}catch(e){pr=null;}
if(!pr||pr.error)return{error:'prep',text:'The groundsman has already started. It comes as it comes.'};
}
}
moodIf(mgr,q.pid,num(K.mood[a],0),q.ref);
if(K.o&&q.o)moodIf(mgr,q.o,num(K.o[a],0),q.ref);
if(K.xi&&num(K.xi[a],0))x.xiFor(mgr,q.ref,q.fk).forEach(function(id){moodIf(mgr,id,K.xi[a],q.ref);});
q.st=a;q.n1=mgr.sq.n;q.f=[0,0,0,0,0,0,0];
var done=qText(mgr,q,W[a].done)||'';
news(mgr,'moment',done);
return{ok:true,a:a,text:done};
}

function expire(mgr,q){
q.st='x';q.sil=1;q.done=1;
news(mgr,'moment',qText(mgr,q,Q.silent)||'You did not answer. Nothing has changed.');
}

function answer(mgr,id,a){
var m=M();
if(m&&m._x)m._x.need(mgr);
var q=openQ(mgr);
if(!q||q.id!==id)return{error:'none'};
if(a!=='a'&&a!=='b')return{error:'what'};
if(KINDS[q.k].need==='prep'&& !(mgr.cur&&mgr.cur.pending&&mgr.cur.pending.k===q.fx))return{error:'gone'};
return apply(mgr,q,a);
}

function sqMatch(mgr,fm,side,fx,mine,p){
var s=mgr.sq;
if(!s|| !p)return;
s.n++;
var x=X(),fk=M().formatKey(p,fm.format),won= !!(fm.result&&fm.result.winner===side),lost= !!(fm.result&&fm.result.winner&& !won);
var runs={},inns={},wk={},inXI={},top=null,tv= -1;
(fm.teams[side].players||[]).forEach(function(pl){inXI[String(pl.id)]=1;});
arr(fm.innings).forEach(function(inn){
if(!inn)return;
if(inn.battingSide===side)arr(inn.batters).forEach(function(b,j){
if(!b|| !b.player|| !(b.balls>0||b.out||j<inn.nextBatIdx))return;
var id=String(b.player.id);runs[id]=(runs[id]||0)+(b.runs|0);inns[id]=(inns[id]||0)+1;
});
if(inn.bowlingSide===side)arr(inn.bowlers).forEach(function(w){if(w&&w.player){var id=String(w.player.id);wk[id]=(wk[id]||0)+(w.wickets|0);}});
});
Object.keys(inXI).forEach(function(id){var v=(runs[id]||0)+25*(wk[id]||0);if((runs[id]||0)>=50||(wk[id]||0)>=3){if(v>tv){tv=v;top=id;}}});
s.top=top?{id:top,ref:mine,n:s.n}:(s.top&&s.top.n>=s.n-1?s.top:null);
s.l.forEach(function(q){
if(q.ref!==mine)return;

if(q.st==='open'&&(q.fx===fx.k||s.n-q.n0>=2)){expire(mgr,q);return;}
if(q.st!=='a'&&q.st!=='b')return;
if(q.n1===s.n)return;
if(!q.done){
var f=q.f||(q.f=[0,0,0,0,0,0,0]),who=q.k==='mentor'?q.o:q.pid;
f[0]+=runs[who]||0;f[1]+=inns[who]||0;f[2]+=wk[who]||0;f[3]++;f[4]+=inXI[who]?1:0;f[5]+=won?1:0;f[6]+=lost?1:0;
}

if(q.rs===1&&q.fk===fk){
q.rs=2;
var ids=x.xiFor(mgr,q.ref,q.fk).slice(),j=ids.indexOf(q.sub);
if(j>=0&&ids.indexOf(q.pid)<0&&x.poolOf(mgr,q.ref,q.fk).indexOf(q.pid)>=0&& !x.injury(mgr,q.pid)){ids[j]=q.pid;try{M().setXI(mgr,q.ref,q.fk,ids);}catch(e){}}
}
if(!q.done&&q.f[3]>=KINDS[q.k].back)comeBack(mgr,q);
});
}

function didWords(f){
var ms=f[3]+(f[3]===1?' match':' matches'),r=f[0]+(f[0]===1?' run':' runs')+' in '+f[1]+' innings',w=f[2]+(f[2]===1?' wicket':' wickets');
if(f[1]&&f[2])return r+' and '+w;
if(f[1])return r;
if(f[2])return w+' in '+ms;
return f[4]?'no runs or wickets in '+ms:'out of the side for '+ms;
}
function wlWords(f){var d=f[3]-f[5]-f[6];return'won '+f[5]+', lost '+f[6]+(d>0?', '+d+' with no winner':'');}
function comeBack(mgr,q){
var K=KINDS[q.k],B=Q[q.k].back[q.st]||{},f=q.f,x=X(),v=vw(q.pid);
var good=f[1]?f[0]/Math.max(1,f[1])>=22||f[2]>=3:f[2]>=3||(f[4]>=f[3]-1&&f[3]>0);
if(q.k==='veteran'||q.k==='run')good=f[4]>=Math.ceil(f[3]*2/3);
var t=B[good?'good':'poor']||B.any;
q.done=1;
if(!t||(q.pid.charAt(0)!=='#'&& !v))return;
var res=f[5]?'won':f[6]?'lost':'drew';
var text=say(mgr,'sq:back',[t],qVars(mgr,q,{runs:f[0],inns:f[1],wkts:f[2],n:f[3],x:f[4],did:didWords(f),wl:wlWords(f),res:res}),mgr.id+':sqb:'+q.id);

if(q.k==='veteran'&&q.st==='a'&& !good)moodIf(mgr,q.pid,K.mood.broken,q.ref);
news(mgr,'moment',text);
}


var hooks={
fix:function(m){
if(m.rv!==undefined){m.rv=fixRv(m.rv);if(!m.rv)delete m.rv;}
if(m.sq!==undefined){m.sq=fixSq(m.sq);if(!m.sq)delete m.sq;}
},
eve:function(mgr,fx){
if(!X())return;
rvOf(mgr);
track(mgr);
try{rvEve(mgr,fx);}catch(e){}
sqOf(mgr);
sqEve(mgr,fx);
},
match:function(mgr,mm,fm,side,fx,p){
if(!X()|| !fm|| !fm.teams)return null;
var mine=fm.teams[side].ref,out=null;
try{out=rvMatch(mgr,fm,side,fx,mine);}catch(e){out=null;}
sqMatch(mgr,fm,side,fx||{},mine,p);
return out;
},
end:function(mgr){if(X())rvEnd(mgr);},
advance:function(mgr){if(X())rvAdvance(mgr);}
};



function qa(mgr,what,k){
var x=X(),fx=mgr.cur&&mgr.cur.pending;
if(!x|| !fx)return null;
if(what==='moment'){
var s=sqOf(mgr),o=openQ(mgr);
if(o){o.st='x';o.done=1;}
var save={last:s.last,n:s.n,ks:s.ks,men:s.men};
s.last= -99;s.n=Math.max(s.n,TUNE.first);s.ks={};s.men=[];
var q=null,sd=sides(mgr,fx);
if(sd){
var fk=M().formatKey(sd.p,fx.f),c={mgr:mgr,p:sd.p,ref:sd.mine,fk:fk,fx:fx,opp:sd.opp,xi:x.xiFor(mgr,sd.mine,fk).slice(),pool:x.poolOf(mgr,sd.mine,fk),used:{},k:k||'wedding'};
var t=TRIG[c.k](c);
if(t){
s.seq++;
q={id:'q'+s.seq,k:c.k,pid:t.pid,o:t.o||null,ref:sd.mine,fk:fk,fx:fx.k,opp:sd.opp,s:mgr.season,w:mgr.cur.week,n0:s.n,st:'open',v:t.vars||{}};
s.l.push(q);
}
}
s.last=save.last;s.ks=save.ks;s.men=save.men;
return q;
}
if(what==='meet'){
var sd2=sides(mgr,fx),rv=rvOf(mgr),co=sd2?coachOf(mgr,sd2.opp):null;
if(!sd2|| !co)return null;
if(!rv||rv.id!==co.id)mgr.rv={v:1,id:co.id,nm:co.name,p:persOf(co.name),s0:mgr.season,at:sd2.opp,h:[3,5,1],lg:[],mine:postRefs(mgr),past:[]};
mgr.rv.at=sd2.opp;delete mgr.rv.ev;
rvEve(mgr,fx);
return mgr.rv;
}
return null;
}

TC.ManagerRival={
hooks:hooks,WORDS:WORDS,KINDS:KINDS,TUNE:TUNE,REHIRE:REHIRE,
rival:function(mgr){return mgr?rivalView(mgr):null;},
versus:function(mgr,opp){try{return versus(mgr,opp);}catch(e){return null;}},
moment:function(mgr){try{return momentView(mgr);}catch(e){return null;}},
answer:answer,
_qa:qa,
_t:{pickRival:pickRival,coachAt:coachAt,track:track,TRIG:TRIG,apply:apply,expire:expire,openQ:openQ,fixRv:fixRv,fixSq:fixSq,stateOf:stateOf,freshChairs:freshChairs,rvWait:rvWait}
};
})(typeof window!=='undefined'?window:globalThis);
