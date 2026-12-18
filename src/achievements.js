













































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var KEY='tonk.ach.v1';

var RAW=[
['off_the_mark','Off the Mark','Score your first run.',10],
['tonk','Middle!','Time a shot perfectly.',10],
['maximum','Maximum','Hit your first six.',10],
['golden_duck','Golden Duck','Get out first ball. It happens to everyone.',10],
['breakthrough','Breakthrough','Take your first wicket.',10],
['ton_up','Ton Up','Score a hundred.',25],
['daddy_hundred','Daddy Hundred','Score 150 in an innings.',30],
['nelson','Nelson','Finish an innings on exactly 111.',10],
['nervous_nineties','Nervous Nineties','Get out between 90 and 99.',10],
['six_sixes','Six Sixes','Hit six sixes in one over.',35],
['last_ball_hero','Last-Ball Hero','Win a match with a boundary off the last ball.',25],
['castled','Castled','Bowl a batter out.',10],
['michelle','Fifer','Take five wickets in a match.',30],
['hat_trick','Hat-trick','Take three wickets in three balls.',40],
['maiden','Maiden','Bowl a maiden over.',10],
['ice_in_the_veins','Ice in the Veins','Defend the last over and win.',20],
['direct_hit','Direct Hit','Run a batter out with a direct hit.',15],
['screamer','Screamer','Take a diving catch.',15],
['safe_hands','Safe Hands','Take 25 catches.',20,25],
['overturned','Overturned','Win a review.',10],
['wasted_review','Wasted Review','Lose two reviews in one innings.',5],
['capped','Capped','Make your international debut.',20],
['silverware','Silverware','Win your first trophy.',25],
['world_champion','World Champion','Win the World Cup.',50],
['player_of_the_year','Player of the Year','Win the top award at the awards night.',40],
['snubbed','Snubbed','Top the award race and still lose.',10],
['bunny','Bunny','Get your rival out 5 times.',20,5],
['hall_of_fame','Hall of Fame','Get inducted into the Hall of Fame.',50],
['clean_sweep','Clean Sweep','Win nine awards in one night.',30],
['gaffer','Boss','Win your first match as a manager.',10],
['champions','Champions','Win a title as a manager.',30],
['daily_habit','Daily Habit','Win the Daily Challenge 7 days in a row.',20,7],
['dont_make_eye_contact','Well Left','Leave six balls in a row without playing a shot.',10,0,true],
['stir_it_up','Stir It Up','Give the provocative speech at the awards night.',10,0,true],
['the_10000_club','The 10,000 Club','Score 10,000 career runs.',35,10000],
['a_thousand_scalps','A Thousand Scalps','Take 1,000 career wickets.',35,1000],
['beyond_9994','Beyond 99.94','Average over 100 for a whole season.',25],
['a_hundred_hundreds','A Hundred Hundreds','Score 100 career hundreds.',35,100],
['six_machine','Six Machine','Hit 500 career sixes.',25,500],
['match_winner','Match Winner','Win 50 Player of the Match awards.',25,50],
['world_number_one','World Number One','Top the world batting or bowling rankings.',25],
['dynasty','Dynasty','Win 3 World Cups.',35,3],
['velcro_hands','Velcro Hands','Take 100 career catches.',15,100],
['evergreen','Evergreen','Play 20 seasons.',25,20],
['hat_trick_of_hat_tricks','Hat-trick of Hat-tricks','Take three career hat-tricks.',35,3],


['quick_hands','Quick Hands','Make your first stumping as a wicketkeeper.',10],
['five_behind','Five Behind','Take five dismissals as the keeper in one match.',30],
['not_a_bye','Not a Bye','Keep through a whole ODI or Test innings without a bye.',20],
['hundred_behind','Hundred Behind','Take 100 career dismissals as a wicketkeeper.',25,100]
];
var LIST=RAW.map(function(r,i){return{id:r[0],n:i+1,name:r[1],desc:r[2],points:r[3],steps:r[4]||0,hidden: !!r[5]};});









var PENDING_RAW=[
['the_ball_after_the_six','The Ball After the Six','Take a wicket the ball after you were hit for six.',15],
['no_ball_not_out','No Ball, Not Out','Be given out and then saved by the front-foot check.',10,0,true],
['won_from_9','Won From 9%','Win a Pro Career match after the win predictor gave your side 9% or less.',25],
['revised_target','Revised Target','Win a rain-shortened chase in your Pro Career.',15],
['job_done','Job Done','Do what your captain asks 5 times in your Pro Career.',15,5],
['block_it_out','Block It Out','Tell your partner to BLOCK and see them bat out a whole over.',10],
['series_win','Series Win','Win a series or a tournament you made in MAKE A SERIES.',20],
['beat_the_greats','Beat the Greats','Beat one of THE GREATS\' all-time XIs in Play Now.',15],
['womens_world_trophy','Women\'s World Trophy','Win a women\'s World Cup in Play Now.',25],
['through_the_gate','Through the Gate','Hit a six straight through the gate in GULLY.',10],
['street_famous','Street Famous','Win the street-cricket round a channel invites you to in your Pro Career.',15],
['stumped_in_the_nets','Stumped in the Nets','Make a stumping in THE KEEPER\'S NETS.',10],
['gold_this_week','Gold This Week','Win THE WEEK\'S MEDAL in gold: all nine stars.',20],
['one_try','One Try','Win a gold medal with the Daily Smash\'s counted try.',20],
['a_fallen_giant','A Fallen Giant','Meet the Manager challenge A FALLEN GIANT: back in Division 1 in both formats.',30],
['the_summer_of_tests','The Summer of Tests','Do all three goals of THE SUMMER OF TESTS.',25],
['by_the_book','By the Book','Play all 21 shots in THE SHOT BOOK.',20,21],



['under_the_hammer','Under the Hammer','Be bought at a franchise league auction in your Pro Career.',10],
['first_pick','First Pick','Be the first pick of a franchise league draft.',25],
['bidding_war','Bidding War','Go for four times your base price or more at a league auction.',15],
['league_champions','League Champions','Win a franchise league title in your Pro Career.',20],
['second_time_lucky','Second Time Lucky','Get a league deal the season after that league passed on you.',15],
['have_bat_will_travel','Have Bat, Will Travel','Play in three different franchise leagues.',25,3],






['mgr_five_in_a_row','Five in a Row','Win five matches in a row as a manager.',10],
['mgr_ten_in_a_row','Ten in a Row','Win ten matches in a row as a manager.',20],
['mgr_hard_to_beat','Hard to Beat','Go 15 matches in a row without a defeat as a manager.',15],
['mgr_giant_killing','Giant-Killing','Beat a side far stronger than yours on paper.',15],
['mgr_by_an_innings','By an Innings','Win a four-day or Test match by an innings as a manager.',10],
['mgr_ten_wicket_win','Ten-Wicket Win','Win a chase without losing a wicket as a manager.',10],
['mgr_by_one_run','By One Run','Win a match by one run as a manager.',15],
['mgr_hundred_for_the_side','A Hundred for the Side','Have one of your batters score a hundred.',10],
['mgr_five_for_the_side','Five for the Side','Have one of your bowlers take five wickets in an innings.',10],
['mgr_money_well_spent','Money Well Spent','See a player you signed score a hundred or take five wickets for you.',10],
['mgr_derby_day','Derby Day','Win a derby as a manager.',10],
['mgr_bragging_rights','Bragging Rights','Finish a season with the derby\'s bragging rights.',10],
['mgr_going_up','Going Up','Win promotion as a manager.',10],
['mgr_the_long_climb','The Long Climb','Win promotion three times as a manager.',20,3],
['mgr_invincibles','Invincibles','Win a competition without losing a match in it. Eight matches at least.',25],
['mgr_the_double','The Double','Win two titles in the same season.',20],
['mgr_back_to_back','Back to Back','Win the same title two seasons in a row.',15],
['mgr_trophy_cabinet','Trophy Cabinet','Win five titles as a manager.',20,5],
['mgr_world_cup_coach','World Cup Coach','Win a World Cup as a manager.',35],
['mgr_hall_of_fame','The Manager Hall of Fame','Be inducted into the Manager Hall of Fame.',30],
['mgr_a_hundred_wins','A Hundred Wins','Win 100 matches as a manager.',20,100],
['mgr_one_club_coach','One-Club Coach','Manage the same side for ten seasons.',20],
['mgr_survived_the_vote','Survived the Vote','Survive a vote of confidence.',10],
['mgr_thanks_for_everything','Thanks for Everything','Get sacked by a board.',5],
['mgr_back_on_your_feet','Back on Your Feet','Win a title in a season after you were sacked.',15],
['mgr_three_jobs','Three Jobs','Hold three jobs at once.',15],
['mgr_your_country_calls','Your Country Calls','Take charge of your national side.',15],
['mgr_headhunted','Headhunted','Take a job with a second side.',5],
['mgr_homegrown','Homegrown','Give an academy player a first-team debut.',10],
['mgr_made_here','Made Here','See one of your academy players capped by their country.',15],
['mgr_production_line','The Production Line','Give five academy players a first-team debut.',15,5]
];
var PENDING=PENDING_RAW.map(function(r){return{id:r[0],n:0,name:r[1],desc:r[2],points:r[3],steps:r[4]||0,hidden: !!r[5],pending:true};});
var BY={};
LIST.forEach(function(d){BY[d.id]=d;});
PENDING.forEach(function(d){BY[d.id]=d;});


var MGR_IDS=['gaffer','champions'].concat(PENDING.filter(function(d){return/^mgr_/.test(d.id);}).map(function(d){return d.id;})).concat(['a_fallen_giant']);
MGR_IDS.forEach(function(id){if(BY[id])BY[id].mgr=true;});

var GIANT=0.25;

var INVINCIBLE_MIN=8;

var MG_KEEP=6,MG_SIGNED=80;

var CLEAN_BALLS=180;

var WORLD_CUPS={odiwc:1,t20wc:1};

var SEASON_MIN_OUTS=4;





var SWEEP_NEEDS=9;

var WON_FROM=9;

var BOOK_SHOTS=21;

var SUMMER='summer-tests';

function isGreats(id){return typeof id==='string'&& /^GR-/.test(id);}

function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function has(o,k){return Object.prototype.hasOwnProperty.call(o,k);}





function facts(fm,pid){
var F={played:false,won:false,side:null,bat:[],bowl:{wkts:0,maidens:0,bowled:false,hatTricks:0},sixOver:0,
lastBall:false,lastOver:false,screamer:false,directHit:false,keep:null};
if(!fm|| !fm.teams||pid===null||pid===undefined)return F;
var FM=TC.FullMatch,fig=null;
try{fig=FM&&typeof FM.playerFigures==='function'?FM.playerFigures(fm,pid):null;}catch(e){fig=null;}
if(!fig|| !fig.side)return F;
F.side=fig.side;
F.won= !!fig.won;
(fig.battingInnings||[]).forEach(function(b){F.bat.push({runs:b.runs|0,balls:b.balls|0,sixes:b.sixes|0,out: !!b.out,how:b.how||null});});
(fig.bowlingInnings||[]).forEach(function(w){F.bowl.wkts+=w.wickets|0;F.bowl.maidens+=w.maidens|0;});
F.played=true;
var log=Array.isArray(fm.log)?fm.log:[];


var run=0,perOver={};
log.forEach(function(e){
if(!e)return;
if(e.b===pid){
var mine= !!e.w&&e.w!=='run_out'&&e.w!=='retired'&&e.w!=='retired_hurt'&&e.w!=='obstructing';
if(e.w==='bowled')F.bowl.bowled=true;
if(e.t==='wide'||e.t==='noball'){}
else if(mine){run++;if(run===3){F.bowl.hatTricks++;run=0;}}else run=0;
}
if(e.s===pid&&e.r===6&& !e.t){
var k=e.i+':'+parseInt(String(e.ball||'0'),10);
perOver[k]=(perOver[k]||0)+1;
if(perOver[k]>F.sixOver)F.sixOver=perOver[k];
}
});

var last=null;
(fm.innings||[]).forEach(function(inn){if(inn)last=inn;});
var lastE=log.length?log[log.length-1]:null;
var limited=last&&typeof last.oversLimit==='number'&&last.oversLimit>0&&last.oversLimit<60&&fm.format!=='TEST';
if(F.won&&limited&&lastE&&lastE.i===last.inningsNo&&last.target!==null&&last.target!==undefined&& !fm.superOver){
if(last.battingSide===F.side&&lastE.s===pid&&lastE.r>=4&& !lastE.t&&last.balls>=last.oversLimit*6)F.lastBall=true;
if(last.bowlingSide===F.side&&lastE.b===pid&&last.balls>(last.oversLimit-1)*6){
var over=parseInt(String(lastE.ball||'0'),10),all=true;
log.forEach(function(e){if(e&&e.i===last.inningsNo&&parseInt(String(e.ball||'0'),10)===over&&e.b!==pid)all=false;});
F.lastOver=all;
}
}

var pf=null;
try{pf=FM&&typeof FM.playerFielding==='function'?FM.playerFielding(fm):null;}catch(e2){pf=null;}
if(pf){
(pf.log||[]).forEach(function(c){if(c&&c.caught&&c.kind==='dive'&& !c.auto)F.screamer=true;});
(pf.roLog||[]).forEach(function(r){if(r&&r.runOut&&r.direct&& !r.auto)F.directHit=true;});
}
F.keep=keepFacts(fm,pid,F.side);
newFacts(F,fm,pid,log);
return F;
}




function newFacts(F,fm,pid,log){
F.comeback=0;F.rainChase=false;F.ask=false;F.block=false;
if(F.won){
try{
var WP=TC.WinPredictor,cb=WP&&typeof WP.comeback==='function'?WP.comeback(fm):null;
if(cb&&cb.side===F.side)F.comeback=num(cb.pct,0);
}catch(e){F.comeback=0;}
var R=fm.rain,inn2=fm.innings?fm.innings[1]:null;
if(isObj(R)&&R.done&&R.kind==='cut'&&inn2&&inn2.battingSide===F.side&&fm.format!=='TEST')F.rainChase=true;
}
try{var SK=TC.ProSkipper;F.ask= !!(SK&&typeof SK.reportOf==='function'&&SK.reportOf(fm));}catch(e2){F.ask=false;}


var ov={};
log.forEach(function(e){
if(!e||e.s===null||e.s===undefined)return;
var k=e.i+':'+parseInt(String(e.ball||'0'),10),o=ov[k]||(ov[k]={n:0,bad:false,who:e.s});
if(e.s===pid||e.s!==o.who||e.po!=='block'||e.w)o.bad=true;
else if(e.t!=='wide'&&e.t!=='noball')o.n++;
});
for(var k in ov)if(!ov[k].bad&&ov[k].n>=6)F.block=true;
}


function keepFacts(fm,pid,side){
var t=fm.teams&&side?fm.teams[side]:null,ps=t&&Array.isArray(t.players)?t.players:[],me=null;
if(!t)return null;
if(typeof t.keeper==='number'&&ps[t.keeper])me=ps[t.keeper];
if(!me||me.id!==pid)return null;
var K={inns:0,dismissals:0,stumpings:0,clean:0},long=fm.format==='ODI'||fm.format==='TEST';
(fm.innings||[]).forEach(function(inn){
if(!inn||inn.bowlingSide!==side)return;
K.inns++;
(inn.batters||[]).forEach(function(b){
var o=b&&b.out;
if(!o||o.fielderId!==pid)return;
if(o.how==='stumped'){K.stumpings++;K.dismissals++;}else if(o.how==='caught_behind'||o.how==='caught')K.dismissals++;
});
var byes=inn.extrasDetail?num(inn.extrasDetail.byes,0):0,done=inn.status!=='in_progress';
if(long&&done&&byes===0&&num(inn.balls,0)>=CLEAN_BALLS)K.clean++;
});
return K;
}

function fromFacts(F){
var out=[];
if(!F|| !F.played)return out;
var add=function(id){if(out.indexOf(id)<0)out.push(id);};
F.bat.forEach(function(b){
if(b.runs>=1)add('off_the_mark');
if(b.sixes>=1)add('maximum');
if(b.out&&b.runs===0&&b.balls===1)add('golden_duck');
if(b.runs>=100)add('ton_up');
if(b.runs>=150)add('daddy_hundred');
if(b.runs===111)add('nelson');
if(b.out&&b.runs>=90&&b.runs<=99)add('nervous_nineties');
});
if(F.sixOver>=6)add('six_sixes');
if(F.lastBall)add('last_ball_hero');
if(F.bowl.wkts>=1)add('breakthrough');
if(F.bowl.bowled)add('castled');
if(F.bowl.wkts>=5)add('michelle');
if(F.bowl.hatTricks>=1)add('hat_trick');
if(F.bowl.maidens>=1)add('maiden');
if(F.lastOver)add('ice_in_the_veins');
if(F.directHit)add('direct_hit');
if(F.screamer)add('screamer');

if(F.keep){
if(F.keep.stumpings>=1)add('quick_hands');
if(F.keep.dismissals>=5)add('five_behind');
if(F.keep.clean>=1)add('not_a_bye');
}

if(!F.simulated){
if(F.comeback>0&&F.comeback<=WON_FROM)add('won_from_9');
if(F.rainChase)add('revised_target');
if(F.block)add('block_it_out');
}
return out;
}


function lineSum(lines){
var t={m:0,inns:0,no:0,runs:0,c100:0,sixes:0,wkts:0,ct:0,st:0};
for(var k in lines){
var L=lines[k];
if(!isObj(L))continue;
t.m+=num(L.m,0);
if(isObj(L.bat)){t.inns+=num(L.bat.inns,0);t.no+=num(L.bat.no,0);t.runs+=num(L.bat.runs,0);t.c100+=num(L.bat.c100,0);t.sixes+=num(L.bat.sixes,0);}
if(isObj(L.bowl))t.wkts+=num(L.bowl.wkts,0);
t.ct+=num(L.ct,0);
t.st+=num(L.st,0);
}
return t;
}


function fromPro(p,k){
var out={unlock:[],progress:{},totals:{runs:0,wkts:0}};
if(!isObj(p))return out;
var add=function(id){if(out.unlock.indexOf(id)<0)out.unlock.push(id);};
var st=isObj(p.stats)?p.stats:{},tot=lineSum(isObj(st.lines)?st.lines:{});
out.totals.runs=tot.runs;
out.totals.wkts=tot.wkts;
var caps=p.intl&&isObj(p.intl.caps)?p.intl.caps:{};
for(var f in caps)if(caps[f])add('capped');
var awards=Array.isArray(p.awards)?p.awards:[],cups=0,potm=0;
awards.forEach(function(a){
if(!isObj(a))return;
if(a.kind==='team')add('silverware');
if(a.kind==='team'&&WORLD_CUPS[a.event]){add('world_champion');cups++;}
if(a.kind==='potm')potm++;
if(a.kind==='night'&& /^night:pots:/.test(String(a.id||'')))add('player_of_the_year');
});
potm=Math.max(potm,num(st.potm,0));
var S=isObj(p.stories)?p.stories:{},night=isObj(S.night)?S.night:null;
if(night){
if(Array.isArray(night.won)&&night.won.length>=SWEEP_NEEDS)add('clean_sweep');
if(night.speech==='provocative')add('stir_it_up');
(Array.isArray(night.categories)?night.categories:[]).forEach(function(c){
var noms=Array.isArray(c&&c.nominees)?c.nominees:[],top= -1,best= -Infinity;
noms.forEach(function(n,i){var s=num(n&&n.score,-Infinity);if(s>best){best=s;top=i;}});
if(top>=0&&noms[top]&&noms[top].you&&c.winner!==top)add('snubbed');
});
}
var R=isObj(S.retire)?S.retire:null;
if(R&&isObj(R.hof)&&R.hof.level&&R.hof.level!=='club')add('hall_of_fame');
var rk=isObj(p.rank)?p.rank:{};
if((isObj(rk.bat)&&rk.bat.best===1)||(isObj(rk.bowl)&&rk.bowl.best===1))add('world_number_one');

var seasons=isObj(st.seasons)?st.seasons:{},played=0;
for(var sn in seasons){
var t=lineSum(isObj(seasons[sn])?seasons[sn]:{});
if(t.m>0)played++;
var outs=t.inns-t.no;
if(Number(sn)<num(p.season,0)&&outs>=SEASON_MIN_OUTS&&t.runs/outs>100)add('beyond_9994');
}

var rv=isObj(S.rival)?S.rival:null,h=rv&&isObj(S.h2h)?S.h2h[rv.key]:null;
var bunny=rv&&rv.kind==='batter'&&isObj(h)?num(h.o,0):0;
var P=out.progress;
P.safe_hands=tot.ct;
P.velcro_hands=tot.ct;
P.the_10000_club=tot.runs;
P.a_thousand_scalps=tot.wkts;
P.a_hundred_hundreds=tot.c100;
P.six_machine=tot.sixes;
P.match_winner=potm;
P.dynasty=cups;
P.evergreen=played;
P.bunny=bunny;
P.hat_trick_of_hat_tricks=k&&k.hat?num(k.hat,0):0;

if(p.keeper===true)P.hundred_behind=tot.ct+tot.st;

var gi=isObj(p.gi)&&Array.isArray(p.gi.log)?p.gi.log:[];
if(gi.some(function(x){return isObj(x)&&x.won===true;}))add('street_famous');

var LG=leagueIds(),nights=isObj(p.lg)&&Array.isArray(p.lg.nights)?p.lg.nights.filter(isObj):[];
nights.forEach(function(x){
if(!x.sold)return;
if(x.kind==='auction')add('under_the_hammer');
if(x.kind==='auction'&&num(x.base,0)>0&&num(x.price,0)>=4*num(x.base,0))add('bidding_war');
if(x.kind==='draft'&&x.band==='GOLD'&&x.pick===1)add('first_pick');
if(nights.some(function(y){return y.lg===x.lg&& !y.sold&&num(y.s,-9)===num(x.s,0)-1;}))add('second_time_lucky');
});
awards.forEach(function(a){var f=isObj(a)?String(a.id||'').split(':'):[];if(f[0]==='champ'&&LG[f[1]])add('league_champions');});
var cl=isObj(st.cl)?st.cl:{},played={};
for(var ck in cl){var kf=ck.split('|');if(LG[kf[0]]&&kf[2]==='franchise'&&isObj(cl[ck])&&num(cl[ck].m,0)>0)played[kf[0]]=1;}
P.have_bat_will_travel=Object.keys(played).length;
return out;
}


var LEAGUE_IDS=['tpl','bbf','dlt','sat','nzs','sup','hat','spi','crn','wpl','mjl','ofl'];
function leagueIds(){
var D=TC.ProData,o={};
LEAGUE_IDS.forEach(function(id){o[id]=1;});
if(D&&Array.isArray(D.LEAGUES))D.LEAGUES.forEach(function(L){if(L&&L.id)o[L.id]=1;});
return o;
}
function arrOf(v){return Array.isArray(v)?v:[];}


function isWorldCup(t){
if(!isObj(t)||t.kind!=='event')return false;
if(t.comp==='t20wc'||t.comp==='odiwc')return true;
var nm=String(t.name||'');
return!t.comp&& /world cup/i.test(nm)&& !/qualifier|under-19|u19/i.test(nm);
}




function fromManager(m){
var out=[];
if(!isObj(m))return out;
var add=function(id){if(out.indexOf(id)<0)out.push(id);};
if(isObj(m.record)&&num(m.record.w,0)>=1)add('gaffer');
var tro=arrOf(m.trophies).filter(isObj);
if(tro.length>=1)add('champions');

if(isObj(m.chal)&&m.chal.id==='giant'&&isObj(m.chal.won))add('a_fallen_giant');


var L=isObj(m.legacy)?m.legacy:{};
if(num(L.dbw,0)>=1)add('mgr_derby_day');
if(num(L.dbs,0)>=1)add('mgr_bragging_rights');
if(num(L.ups,0)>=1)add('mgr_going_up');
if(isObj(L.hof))add('mgr_hall_of_fame');
if(isObj(L.sides))for(var sref in L.sides)if(Object.prototype.hasOwnProperty.call(L.sides,sref)&&isObj(L.sides[sref])&&arrOf(L.sides[sref].seasons).length>=10){add('mgr_one_club_coach');break;}


var bySeason={};
tro.forEach(function(t){
var s=num(t.season,-1);
bySeason[s]=(bySeason[s]||0)+1;
if(bySeason[s]>=2)add('mgr_the_double');
if(isWorldCup(t))add('mgr_world_cup_coach');
tro.forEach(function(u){if(u!==t&&u.comp===t.comp&&u.team===t.team&&num(u.season,-9)===s+1)add('mgr_back_to_back');});
});


var cur=isObj(m.cur)?m.cur:null;
if(cur&&isObj(cur.comps)){
tro.forEach(function(t){
if(num(t.season,-1)!==num(m.season,-2))return;
for(var ck in cur.comps){
var c=cur.comps[ck];
if(!Object.prototype.hasOwnProperty.call(cur.comps,ck)|| !isObj(c)||c.compId!==t.comp||c.champion!==t.team)continue;
var mine=arrOf(cur.played).filter(function(x){return isObj(x)&&x.comp===ck;});
if(mine.length>=INVINCIBLE_MIN&& !mine.some(function(x){return x.w==='L';}))add('mgr_invincibles');
}
});
}

var posts=arrOf(m.posts).filter(isObj),hist=arrOf(m.history).filter(isObj);
if(posts.some(function(p){return isObj(p.board)&&isObj(p.board.vote)&&p.board.vote.done==='survived';}))add('mgr_survived_the_vote');
var sacks=hist.filter(function(x){return x.kind==='sacked';});
if(sacks.length){
add('mgr_thanks_for_everything');
var s0=Math.min.apply(null,sacks.map(function(x){return num(x.season,Infinity);}));
if(tro.some(function(t){return num(t.season,-1)>s0;}))add('mgr_back_on_your_feet');
}

if(posts.length>=3)add('mgr_three_jobs');
if(posts.some(function(p){return p.kind==='national';})||hist.some(function(x){return x.post==='national';}))add('mgr_your_country_calls');
var refs={},nRefs=0;
posts.forEach(function(p){if(p.ref&& !refs[p.ref]){refs[p.ref]=1;nRefs++;}});
hist.forEach(function(x){if(x.ref&&x.kind!=='stayed'&& !refs[x.ref]){refs[x.ref]=1;nRefs++;}});
if(isObj(L.sides))for(var r2 in L.sides)if(Object.prototype.hasOwnProperty.call(L.sides,r2)&& !refs[r2]){refs[r2]=1;nRefs++;}
if(nRefs>=2)add('mgr_headhunted');

var P=isObj(m.dyn)&&isObj(m.dyn.products)?m.dyn.products:{};
for(var pid in P){
if(!Object.prototype.hasOwnProperty.call(P,pid)|| !isObj(P[pid]))continue;
if(P[pid].debut)add('mgr_homegrown');
if(P[pid].cap)add('mgr_made_here');
}
return out;
}

function fromManagerSteps(m){
var o={};
if(!isObj(m))return o;
var tro=arrOf(m.trophies).filter(isObj).length,L=isObj(m.legacy)?m.legacy:{},P=isObj(m.dyn)&&isObj(m.dyn.products)?m.dyn.products:{},deb=0;
for(var pid in P)if(Object.prototype.hasOwnProperty.call(P,pid)&&isObj(P[pid])&&P[pid].debut)deb++;
if(tro)o.mgr_trophy_cabinet=tro;
if(num(L.ups,0)>0)o.mgr_the_long_climb=Math.floor(num(L.ups,0));
if(isObj(m.record)&&num(m.record.w,0)>0)o.mgr_a_hundred_wins=Math.floor(num(m.record.w,0));
if(deb)o.mgr_production_line=deb;
return o;
}



function mgrFacts(rep,info,signed){
var F={won:false,lost:false,drawn:false,tied:false,margin:{},format:null,pw:null,hundreds:[],fives:[],signedHit:false};
if(!isObj(rep))return F;
info=isObj(info)?info:{};
signed=isObj(signed)?signed:{};
F.won=rep.won===true;F.lost=rep.lost===true;F.drawn=rep.drawn===true;F.tied=rep.tied===true;
var sc=isObj(rep.scorecard)?rep.scorecard:{},res=isObj(sc.result)?sc.result:{};
F.margin=isObj(res.margin)?res.margin:{};
F.format=sc.format||null;
F.pw=typeof info.pw==='number'&&isFinite(info.pw)?info.pw:null;
var side=info.side==='A'||info.side==='B'?info.side:null;
if(!side)return F;
arrOf(sc.innings).forEach(function(inn){
if(!isObj(inn))return;
if(inn.battingSide===side)arrOf(inn.batting).forEach(function(b){if(isObj(b)&&num(b.runs,0)>=100&&b.id!==undefined&&F.hundreds.indexOf(b.id)<0)F.hundreds.push(b.id);});
if(inn.bowlingSide===side)arrOf(inn.bowling).forEach(function(w){if(isObj(w)&&num(w.wickets,0)>=5&&w.id!==undefined&&F.fives.indexOf(w.id)<0)F.fives.push(w.id);});
});
F.signedHit=F.hundreds.concat(F.fives).some(function(id){return signed[String(id)]===1;});
return F;
}


function fromMgrMatch(F,run,unb){
var out=[];
if(!isObj(F))return out;
var mg=isObj(F.margin)?F.margin:{};
if(num(run,0)>=5)out.push('mgr_five_in_a_row');
if(num(run,0)>=10)out.push('mgr_ten_in_a_row');
if(num(unb,0)>=15)out.push('mgr_hard_to_beat');
if(F.won){
if(typeof F.pw==='number'&&F.pw<=GIANT)out.push('mgr_giant_killing');
if(mg.innings)out.push('mgr_by_an_innings');
else if(mg.wickets===10)out.push('mgr_ten_wicket_win');
else if(mg.runs===1)out.push('mgr_by_one_run');
}
if(arrOf(F.hundreds).length)out.push('mgr_hundred_for_the_side');
if(arrOf(F.fives).length)out.push('mgr_five_for_the_side');
if(F.signedHit)out.push('mgr_money_well_spent');
return out;
}





function fromMoment(kind,o){
o=isObj(o)?o:{};
if(kind==='make_done')return o.finish==='Series won'||o.finish==='Champions'?'series_win':null;
if(kind==='make_match')return o.won===true&& !o.simmed&&isGreats(o.opp)?'beat_the_greats':null;
if(kind==='cup_done')return o.women&&o.finish==='Champions'?'womens_world_trophy':null;
if(kind==='week_medal')return o.medal==='gold'?'gold_this_week':null;
if(kind==='dsmash')return o.medal==='gold'?'one_try':null;
if(kind==='knets_stump')return o.auto?null:'stumped_in_the_nets';
if(kind==='season_done')return o.id===SUMMER?'the_summer_of_tests':null;
return null;
}



var NOT_GREATS={sixsmash:1,pnp:1,nets:1};
function fromMatchEnd(info){
if(!isObj(info)||info.simmed||info.won!==true)return null;
var cfg=isObj(info.cfg)?info.cfg:{},meta=isObj(info.meta)?info.meta:(isObj(cfg.meta)?cfg.meta:{});
if(cfg.career||cfg.ftue||cfg.full||meta.mode==='pro'||(meta.modes&&NOT_GREATS[meta.modes]))return null;
var st=isObj(info.match)?info.match:{};
if(st.mode==='nets')return null;
return isGreats(cfg.opponent)?'beat_the_greats':null;
}



function mgKey(m,rep){return'mg:'+String(isObj(m)?m.id:'')+':'+String(isObj(m)?m.season:'')+':'+String(isObj(rep)?rep.key:'');}


function create(opts){
opts=opts||{};
var listeners=[];
var now=typeof opts.now==='function'?opts.now:function(){return Date.now();};
function storage(){
if(opts.storage)return opts.storage;
try{var Sv=TC.Saves;if(Sv&&typeof Sv.getItem==='function')return Sv;}catch(e){}
try{return root.localStorage||null;}catch(e2){return null;}
}
function PG(){return opts.playGames||TC.PlayGames||null;}




function fresh(){return{v:1,u:{},p:{},sent:{},hat:{},daily:{last: -1,run:0},ask:{n:0,keys:[]},sb:{},mg:{}};}
var S=null;
function st(){
if(!S)S=stored();
return S;
}

function stored(){
var S=fresh();
try{
var s=storage(),raw=s?s.getItem(KEY):null,o=raw?JSON.parse(raw):null;
if(isObj(o)&&o.v===1){
['u','p','sent','hat'].forEach(function(x){if(isObj(o[x]))S[x]=o[x];});
if(isObj(o.daily))S.daily={last:num(o.daily.last,-1),run:num(o.daily.run,0)};
if(isObj(o.ask))S.ask={n:Math.max(0,Math.floor(num(o.ask.n,0))),keys:Array.isArray(o.ask.keys)?o.ask.keys.filter(function(x){return typeof x==='string';}).slice(-40):[]};
if(isObj(o.sb))for(var sk in o.sb)if(o.sb[sk]===1)S.sb[sk]=1;
if(isObj(o.mg))for(var mk in o.mg)if(isObj(o.mg[mk])){
var g=o.mg[mk];
S.mg[mk]={w:Math.max(0,Math.floor(num(g.w,0))),u:Math.max(0,Math.floor(num(g.u,0))),k:typeof g.k==='string'?g.k:null,
sg:Array.isArray(g.sg)?g.sg.filter(function(x){return typeof x==='string';}).slice(-MG_SIGNED):[],t:num(g.t,0)};
}
}
}catch(e){S=fresh();}
for(var id in S.u)if(!BY[id])delete S.u[id];
for(var id2 in S.p)if(!BY[id2]|| !(num(S.p[id2],0)>=0))delete S.p[id2];
return S;
}



function merge(a,b){
var k;
for(k in b.u)if(has(b.u,k)&&(!a.u[k]||num(b.u[k],0)<num(a.u[k],0)))a.u[k]=b.u[k];
for(k in b.p)if(has(b.p,k)&&num(b.p[k],0)>num(a.p[k],0))a.p[k]=b.p[k];
for(k in b.sent)if(has(b.sent,k)&&num(b.sent[k],0)>num(a.sent[k],0))a.sent[k]=b.sent[k];
for(k in b.hat)if(has(b.hat,k)&&num(b.hat[k],0)>num(a.hat[k],0))a.hat[k]=b.hat[k];
if(num(b.daily.last,-1)>num(a.daily.last,-1))a.daily={last:b.daily.last,run:b.daily.run};
a.ask.n=Math.max(num(a.ask.n,0),num(b.ask.n,0));
b.ask.keys.forEach(function(x){if(a.ask.keys.indexOf(x)<0)a.ask.keys.push(x);});
if(a.ask.keys.length>40)a.ask.keys=a.ask.keys.slice(-40);
for(k in b.sb)if(b.sb[k]===1)a.sb[k]=1;
for(k in b.mg)if(has(b.mg,k)&&(!a.mg[k]||num(b.mg[k].t,0)>num(a.mg[k].t,0)))a.mg[k]=b.mg[k];
return a;
}
var saveT=0;
function persist(){
if(opts.sync){write();return;}
if(saveT)return;
saveT=setTimeout(function(){saveT=0;write();},400);
}


function write(){
clearTimeout(saveT);saveT=0;
try{var s=storage();if(s){var cur=merge(st(),stored());s.setItem(KEY,JSON.stringify(cur));}}catch(e){}
}

function reload(){
var mine=S;
S=stored();
if(mine){merge(S,mine);if(JSON.stringify(S)!==JSON.stringify(mine))persist();}
return api;
}

function flushSoon(){if(saveT)write();}
function emit(ev){listeners.slice().forEach(function(fn){try{fn(ev);}catch(e){}});}



var unseenL=[];
function unlock(id,src){
var d=BY[id];
if(!d)return false;
var s=st();
if(s.u[id])return false;
s.u[id]=now();


unseenL.push({id:id,name:d.name,points:d.points,at:s.u[id],src:src===undefined||src===null?null:String(src)});
if(d.steps)s.p[id]=Math.max(num(s.p[id],0),d.steps);
persist();
emit({id:id,kind:'unlock'});
push(id);
return true;
}
function progress(id,n,src){
var d=BY[id];
n=Math.floor(num(n,0));
if(!d|| !d.steps||n<=0)return false;
var s=st(),was=num(s.p[id],0);
if(n<=was)return false;
s.p[id]=Math.min(n,d.steps);
persist();
if(s.p[id]>=d.steps)return unlock(id,src)||true;
emit({id:id,kind:'progress'});
push(id);
return true;
}



var HOLD={t:0};
function matchOn(){try{var Gm=TC.Game;return!!(Gm&&typeof Gm.inMatch==='function'&&Gm.inMatch());}catch(e){return false;}}
function holdSends(){
if(HOLD.t||typeof setInterval!=='function')return;
HOLD.t=setInterval(function(){if(matchOn())return;clearInterval(HOLD.t);HOLD.t=0;sync();},2000);
}

function push(id){
var G=PG(),d=BY[id],s=st();
if(!G|| !d||typeof G.achievementReady!=='function'|| !G.achievementReady(id))return false;
if(matchOn()){holdSends();return false;}
var sent=s.sent[id]||0,ok=false;
if(d.steps){
var n=s.u[id]?d.steps:num(s.p[id],0);
if(n>sent&&G._sendSteps(id,n)){s.sent[id]=n;ok=true;}
}else if(s.u[id]&& !sent&&G._sendUnlock(id)){s.sent[id]=1;ok=true;}
if(ok)persist();
return ok;
}

function sync(){var n=0;LIST.concat(PENDING).forEach(function(d){if(push(d.id))n++;});return n;}





function custom(p){return isObj(p)&&(isObj(p.custom)||isObj(p.cheat));}
function customBall(ev){
var C=TC.ProCustom,X=TC.Cheat;
try{if(X&&typeof X.blocks==='function'&&X.blocks(ev))return true;}catch(e0){return true;}
try{if(C&&typeof C.blocks==='function'&&C.blocks(ev))return true;}catch(e){return false;}


try{
var M=TC.Modes,c= !ev.full&&M&&typeof M.current==='function'?M.current():null;
if(c&&(c.pro||c.id==='gully')){
var no= !!((X&&X.blocks&&X.blocks({full:'pro'}))||(C&&C.blocks&&C.blocks({full:'pro'})));
if(!no||c.pro)return no;


var PF=TC.ProFlow,p=PF&&typeof PF.player==='function'?PF.player():null;
return!!(p&&isObj(p.gi)&&p.gi.go);
}
}catch(e2){return false;}
return false;
}
function onProMatch(p,fm,rep,opts){
if(!isObj(p)|| !fm||custom(p))return;
var F=facts(fm,p.id),src=rep&&rep.event&&rep.event.key!==undefined?rep.event.key:(fm.eventKey!==undefined?fm.eventKey:null);
F.simulated= !!(opts&&opts.simulated);
fromFacts(F).forEach(function(id){unlock(id,src);});

if(F.ask&& !F.simulated){
var A=st().ask,key=String(fm.seed===undefined?'':fm.seed)+':'+String(src===null?'':src)+':'+String(p.id||'');
if(A.keys.indexOf(key)<0){
A.keys.push(key);if(A.keys.length>40)A.keys.shift();
A.n++;
persist();
progress('job_done',A.n);
}
}
if(F.bowl.hatTricks>0&&p.id){
var s=st();
s.hat[p.id]=num(s.hat[p.id],0)+F.bowl.hatTricks;
persist();
}
}
function onProSave(p){
if(!isObj(p)||custom(p))return null;
var r=fromPro(p,{hat:p.id?st().hat[p.id]:0});
r.unlock.forEach(function(id){unlock(id);});
for(var id in r.progress)progress(id,r.progress[id]);
return r;
}




var mgLast=null;
function onMgrSave(m){
if(!isObj(m))return;
var src=mgLast&&mgLast.id===String(m.id)?mgLast.key:null;
mgLast=null;
fromManager(m).forEach(function(id){unlock(id,src);});
var st0=fromManagerSteps(m);
for(var sid in st0)progress(sid,st0[sid],src);
}

function mgBook(mid){
var M0=st().mg,k=String(mid||'');
if(!k)return null;
if(!isObj(M0[k])){
var keys=Object.keys(M0);
if(keys.length>=MG_KEEP){keys.sort(function(a,b){return num(M0[a].t,0)-num(M0[b].t,0);});delete M0[keys[0]];}
M0[k]={w:0,u:0,k:null,sg:[],t:now()};
}
return M0[k];
}

function onMgrSign(m,pid){
if(!isObj(m)||pid===undefined||pid===null)return;
var B=mgBook(m.id);
if(!B)return;
var s=String(pid);
if(B.sg.indexOf(s)<0){B.sg.push(s);if(B.sg.length>MG_SIGNED)B.sg.shift();}
B.t=now();
persist();
}



function onMgrMatch(m,rep,info){
if(!isObj(m)|| !isObj(rep))return[];
var B=mgBook(m.id);
if(!B)return[];
var key=mgKey(m,rep),signed={};
B.sg.forEach(function(x){signed[x]=1;});
var F=mgrFacts(rep,info,signed);
if(key!==B.k){
B.k=key;
B.w=F.won?B.w+1:0;
B.u=F.lost?0:B.u+1;
B.t=now();
persist();
}
mgLast={id:String(m.id),key:key};
var got=[];
fromMgrMatch(F,B.w,B.u).forEach(function(id){if(unlock(id,key))got.push(id);});
return got;
}





function onDaily(o){
if(!o|| !o.won|| !(o.day>=0)||o.day!==Math.floor(o.day))return;
var D=st().daily;
if(o.day<=D.last)return;
var graced=o.graced===true&&o.prevLast===D.last&&o.day===D.last+2;
D.run=o.day===D.last+1||graced?D.run+1:1;
D.last=o.day;
persist();
progress('daily_habit',D.run);
}

var live={leaves:0,lost:0,inn:null,fm:null,ap:null};
function liveReset(){live.leaves=0;live.lost=0;live.inn=null;}
function onBall(ev){
if(!ev||ev.bot||customBall(ev))return;
var G=TC.Game,fmNow=null;
try{fmNow=G&&typeof G.fullMatch==='function'?G.fullMatch():null;}catch(e){fmNow=null;}
if(fmNow!==live.fm){live.fm=fmNow;liveReset();}
if(ev.inn!==live.inn){live.inn=ev.inn;live.lost=0;}
var L=ev.log,br=ev.ballResult||{};








var career=ev.career===true||(ev.full==='pro'&&ev.career===undefined),firsts= !career;
var fkey=fmNow&&fmNow.eventKey!==undefined&&fmNow.eventKey!==null?fmNow.eventKey:null;
var src= !ev.full?'quick':career?fkey:(fkey!==null?fkey:'quick');
var un=function(id){return unlock(id,src);};
if(ev.batting&&L){
if(L.pressed&&L.grade==='perfect')un('tonk');

if(ev.mode!=='nets'){

if(!L.pressed&& !L.early&&(ev.events||[]).indexOf('wicket')<0){live.leaves++;if(live.leaves>=6)un('dont_make_eye_contact');}
else live.leaves=0;
}

if(firsts&&ev.mode!=='nets'){
if((br.runs|0)>=1&& !br.extrasType)un('off_the_mark');
if(br.boundary===6)un('maximum');
}
}
if(ev.bowling&&firsts&&ev.mode!=='nets'&&(ev.events||[]).indexOf('wicket')>=0&&br.dismissal){
if(br.dismissal.how!=='run_out')un('breakthrough');
if(br.dismissal.how==='bowled')un('castled');
}




var wk=(ev.events||[]).indexOf('wicket')>=0;
if(ev.bowling&&ev.afterSix&&wk&&br.dismissal&&br.dismissal.how!=='run_out'&&br.dismissal.how!=='retired'&&br.dismissal.how!=='obstructing')un('the_ball_after_the_six');
if(ev.batting&&ev.ffNo)un('no_ball_not_out');
if(ev.batting&&br.house&&br.house.rule==='gate')un('through_the_gate');
if(ev.batting&&ev.contact){
var SB=TC.ShotBook,sid=null;
try{sid=SB&&typeof SB.shotOf==='function'?SB.shotOf(ev.contact):null;}catch(eS){sid=null;}
if(sid&& !st().sb[sid]){
st().sb[sid]=1;
persist();
var nb=0;for(var q in st().sb)if(st().sb[q]===1)nb++;
progress('by_the_book',nb);
}
}
var ap=ev.drs,rv=ap&&ap.result;
if(rv&&ap.human&&ap.human===ap.reviewer&&ap!==live.ap){
live.ap=ap;
if(rv.overturned)un('overturned');
if(!rv.kept){live.lost++;if(live.lost>=2)un('wasted_review');}
}
}



function moment(kind,o){
if(isObj(o)&&o.pro&&customBall({full:'pro'}))return null;
var id=fromMoment(kind,o);
return id&&unlock(id,'quick')?id:null;
}
function onMatchEnd(info){
if(isObj(info)&&isObj(info.cfg)&&isObj(info.cfg.meta)&&info.cfg.meta.pro&&customBall({full:'pro'}))return null;
var id=fromMatchEnd(info);
return id&&unlock(id,'quick')?id:null;
}

var api={
LIST:LIST,KEY:KEY,PENDING:PENDING,
byId:function(id){return BY[id]||null;},
unlock:unlock,
progress:progress,
isUnlocked:function(id){return!!st().u[id];},
steps:function(id){var d=BY[id];if(!d)return 0;return st().u[id]&&d.steps?d.steps:num(st().p[id],0);},
list:function(){
var s=st();
return LIST.map(function(d){
return{id:d.id,n:d.n,name:d.name,desc:d.desc,points:d.points,steps:d.steps,hidden:d.hidden,
unlocked: !!s.u[d.id],at:s.u[d.id]||null,progress:d.steps?(s.u[d.id]?d.steps:num(s.p[d.id],0)):(s.u[d.id]?1:0)};
});
},

pending:function(){
var s=st();
return PENDING.map(function(d){
return{id:d.id,name:d.name,desc:d.desc,points:d.points,steps:d.steps,hidden:d.hidden,pending:true,
unlocked: !!s.u[d.id],at:s.u[d.id]||null,progress:d.steps?(s.u[d.id]?d.steps:num(s.p[d.id],0)):(s.u[d.id]?1:0)};
});
},


manager:function(){
var s=st();
return MGR_IDS.map(function(id){
var d=BY[id];
return{id:d.id,name:d.name,desc:d.desc,points:d.points,steps:d.steps,hidden:d.hidden,pending: !!d.pending,mgr:true,
unlocked: !!s.u[d.id],at:s.u[d.id]||null,progress:d.steps?(s.u[d.id]?d.steps:num(s.p[d.id],0)):(s.u[d.id]?1:0)};
});
},
isMgr:function(id){return!!(BY[id]&&BY[id].mgr);},
summary:function(){
var s=st(),u=0,pts=0,max=0;
LIST.forEach(function(d){max+=d.points;if(s.u[d.id]){u++;pts+=d.points;}});


var au=u,ap=pts,am=max;
PENDING.forEach(function(d){am+=d.points;if(s.u[d.id]){au++;ap+=d.points;}});
return{unlocked:u,total:LIST.length,points:pts,maxPoints:max,all:{unlocked:au,total:LIST.length+PENDING.length,points:ap,maxPoints:am}};
},

unseen:function(){return unseenL.map(function(x){return{id:x.id,name:x.name,points:x.points,at:x.at,src:x.src||null};});},
markSeen:function(){var n=unseenL.length;unseenL=[];return n;},
on:function(fn){if(typeof fn!=='function')return function(){};listeners.push(fn);return function(){var i=listeners.indexOf(fn);if(i>=0)listeners.splice(i,1);};},
sync:sync,
flush:write,
flushSoon:flushSoon,
reload:reload,
reset:function(){S=fresh();write();return true;},

onProMatch:onProMatch,onProSave:onProSave,onMgrSave:onMgrSave,onMgrMatch:onMgrMatch,onMgrSign:onMgrSign,onDaily:onDaily,onBall:onBall,liveReset:liveReset,
moment:moment,onMatchEnd:onMatchEnd,

facts:facts,fromFacts:fromFacts,fromPro:fromPro,fromManager:fromManager,fromMoment:fromMoment,fromMatchEnd:fromMatchEnd,
fromManagerSteps:fromManagerSteps,mgrFacts:mgrFacts,fromMgrMatch:fromMgrMatch,mgKey:mgKey,GIANT:GIANT
};
return api;
}

var A=create({});
A.create=create;
TC.Achievements=A;


var E=TC.Events;
if(E&&typeof E.on==='function'){
E.on('pro:match',function(p,fm,rep,opts){A.onProMatch(p,fm,rep,opts);});
E.on('pro:save',function(p){A.onProSave(p);});
E.on('mgr:save',function(m){A.onMgrSave(m);});
E.on('mgr:match',function(m,rep,info){A.onMgrMatch(m,rep,info);});
E.on('mgr:sign',function(m,pid){A.onMgrSign(m,pid);});
E.on('daily:record',function(o){A.onDaily(o);});
E.on('season:done',function(o){try{A.moment('season_done',o);}catch(e){}});
}
if(TC.Game&&typeof TC.Game.on==='function'){
TC.Game.on('ball_live',function(ev){A.onBall(ev);});
TC.Game.on('match_start',function(){A.liveReset();});
TC.Game.on('match_end',function(info){try{A.onMatchEnd(info);}catch(e){}});
}


(function(){
var hide=function(){try{A.flushSoon();if(TC.Saves&&typeof TC.Saves.flush==='function')TC.Saves.flush();}catch(e){}};
try{
if(root.document&&root.document.addEventListener){
root.document.addEventListener('visibilitychange',function(){if(root.document.visibilityState==='hidden')hide();});
root.document.addEventListener('freeze',hide);
}
if(typeof root.addEventListener==='function')root.addEventListener('pagehide',hide);
}catch(e){}
})();

(function(){
var Sv=TC.Saves;
if(!Sv||typeof Sv.ready!=='function')return;
try{var pr=Sv.ready();if(pr&&typeof pr.then==='function')pr.then(function(){A.reload();},function(){});}catch(e){}
})();
})(typeof window!=='undefined'?window:globalThis);
