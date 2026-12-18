





























































(function(root){
'use strict';
var TC=root.TC=root.TC||{};





var OPEN=80,SLOTS=3,TOP=99,MAX_RANK=3,V=2;

function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function int(v,lo,hi,d){return typeof v==='number'&&isFinite(v)?clamp(Math.round(v),lo,hi):d;}
function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function r4(v){return Math.round(v*1e4)/1e4;}
function has(o,k){return!!o&&Object.prototype.hasOwnProperty.call(o,k);}
function Pro(){return TC.Pro||null;}
function ovrOf(p){var P=Pro();try{return P&&typeof P.ovr==='function'?Math.round(num(P.ovr(p),0)):0;}catch(e){return 0;}}




var ORDERS={
top:{id:'top',name:'TOP ORDER',short:'TOP',line:'Opens or bats three. Faces the new ball.',pos:'1-3'},
middle:{id:'middle',name:'MIDDLE ORDER',short:'MIDDLE',line:'Bats four or five. Spin, rebuilds, the middle overs.',pos:'4-5'},
lower:{id:'lower',name:'LOWER ORDER',short:'LOWER',line:'The finisher. Bats six. Comes in when it is tight.',pos:'6'}
};
var ORDER_IDS=['top','middle','lower'];
function orderOf(p){return p&&ORDERS[p.batOrder]?p.batOrder:null;}


function orderFrom(p){
var c=p&&isObj(p.contracts)?p.contracts:{},out='top';
['central','franchise','domestic','club'].forEach(function(k){
var x=c[k];
if(out!=='top'|| !isObj(x))return;
if(x.promise==='middle_order')out='middle';
else if(x.promise==='finisher')out='lower';
});
return out;
}
















var CHASE_END={T10:12,T20:24,ODI:60};
function T(o){return o;}
var TRAITS={

new_ball_eater:T({kind:'sig',role:'top',name:'New Ball Eater',nick:'Powerplay',cel:'celebrate_salute',
when:'THE POWERPLAY (A TEST\'S NEW BALL)',line:'Goes after the new ball in the first overs and is usually still there when it softens.',
bat:{when:{phase:'pp'},fx:{edge:0.5,perfect:1.2}},
say:['Powerplay lives up to the name.','New ball, and Powerplay goes after it again.','Powerplay cashes in while the ball is still hard.']}),
nineties:T({kind:'sig',role:'top',name:'Nineties? Never Heard of Them',nick:'Tons',cel:'celebrate_point_sky',
when:'ON 80 TO 99',line:'Doesn\'t get stuck in the nineties. Gets to eighty and the hundred follows.',
bat:{when:{runs:[80,99]},fx:{okGood:true,edge:0.6}},
say:['Tons is in the nineties and isn\'t slowing down.','No nerves in the nineties for Tons.','Tons keeps going. The hundred\'s close now.']}),

flask:T({kind:'sig',role:'top',name:'Packed a Lunch',nick:'All Day',cel:'celebrate_check_watch',
when:'ONCE {own.HE} HAS FACED 30 BALLS',line:'Gets better after thirty balls and is happy to bat until stumps.',
bat:{when:{faced:[30,9999]},fx:{perfect:1.2,gap:0.3}},
say:['All Day is settled in now.','Thirty balls faced, and All Day is just getting going.','All Day has settled. The bowlers haven\'t.']}),
alarm_clock:T({kind:'sig',role:'top',name:'No Settling Period',nick:'Ball One',cel:'celebrate_finger_guns',
when:'{own.HIS} FIRST 12 BALLS',line:'Attacks from the first ball. No sighters, no settling in.',
bat:{when:{faced:[0,11]},fx:{timing:1.12,edge:0.6}},
say:['Ball One is away early again.','No sighters for Ball One.','Ball One goes after it straight away.']}),

spin_killer:T({kind:'sig',role:'middle',name:'Spin Killer',nick:'Quick Feet',cel:'celebrate_finger_guns',
when:'AGAINST SPIN',line:'Uses {own.his} feet against spin and hits the slow bowlers over the top.',
bat:{when:{vs:'spin'},fx:{perfect:1.3,edge:0.6}},
say:['Quick Feet is down the pitch to the spinner again.','Down the track and over the top. Quick Feet.','Quick Feet goes after the spinner.']}),
janitor:T({kind:'sig',role:'middle',name:'Broom and Dustpan',nick:'The Fixer',cel:'celebrate_shrug',
when:'THREE OR MORE DOWN',line:'Comes in with three down and puts the innings back together.',
bat:{when:{down:3},fx:{edge:0.6,perfect:1.2}},
say:['The Fixer is putting it back together.','Three down, and The Fixer has seen worse.','The Fixer steadies it with a boundary.']}),
treasurer:T({kind:'sig',role:'middle',name:'Singles Club',nick:'Singles',cel:'celebrate_check_watch',
when:'THE MIDDLE OVERS',line:'Works the ball into the gaps in the middle overs and keeps the strike turning over.',
bat:{when:{phase:'middle'},fx:{gap:0.45,run:0.88}},
say:['Singles finds the gap. {own.He} always knows where it is.','Singles keeps it ticking over.','Another one into the gap for Singles.']}),
grudge:T({kind:'sig',role:'middle',name:'Takes It Personally',nick:'Counterpunch',cel:'celebrate_salute',
when:'A NEW PARTNERSHIP (UNDER 15)',line:'Hits back when a wicket falls at the other end. The bowler pays for it.',
bat:{when:{young:15},fx:{loft:1.12,perfect:1.2}},
say:['Counterpunch hits straight back.','A wicket at the other end, and Counterpunch replies.','Counterpunch answers the wicket with a boundary.']}),

fridge:T({kind:'sig',role:'lower',name:'Pulse of a Fridge',nick:'The Fridge',cel:'celebrate_shrug',
when:'THE END OF A CHASE',line:'Nothing gets past {own.him} and everything stays cold, even twelve off the last over.',
bat:{when:{chaseEnd:true},fx:{perfect:1.25,edge:0.65,nerve:true}},
say:['The Fridge. Not a flicker.','Runs needed, overs running out. The Fridge hasn\'t noticed.','Cool as you like from The Fridge.']}),
car_park:T({kind:'sig',role:'lower',name:'Car Park Attendant',nick:'Row Z',cel:'celebrate_point_sky',
when:'THE DEATH OVERS',line:'Saves {own.his} big hitting for the death overs, and it goes a long way back.',
bat:{when:{phase:'death'},fx:{loft:1.15,edge:0.75}},
say:['Row Z. Where else?','That\'s in the back row. Row Z again.','Row Z clears the rope with room to spare.']}),
shepherd:T({kind:'sig',role:'lower',name:'Shepherd of the Tail',nick:'The Shepherd',cel:'celebrate_salute',
when:'SIX OR MORE DOWN',line:'Farms the strike with the tail and gets them through to the last over.',
bat:{when:{down:6},fx:{perfect:1.25,edge:0.65,run:0.85}},
say:['The Shepherd keeps the flock together.','Six down. The Shepherd has done this before.','The Shepherd keeps the strike and finds the rope.']}),
wedding_guest:T({kind:'sig',role:'lower',name:'Wedding Guest',nick:'Big Match',cel:'celebrate_lie_down',
when:'A SEMI-FINAL OR FINAL',line:'Quiet in the group games. Saves {own.his} best for a semi-final or a final.',
bat:{when:{ko:true},fx:{perfect:1.25,edge:0.65}},
say:['Big Match turns up on the big day again.','A final, and Big Match is in the runs.','Big Match, big shot.']}),

toe_crusher:T({kind:'sig',role:'pace',name:'Toe Crusher',nick:'Yorker',cel:'celebrate_finger_guns',
when:'{own.HIS} YORKERS',line:'Hits the base of the stumps with the yorker, over after over.',
bowl:{when:{v:['yorker','wideyorker']},fx:{scatter:0.5,sigma:1.15}},
say:['Yorker. Of course it was.','Right in the blockhole. Yorker gets {him}.','Yorker finds the toes again.']}),
banana:T({kind:'sig',role:'pace',name:'Swings It Round Corners',nick:'The Banana',cel:'celebrate_salute',
when:'THE NEW BALL (THE POWERPLAY)',line:'Bends the new ball like a banana, late and a long way.',
bowl:{when:{phase:'pp'},fx:{move:1.35,lineK:1.25}},
say:['The Banana swings one late past the bat.','That went round a corner. The Banana strikes.','Late swing from The Banana, and that\'s out.']}),
auditor:T({kind:'sig',role:'pace',name:'Last Over Accountant',nick:'Last Over',cel:'celebrate_check_watch',
when:'THE DEATH OVERS',line:'Bowls the last over to a plan: yorkers, wide yorkers, nothing loose.',
bowl:{when:{phase:'death'},fx:{groove:1.35,scatter:0.65}},
say:['Last Over sticks to the plan and gets {him}.','Last Over closes it out.','Nothing loose from Last Over.']}),
chin_music:T({kind:'sig',role:'pace',name:'Chin Music Teacher',nick:'Chin Music',cel:'celebrate_shrug',
when:'{own.HIS} BOUNCERS',line:'Bowls a nasty bouncer at the helmet. Batters hurry their hook shots.',
bowl:{when:{v:['bouncer']},fx:{speed:1.04,mis:1.4,lineK:1.5}},
say:['Chin Music gets one to climb and {he} gloves it.','Short and quick from Chin Music, and that\'s taken.','Chin Music hurries {him} up.']}),

mystery_box:T({kind:'sig',role:'spin',name:'Mystery Box',nick:'Mystery',cel:'celebrate_shrug',
when:'{own.HIS} VARIATIONS',line:'A mystery spinner. The batters can\'t pick which way it turns.',
bowl:{when:{v:'notStock'},fx:{read:0.5,mis:1.3,sigma:1.08}},
say:['Mystery does it again. Didn\'t pick that.','Mystery gets one to go the other way.','Couldn\'t read it. Mystery strikes.']}),
corkscrew:T({kind:'sig',role:'spin',name:'Turns It on Glass',nick:'The Corkscrew',cel:'celebrate_point_sky',
when:'EVERY BALL',line:'Screws the ball into the pitch and it spins out sideways, towards the stumps.',
bowl:{when:{},fx:{move:1.3,lineK:1.1}},
say:['The Corkscrew turns another one past the bat.','Square. The Corkscrew does it again.','Big turn from The Corkscrew, and that\'s the wicket.']}),
screensaver:T({kind:'sig',role:'spin',name:'Screensaver',nick:'Metronome',cel:'celebrate_check_watch',
when:'THE MIDDLE OVERS',line:'Lands it on the same spot, ball after ball, until the batter tries something.',
bowl:{when:{phase:'middle'},fx:{groove:1.35,scatter:0.6}},
say:['Metronome. Same spot, and the wicket.','Same length again. Metronome wins that one.','Metronome hasn\'t missed the spot all day.']}),
welcome_committee:T({kind:'sig',role:'spin',name:'Welcome Committee',nick:'The Welcome',cel:'celebrate_salute',
when:'A NEW BATTER\'S FIRST 10 BALLS',line:'Saves {own.his} best for a new batter\'s first ten balls.',
bowl:{when:{batNew:10},fx:{sigma:1.2,mis:1.25}},
say:['New batter, short stay. The Welcome strikes.','The Welcome gets the new {man} early.','Not even ten balls. The Welcome again.']}),

moonlighter:T({kind:'sig',role:'ar_pace',name:'Two Jobs, One Salary',nick:'Two Jobs',cel:'celebrate_check_watch',
when:'BAT: AFTER 2 WICKETS · BALL: AFTER 20 RUNS',line:'A proper all-rounder. Runs help {own.his} bowling, wickets help {own.his} batting.',
bat:{when:{myWkts:2},fx:{perfect:1.2,edge:0.7}},bowl:{when:{myRuns:20},fx:{groove:1.25,scatter:0.75}},
say:['Two Jobs is doing the other job now.','Bat or ball, Two Jobs is in the game.','Two Jobs is good at both.']}),
anvil:T({kind:'sig',role:'ar_pace',name:'Heavy Ball',nick:'Heavy',cel:'celebrate_shrug',
when:'EVERY BALL {own.HE} BOWLS',line:'Bowls a heavy ball. It hits the bat harder than the batter expects.',
bowl:{when:{kind:'pace'},fx:{speed:1.02,sigma:1.08}},
say:['Heavy hits the bat hard, and that\'s the wicket.','Heavier than it looked. Heavy strikes.','Up off the pitch from Heavy.']}),
night_shift:T({kind:'sig',role:'ar_pace',name:'Night Shift',nick:'The Finisher',cel:'celebrate_check_watch',
when:'THE DEATH OVERS · BAT AND BALL',line:'Does {own.his} best work in the death overs, with bat and ball.',
bat:{when:{phase:'death'},fx:{loft:1.1,perfect:1.15}},bowl:{when:{phase:'death'},fx:{groove:1.25,scatter:0.75}},
say:['The Finisher is at work.','Late in the game suits The Finisher.','The Finisher, at the death again.']}),
counsellor:T({kind:'sig',role:'ar_pace',name:'Marriage Counsellor',nick:'Breaker',cel:'celebrate_finger_guns',
when:'A PARTNERSHIP OF 40 OR MORE',line:'A partnership breaker. Brought on when two batters are well set.',
bowl:{when:{partner:40},fx:{mis:1.4,sigma:1.2}},
say:['Another stand ends. Breaker again.','They were set. Breaker got one through.','That\'s why they bring on Breaker.']}),

insider:T({kind:'sig',role:'ar_spin',name:'Knows the Trick',nick:'Inside Out',cel:'celebrate_finger_guns',
when:'AGAINST SPIN · {own.HIS} OWN VARIATIONS',line:'A spinner who bats well against spin. {own.He} knows the tricks from the inside.',
bat:{when:{vs:'spin'},fx:{perfect:1.25}},bowl:{when:{v:'notStock'},fx:{read:0.7}},
say:['Inside Out knows that trick. {own.He} does it {own.himself}.','Inside Out picked it early.','Inside Out saw that one coming.']}),
houseplant:T({kind:'sig',role:'ar_spin',name:'Low Maintenance',nick:'Steady',cel:'celebrate_shrug',
when:'THE MIDDLE OVERS · BAT AND BALL',line:'No fuss in the middle overs. Rotates the strike and bowls tight.',
bat:{when:{phase:'middle'},fx:{gap:0.35}},bowl:{when:{phase:'middle'},fx:{groove:1.3,scatter:0.7}},
say:['Steady does it again.','No fuss from Steady.','Steady, as ever.']}),
last_orders:T({kind:'sig',role:'ar_spin',name:'Lights Out',nick:'Lights Out',cel:'celebrate_lie_down',
when:'THE DEATH OVERS',line:'Finishes games at the death, usually with a six.',
bat:{when:{phase:'death'},fx:{perfect:1.2,loft:1.08}},
say:['Lights Out. That\'s the game.','Lights Out clears the rope. Goodnight.','Lights Out finishes it off.']}),
boa:T({kind:'sig',role:'ar_spin',name:'The Squeeze',nick:'Dot Ball',cel:'celebrate_point_sky',
when:'A BATTER STUCK UNDER A RUN A BALL',line:'Squeezes the run rate one dot ball at a time, until the batter does something silly.',
bowl:{when:{tied:true},fx:{mis:1.3,sigma:1.2}},
say:['Dot Ball tightens it. Something gives.','Dot, dot, dot, out.','Dot Ball waited. The batter didn\'t.']}),




gap_finder:T({kind:'slot',group:'bat',name:'Century Maker',when:'EVERY BALL {own.HE} FACES',open:{s:'Ten international hundreds',k:'c100',n:10},
up:{gap:[0.45,0.5]},line:'Ten international hundreds. Knows where the gaps in the field are.',bat:{when:{},fx:{gap:0.4}}}),
short_ball_diet:T({kind:'slot',group:'bat',name:'Six Hitter',when:'SHORT BALLS AND BOUNCERS',open:{s:'A hundred international sixes',k:'sixes',n:100},
up:{perfect:[1.3,1.35],edge:[0.55,0.5]},line:'A hundred international sixes, plenty of them pulled. Strong on the short ball.',bat:{when:{len:['short','bouncer']},fx:{perfect:1.25,edge:0.6}}}),
likes_it_quick:T({kind:'slot',group:'bat',name:'Test Centurion',when:'AGAINST FAST BOWLING',open:{s:'A hundred in a Test',k:'test100',n:1},
up:{perfect:[1.2,1.25],loft:[1.06,1.07]},line:'A Test hundred against the new ball. The faster it comes, the faster it goes.',bat:{when:{vs:'fast'},fx:{perfect:1.15,loft:1.05}}}),
late_for_a_train:T({kind:'slot',group:'bat',name:'The Accumulator',when:'EVERY RUN',open:{s:'Five thousand international runs',k:'runs',n:5000},
up:{run:[0.82,0.8]},line:'Five thousand international runs, most of them in ones and twos. Runs every single hard.',bat:{when:{},fx:{run:0.85}}}),
long_haul:T({kind:'slot',group:'bat',name:'The Marathon',when:'AFTER 50 BALLS',open:{s:'A triple hundred',k:'hs',n:300},
up:{edge:[0.75,0.7],perfect:[1.15,1.2]},line:'Three hundred in one innings. Gets better the longer {own.he} bats.',bat:{when:{faced:[50,9999]},fx:{edge:0.8,perfect:1.1}}}),
long_levers:T({kind:'slot',group:'bat',name:'Power Hitter',when:'EVERY LOFTED SHOT',open:{s:'A hundred off 30 balls or fewer',k:'f100',n:30},
up:{loft:[1.08,1.09]},line:'A hundred off thirty balls. The big shots carry further.',bat:{when:{},fx:{loft:1.07}}}),
big_occasion:T({kind:'slot',group:'bat',name:'Big Occasion',when:'A SEMI-FINAL OR FINAL',open:{s:'A fifty in a final',k:'fin50',n:1},
up:{perfect:[1.15,1.18],edge:[0.8,0.75]},line:'A fifty in a final. Plays {own.his} best cricket when a trophy is close.',bat:{when:{ko:true},fx:{perfect:1.12,edge:0.85}}}),
golden_arm:T({kind:'slot',group:'bowl',name:'Strike Bowler',when:'A SET BATTER (25+) OR A 30 PARTNERSHIP',open:{s:'Ten international five-fors',k:'w5',n:10},
up:{mis:[1.25,1.3],sigma:[1.1,1.12]},line:'Ten international five-fors. Gets the set batter out when nothing else is working.',bowl:{when:{batSet:25},fx:{mis:1.2,sigma:1.08}}}),
old_ball_wizard:T({kind:'slot',group:'bowl',name:'Workhorse',when:'THE OLD BALL (T20 DEATH OVERS, OR 25+ OVERS)',open:{s:'Ten wickets in a four-day match',k:'w10',n:1},
up:{move:[1.35,1.4]},line:'Ten wickets in a four-day match. Still gets the old ball to move.',bowl:{when:{oldBall:true},fx:{move:1.3}}}),
postal_service:T({kind:'slot',group:'bowl',name:'Complete Bowler',when:'EVERY BALL {own.HE} BOWLS',open:{s:'A five-for in T20, one-day and four-day cricket',k:'w5all',n:1},
up:{scatter:[0.7,0.65],groove:[1.2,1.25]},line:'A five-for in every format. Hits the same spot every ball.',bowl:{when:{},fx:{scatter:0.75,groove:1.15}}}),
slower_ball_con:T({kind:'slot',group:'bowl',name:'Change of Pace',when:'{own.HIS} SLOWER BALLS AND CUTTERS (PACE)',open:{s:'A five-for in a T20',k:'bbT20',n:5},
up:{read:[0.55,0.5],early:[1.35,1.4]},line:'A five-for in a T20. Hides the slower ball well, and batters are through the shot early.',
bowl:{when:{kind:'pace',v:['slower','knuckle','offcutter','legcutter']},fx:{read:0.6,early:1.3}}}),
extra_yard:T({kind:'slot',group:'bowl',name:'Spearhead',when:'EVERY BALL {own.HE} BOWLS (PACE)',open:{s:'Two hundred international wickets',k:'wkts',n:200},
up:{speed:[1.04,1.05]},line:'Two hundred international wickets. Finds an extra yard of pace when it matters.',bowl:{when:{kind:'pace'},fx:{speed:1.03}}}),
hat_trick_hero:T({kind:'slot',group:'bowl',name:'Hat-Trick Hero',when:'A NEW BATTER\'S FIRST 10 BALLS',open:{s:'Three hat-tricks',k:'hat',n:3},
up:{mis:[1.2,1.25],sigma:[1.08,1.1]},line:'Three hat-tricks. New batters never settle against {own.him}.',bowl:{when:{batNew:10},fx:{mis:1.15,sigma:1.06}}}),
velcro_gloves:T({kind:'slot',group:'field',name:'Safe Hands',when:'EVERY CATCH THAT COMES TO {own.HIM}',open:{s:'A hundred international catches',k:'ct',n:100},
up:{win:[1.5,1.6],zone:[1.3,1.35]},line:'A hundred international catches. If it goes to {own.him}, it sticks.',field:{fx:{win:1.4,zone:1.25}}})
};

var ROLES={
top:{id:'top',name:'TOP ORDER',sigs:['new_ball_eater','nineties','flask','alarm_clock']},
middle:{id:'middle',name:'MIDDLE ORDER',sigs:['spin_killer','janitor','treasurer','grudge']},
lower:{id:'lower',name:'LOWER ORDER',sigs:['fridge','car_park','shepherd','wedding_guest']},
pace:{id:'pace',name:'PACE BOWLER',sigs:['toe_crusher','banana','auditor','chin_music']},
spin:{id:'spin',name:'SPIN BOWLER',sigs:['mystery_box','corkscrew','screensaver','welcome_committee']},
ar_pace:{id:'ar_pace',name:'PACE ALL-ROUNDER',sigs:['moonlighter','anvil','night_shift','counsellor']},
ar_spin:{id:'ar_spin',name:'SPIN ALL-ROUNDER',sigs:['insider','houseplant','last_orders','boa']}
};
var SLOT_IDS=[];
Object.keys(TRAITS).forEach(function(id){
var t=TRAITS[id];
t.id=id;
if(t.kind==='slot')SLOT_IDS.push(id);
else t.group=t.bat&&t.bowl?'both':t.bowl?'bowl':'bat';
});


function roleOf(p){
var r=p&&p.role;
if(r==='pace'||r==='spin')return r;
if(r==='allrounder_pace')return'ar_pace';
if(r==='allrounder_spin')return'ar_spin';
return orderOf(p)||'top';
}
function signaturesFor(p){return ROLES[roleOf(p)].sigs.map(function(id){return TRAITS[id];});}
function isSig(id){return has(TRAITS,id)&&TRAITS[id].kind==='sig';}
function isSlot(id){return has(TRAITS,id)&&TRAITS[id].kind==='slot';}


function ensure(p){
if(!p||typeof p!=='object')return null;
var o=ovrOf(p),L=isObj(p.legend)?p.legend:null;
if(!L){
L=p.legend={v:V,best:o,pts:0,earned:0,sig:null,own:[],slots:[],moment:o>=OPEN?1:0,at:o>=OPEN?num(p.season,1):null,first:o,
feat:{},c:{},sk:0};
}


var upgrade=num(L.v,1)<V;
L.v=V;
var fe=isObj(L.feat)?L.feat:{};
L.feat={};
FEATS.forEach(function(f){if(has(fe,f.id))L.feat[f.id]=int(fe[f.id],1,999,1);});
var cc=isObj(L.c)?L.c:{};
L.c={hat:int(cc.hat,0,999,0),fin50:int(cc.fin50,0,999,0)};
L.sk=int(L.sk,0,99,0);
if(upgrade)L.c.hat=Math.max(L.c.hat,bookCount(p,'hat'));
L.best=int(L.best,0,TOP,o);
L.pts=int(L.pts,0,99,0);
L.earned=int(L.earned,0,99,0);
L.first=int(L.first,0,TOP,L.best);
L.sig=isSig(L.sig)?L.sig:null;
var seen={};
L.own=(Array.isArray(L.own)?L.own:[]).filter(function(id){if(!isSlot(id)||seen[id])return false;seen[id]=1;return true;});
var used={},sl=Array.isArray(L.slots)?L.slots:[];
L.slots=[];
for(var i=0;i<SLOTS;i++){
var id=sl[i];
if(typeof id==='string'&&seen[id]&& !used[id]){used[id]=1;L.slots.push(id);}else L.slots.push(null);
}

var rk=isObj(L.ranks)?L.ranks:{};
L.ranks={};
L.own.forEach(function(tid){var r=int(rk[tid],1,MAX_RANK,1);if(r>1)L.ranks[tid]=r;});
L.moment=L.moment===1&&L.best>=OPEN&& !L.sig?1:0;
L.at=L.at===null||L.at===undefined?(L.best>=OPEN?num(p.season,1):null):int(L.at,1,999,null);
if(upgrade)pathsDue(p,L).forEach(function(id){grantIn(L,id);});
return L;
}


function sync(p){
var L=ensure(p);
if(!L)return{gained:0,opened:false};
var o=ovrOf(p),opened=false;
if(o>L.best){
if(L.best<OPEN&&o>=OPEN){opened=true;L.at=num(p.season,1);if(!L.sig)L.moment=1;}
L.best=o;
}
return{gained:0,opened:opened};
}
function isOpen(p){var L=ensure(p);return!!L&&L.best>=OPEN;}
function momentDue(p){var L=ensure(p);return!!(L&&L.moment===1&&L.best>=OPEN);}
function momentSeen(p){var L=ensure(p);if(L)L.moment=0;return true;}

function pickSignature(p,id){
var L=ensure(p);
if(!L|| !isSig(id))return{error:'unknown'};
if(L.best<OPEN)return{error:'locked'};
if(L.sig)return{error:'taken'};
if(ROLES[roleOf(p)].sigs.indexOf(id)<0)return{error:'unknown'};
var t=TRAITS[id];
L.sig=id;
L.moment=0;
var cel=null;
try{var P=Pro();if(P&&typeof P.equipCelebration==='function'){var r=P.equipCelebration(p,t.cel);if(r&&r.ok)cel=t.cel;}}catch(e){cel=null;}

if(Array.isArray(p.celebsSeen)&&p.celebsSeen.indexOf(t.cel)<0)p.celebsSeen.push(t.cel);
try{
var Pa=Pro();
if(Pa&&typeof Pa.addNews==='function')Pa.addNews(p,'milestone','The legend years: '+t.name+'. The commentators have started calling '+ownText('{own.him} ',p)+t.nick+'.','legend');
}catch(e2){}
return{ok:true,trait:t,cel:cel};
}


function grant(p,id){
var L=ensure(p);
if(!L|| !isSlot(id))return{error:'unknown'};
if(L.own.indexOf(id)>=0)return{error:'owned'};
return{ok:true,slot:grantIn(L,id)};
}
function grantIn(L,id){
if(L.own.indexOf(id)>=0)return L.slots.indexOf(id);
L.own.push(id);
var at=L.slots.indexOf(null);
if(at>=0)L.slots[at]=id;
return at;
}

function rankIn(L,id){return L&&L.own.indexOf(id)>=0?int(L.ranks&&L.ranks[id],1,MAX_RANK,1):0;}

function rankUp(p,id){
var L=ensure(p);
if(!L|| !isSlot(id))return{error:'unknown'};
var r=rankIn(L,id);
if(!r)return{error:'closed'};
if(r>=MAX_RANK)return{error:'top'};
if(L.pts<1)return{error:'points'};
L.pts--;
L.ranks[id]=r+1;
return{ok:true,rank:r+1};
}

function equip(p,slot,id){
var L=ensure(p);
if(!L)return{error:'unknown'};
if(typeof slot!=='number'|| !isFinite(slot)||slot%1||slot<0||slot>=SLOTS)return{error:'slot'};
if(id===null||id===undefined||id===''){L.slots[slot]=null;return{ok:true};}
if(L.own.indexOf(id)<0)return{error:isSlot(id)?'locked':'unknown'};
var was=L.slots.indexOf(id);
if(was>=0)L.slots[was]=L.slots[slot];
L.slots[slot]=id;
return{ok:true};
}

function celebration(p){var L=p&&isObj(p.legend)?p.legend:null;return L&&isSig(L.sig)?TRAITS[L.sig].cel:null;}
function nickname(x){
var L=x&&isObj(x.legend)?x.legend:x,id=L&&L.sig;
return isSig(id)?TRAITS[id].nick.toUpperCase():null;
}


function matchCfg(p){
var L=ensure(p);
if(!L)return null;
var tr=L.slots.filter(function(id){return!!id;}),rk={};

var nk=TC.Nicknames?TC.Nicknames.matchCfg(p):null;
if(!L.sig&& !tr.length&& !nk)return null;
tr.forEach(function(id){var r=rankIn(L,id);if(r>1)rk[id]=r;});
var cfg={v:1,sig:L.sig,traits:tr,ranks:rk,nick:L.sig?TRAITS[L.sig].nick:null,role:roleOf(p)};
if(nk)cfg.nk=nk;
return cfg;
}


function idsOf(lg){
if(!isObj(lg))return[];
var out=[];
if(isSig(lg.sig))out.push(lg.sig);
(Array.isArray(lg.traits)?lg.traits:[]).forEach(function(id){if(isSlot(id)&&out.indexOf(id)<0)out.push(id);});
return out;
}

function rankOf(lg,id){return isSlot(id)&&isObj(lg)&&isObj(lg.ranks)?int(lg.ranks[id],1,MAX_RANK,1):1;}

function fxAt(t,part,rank){
var base=t&&t[part]?t[part].fx:null;
if(!base)return null;
var r=int(rank,1,MAX_RANK,1);
if(r<2|| !isObj(t.up))return base;
var out={};
for(var k in base)if(has(base,k))out[k]=has(t.up,k)&&Array.isArray(t.up[k])?num(t.up[k][r-2],base[k]):base[k];
return out;
}
function inRange(v,r){return typeof v==='number'&&v>=r[0]&&v<=r[1];}
function holds(c,x,side){
if(!c)return true;
for(var k in c){
if(!has(c,k))continue;
var w=c[k];
switch(k){
case'phase':if(Array.isArray(w)?w.indexOf(x.phase)<0:x.phase!==w)return false;break;
case'vs':if(w==='spin'?x.bowlerType!=='spin':w==='fast'?x.bowlerType!=='fast':x.bowlerType==='spin'|| !x.bowlerType)return false;break;
case'runs':if(!inRange(x.myRuns,w))return false;break;
case'faced':if(!inRange(x.myBalls,w))return false;break;
case'down':if(!(num(x.wickets,0)>=w))return false;break;
case'young':if(!(num(x.partnership,0)<w))return false;break;
case'partner':if(!(num(x.partnership,0)>=w))return false;break;
case'chaseEnd':if(!x.chase|| !CHASE_END[x.format]|| !((x.ballsLeft!==null&&x.ballsLeft<=CHASE_END[x.format])||num(x.rrr,0)>=10))return false;break;
case'ko':if(!x.knockout)return false;break;
case'len':if(w.indexOf(x.len)<0)return false;break;
case'myWkts':if(!(num(x.myWkts,0)>=w))return false;break;
case'myRuns':if(!(num(x.myRunsMatch,0)>=w))return false;break;
case'v':if(w==='notStock'? !x.v||x.v==='stock':w.indexOf(x.v)<0)return false;break;
case'batNew':if(!(num(x.batBalls,99)<w))return false;break;
case'batSet':if(!(num(x.batRuns,0)>=w||num(x.partnership,0)>=30))return false;break;
case'tied':if(!(num(x.batBalls,0)>=6&&num(x.batRuns,0)<num(x.batBalls,0)))return false;break;
case'oldBall':if(!x.oldBall)return false;break;
case'kind':if(x.kind!==w)return false;break;

case'last':if(!x.chase||typeof x.ballsLeft!=='number'||x.ballsLeft>w)return false;break;
case'firstOver':if(!(num(x.myBowled,99)<6))return false;break;
case'top':if(!(num(x.wickets,0)<w))return false;break;
default:return false;
}
}
return true;
}
var BAT0={perfect:1,timing:1,edge:1,loft:1,gap:0,run:1,nerve:false,okGood:false};
var BOWL0={move:1,scatter:1,speed:1,groove:1,mis:1,sigma:1,read:1,lineK:1,early:1};



var TEST_K={perfect:0.5,timing:0.5,edge:0.5};
function fold(out,fx,k){
for(var key in fx){
if(!has(fx,key))continue;
var v=fx[key];
if(k&&typeof v==='number'&&has(k,key))v=1+(v-1)*k[key];
if(typeof v==='boolean'){if(v)out[key]=true;}else if(key==='gap')out.gap=r4(out.gap+v);else out[key]=r4(num(out[key],1)*v);
}
}

function withNick(out,zero,fx,k){
if(!fx)return out;
if(!out){out=JSON.parse(JSON.stringify(zero));out.fired=[];}
fold(out,fx,k);
out.fired.push('nick');
return out;
}

function batFx(lg,x){
if(!x)return null;
var out=null,k=x.format==='TEST'?TEST_K:null;
idsOf(lg).forEach(function(id){
var t=TRAITS[id],b=t.bat;
if(!b|| !holds(b.when,x,'bat'))return;
if(!out){out=JSON.parse(JSON.stringify(BAT0));out.fired=[];}
fold(out,fxAt(t,'bat',rankOf(lg,id)),k);
out.fired.push(id);
});
return withNick(out,BAT0,TC.Nicknames?TC.Nicknames.batFx(lg,x):null,k);
}

function bowlFx(lg,x){
if(!x)return null;
var out=null;
idsOf(lg).forEach(function(id){
var t=TRAITS[id],b=t.bowl;
if(!b|| !holds(b.when,x,'bowl'))return;
if(!out){out=JSON.parse(JSON.stringify(BOWL0));out.fired=[];}
fold(out,fxAt(t,'bowl',rankOf(lg,id)));
out.fired.push(id);
});
return withNick(out,BOWL0,TC.Nicknames?TC.Nicknames.bowlFx(lg,x):null,null);
}

function catchFx(lg){
var out=null;
idsOf(lg).forEach(function(id){
var f=fxAt(TRAITS[id],'field',rankOf(lg,id));
if(!f)return;
out=out||{win:1,zone:1,fired:[]};
out.win=r4(out.win*num(f.win,1));out.zone=r4(out.zone*num(f.zone,1));out.fired.push(id);
});
return withNick(out,{win:1,zone:1},TC.Nicknames?TC.Nicknames.catchFx(lg):null,null);
}

function curInn(fm){return fm&&Array.isArray(fm.innings)?fm.innings[fm.current]||null:null;}

function mine(fm,pid){
var out={runs:0,wkts:0};
if(!fm||pid===null||pid===undefined)return out;
(fm.innings||[]).forEach(function(inn){
if(!inn)return;
(inn.batters||[]).forEach(function(b){if(b&&b.player&&b.player.id===pid)out.runs+=num(b.runs,0);});
(inn.bowlers||[]).forEach(function(b){if(b&&b.player&&b.player.id===pid)out.wkts+=num(b.wickets,0);});
});
return out;
}
function baseCtx(fm,inn){
var S=TC.Sim;
if(!fm|| !inn|| !S||typeof S.matchCtx!=='function')return null;
var mc=null;
try{mc=S.matchCtx(fm,inn);}catch(e){mc=null;}
if(!mc)return null;
var fmt=String(mc.format||fm.format||'T20').toUpperCase(),test=mc.test||null;
var ballOvers=test?num(test.ballOvers,0):Math.floor(num(mc.balls,0)/6);
return{format:fmt,phase:mc.phase,balls:mc.balls,ballsLeft:typeof mc.ballsLeft==='number'?mc.ballsLeft:null,
wickets:num(mc.wickets,0),chase:mc.target!==null&&mc.target!==undefined&&fmt!=='TEST',rrr:mc.rrr,
partnership:num(mc.partnership,0),knockout: !!fm.knockout,ballOvers:ballOvers,
oldBall:fmt==='T20'||fmt==='T10'?mc.phase==='death':ballOvers>=25,
strikerRuns:num(mc.batterRuns,0),strikerBalls:num(mc.batterBalls,0)};
}

function batCtx(fm,d){
var x=baseCtx(fm,curInn(fm));
if(!x)return null;
var me=mine(fm,fm.playerId);
x.myRuns=x.strikerRuns;x.myBalls=x.strikerBalls;x.myWkts=me.wkts;
x.bowlerType=d&&d.bowlerType?d.bowlerType:null;x.len=d&&d.length?d.length:null;
return x;
}

function bowlCtx(fm,inn,row,v){
var x=baseCtx(fm,inn||curInn(fm));
if(!x)return null;
var me=mine(fm,row&&row.id!==undefined?row.id:fm.playerId);
x.batRuns=x.strikerRuns;x.batBalls=x.strikerBalls;x.myRunsMatch=me.runs;x.v=v||null;
var st=row&&row.style?row.style:null;
x.kind=st==='offspin'||st==='legspin'?'spin':'pace';

x.myBowled=0;
((inn||curInn(fm)||{}).bowlers||[]).forEach(function(b){if(b&&b.player&&row&&b.player.id===row.id)x.myBowled=num(b.balls,0);});
return x;
}

function batMods(m,fm,row,d){
var lg=row&&row.legend;
if(!m|| !isObj(lg))return m;
return applyBat(m,batFx(lg,batCtx(fm,d)));
}

function applyBat(m,fx){
if(!m|| !fx)return m;
var o={};
for(var k in m)if(has(m,k))o[k]=m[k];
if(fx.perfect!==1)o.perfectScale=r4(num(o.perfectScale,1)*fx.perfect);
if(fx.timing!==1)o.timingScale=r4(num(o.timingScale,1)*fx.timing);
if(fx.edge!==1)o.edgeMul=r4(num(o.edgeMul,1)*fx.edge);
if(fx.loft!==1)o.loftMul=r4(num(o.loftMul,1)*fx.loft);
if(fx.gap)o.goodGap=r4(Math.min(0.9,num(o.goodGap,0)+fx.gap));
if(fx.run!==1)o.runTimeMul=r4(num(o.runTimeMul,1)*fx.run);
if(fx.nerve)o.nerve=true;
if(fx.okGood)o.okGood=true;
o.legend=fx.fired.slice();
return o;
}

function bowlNow(fm,inn,row,v){
if(!row|| !isObj(row.legend)|| !fm||row.id!==fm.playerId)return null;
return bowlFx(row.legend,bowlCtx(fm,inn,row,v));
}


function pc(v){return Math.round(Math.abs(v-1)*100);}


function effects(t,rank){
if(typeof t==='string')t=TRAITS[t];
if(!t)return[];
var rr=t.kind==='slot'?int(rank,1,MAX_RANK,1):1;
if(rr>1)t={kind:t.kind,role:t.role,bat:t.bat?{when:t.bat.when,fx:fxAt(t,'bat',rr)}:null,
bowl:t.bowl?{when:t.bowl.when,fx:fxAt(t,'bowl',rr)}:null,field:t.field?{fx:fxAt(t,'field',rr)}:null};
var out=[],spin=t.role==='spin'||t.role==='ar_spin';
function bat(fx){
if(fx.okGood)out.push('OK PLAYS AS GOOD');
if(fx.perfect&&fx.perfect!==1)out.push('PERFECT +'+pc(fx.perfect)+'%');
if(fx.timing&&fx.timing!==1)out.push('TIMING WINDOWS +'+pc(fx.timing)+'%');
if(fx.edge&&fx.edge!==1)out.push('EDGES \u2212'+pc(fx.edge)+'%');
if(fx.loft&&fx.loft!==1)out.push('LOFTS CARRY +'+pc(fx.loft)+'%');
if(fx.gap)out.push('GOOD SHOTS INTO THE GAP +'+Math.round(fx.gap*100)+'%');
if(fx.run&&fx.run!==1)out.push('RUNS '+pc(fx.run)+'% QUICKER');
if(fx.nerve)out.push('NO LAST-OVER SQUEEZE');
}
function bowl(fx,w){
var sp=spin||(w&&w.kind==='spin');
if(fx.move&&fx.move!==1)out.push((sp?'TURN':t.kind==='slot'?'SWING AND TURN':'SWING AND SEAM')+' +'+pc(fx.move)+'%');
if(fx.groove&&fx.groove!==1)out.push('THE GROOVE +'+pc(fx.groove)+'%');
if(fx.scatter&&fx.scatter!==1)out.push('LANDS '+pc(fx.scatter)+'% TIGHTER');
if(fx.speed&&fx.speed!==1)out.push('PACE +'+pc(fx.speed)+'%');
if(fx.read&&fx.read!==1)out.push('PICKED '+pc(fx.read)+'% LESS');
if(fx.mis&&fx.mis!==1)out.push('MISREAD +'+pc(fx.mis)+'%');
if(fx.sigma&&fx.sigma!==1)out.push('MISTIMED +'+pc(fx.sigma)+'%');
if(fx.early&&fx.early!==1)out.push('TOO EARLY +'+pc(fx.early)+'%');
if(fx.lineK&&fx.lineK!==1)out.push('EDGED AND BEATEN +'+pc(fx.lineK)+'%');
}
if(t.bat)bat(t.bat.fx);
if(t.bowl)bowl(t.bowl.fx,t.bowl.when);
if(t.field){if(t.field.fx.win!==1)out.push('CATCH WINDOW +'+pc(t.field.fx.win)+'%');if(t.field.fx.zone!==1)out.push('STAY INSIDE +'+pc(t.field.fx.zone)+'%');}
return out;
}



var SAY={
boundary:['They call {own.him} {nick}. That\'s why.','{nick}, as advertised.','Another one for {nick}. The crowd knows the name.',
'{nick} again.','That\'s {nick} for you.'],
wicket:['{nick} strikes again.','Gone. {nick} has done it again.','{nick} gets {own.his} {man}.',
'They warned {him} about {nick}.','{nick}. That\'s the wicket.']
};

var SAY_NICK={
boundary:['Another boundary for the batter they call {nick}.','The one they call {nick} finds the rope.','That is why the opposition talk about {nick}.'],
wicket:['A wicket for the bowler they call {nick}.','The one they call {nick} gets {him}.','Out, to the bowler they call {nick}.']
};
var SAID=[];
function sayPick(list,seed){
var n=list.length,h=(Math.abs(Math.floor(num(seed,0)))>>>0),best=null,at=Infinity;
for(var i=0;i<n;i++){
var l=list[(h+i)%n],k=SAID.lastIndexOf(l);
if(k<0)return l;
if(k<at){at=k;best=l;}
}
return best;
}



function say(kind,lg,fired,seed,victim){
var sig=isObj(lg)&&isSig(lg.sig)?TRAITS[lg.sig]:null;
var nk= !sig&&isObj(lg)&&isObj(lg.nk)?lg.nk:null;
if(!SAY[kind]||(!sig&& !(nk&&(nk.g==='both'||nk.g===(kind==='wicket'?'bowl':'bat')))))return null;
var own=sig&&Array.isArray(fired)&&fired.indexOf(sig.id)>=0&&Array.isArray(sig.say)&&sig.say.length;
var batSig= !!(sig&&sig.bat),bowlSig= !!(sig&&sig.bowl);

var useOwn=own&&((kind==='boundary'&&batSig)||(kind==='wicket'&&bowlSig));
var tpl=useOwn?sayPick(sig.say,seed):sayPick((sig?SAY:SAY_NICK)[kind],seed);
SAID.push(tpl);
if(SAID.length>6)SAID.shift();
var out=tpl.replace(/\{nick\}/g,sig?sig.nick:nk.n);
return TC.Pron?TC.Pron.fill(out,victim):out;
}








function F(id,g,rw,s,ok){return{id:id,g:g,rw:rw,s:s,t:s.toUpperCase(),ok:ok};}
function anyBat(x,fn){return x.bats.some(fn);}
function anyBowl(x,fn){return x.bowls.some(fn);}
function wktsIn(x){return x.bowls.reduce(function(n,b){return n+num(b.wkts,0);},0);}
function ton(fmt){return function(x){return x.fmt===fmt&&anyBat(x,function(b){return b.runs>=100;});};}
function fivefor(fmt){return function(x){return x.fmt===fmt&&anyBowl(x,function(b){return b.wkts>=5;});};}
var FEATS=[
F('six5','bat','pt','Five sixes in one innings',function(x){return anyBat(x,function(b){return b.sixes>=5;});}),
F('long150','bat','pt','Face 150 balls in one innings',function(x){return anyBat(x,function(b){return b.balls>=150;});}),
F('chase50','bat','pt','A fifty in a chase you win',function(x){return x.won&&x.chase&&anyBat(x,function(b){return b.runs>=50;});}),
F('top50','bat','lp','An international fifty against a top-four side',function(x){return x.lvl==='international'&&anyBat(x,function(b){return b.runs>=50;})&&x.top4();}),
F('fast50','bat','lp','A fifty off 20 balls or fewer',function(x){return x.b50!==null&&x.b50<=20;}),
F('t20ton','bat','lp','A hundred in a T20',ton('T20')),
F('odiTon','bat','lp','A hundred in a one-day match',ton('ODI')),
F('testTon','bat','lp','A hundred in the four-day game',ton('TEST')),
F('t20three','bowl','pt','Three wickets in a T20',function(x){return x.fmt==='T20'&&wktsIn(x)>=3;}),
F('t20maiden','bowl','pt','A maiden over in a T20',function(x){return x.fmt==='T20'&&anyBowl(x,function(b){return b.maidens>=1;});}),
F('odiTight','bowl','pt','Ten one-day overs for under 4 an over',function(x){return x.fmt==='ODI'&&anyBowl(x,function(b){return b.balls>=60&&b.runs*6/b.balls<4;});}),
F('intlFour','bowl','lp','Four wickets in an international',function(x){return x.lvl==='international'&&wktsIn(x)>=4;}),
F('odiFive','bowl','lp','A five-for in a one-day match',fivefor('ODI')),
F('testFive','bowl','lp','A five-for in the four-day game',fivefor('TEST')),
F('hat','bowl','lp','A hat-trick',function(x){return x.hat>=3;}),
F('ct3','field','pt','Three catches in a match',function(x){return x.ct>=3;}),
F('direct','field','pt','A direct-hit run-out',function(x){return x.dh>=1;}),
F('dis5','field','lp','Five dismissals in a match',function(x){return x.ct+x.st+x.ro>=5;}),
F('ar503','both','lp','A fifty and three wickets in one match',function(x){return anyBat(x,function(b){return b.runs>=50;})&&wktsIn(x)>=3;})
];
var FEAT_BY={};
FEATS.forEach(function(f){FEAT_BY[f.id]=f;});
var COUNT_SIMS=false,PAY=true;
function bookCount(p,ty){
var c=p&&isObj(p.book)&&isObj(p.book.cnt)&&isObj(p.book.cnt[ty])?p.book.cnt[ty]:{},n=0;
for(var k in c)if(has(c,k))n+=num(c[k],0);
return Math.max(0,Math.floor(n));
}





var JUNIOR={school:1,club:1,u19:1};
function senior(lv){return!!lv&& !JUNIOR[lv];}
function totals(p){
var t={runs:0,c100:0,sixes:0,hs:0,test100:0,wkts:0,w5:0,w10:0,w5T20:0,w5ODI:0,w5TEST:0,bbT20:0,ct:0,f100:null};
var lines=p&&isObj(p.stats)&&isObj(p.stats.lines)?p.stats.lines:{};
for(var k in lines){
if(!has(lines,k)|| !isObj(lines[k]))continue;
var Ln=lines[k],f=k.split('|')[0],lv=k.split('|')[1],b=isObj(Ln.bat)?Ln.bat:{},w=isObj(Ln.bowl)?Ln.bowl:{};
if(!senior(lv))continue;
t.hs=Math.max(t.hs,num(b.hs,0));t.w10+=num(w.w10,0);
if(has(t,'w5'+f))t['w5'+f]+=num(w.w5,0);
if(f==='T20')t.bbT20=Math.max(t.bbT20,num(w.bbW,0));
if(lv!=='international')continue;
t.runs+=num(b.runs,0);t.c100+=num(b.c100,0);t.sixes+=num(b.sixes,0);
if(f==='TEST')t.test100+=num(b.c100,0);
t.wkts+=num(w.wkts,0);t.w5+=num(w.w5,0);t.ct+=num(Ln.ct,0);
}
var R=p&&isObj(p.records)&&isObj(p.records.fastest)?p.records.fastest:{};
for(var q in R){
var f1=has(R,q)&&senior(q.split('|')[1])&&isObj(R[q])&&isObj(R[q].f100)?R[q].f100.balls:null;
if(typeof f1==='number'&&f1>0)t.f100=t.f100===null?f1:Math.min(t.f100,f1);
}
return t;
}

function pathMet(id,t,L){
var o=TRAITS[id]&&TRAITS[id].open;
if(!o)return false;
if(o.k==='f100')return t.f100!==null&&t.f100<=o.n;
if(o.k==='w5all')return t.w5T20>=1&&t.w5ODI>=1&&t.w5TEST>=1;
if(o.k==='hat'||o.k==='fin50')return num(L&&L.c&&L.c[o.k],0)>=o.n;
return num(t[o.k],0)>=o.n;
}

function pathProgress(id,t,L){
var o=TRAITS[id]&&TRAITS[id].open;
if(!o)return'';
var fmtN=function(v){return String(Math.floor(v)).replace(/\B(?=(\d{3})+(?!\d))/g,',');};
switch(o.k){
case'f100':return t.f100===null?'':'YOUR FASTEST: '+t.f100+' BALLS';
case'hs':return t.hs?'YOUR BEST: '+t.hs:'';
case'w5all':return(t.w5T20?1:0)+(t.w5ODI?1:0)+(t.w5TEST?1:0)+' OF 3 FORMATS';
case'bbT20':return t.bbT20?'YOUR BEST: '+t.bbT20+' WICKETS':'';
case'test100':case'w10':case'fin50':return'';
case'hat':return num(L&&L.c&&L.c.hat,0)+' OF '+o.n;
default:return fmtN(Math.min(num(t[o.k],0),o.n))+' OF '+fmtN(o.n);
}
}
function pathsDue(p,L){
var t=totals(p);
return SLOT_IDS.filter(function(id){return L.own.indexOf(id)<0&&pathMet(id,t,L);});
}

function hatRun(fm,pid){
var run=0,best=0;
(fm&&Array.isArray(fm.log)?fm.log:[]).forEach(function(e){
if(!e||e.b!==pid||e.t==='wide'||e.t==='noball')return;
if(e.w&&e.w!=='run_out'&& !/retired/.test(String(e.w))){run++;if(run>best)best=run;}else run=0;
});
return best;
}
function top4(fmt,opp){
var code=opp&&opp.code;
if(!code)return false;
var W=TC.World,list=null;
try{list=W&&typeof W.teamRankings==='function'?W.teamRankings(fmt):null;}catch(e){list=null;}
if(list&&list.length)return list.slice(0,4).some(function(r){return r.code===code;});
var N=TC.ProData&&Array.isArray(TC.ProData.NATIONS)?TC.ProData.NATIONS:[];
return N.slice().sort(function(a,b){return num(b.strength,0)-num(a.strength,0);}).slice(0,4).some(function(n){return n.code===code;});
}

function featX(p,fm,fx,rep,pid){
var yb=rep.yourBatting,yw=rep.yourBowling,ev=rep.event||{};
var x={fmt:String(fx.format||ev.format||fm.format||'').toUpperCase(),lvl:fx.level||ev.level||null,won: !!rep.won,
bats:yb?(Array.isArray(yb.innings)?yb.innings:[yb]):[],bowls:yw?(Array.isArray(yw.innings)?yw.innings:[yw]):[],
ct:num(rep.catches,0),st:num(rep.stumpings,0),ro:num(rep.runOuts,0),dh:num(rep.directHits,0),hat:hatRun(fm,pid),b50:null};
x.bats=x.bats.map(function(b){return{runs:num(b.runs,0),balls:num(b.balls,0),sixes:num(b.sixes,0),inningsNo:num(b.inningsNo,1)};});
x.bowls=x.bowls.map(function(b){return{wkts:num(b.wkts,0),runs:num(b.runs,0),balls:num(b.balls,0),maidens:num(b.maidens,0)};});
var marks=[];
try{marks=Pro()&&typeof Pro().fastMarks==='function'?Pro().fastMarks(fm,pid)||[]:[];}catch(e){marks=[];}
marks.forEach(function(m){if(m&&typeof m.b50==='number'&&m.b50>0)x.b50=x.b50===null?m.b50:Math.min(x.b50,m.b50);});
var opp=ev.opponent||null,memo=null;
x.top4=function(){if(memo===null)memo=top4(x.fmt,opp);return memo;};

var inns=fm&&Array.isArray(fm.innings)?fm.innings.filter(function(i){return!!i;}):[];
x.chase=x.fmt!=='TEST'&&inns.length>=2&&(inns[1].batters||[]).some(function(r){
return!!r&&((r.player&&(r.player.id===pid||r.player.isPlayer))||r.id===pid||r.isPlayer);
});
return x;
}
function mNews(p,text){
try{var P=Pro();if(P&&typeof P.addNews==='function')P.addNews(p,'milestone',text,'legend');}catch(e){}
}



function afterMatch(p,fm,o){
o=o||{};
var L=ensure(p);
if(!L|| !fm)return null;
var fx=o.fx||{},rep=o.report||{},pid=fm.playerId!==undefined&&fm.playerId!==null?fm.playerId:p.id;
var x=featX(p,fm,fx,rep,pid),out={feats:[],paths:[]},sen=senior(x.lvl);
if(sen&&x.hat>=3)L.c.hat=Math.min(999,L.c.hat+1);
if(sen&&fx.ko==='final'&&anyBat(x,function(b){return b.runs>=50;}))L.c.fin50=Math.min(999,L.c.fin50+1);
if(sen&&(COUNT_SIMS|| !o.simulated))FEATS.forEach(function(f){
if(has(L.feat,f.id))return;
var ok=false;
try{ok= !!f.ok(x);}catch(e){ok=false;}
if(!ok)return;
L.feat[f.id]=int(p.season,1,999,1);
if(PAY){
if(f.rw==='pt'){p.points=num(p.points,0)+1;L.sk=Math.min(99,L.sk+1);}
else{L.pts=clamp(L.pts+1,0,99);L.earned=clamp(L.earned+1,0,99);}
}
out.feats.push({id:f.id,s:f.s,rw:f.rw});
mNews(p,'MASTERY FEAT: '+f.s+'. '+(f.rw==='pt'?'One skill point for it.':L.own.length?'One legend point for it: rank up a legend path.':'One legend point for it. It waits for your first legend path.'));
});
if(PAY)pathsDue(p,L).forEach(function(id){
var t=TRAITS[id],at=grantIn(L,id);
out.paths.push({id:id,name:t.name,s:t.open.s,slot:at});
mNews(p,'A LEGEND PATH OPENS: '+t.name.toUpperCase()+'. '+t.open.s+'. '+(at>=0?'It is in slot '+(at+1)+'.':'Swap it in on the legend screen.'));
});
return out.feats.length||out.paths.length?out:null;
}





function ownText(s,p){return TC.Pron&&typeof s==='string'?TC.Pron.fill(s,null,{own:p||null}):s;}

function traitView(L,id,p,tot){
var t=TRAITS[id],slot=t.kind==='slot',rank=slot?rankIn(L,id):0,owned=t.kind==='sig'?L.sig===id:L.own.indexOf(id)>=0;
return{id:id,kind:t.kind,group:t.group,name:t.name,nick:t.nick||null,when:ownText(t.when,p),line:ownText(t.line,p),cel:t.cel||null,
effects:effects(t,rank||1),owned:owned,slot:L.slots.indexOf(id),
rank:rank,max:slot?MAX_RANK:0,up:slot&&rank&&rank<MAX_RANK?effects(t,rank+1):null,
how:t.open?t.open.s.toUpperCase():null,prog:t.open&& !owned&&tot?pathProgress(id,tot,L):''};
}

function featsView(L,role){
var first=role==='pace'||role==='spin'?['bowl','field','both','bat']:role==='ar_pace'||role==='ar_spin'?['both','bat','bowl','field']:['bat','field','both','bowl'];
return FEATS.slice().sort(function(a,b){return first.indexOf(a.g)-first.indexOf(b.g);}).map(function(f){
return{id:f.id,t:f.t,g:f.g,rw:f.rw,done:has(L.feat,f.id),season:has(L.feat,f.id)?L.feat[f.id]:null};
});
}
function view(p){
var L=ensure(p);
if(!L)return null;
var o=ovrOf(p),role=roleOf(p),open=L.best>=OPEN,tot=totals(p);


var left=L.own.reduce(function(n,id){return n+MAX_RANK-rankIn(L,id);},0);
var feats=featsView(L,role);
return{
open:open,ovr:o,best:L.best,need:OPEN,pts:L.pts,left:left,spend:Math.min(L.pts,left),earned:L.earned,first:L.first,at:L.at,
role:role,roleName:ROLES[role].name,order:orderOf(p),
sig:L.sig?traitView(L,L.sig,p):null,nick:L.sig?TRAITS[L.sig].nick.toUpperCase():null,
sigs:ROLES[role].sigs.map(function(id){return traitView(L,id,p);}),
slots:L.slots.map(function(id){return id?traitView(L,id,p):null;}),
traits:SLOT_IDS.map(function(id){return traitView(L,id,p,tot);}),
paths:L.own.length,pathsOf:SLOT_IDS.length,
feats:feats,featsDone:feats.filter(function(f){return f.done;}).length,skillPts:L.sk,
moment:L.moment===1&&open&& !L.sig
};
}

TC.Legend={
OPEN:OPEN,SLOTS:SLOTS,MAX_RANK:MAX_RANK,ORDERS:ORDERS,ORDER_IDS:ORDER_IDS,ROLES:ROLES,TRAITS:TRAITS,SLOT_IDS:SLOT_IDS,CHASE_END:CHASE_END,
ensure:ensure,sync:sync,isOpen:isOpen,roleOf:roleOf,signaturesFor:signaturesFor,view:view,
pickSignature:pickSignature,grant:grant,rankUp:rankUp,equip:equip,momentDue:momentDue,momentSeen:momentSeen,fxAt:fxAt,
FEATS:FEATS,FEAT_BY:FEAT_BY,afterMatch:afterMatch,totals:totals,pathMet:pathMet,pathProgress:pathProgress,featX:featX,
_countSims:function(on){COUNT_SIMS= !!on;},_pay:function(on){PAY=on!==false;},
matchCfg:matchCfg,celebration:celebration,nickname:nickname,
batFx:batFx,bowlFx:bowlFx,catchFx:catchFx,batCtx:batCtx,bowlCtx:bowlCtx,batMods:batMods,applyBat:applyBat,bowlNow:bowlNow,holds:holds,
effects:effects,say:say,orderOf:orderOf,orderFrom:orderFrom,_SAY:SAY
};
})(typeof window!=='undefined'?window:globalThis);
