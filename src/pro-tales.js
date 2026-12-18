

































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var VERSION=1,LOG=30,DUE=6;






var RULES={MIN:8,GAP:9,P:0.14,PER_SEASON:3,APART:3,ECHO:3};
var LV={school:0,club:1,domestic:2,franchise:3,international:4};

var MONEY={school:0,club:250,domestic:2500,franchise:10000,international:25000};


function isObj(o){return!!o&&typeof o==='object'&& !Array.isArray(o);}
function num(v,d){return typeof v==='number'&&isFinite(v)?v:d;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function clone(o){return o===undefined||o===null?o:JSON.parse(JSON.stringify(o));}
function hash(s){var U=TC.Util;if(U&&U.hashString)return U.hashString(String(s));var h=0x811c9dc5;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}return h;}
function rngOf(seed){var U=TC.Util;if(U&&U.makeRng)return U.makeRng((seed>>>0)||1);var a=seed>>>0||1;return function(){a=(a+0x6D2B79F5)>>>0;var t=Math.imul(a^(a>>>15),a|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
function pickOf(list,seed){return list&&list.length?list[hash(seed)%list.length]:'';}
function upper(s){return s===null||s===undefined?'':String(s).toUpperCase();}
function PD(){return TC.ProData||null;}
function Pro(){return TC.Pro||null;}
function commas(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,',');}
function moneyText(n){var E=TC.ProEconomy;return E&&typeof E.money==='function'?E.money(n):'T$'+commas(n);}


var PRON_WORD= /^(he|him|his|hers|himself|man|lad|boy)$/i;
function fill(t,v,p){
v=v||{};
var s=String(t).replace(/\{(\w+)\}/g,function(m,k){return!PRON_WORD.test(k)&&v[k]!==undefined&&v[k]!==null?String(v[k]):m;});
if(!TC.Pron||s.indexOf('{')<0)return s;
return TC.Pron.fill(s,v.$rival||null,{rival:v.$rival||null,sib:v.$sib||'m',mentor:v.$mentor||null,mate:v.mate||null,own:p||v.$own||null});
}


function fillLater(t,v,p){
v=v||{};
var src=String(t),s=src.replace(/\{(\w+)\}/g,function(m,k,at){
if(PRON_WORD.test(k)||v[k]===undefined||v[k]===null)return m;
var x=String(v[k]),start=at===0|| /[.?!:]\s+$/.test(src.slice(0,at));
if(!start&& /^(Your|An) /.test(x))x=x.charAt(0).toLowerCase()+x.slice(1);
return x;
});
return fill(s,v,p);
}
function levelOf(p){
if(!p)return'club';
if(p.stage==='school')return'school';
var c=p.contracts||{};
if(p.intl&&p.intl.status==='squad')return'international';
if(c.franchise&&num(c.franchise.until,99)>=p.season)return'franchise';
if(c.domestic&&num(c.domestic.until,99)>=p.season)return'domestic';
return'club';
}
function mainTeam(p){
var c=p.contracts||{},s=p.season;
if(c.franchise&&num(c.franchise.until,99)>=s&&c.franchise.teamName)return c.franchise.teamName;
if(c.domestic&&num(c.domestic.until,99)>=s&&c.domestic.teamName)return c.domestic.teamName;
return c.club&&c.club.teamName?c.club.teamName:null;
}
function startClub(p){
var id=String(p.startClub||'').split(':')[1],C=PD()&&PD().club?PD().club(id):null;
return C?C.name:null;
}
function venue(p,fx){var P=Pro();try{return fx&&P&&typeof P.venueOf==='function'?P.venueOf(p,fx):null;}catch(e){return null;}}
function teamName(p,ref){var P=Pro();try{var t=ref&&P&&typeof P.teamInfo==='function'?P.teamInfo(ref,p):null;return t&&t.name?t.name:null;}catch(e){return null;}}
function nationName(code){var n=PD()&&PD().nation?PD().nation(code):null;return n?n.name:null;}
function bats(p){var R=PD()&&PD().ROLES?PD().ROLES[p.role]:null;return!R||R.bats!=='tail';}
function bowls(p){var R=PD()&&PD().ROLES?PD().ROLES[p.role]:null;return!!(R&&R.bowls);}

function keeps(p){var P=Pro();return P&&typeof P.isKeeper==='function'? !!P.isKeeper(p): !!(p&&p.keeper===true);}
function quick(p){return p.role==='pace'||p.role==='allrounder_pace';}
function spins(p){return p.role==='spin'||p.role==='allrounder_spin';}
function followers(p){return p.feed&&isObj(p.feed)?num(p.feed.followers,0):0;}
function surname(p){var w=String(p.name||p.short||'Player').trim().split(/\s+/);return w[w.length-1]||'Player';}

function misspelt(p){
var s=upper(surname(p)).replace(/[^A-Z'-]/g,'')||'PLAYER',h=hash(p.id+':sheet');
if(s.length<3)return s+s.charAt(s.length-1);
if(h%2===0){var i=1+(h>>>3)%(s.length-1);return s.slice(0,i)+s.charAt(i)+s.slice(i);}
var j=1+(h>>>3)%(s.length-2);
var t=s.slice(0,j)+s.charAt(j+1)+s.charAt(j)+s.slice(j+2);
return t===s?s.slice(0,1)+s.charAt(1)+s.slice(1):t;
}


var MENTORS=[
{n:'Sir Clement Dewhurst',g:'m',stat:'9,000 Test runs, most of them before helmets were invented'},
{n:'Dame Hilda Pellowe',g:'f',stat:'400 Test wickets and one famous sulk'},
{n:'Rodney Pilbeam',g:'m',stat:'a Test hundred on one leg, the other in a cast'},
{n:'Marguerite Quillfeather',g:'f',stat:'eleven years as a Test captain, and called heads every single time'},
{n:'Augustus Treadwell',g:'m',stat:'the slowest double hundred ever, timed with a calendar'}
];
var NICKS={
bat:['THE MILKMAN','THE LIBRARIAN','THE SHED','THE GREENGROCER','THE LOCKSMITH'],
bowl:['THE DENTIST','THE ACCOUNTANT','THE TAXMAN','THE TRAFFIC WARDEN','THE PLUMBER'],
all:['THE SPARE KEY','THE SWISS ARMY KNIFE','THE HANDYMAN']
};
var NICK_WHY={
'THE MILKMAN':'you always deliver','THE LIBRARIAN':'you are very quiet and you never give anything away',
'THE SHED':'you are solid and very hard to shift','THE GREENGROCER':'you pick out the bad ones and send them packing',
'THE LOCKSMITH':'you can open up any attack','THE DENTIST':'you pull batters out one at a time, and it hurts','THE ACCOUNTANT':'nothing gets past you without a receipt',
'THE TAXMAN':'you always take something','THE TRAFFIC WARDEN':'nobody likes to see you coming','THE PLUMBER':'you sort out leaks at the death',
'THE SPARE KEY':'you open everything','THE SWISS ARMY KNIFE':'you do a bit of everything','THE HANDYMAN':'you fix whatever is broken'
};

var BRANDS=['Crunchwell Oats','Glowmore Toothpaste','Pemberton Tyres','Bramwell Garden Sheds','Sunbridge Yoghurt'];
var TVS={club:'the club\'s internet radio',domestic:'SportsDesk TV',franchise:'T20 Today TV',international:'Crease Sports 1'};
var QUIZ=[
{q:'How many balls in an over?',a:['SIX','SEVEN, IF THE UMPIRE LOSES COUNT','IT DEPENDS ON THE BOWLER'],right:0},
{q:'Which fielder stands closest to the batter?',a:['SILLY POINT','DEEP FINE LEG','WHOEVER LOST THE ARGUMENT'],right:0},
{q:'What do you call two ducks in one match?',a:['A PAIR','A POND','A BAD WEEKEND'],right:0},
{q:'How long is a cricket pitch, stumps to stumps?',a:['22 YARDS','TWENTY STEPS, IF YOU HAVE LONG LEGS','25 YARDS'],right:0}
];







var TALES=[
{id:'socks',icon:'star',title:'THE LUCKY SOCKS',at:{lv:[1,4],m:10},w:1,
when:function(p,X){return X.goodRun>=3;},
text:'Three good days in a row, all in the same pair of socks. They haven\'t been washed, and the dressing room has noticed.',
auto:'wash',
choices:[
{id:'keep',label:'KEEP THEM ON',sub:'Science can wait',fx:{form:2,team: -1},t:'The socks stay and the run goes on. You get a seat to yourself on the bus.',
later:{m:5,t:'You never did wash the lucky socks. While you were batting, the dressing room held a vote and put them in the bin. You lost the vote ten to one.'}},
{id:'wash',label:'WASH THEM',sub:'Thirty degrees, gentle cycle',fx:{morale:2,team:1},t:'Washed, dried and folded. The luck survives the rinse.',
later:{m:9,t:'You washed the lucky socks at thirty degrees and the luck held. Half the squad now wash their lucky things on a gentle cycle, just in case.'}},
{id:'frame',label:'FRAME THEM',sub:'Retire them with honours',fx:{fol:0.05,fans:1},t:'Framed above your peg with a small brass plaque. The feed is delighted. The kit man is not sure it is hygienic.',
later:{m:12,t:'The lucky socks you framed still hang above your peg. A young player asked what they did to earn the brass plaque. You told the whole story, and the young player took notes.'}}
]},
{id:'viral',icon:'phone',title:'GONE VIRAL',at:{lv:[2,4],m:12},w:1,
when:function(p,X){return X.fol>=200;},
text:'A clip of you from the {opp} game has had four million views. You are not doing anything heroic in it. You are trying to open a sachet of ketchup with your teeth at the drinks break.',
auto:'quiet',
choices:[
{id:'lean',label:'LEAN INTO IT',sub:'Post the sequel',fx:{fol:0.08},t:'The sequel, with mustard, does six million. A sauce company sends a crate. You have been asked about it at three press conferences.',
later:{m:6,t:'You leaned into the ketchup clip and made a sequel. The sauce company has sent a second crate. The dressing room fridge is now mostly mustard.'}},
{id:'quiet',label:'KEEP YOUR HEAD DOWN',sub:'It will pass',fx:{morale:2,form:1},t:'By Thursday a goat on a trampoline has taken over the internet. You are free. You now open every sauce with scissors.',
later:{m:10,t:'You kept your head down when the ketchup clip went viral, and it passed. The goat on the trampoline is still far more famous than you. You are happy with that.'}},
{id:'shirt',label:'MAKE A T-SHIRT OF IT',sub:'For the junior section',fx:{fans:2,fol:0.04},t:'The T-shirts sell out by lunch. The junior section gets new nets and a bowling machine with a name. The machine is called Ketchup.',
later:{m:8,t:'The ketchup T-shirts you made for the junior section are on their third printing. Ketchup, the bowling machine they paid for, has now bowled ten thousand balls.'}}
]},
{id:'kit',icon:'cap',title:'KIT MALFUNCTION',at:{lv:[1,4],m:8},w:1,
text:'Your trousers split down the seam diving at mid-off against {opp}. It went up on the big screen. It went up again in slow motion, from three angles, with music.',
auto:'tape',
choices:[
{id:'bow',label:'TAKE A BOW',sub:'Laugh it off',fx:{fol:0.05,morale:1},t:'You take a bow to the stand. The stand rises. The kit supplier has sent a stronger pair and a note that just says "please".',
later:{m:7,t:'You took a bow the day your trousers split on the big screen. The kit supplier now uses the clip to advertise its stronger trousers, and sends you a free pair every season.'}},
{id:'tape',label:'DUCT TAPE',sub:'Finish the session',fx:{form:1,team:1},t:'Two strips of silver tape and you field the rest of the session at mid-off, carefully. The dressing room calls it the bravest thing they have ever seen.',
later:{m:5,t:'The silver tape that held your trousers together for a whole session is now framed on the dressing room wall. The label says THE BRAVEST THING WE HAVE EVER SEEN.'}},
{id:'sew',label:'A WORD WITH THE KIT ROOM',sub:'Quietly',fx:{morale:1,fans:1},t:'The kit room sews you a spare by tea, with your initials on the back pocket in gold thread.',
later:{m:11,t:'You went quietly to the kit room when your trousers split. The gold initials on your spare pair have caught on, and half the squad want their own now.'}}
]},
{id:'reg',icon:'ball',title:'THE GROUNDSMAN',at:{lv:[1,2],m:8},w:1,
when:function(p,X){return X.home;},
text:'You told a reporter the pitch at {ground} was "a bit slow". Reg the groundsman has read it. Reg has stopped saying good morning. Reg is mowing very close to the nets, very early.',
auto:'biscuits',
choices:[
{id:'biscuits',label:'BISCUITS AND AN APOLOGY',sub:'A tin of biscuits',fx:{morale:1,form:1},t:'A tin of biscuits and a handshake. Reg says nothing, then rolls the nets twice. Your favourite length is back by Friday.',
later:{m:6,t:'You took Reg the groundsman a tin of biscuits and an apology. The tin has come back, washed, with one biscuit left in it for you. In Reg\'s world that is a peace treaty.'}},
{id:'firm',label:'STAND YOUR GROUND',sub:'It was a bit slow',fx:{fans:2,team: -1},t:'You say it again on the radio. The members love it. The nets have a new divot exactly on a good length.',
later:{m:9,t:'You stood by your word that the pitch at {ground} was slow. Reg has filled the divot in the nets and made the pitch much faster. Reg says it was your advice.'}},
{id:'roller',label:'HELP WITH THE ROLLER',sub:'Six in the morning',fx:{team:2,morale:1},t:'Two hours on the heavy roller at dawn. Reg shows you the secret of the pitch. You promised never to tell, and you never will.',
later:{m:12,t:'Since your dawn on the heavy roller, Reg says good morning to you and only you. The rest of the squad has noticed. You have kept Reg\'s secret about the pitch.'}}
]},
{id:'mentor',icon:'medal',title:'A LEGEND CALLS',at:{lv:[2,3],age:[18,25],m:15},w:1,
vars:function(p){var M=MENTORS[hash(p.id+':mentor')%MENTORS.length];return{mentor:M.n,stat:M.stat,$mentor:{name:M.n,g:M.g}};},
text:'{mentor} ({stat}) has phoned the club. The great one has watched you play and would like "a word about your back foot": four net sessions, one a week, free.',
auto:'yes',
choices:[
{id:'yes',label:'YES, PLEASE',sub:'Four sessions in the nets',fx:{form:3,morale:1},t:'Four sessions in the nets. Your back foot now goes back, as a back foot should. {mentor} says you are "nearly there" and leaves a box of homemade biscuits in your kit bag.',
later:{m:8,t:'You took {mentor}\'s four net sessions. {mentor.He} rang after your last innings to say your back foot is "there now", without the "nearly". The biscuits still arrive.'}},
{id:'video',label:'YES, BY VIDEO CALL',sub:'From the sofa',fx:{form:1,fol:0.03},t:'Four calls, three of them with the camera pointing at the ceiling. The advice is very good. The ceiling is lovely.',
later:{m:10,t:'You took {mentor}\'s advice by video call. You still watch the calls back before big matches. The advice holds up, and the ceiling still looks lovely.'}},
{id:'no',label:'NO, THANK YOU',sub:'You will find your own way',fx:{morale:2},t:'A signed photograph arrives anyway: "You will work it out. Most do. {mentor}." It goes on the fridge.',
later:{m:12,t:'You turned down {mentor}\'s net sessions to find your own way. The signed photograph is still on the fridge, and your back foot has worked it out, as {mentor.he} said it would.'}}
]},
{id:'charity',icon:'heart',title:'THE CHARITY MATCH',at:{lv:[3,4],m:20},w:1,
when:function(p,X){return X.fol>=1500;},
text:'An invitation to a charity match on your day off: a TV chef, two weather presenters and a retired goalkeeper who has been told it is "basically football, with a bat".',
auto:'play',
choices:[
{id:'play',label:'PLAY IN IT',sub:'Pads on',fx:{fans:3,fol:0.04},t:'You make 44 off a weather presenter and get stumped by the TV chef. The children\'s hospital gets new beds. The goalkeeper takes a stunning catch and runs off with the ball.',
later:{m:7,t:'You played in the charity match and got stumped by the TV chef. The chef has put a dish called Stumped on the menu and sent you a voucher. The goalkeeper still has the ball.'}},
{id:'donate',label:'DONATE A MATCH FEE',sub:'Send it with a note',fx:{money: -0.5,fans:2,morale:1},t:'They name a bench after you. The bench is at the wrong end of the ground, facing a hedge. You love it.',
later:{m:10,t:'The bench you paid for with a match fee at the charity match still faces the hedge. The club has now trimmed the hedge so the bench can see the cricket.'}},
{id:'bat',label:'SEND A SIGNED BAT',sub:'For the auction',fx:{fans:1,fol:0.02},t:'The bat goes for a lot more than you expected, to a woman who wanted it "for the hallway". It is now holding a door open in a very nice hallway.',
later:{m:6,t:'The bat you sent to the charity auction is still holding a door open in that very nice hallway. The owner sends a photo every year. The door has never looked better.'}}
]},
{id:'banner',icon:'flag',title:'THE BANNER',at:{lv:[1,2],m:6},w:1.2,
vars:function(p){return{sheet:misspelt(p)};},
text:'A fan at {ground} has painted your name on a bedsheet and hung it off the scoreboard. It is spelt nearly right. It says {sheet}.',
auto:'wave',
choices:[
{id:'sign',label:'SIGN THE BEDSHEET',sub:'Spelt properly',fx:{fans:2,fol:0.03},t:'You sign it, spelt properly, under the other one. The fan has had the whole sheet laminated. A bedsheet, laminated.',
later:{m:9,t:'The laminated bedsheet you signed now hangs off the scoreboard at every home game. It still says {sheet} at the top, with your proper name underneath.'}},
{id:'wave',label:'WAVE AT IT',sub:'From long leg',fx:{morale:2},t:'A wave from long leg. The banner waves back. It is quite windy.',
later:{m:6,t:'You waved at the bedsheet that said {sheet}. The fan has painted a new one with your name spelt right. The old sheet is now the fan\'s tablecloth.'}},
{id:'fix',label:'OFFER A SPELLING TIP',sub:'A marker pen, gently',fx:{fol:0.05},t:'You fix it with a marker pen at the drinks break. The feed calls it the most polite thing ever to happen at a cricket ground.',
later:{m:11,t:'You fixed the {sheet} banner with a marker pen. The same fan now checks the spelling on every banner at the ground, with a pen ready.'}}
]},
{id:'doc',icon:'eye',title:'THE DOCUMENTARY',at:{lv:[3,4],age:[21,40],m:25},w:1,
when:function(p,X){return X.fol>=3000;},
text:'A crew wants to follow you for a month for a series called "Behind The Bails". They have a boom microphone the length of a fishing rod and a director who whispers.',
auto:'match',
choices:[
{id:'all',label:'ALL ACCESS',sub:'Breakfast included',fx:{fol:0.1,morale: -1},t:'Episode three is twenty minutes of you choosing a sandwich. It wins an award. You still have not decided about the sandwich.',
later:{m:8,t:'You gave the documentary crew all access. "Behind The Bails" is getting a second series, all about the sandwich. You have still not decided.'}},
{id:'match',label:'MATCH DAYS ONLY',sub:'Off at the gate',fx:{fol:0.05,form:1},t:'The crew films your warm-up forty times and calls it "raw". The director whispers "magic" at a hamstring stretch.',
later:{m:11,t:'You let the documentary crew film on match days only. The hamstring stretch the director called "magic" is now the opening shot of every episode.'}},
{id:'no',label:'NOT THIS YEAR',sub:'The cricket first',fx:{morale:2,form:1},t:'They make it about the club\'s oldest umpire instead. It\'s very good.',
later:{m:6,t:'You said no to the documentary, so they made it about the club\'s oldest umpire. It has won an award. The umpire wore the medal on the field all day.'}}
]},
{id:'sibling',icon:'house',title:'THE SCHOOL FINAL',at:{lv:[1,4],age:[17,26],m:8},w:1,
vars:function(p){return{$sib:hash(p.id+':sib')%2?'f':'m'};},
text:'Your little {sib.brother|sister} plays in a school final on Saturday. You have been asked to come along and "stand near the boundary looking famous". You also have nets on Saturday.',
auto:'watch',
choices:[
{id:'watch',label:'GO AND WATCH',sub:'Nets can wait',fx:{morale:3},t:'You stand near the boundary looking famous. Your {sib.brother|sister} takes two wickets and does not look over once. That is how you know it mattered.',
later:{m:7,t:'You went to watch your little {sib.brother|sister}\'s school final. {sib.He} has now been picked for the district side, and wants you near the boundary again, looking famous.'}},
{id:'talk',label:'GIVE A TEAM TALK',sub:'Before the toss',fx:{morale:2,fans:1},t:'You say "enjoy it" and "watch the ball". They win by a run. The speech is now school legend, mostly the bit where you fell over the kit bag.',
later:{m:10,t:'Your team talk at your little {sib.brother|sister}\'s school final is now given before every big match at that school, including the bit where you fell over the kit bag.'}},
{id:'bat',label:'SEND A SIGNED BAT',sub:'And go to nets',fx:{form:1,fol:0.02},t:'A signed bat arrives at the toss. Your {sib.brother|sister} makes 31 with it and tells everyone it was "mostly the bat".',
later:{m:5,t:'The signed bat you sent to your little {sib.brother|sister}\'s school final has now made 300 runs. {sib.He} still says it is mostly the bat.'}}
]},
{id:'bat',icon:'bat',title:'THE BROKEN BAT',at:{lv:[1,4],m:8},w:3,
when:function(p,X){return X.nxFinal&&bats(p);},
text:'The night before the {comp} final, your best bat cracks along the splice in the nets. The bat doctor is on holiday.',
auto:'spare',
choices:[
{id:'spare',label:'USE THE SPARE',sub:'The one with the sticker',fx:{morale:2},t:'Out comes the spare, still with the cartoon frog sticker from when you were sixteen. It feels lighter than you remember.',
later:{m:6,t:'The spare bat you used in the {comp} final is still in your kit bag, cartoon frog and all. The frog sticker has started to peel. You will not let anyone touch it.'}},
{id:'borrow',label:'BORROW THE CAPTAIN\'S',sub:'Ask nicely',fx:{form:2,team:1},t:'The captain hands it over slowly. It has a lovely middle. You promise to bring it back in one piece.',
later:{m:9,t:'You borrowed the captain\'s bat for the {comp} final and gave it back in one piece, as promised. The captain still checks it for marks every time you walk past.'}},
{id:'tape',label:'TAPE IT UP',sub:'Two layers',fx:{form:1,fol:0.03},t:'Fibre tape, two layers and some hope. It holds. The feed has named it THE PATIENT and asks after it daily.',
later:{m:12,t:'THE PATIENT, the bat you taped up for the {comp} final, has been retired. The feed held a small farewell, and four thousand people sent their best wishes.'}}
]},
{id:'quiz',icon:'info',title:'RAIN STOPS PLAY',at:{lv:[1,4],m:10},w:1,
when:function(p,X){return X.wet;},
vars:function(p){var Q=QUIZ[hash(p.id+':quiz')%QUIZ.length];return{q:Q.q,a0:Q.a[0],a1:Q.a[1],a2:Q.a[2]};},
text:'Rain at {ground}. Three hours in the dressing room. The twelfth man has organised a quiz and is taking it very seriously. Your table is losing. Question nine: {q}',
auto:'a0',
choices:[
{id:'a0',label:'{a0}',sub:'The answer',fx:{team:2,morale:1},t:'Correct. Your table wins a box of tea bags and the right to choose the music.',
later:{m:5,t:'Your table won the rain-delay quiz and with it the right to choose the music. You still choose it. The squad has asked, politely, for something from this century.'}},
{id:'a1',label:'{a1}',sub:'Worth a go',fx:{fol:0.03,team:1},t:'Wrong, but the room laughs for a full minute. The clip does well online.',
later:{m:8,t:'The clip of your wrong answer in the rain-delay quiz still does well online. The twelfth man has put the question in next year\'s quiz, with your answer as a choice.'}},
{id:'a2',label:'{a2}',sub:'Trust your gut',fx:{morale:2},t:'Wrong. The twelfth man gives you half a point for "spirit". The rain stops. You lose by half a point.',
later:{m:11,t:'You lost the rain-delay quiz by half a point, after half a point for "spirit". The twelfth man has kept the score sheet and reads it out whenever it rains.'}}
]},
{id:'gaffe',icon:'news',title:'THE PRESS GAFFE',at:{lv:[2,4],m:15},w:1,
when:function(p,X){return X.press>=1&& !!X.opp;},
text:'In a live interview you called {opp} "the other lot" and the trophy "the big cup thing". It has been clipped, captioned and set to music.',
auto:'sorry',
choices:[
{id:'sorry',label:'APOLOGISE',sub:'A short statement',fx:{selectors:2,fans:1},t:'A short statement: you meant it warmly. {opp} send a card. The big cup thing remains, officially, the big cup thing.',
later:{m:7,t:'You apologised for calling {opp} "the other lot". Their card is still pinned up in your dressing room, and they have started calling themselves the other lot.'}},
{id:'own',label:'OWN IT',sub:'It is a big cup',fx:{fol:0.06,heat:4,team: -1},t:'"The big cup thing" is on a T-shirt by Friday. The other lot have bought one each.',
later:{m:10,t:'You owned "the big cup thing". The T-shirts still sell, and {opp} warm up in theirs. The engraver has asked, seriously, which name to put on the trophy.'}},
{id:'joke',label:'MAKE A JOKE OF IT',sub:'Bring a prop',fx:{fol:0.04,morale:1},t:'At the next press conference you bring a very small cup and call it "the little cup thing". The room loses it, the press officer included.',
later:{m:6,t:'The very small cup you brought to the press conference now sits in the press office, labelled THE LITTLE CUP THING. Journalists ask to hold it.'}}
]},
{id:'clause',icon:'contract',title:'CLAUSE 14(B)',at:{lv:[2,4],m:10},w:2,
when:function(p,X){return X.newDeal;},
vars:function(p,X){return{team:X.team||'the club'};},
text:'The office at {team} has phoned about clause 14(b) of your contract. It says you must "attend all club functions in the official hat". There have been nine functions. You went to two, hatless.',
auto:'hat',
choices:[
{id:'hat',label:'WEAR THE HAT',sub:'To the next three',fx:{money:0.4,team:1},t:'You wear the hat to the next three functions. The club pays you the appearance money it had been keeping back. The hat is enormous.',
later:{m:8,t:'You wore the official hat to three functions, as clause 14(b) says. {team} have now made the hat smaller for everyone, and say it was your idea.'}},
{id:'read',label:'READ THE WHOLE CONTRACT',sub:'With a highlighter',fx:{money:0.6,morale:1},t:'All forty pages. Clause 22 pays you for every catch since the start of the season. The money is in your account by Friday.',
later:{m:11,t:'You read your whole contract with a highlighter and found clause 22. Half the squad at {team} have done the same since. The office has stopped buying highlighters.'}},
{id:'ask',label:'ASK WHAT COUNTS',sub:'As a function',fx:{fol:0.04},t:'A barbecue counts. A board meeting counts. A fire drill, it turns out, counts. You wear the hat to the fire drill. The photographs are excellent.',
later:{m:6,t:'You asked what counts as a club function and wore the hat to the fire drill. The photographs are now on the safety notices all round the ground at {team}.'}}
]},
{id:'praise',icon:'rival',title:'PRAISE FROM THE ENEMY',at:{lv:[1,4],m:10},w:2,
when:function(p,X){return!!X.rival&&X.rival.heat>=20&&X.rival.stage!=='settled';},
vars:function(p,X){
var R=X.rival||{};
return{rival:R.name||'Your rival',$rival:R.id!==undefined?{name:R.name,short:R.short,g:R.g}:null,
what:R.kind==='batter'?'bowler {rival.he} has ever faced':'batter {rival.he} has ever bowled at'};
},
text:'{rival} has told a podcast you are "the best {what}". It is the nicest thing {rival.he} has ever said about anybody. It is very suspicious.',
auto:'thank',
choices:[
{id:'thank',label:'THANK {rival.HIM}',sub:'In public',fx:{heat: -8,fans:2},t:'A gracious reply. {rival} answers with a thumbs-up. The rivalry cools, for about a week.',
later:{m:6,t:'You thanked {rival} in public for the kind words on that podcast. {rival.He} has not said anything nice about you since. Things are back to normal.'}},
{id:'rat',label:'SMELL A RAT',sub:'Mind games',fx:{heat:5,form:1},t:'You tell the papers you are "not falling for it". {rival} looks hurt, or very pleased. It is hard to tell from a distance.',
later:{m:9,t:'You told the papers you were not falling for {rival}\'s praise. {rival.He} has now told the same podcast it was a test, and will not say whether you passed.'}},
{id:'fruit',label:'SEND A FRUIT BASKET',sub:'A big one',fx:{heat: -12,fol:0.04},t:'A very large fruit basket, delivered to the other dressing room. {rival} eats a pear on camera and nods. The rivalry has never been healthier.',
later:{m:12,t:'The basket you sent {rival} has come back empty, with a note: "The pear was good. The rest was average." It is the nicest letter {rival.he} has ever written.'}}
]},
{id:'lookalike',icon:'compare',title:'THE LOOKALIKE',at:{lv:[3,4],m:20},w:1,
when:function(p,X){return X.fol>=5000;},
vars:function(p){return{town:p.hometown||p.homeCity||nationName(p.nation)||'town'};},
text:'A shopper at the big supermarket in {town} has been signing autographs as you for three weeks. Their signature is better than yours.',
auto:'stop',
choices:[
{id:'meet',label:'MEET THEM',sub:'Aisle seven',fx:{fol:0.06,morale:1},t:'You meet in the cereal aisle. Neither of you knows who should sign what. A photo of the two of you does nine million views.',
later:{m:8,t:'You met your lookalike in the cereal aisle in {town}. You now swap birthday cards every year, each one signed with the other one\'s name.'}},
{id:'hire',label:'HIRE THEM',sub:'For the openings',fx:{money:0.5,fans:1},t:'They now cut the ribbon at shop openings for you. Your sponsors have not noticed. Your mum noticed straight away.',
later:{m:10,t:'The lookalike you hired has now opened eleven shops for you. One shop asked for the real one next time, so you went. They have asked for the lookalike back.'}},
{id:'stop',label:'ASK THEM TO STOP',sub:'A polite letter',fx:{morale:2},t:'A polite letter. They stop, though they still do children\'s parties.',
later:{m:6,t:'You asked your lookalike in {town} to stop, and they did, apart from the children\'s parties. They are now booked up until next summer.'}}
]},
{id:'clinic',icon:'whistle',title:'THE COACHING CLINIC',at:{lv:[2,4],age:[20,40],m:15},w:1,
vars:function(p){return{club0:startClub(p)||'Your first club'};},
text:'{club0} have asked you to run a coaching clinic for the under-11s on Sunday. Forty children have signed up. One of them has brought a tennis racket.',
auto:'run',
choices:[
{id:'run',label:'RUN IT YOURSELF',sub:'Whistle and cones',fx:{fans:3,morale:2},t:'Forty children, one hour, nobody hurt. The one with the tennis racket hits the ball furthest. You do not mention it.',
later:{m:9,t:'You ran the under-11s clinic at {club0} yourself. The child with the tennis racket has now switched to a bat and still hits it further than anyone.'}},
{id:'team',label:'BRING THE TEAM',sub:'Everyone in',fx:{team:2,fans:2},t:'Half the squad turn up. The fast bowlers bowl off two paces and still get hit for four. Everyone goes home happy and covered in orange juice.',
later:{m:7,t:'You brought the team to the clinic at {club0}. The under-11s now all copy the fast bowlers\' two-pace run-up, and their coach would like to know how to undo it.'}},
{id:'send',label:'SEND A BAT AND A COACH',sub:'You have nets',fx:{form:1,fans:1},t:'The bat is auctioned and pays for new stumps. Real ones, not the old dustbin.',
later:{m:12,t:'The bat you sent to the clinic at {club0} paid for new stumps. The old dustbin has been retired with honours. It now holds the umbrellas.'}}
]},
{id:'centenary',icon:'laurel',title:'ONE HUNDRED YEARS',at:{lv:[1,4],m:10},w:1,
when:function(p,X){return!!X.nxGround;},
vars:function(p,X){return{ground:X.nxGround||X.ground||'the ground'};},
text:'{ground} is one hundred years old this week. There is a cake shaped like the pavilion, a brass band, and a member who says they saw the first ball ever bowled there. The member is ninety-eight.',
auto:'meet',
choices:[
{id:'retro',label:'WEAR THE RETRO KIT',sub:'Cable-knit sweater',fx:{fol:0.04,morale:1},t:'Cable-knit sweater, buckle pads and a cap two sizes too big. You look like an old photograph. The crowd loves it.',
later:{m:7,t:'You wore the retro kit for the hundredth birthday at {ground}. The club shop now sells the cable-knit sweater, in one size: too big.'}},
{id:'meet',label:'MEET THE OLDEST MEMBER',sub:'Ninety-eight',fx:{fans:2,morale:2},t:'Ninety-eight and sharp as a tack. "The first ball was a wide," says the member. "Nobody has ever apologised."',
later:{m:10,t:'The oldest member you met at the hundredth birthday at {ground} has turned ninety-nine, and is still waiting for an apology for that first wide.'}},
{id:'cake',label:'CUT THE CAKE',sub:'The ceremonial knife',fx:{team:1,fans:1},t:'You cut the pavilion in half with the ceremonial knife. The scorer gets the clock tower.',
later:{m:5,t:'You cut the pavilion cake at the hundredth birthday at {ground}. The scorer has kept a slice of the clock tower in the freezer, for the two-hundredth.'}}
]},
{id:'jetlag',icon:'globe',title:'JET LAG',at:{lv:[3,4],m:10},w:3,
when:function(p,X){return!!X.abroad;},
vars:function(p,X){return{place:X.abroad||'the other side of the world'};},
text:'A long flight to {place}. Your body thinks it is three in the morning. It is three in the afternoon. Nets are at four.',
auto:'sleep',
choices:[
{id:'sleep',label:'SLEEP IT OFF',sub:'Curtains shut',fx:{form:2},t:'Fourteen hours. You wake up refreshed, starving and slightly in the wrong time zone.',
later:{m:6,t:'You slept off the flight to {place} with the curtains shut, fourteen hours straight. The team doctor now gives your method to every new player on tour.'}},
{id:'sights',label:'SEE THE SIGHTS',sub:'While you can',fx:{morale:2,fol:0.03},t:'A boat trip, a museum and a very famous tree. The photographs do well. You nod off at fine leg, briefly.',
later:{m:9,t:'You saw the sights in {place} instead of sleeping. Your photo of the very famous tree is still your most shared post. The tree now has its own fan page.'}},
{id:'nets',label:'NETS AT FOUR',sub:'Eyes mostly open',fx:{form:1,team:1},t:'You face the bowling machine with your eyes mostly open. The coach calls it commitment. You call it a blur.',
later:{m:12,t:'You went to nets at four, straight off the flight to {place}. The coach still talks about it in team meetings as real commitment. You remember none of it.'}}
]},
{id:'nick',icon:'mic',title:'THE NICKNAME',at:{lv:[2,4],m:30},w:1,
vars:function(p,X){
var k=p.role==='batter'||p.role==='keeper'?'bat':p.role==='pace'||p.role==='spin'?'bowl':'all',n=pickOf(NICKS[k],p.id+':nick');
return{nick:n,why:NICK_WHY[n]||'it suits you',tv:TVS[X.lvl]||'the radio'};
},
text:'A commentator on {tv} has started calling you {nick}, because {why}. Twice an over. It has caught on. Your own mum has used it.',
auto:'embrace',
choices:[

{id:'embrace',label:'EMBRACE IT',sub:'On the bat sticker',fx:{fol:0.06,morale:1},keep:true,t:'It goes on your bat stickers. {nick} is trending by teatime. Pat\'s Pies at Gate C have named a pie after you.',
later:{m:6,t:'Pat\'s Pies at Gate C have sold out of your pie for the third match running. The commentator who started it all has asked for a free one.'}},
{id:'correct',label:'POLITELY CORRECT THEM',sub:'Your name will do',fx:{morale:2},t:'You ask, nicely, to be called by your name. They agree at once. They now call you "the one who asked nicely".',
later:{m:6,t:'The commentators still use your proper name. One of them now says it very slowly, to be safe.'}},
{id:'better',label:'SUGGEST A BETTER ONE',sub:'You have ideas',fx:{fol:0.04,fans:1},keep:true,t:'You suggest something heroic. It doesn\'t catch on, and {nick} sticks harder than ever.',
later:{m:6,t:'Your heroic nickname has been used once since, by your own captain, as a joke. Everybody else still calls you {nick}.'}}
]},
{id:'tea',icon:'cupicon',title:'FORTY YEARS OF TEA',at:{lv:[1,2],m:12},w:1,
vars:function(p){return{club0:startClub(p)||'the club'};},
text:'Maureen has run the tea room at {club0} for forty years. Saturday is her last day. The committee has asked you to say a few words. Maureen has asked you not to make her cry.',
auto:'short',
choices:[
{id:'short',label:'A FEW SHORT WORDS',sub:'No notes',fx:{morale:2,fans:2},t:'Two minutes, no notes. Maureen cries anyway, and half the committee with her.',
later:{m:7,t:'Maureen from the tea room at {club0} has written to thank you for your few short words. She says she cried for a week, in a good way.'}},
{id:'funny',label:'A FUNNY SPEECH',sub:'The cake story',fx:{fol:0.04,team:1},t:'The story of the cake that was sent upstairs to the third umpire, and given out. Maureen laughs so hard she has to sit down.',
later:{m:10,t:'The cake story from your speech at Maureen\'s farewell is now told at {club0} every season. Maureen tells it best. She still has to sit down for the end.'}},
{id:'bat',label:'A SIGNED BAT',sub:'From the whole side',fx:{fans:1,team:1},t:'Maureen says the bat will go on the tea room wall, above the big teapot, where the important things go.',
later:{m:5,t:'The signed bat you gave Maureen hangs above the big teapot in the tea room at {club0}. The new tea room manager dusts it every Saturday, carefully.'}}
]},
{id:'mascot',icon:'toss',title:'THE MASCOT RACE',at:{lv:[2,3],m:12},w:1,
vars:function(p,X){return{team:X.team||mainTeam(p)||'the club'};},
text:'The {team} mascot, a seven-foot badger called Barry, has challenged you to a race at the innings break. The badger has been training. You can tell from the calves.',
auto:'race',
choices:[
{id:'race',label:'RACE THE BADGER',sub:'Properly',fx:{fol:0.05,morale:1},t:'You lose by a whisker. Several whiskers. The badger does a lap of honour.',
later:{m:8,t:'You raced Barry the badger properly and lost by a whisker. Barry has asked for a rematch and has been seen doing laps of the ground at night.'}},
{id:'lose',label:'LET THE BADGER WIN',sub:'For the children',fx:{fans:2,morale:1},t:'You trip theatrically at halfway. The badger raises both paws. The children in the family stand will remember this for the rest of their lives.',
later:{m:6,t:'You let Barry the badger win the race at {team}. The children in the family stand still talk about it. Barry has never once admitted it.'}},
{id:'no',label:'DECLINE POLITELY',sub:'Stay in the nets',fx:{form:1,team:1},t:'You stay in the nets. The badger races the twelfth man instead and wins by ten yards.',
later:{m:11,t:'You turned down Barry the badger\'s race and stayed in the nets. Barry has now beaten the twelfth man three times and wants a new opponent.'}}
]},
{id:'school',icon:'book',title:'BACK TO SCHOOL',at:{lv:[2,4],age:[19,40],m:20},w:1,
when:function(p){return!!(p.school&&p.school.name);},
vars:function(p){return{school:p.school&&p.school.name?p.school.name:'Your old school'};},
text:'{school} have asked you to give the speech at prize-giving. The last former pupil to do it spoke for an hour about compound interest.',
auto:'short',
choices:[
{id:'inspire',label:'INSPIRE THEM',sub:'Practice and patience',fx:{morale:2,fans:2},t:'Seven minutes on practice, patience and the duck you got in your first school match. A standing ovation from the youngest year, who had been told to stand.',
later:{m:9,t:'Three pupils from {school} have joined a cricket club since your prize-giving speech about practice and patience. One wrote to say the duck story helped most.'}},
{id:'truth',label:'TELL THE TRUTH',sub:'The canteen story',fx:{fol:0.04},t:'You tell them what really happened at the school canteen. The principal laughs, then tries not to.',
later:{m:12,t:'You told the truth about the canteen at the prize-giving at {school}. The canteen has a new rule now, named after you. The principal will not say what it is.'}},
{id:'short',label:'KEEP IT SHORT',sub:'Ninety seconds',fx:{morale:1,team:1},t:'Ninety seconds. The shortest speech in the history of the school. They give you a small plaque for it.',
later:{m:6,t:'Your ninety-second speech at {school} is still the shortest in the school\'s history. This year\'s speaker tried to beat it and gave up after four minutes.'}}
]},





{id:'body',icon:'heart',title:'THE MORNING AFTER',at:{lv:[1,4],age:[31,40],m:30},w:1.5,
vars:function(p,X){return{age:X.age};},
text:'You are {age}. After a long day in the field it now takes two mornings to feel normal again. The physio has a plan. Most of it happens on the floor.',
auto:'plan',
choices:[
{id:'plan',label:'FOLLOW THE PLAN',sub:'Twenty minutes every morning',fx:{morale:2,team:1},t:'Twenty minutes on the floor every morning. It helps. Two of the younger players have joined in, mostly to talk.',
later:{m:8,t:'You kept up the physio\'s twenty minutes on the floor every morning. Half the squad does it with you now. The other half watches and eats breakfast.'}},
{id:'ice',label:'ICE BATHS',sub:'Very cold, very often',fx:{morale:1,fol:0.03},t:'You post a photo from the ice bath. Your face says everything. It is your most liked post of the year.',
later:{m:6,t:'Your ice bath photo is still your most liked post. The physio has ordered a second bath, because the young players kept queueing for yours.'}},
{id:'same',label:'CARRY ON AS YOU ARE',sub:'It worked at twenty-two',fx:{fans:1,morale:1},t:'You carry on as you are. It still works on most days. You now get out of the car in two stages.',
later:{m:11,t:'You carried on as you did at twenty-two, and it still works on most days. You still get out of the car in two stages. The second stage is getting longer.'}}
]},
{id:'newkid',icon:'up',title:'THE NEW PLAYER',at:{lv:[1,4],age:[30,40],m:40},w:1.5,
text:'A nineteen-year-old has joined the squad to do your job. Fast between the wickets and very polite. The coach says there is room for both of you, for now.',
auto:'wing',
choices:[
{id:'wing',label:'HELP THE NEW PLAYER',sub:'Extra nets, together',fx:{team:3,morale:1},t:'Extra nets, twice a week. The new player learns fast. So do you: there are things the young ones know about stretching.',
later:{m:10,t:'The nineteen-year-old you helped in the nets has thanked you in a newspaper interview, calling you "the best coach I have had". The coach read it twice.'}},
{id:'earn',label:'MAKE THEM EARN IT',sub:'Nothing is given',fx:{selectors:1,morale:1},t:'You say it politely and then train harder than anyone in the squad. The coach notices, and the new player notices too.',
later:{m:7,t:'You made the new player earn the place, and you both trained harder than anyone all season. The coach says the nets have not looked this good in years.'}},
{id:'ask',label:'ASK THE COACH',sub:'Where do you stand?',fx:{morale:2},t:'The coach says you are first choice "while you keep doing your job". It is the clearest thing a coach has ever told you.',
later:{m:12,t:'You asked the coach where you stand: first choice "while you keep doing your job". The coach has now said it to the whole squad, word for word, to save time.'}}
]},
{id:'senior',icon:'whistle',title:'THE SENIOR PLAYER',at:{lv:[2,4],age:[30,40],m:40},w:1,
text:'The coach wants you to sit with the young players at team meetings and help with the plans. There is no extra money. There is a slightly better chair.',
auto:'yes',
choices:[
{id:'yes',label:'SAY YES',sub:'The meetings and the plans',fx:{team:3,morale:1},t:'You say yes. The meetings now finish ten minutes early, because you tell people when to stop talking.',
later:{m:9,t:'You said yes to the senior player\'s job. Team meetings still finish ten minutes early, and the coach has now put it in the schedule as your ten minutes.'}},
{id:'one',label:'ONE AT A TIME',sub:'After nets, not in meetings',fx:{team:2,fans:1},t:'You talk to the young players one at a time, after nets. It works better than a meeting. It always did.',
later:{m:7,t:'You talked to the young players one at a time, after nets. One of them now does the same for the under-19s, one at a time, after nets.'}},
{id:'no',label:'NOT YET',sub:'Your own game first',fx:{morale:2,selectors:1},t:'You ask for one more season to think about your own game. The coach says "fair enough" and gives the chair to the physio.',
later:{m:12,t:'You told the coach not yet, and the slightly better chair went to the physio. The physio has made it clear the chair is not coming back.'}}
]},
{id:'lasttour',icon:'globe',title:'THE LAST TOUR',at:{lv:[4,4],age:[33,40],m:40},w:3,
when:function(p,X){return!!X.abroad;},
vars:function(p,X){return{place:X.abroad||'the tour'};},
text:'The tour to {place}. Twelve of the squad have never been there. You have been four times. The team manager asks you to give the welcome talk at the hotel.',
auto:'talk',
choices:[
{id:'talk',label:'GIVE THE TALK',sub:'Where to eat, what to pack',fx:{team:3},t:'You tell them where to eat and which ground has the steep stairs. They write it all down, even the bit about the stairs.',
later:{m:6,t:'Your welcome talk on the tour to {place} has been written up as a booklet for every player\'s first tour. The bit about the steep stairs is on page one.'}},
{id:'walk',label:'ONE LAST LOOK',sub:'A walk round the ground',fx:{morale:3},t:'On the first morning you walk round the ground on your own. You know every gate. The man on the main gate remembers you.',
later:{m:10,t:'You walked round the ground alone on the tour to {place}. The man on the main gate has written: there will be a seat for you when you come back to watch.'}},
{id:'museum',label:'TAKE THE YOUNG ONES ROUND',sub:'The old pavilion, the museum',fx:{team:1,fans:1,fol:0.03},t:'You show them the old pavilion and the museum. Your photo is in the museum. They find it before you can stop them.',
later:{m:8,t:'You took the young players round the museum on the tour to {place}. They found your photo first. It is now the picture on the team\'s group chat.'}}
]},
{id:'shortdeal',icon:'contract',title:'THE SHORTER CONTRACT',at:{lv:[2,4],age:[31,40],m:30},w:3,
when:function(p,X){return X.newDeal&&X.oneSeason;},
vars:function(p,X){return{team:X.team||'the club'};},
text:'The new contract at {team} is for one season. Last time it was longer. The letter says the club "values your experience" twice. They never wrote that when you were twenty-two.',
auto:'sign',
choices:[
{id:'sign',label:'SIGN IT',sub:'One season, then talk again',fx:{morale:2,team:1},t:'You sign it on the bonnet of your car. One season, and then everyone talks again.',
later:{m:9,t:'You signed the one-season deal at {team} on the bonnet of your car. You have since sold the car. The new owner asked why the bonnet has a pen mark.'}},
{id:'meet',label:'ASK FOR A MEETING',sub:'The chairman, an hour',fx:{money:0.5,morale:1},t:'An hour with the chairman. The contract stays at one season, but there is a bonus for every match you play. You plan to play a lot of matches.',
later:{m:7,t:'Your hour with the chairman at {team} got you a bonus for every match. You have played so many matches that the chairman has asked to meet again.'}},
{id:'fridge',label:'PROVE THEM WRONG',sub:'Put the letter on the fridge',fx:{morale:3},t:'The letter goes on the fridge, next to the shopping list. Every morning you read the bit about your experience.',
later:{m:12,t:'The letter saying {team} "values your experience" is still on your fridge. The shopping list next to it has changed a hundred times. The letter has not.'}}
]},
{id:'benefit',icon:'laurel',title:'THE BENEFIT YEAR',at:{lv:[2,3],age:[31,40],m:120},w:1,
vars:function(p,X){return{team:X.team||'the club'};},
text:'{team} have given you a benefit year: a season of events in your name, with the money split between you and the junior section. There is a golf day and a dinner with speeches. You have to make one of the speeches.',
auto:'split',
choices:[
{id:'juniors',label:'IT ALL GOES TO THE JUNIORS',sub:'New nets',fx:{fans:3,team:1},t:'All of it goes to the junior section. They buy two new nets and a bowling machine. There is a small sign on the machine with your name on it.',
later:{m:10,t:'Your whole benefit year went to the junior section at {team}. Your name on the new bowling machine has nearly worn off, because the juniors touch it for luck.'}},
{id:'split',label:'HALF AND HALF',sub:'As planned',fx:{money:0.6,fans:1},t:'Half to the juniors, half to you. The juniors get new pads. You get a new roof.',
later:{m:7,t:'Half of your benefit year bought a new roof, and it has not leaked once. The juniors at {team} have already grown out of the new pads from the other half.'}},
{id:'golf',label:'JUST THE GOLF DAY',sub:'Keep it small',fx:{morale:2,fol:0.02},t:'Just the golf day. You lose nine balls in the lake and still win the prize for the longest drive, on the wrong hole.',
later:{m:12,t:'You kept your benefit year to one golf day. The club has found two of the nine balls you lost in the lake. They sit in the trophy cabinet, next to your prize.'}}
]},
{id:'commbox',icon:'mic',title:'THE COMMENTARY BOX',at:{lv:[3,4],age:[32,40],m:60},w:2,
when:function(p,X){return X.wet&&X.fol>=2000;},
vars:function(p,X){return{tv:TVS[X.lvl]||'the radio'};},
text:'Rain at {ground}. {tv} need someone to fill twenty minutes, and they ask if you will sit in the commentary box with a headset on and a former captain who has been talking since the toss.',
auto:'yes',
choices:[
{id:'yes',label:'PUT THE HEADSET ON',sub:'Twenty minutes, live',fx:{fol:0.05,fans:1},t:'Twenty minutes about the drainage. The producer rings afterwards: there is a job for you when you stop playing, if you want it.',
later:{m:8,t:'Since your twenty minutes in the commentary box on {tv}, the producer sends a card every season. It says the job will be there when you stop playing.'}},
{id:'mates',label:'TALK UP YOUR TEAM-MATES',sub:'On live TV',fx:{team:2,fol:0.02},t:'Twenty minutes of praise for your team-mates on live TV. They hear about it at tea. The twelfth man recorded it.',
later:{m:6,t:'The twelfth man\'s recording of you praising your team-mates on {tv} is played on the team bus before every away match. The twelfth man insists.'}},
{id:'no',label:'STAY IN THE DRESSING ROOM',sub:'Cards and a cup of tea',fx:{morale:2},t:'You stay in the dressing room and play cards. The former captain fills the twenty minutes alone, with time to spare.',
later:{m:11,t:'You stayed in the dressing room playing cards when {tv} asked. The former captain still tells listeners that you are "very good at cards".'}}
]},
{id:'book',icon:'book',title:'THE BOOK',at:{lv:[2,4],age:[32,40],m:80},w:1,
when:function(p,X){return X.fol>=3000;},
text:'A publisher wants your life story and has sent a ghostwriter with a recorder. The first title on their list is "Still Here".',
auto:'kind',
choices:[
{id:'straight',label:'TELL IT STRAIGHT',sub:'Every duck, with the date',fx:{fans:2,fol:0.04},t:'Every duck is in it, with the date. The reviews call it honest. Your mum reads it twice.',
later:{m:10,t:'Your book tells it straight, every duck with its date. It is in its second printing. A reader wrote in to correct one of the dates, and was right.'}},
{id:'kind',label:'KEEP IT KIND',sub:'Everyone comes out well',fx:{team:2,morale:1},t:'A kind book. Every team-mate comes out well, even the one who borrowed your car. Every one of them buys a copy.',
later:{m:8,t:'Your kind book is still on the team bus. The team-mate who borrowed your car has read their chapter four times. The car has still not come back.'}},
{id:'later',label:'AFTER YOU RETIRE',sub:'The last chapter is not written',fx:{morale:2},t:'You tell the publisher to wait: the last chapter is not written yet. They send a card every year to check.',
later:{m:12,t:'You told the publisher the book would wait until you retire. This year\'s card has arrived, as promised, asking if the last chapter is written yet. Not yet.'}}
]},
{id:'nets',icon:'bat',title:'THE NETS',at:{lv:[2,4],age:[33,40],m:100},w:1,
when:function(p){return!!startClub(p);},
vars:function(p){return{club0:startClub(p)||'Your first club'};},
text:'{club0} are naming their new practice nets after you. The under-11s will be there in their whites, and they have asked you to face the first ball.',
auto:'go',
choices:[
{id:'go',label:'FACE THE FIRST BALL',sub:'From a nine-year-old',fx:{fans:3,morale:2},t:'A nine-year-old bowls the first ball and you miss it. The under-11s talk about it for weeks.',
later:{m:6,t:'The nine-year-old who bowled you the first ball in your nets at {club0} has made the under-13s. The club has framed a photo of the ball going past your bat.'}},
{id:'stay',label:'COACH FOR THE AFTERNOON',sub:'Stay till six',fx:{fans:2,team:1},t:'You stay all afternoon. By six o\'clock forty children can play a forward defence, and one of them has a lovely cover drive.',
later:{m:9,t:'The child with the lovely cover drive from your afternoon coaching at {club0} has made a first hundred. The club sent you the scorecard, signed.'}},
{id:'shirt',label:'SEND A SIGNED SHIRT',sub:'For the clubhouse wall',fx:{fans:1,fol:0.02},t:'The shirt goes on the clubhouse wall, next to the photo of your first team. You are on the end of the back row, squinting.',
later:{m:12,t:'The signed shirt you sent to {club0} hangs next to your first team photo. A sign underneath now points out which of the squinting faces is you.'}}
]},
{id:'oldmate',icon:'house',title:'THE OLD TEAM-MATE',at:{lv:[2,4],age:[28,40],m:30},w:1.5,
when:function(p,X){return!!X.mate;},
vars:function(p,X){return{mate:X.mate||'An old team-mate'};},
text:'{mate} from your old school side is at the ground today, with two children in matching caps. The last time you played in the same team, you were both sixteen.',
auto:'lunch',
choices:[
{id:'room',label:'BRING THEM IN',sub:'The dressing room, after the match',fx:{morale:2,team:1},t:'You show them the dressing room. The children sit in your seat. {mate} tells the whole room about your first school duck, in detail.',
later:{m:7,t:'You brought {mate} and the children into the dressing room. The children have joined a junior side, and they tell everyone your seat was theirs first.'}},
{id:'photo',label:'A PHOTO WITH THE CHILDREN',sub:'By the boundary',fx:{fans:2,fol:0.02},t:'A photo by the boundary, both children holding your bat. {mate} says it is going on the fridge.',
later:{m:9,t:'The photo of {mate}\'s children holding your bat is on {mate.his} fridge, as promised. {mate.He} sends a new one every year: the same bat, taller children.'}},
{id:'lunch',label:'A LONG CATCH-UP',sub:'Over lunch',fx:{morale:3},t:'Two hours over lunch. You talk about the old school team and who is still playing. It is the best part of the week.',
later:{m:11,t:'{mate} rang after your long lunch together. Two more of your old school team are coming to the next home match. You have booked a bigger table.'}}
]},
{id:'poster',icon:'star',title:'THE POSTER',at:{lv:[3,4],age:[32,40],m:80},w:1,
text:'A young player on the other side asks for a word after the match against {opp}. At nine, they had your poster on their bedroom wall. Today they played very well against you.',
auto:'sign',
choices:[
{id:'sign',label:'SIGN THE POSTER',sub:'They brought it',fx:{fans:2,fol:0.03},t:'They brought the poster. It is a bit faded. You sign it next to your younger face.',
later:{m:6,t:'The young player from {opp} whose poster you signed has framed it, and has bought your newer poster to make a set.'}},
{id:'tip',label:'GIVE THEM ONE TIP',sub:'The one you wish you had',fx:{fans:1,morale:2},t:'You give them one tip. They will probably use it against your side next season. You don\'t mind.',
later:{m:9,t:'The young player from {opp} used your one tip against your side, as you thought they would. Their message afterwards just said thank you. You don\'t mind.'}},
{id:'joke',label:'TELL THEM TO TAKE IT DOWN',sub:'Joking',fx:{fol:0.03,morale:1},t:'You tell them it is time to take the poster down. They laugh. It is staying up.',
later:{m:11,t:'You told the young player from {opp} to take your poster down. It is still up. They sent a photo of it in a new frame.'}}
]},
{id:'lastseason',icon:'flag',title:'THE LAST SEASON',at:{lv:[1,4],age:[30,45],m:30},w:4,
when:function(p,X){return!!X.retiring;},
text:'Everyone knows this is your last season. At every ground the announcer says so before you bat or bowl, and the crowd stands up each time.',
auto:'keep',
choices:[
{id:'wave',label:'WAVE TO EVERY STAND',sub:'Every ground',fx:{fans:3},t:'You wave to every stand at every ground. Your arm is tired by the end of the season. It is worth it.',
later:{m:4,t:'You waved to every stand at every ground in your last season. At the last away ground the crowd waved first, before you could start.'}},
{id:'keep',label:'KEEP IT ABOUT THE CRICKET',sub:'Short announcements',fx:{team:2,morale:1},t:'You ask the announcers to keep it short. They do, mostly. The crowd still stands.',
later:{m:5,t:'You asked the announcers to keep it short in your last season. The latest one said only "The last time, everyone." The crowd stood up anyway.'}},
{id:'sign',label:'SIGN FOR AN HOUR',sub:'After every match',fx:{fans:2,fol:0.03},t:'An hour of autographs after every match. You sign hundreds of things. One of them is a baby\'s bib.',
later:{m:5,t:'The baby whose bib you signed in your last season has had it framed by the parents. The baby has no opinion on it yet.'}}
]},





{id:'shoot',icon:'eye',title:'THE PHOTO SHOOT',at:{lv:[2,4],age:[22,32],m:25},w:1,
vars:function(p){return{brand:BRANDS[hash(p.id+':brand')%BRANDS.length]};},
text:'{brand} want you in their new advert. The photographer has a wind machine, a bale of hay and a plan for you to hold a bat like a guitar. The shoot is on your day off.',
auto:'idea',
choices:[
{id:'pose',label:'DO AS YOU ARE TOLD',sub:'Hay, wind and the guitar',fx:{money:0.5,morale: -1},t:'You hold the bat like a guitar for four hours. The wind machine blows hay into your ears. The money arrives on Monday.',
later:{m:9,t:'Your {brand} photo, holding a bat like a guitar, is on the side of the buses in town. Your team-mates strum their bats when one goes past.'}},
{id:'idea',label:'SUGGEST A BETTER IDEA',sub:'A cover drive, in whites',fx:{fol:0.04,morale:1},t:'You suggest a cover drive in proper whites. The photographer calls it brave. The photo is very good, and the hay goes back to the farm.',
later:{m:6,t:'The cover drive photo you talked {brand} into has won a prize for sports photography. The photographer took the credit and thanked you in very small print.'}},
{id:'team',label:'GET THE SQUAD IN IT',sub:'Everyone in the photo',fx:{team:2,money:0.2},t:'You ask for the whole side to be in it. {brand} agree, as long as everyone holds a bat like a guitar. The squad photo looks like a band.',
later:{m:11,t:'The {brand} advert with the whole squad holding bats like guitars was shown at the team dinner twice. The fast bowlers have asked for drums next time.'}}
]},
{id:'bus',icon:'house',title:'THE BUS SEAT',at:{lv:[1,4],age:[21,32],m:20},w:1,
text:'For three seasons you have sat in the same seat on the team bus: left side, row four, by the window. This morning a new player is sitting in it, eating a banana.',
auto:'share',
choices:[
{id:'give',label:'LET THEM HAVE IT',sub:'Find another seat',fx:{team:2,morale: -1},t:'You sit in row six. The view is the same, from the other side. The new player offers you half the banana.',
later:{m:7,t:'You gave up your seat on the team bus. The new player has kept it, and now saves you half a banana every trip.'}},
{id:'ask',label:'ASK FOR IT BACK',sub:'Politely',fx:{morale:2,team: -1},t:'You explain about the three seasons. The new player moves at once and says sorry twice. You sit by your window and feel slightly bad about it.',
later:{m:10,t:'Since you asked for your seat back, the new player has learned who sits where on the team bus. They drew a map, and it is on the fridge at the club.'}},
{id:'share',label:'SIT NEXT TO THEM',sub:'Row four has two seats',fx:{team:1,form:1},t:'You take the seat beside them. The new player asks questions all the way to the ground. Some of them are good questions.',
later:{m:5,t:'You shared row four of the team bus with the new player. They still ask questions every trip, and you have started writing the good ones down.'}}
]},
{id:'leak',icon:'news',title:'THE TEAM SHEET',at:{lv:[2,4],age:[21,33],m:20},w:1,
vars:function(p,X){return{team:X.team||mainTeam(p)||'the club'};},
text:'The side for Saturday is on a fans\' forum before the players have been told. You are in it. A team-mate who is not in it read it on the bus and has gone very quiet.',
auto:'quiet',
choices:[
{id:'talk',label:'SPEAK TO THEM',sub:'Before the coach does',fx:{team:3,selectors: -1},t:'You sit with them and say it is not their last chance. It helps a bit. The coach hears you got there first and is not pleased.',
later:{m:8,t:'The team-mate you sat with after the team sheet leaked is back in the side. They came to find you after their first good day.'}},
{id:'quiet',label:'SAY NOTHING',sub:'It is not your news',fx:{selectors:2},t:'You keep out of it. The coach tells the squad properly at training and thanks the players who waited.',
later:{m:11,t:'You said nothing when the team sheet leaked. The coach now tells you the side a day early, and trusts you to keep it to yourself.'}},
{id:'find',label:'FIND THE LEAK',sub:'Someone told someone',fx:{morale:1,team:1,fol:0.02},t:'It takes you one afternoon. The kit man\'s nephew saw the team sheet on a clipboard and posted it. The nephew has said sorry and is banned from clipboards.',
later:{m:6,t:'The kit man\'s nephew who leaked the team sheet now works in the club shop. Every team sheet at {team} goes in a sealed envelope.'}}
]},
{id:'house',icon:'house',title:'THE FIRST HOUSE',at:{lv:[2,4],age:[23,31],m:30},w:1,
text:'You have bought your first house. The back garden is exactly twenty-two yards long. You measured it twice before you made an offer.',
auto:'veg',
choices:[
{id:'net',label:'PUT UP A NET',sub:'And a bowling machine',fx:{form:2,money: -0.3},t:'A net, a mat and a second-hand bowling machine. The neighbours hear it every morning at seven. One of them has started counting the balls.',
later:{m:8,t:'The net in your back garden is the busiest net in the street. The neighbour who counted the balls has asked to have a go, and has a decent forward defence.'}},
{id:'veg',label:'A VEGETABLE PATCH',sub:'Something that is not cricket',fx:{morale:3,form: -1},t:'Tomatoes, beans and a row of carrots twenty-two yards long. On your days off you think about the carrots and nothing else.',
later:{m:11,t:'The first carrots from the twenty-two-yard row in your garden came up this week. You took a bag of them to training. The fast bowlers ate every one.'}},
{id:'party',label:'A HOUSE-WARMING',sub:'For the whole squad',fx:{team:2,morale:1,money: -0.4},t:'The whole squad comes round for a barbecue. The physio cooks. Two team-mates measure the garden and agree that it is twenty-two yards.',
later:{m:5,t:'The squad still talk about the barbecue at your new house. The physio has asked to cook again, and has bought an apron for it.'}}
]},
{id:'wedding',icon:'heart',title:'THE WEDDING SPEECH',at:{lv:[1,4],age:[23,32],m:25},w:1,
vars:function(p){return{club0:startClub(p)||'the club'};},
text:'A team-mate from your first seasons at {club0} is getting married on Sunday and wants you to give a speech. Saturday\'s match could run late, and the wedding is three hours away.',
auto:'video',
choices:[
{id:'drive',label:'DRIVE THROUGH THE NIGHT',sub:'The speech in the glovebox',fx:{team:2,form: -1},t:'You leave the ground at seven and arrive at two in the morning. The speech is four minutes long and everyone cries at the right bit.',
later:{m:9,t:'The couple whose wedding you drove through the night for have framed your speech. It hangs in their hall, next to a photo of you asleep at the table.'}},
{id:'video',label:'SEND A VIDEO',sub:'Recorded in the dressing room',fx:{form:1,morale:1},t:'You record the speech in the dressing room. Three team-mates walk past behind you in towels. The guests say it was the best part of the day.',
later:{m:6,t:'The wedding video you sent from the dressing room has been shown at two more weddings. The team-mates in towels have asked to be cut out of it.'}},
{id:'miss',label:'ASK TO MISS THE MATCH',sub:'The coach might say yes',fx:{morale:3,selectors: -1},t:'The coach says yes, this once. You give the speech in person and dance badly for an hour. Your side wins without you.',
later:{m:12,t:'You missed a match to give the wedding speech in person. The couple have named their dog after you. The coach has not mentioned the match again.'}}
]},
{id:'analyst',icon:'info',title:'THE ANALYST',at:{lv:[2,4],age:[21,33],m:25},w:1,
vars:function(p){return{what:bowls(p)&& !bats(p)?'your fourth over is always your most expensive':'you get out most in the twenty minutes after lunch'};},
text:'The team\'s new analyst has a laptop, three screens and a chart that shows {what}. The analyst wants an hour of your time.',
auto:'one',
choices:[
{id:'all',label:'THE FULL HOUR',sub:'Every chart',fx:{form:2,morale: -1},t:'An hour, forty charts and one useful idea. You leave with a headache and a plan.',
later:{m:10,t:'You gave the analyst the full hour. The line on the chart now goes the right way, and the analyst has printed it for the dressing room wall.'}},
{id:'one',label:'ONE TIP ONLY',sub:'The most useful one',fx:{form:1,team:1},t:'The analyst picks one tip and writes it on a sticky note. The note goes inside your cap.',
later:{m:7,t:'The analyst\'s sticky note is still inside your cap. The ink has faded, and you know the words by heart.'}},
{id:'feel',label:'YOU PLAY ON FEEL',sub:'No charts',fx:{morale:2},t:'You tell the analyst you play on feel. The analyst writes that down too.',
later:{m:12,t:'You told the analyst you play on feel. The analyst has since made a chart of your feel. It looks a lot like the other charts.'}}
]},
{id:'radio',icon:'mic',title:'THE PHONE-IN',at:{lv:[1,4],age:[21,31],m:15},w:1,
vars:function(p){return{what:bowls(p)?'whether you should bowl with the new ball or the old one':'whether you should bat at four or at five'};},
text:'A local radio phone-in has spent an hour on {what}. A caller named Dennis has rung in four times. Dennis has strong views and a dog that barks when Dennis gets excited.',
auto:'off',
choices:[
{id:'ring',label:'RING IN YOURSELF',sub:'Live, on air',fx:{fol:0.05,fans:1},t:'You ring in. Dennis is still on the line. You agree on most things. The dog barks through all of it.',
later:{m:8,t:'Since you rang the phone-in, Dennis sends a text before every match with a plan for you. Some of the plans are good. The dog has a fan page now.'}},
{id:'off',label:'SWITCH IT OFF',sub:'Your own plan',fx:{form:2},t:'You turn the radio off and go to the nets with your own plan. Dennis rings in the next day to say the plan was Dennis\'s idea all along.',
later:{m:11,t:'You switched off the phone-in and stuck to your own plan. Dennis now tells the radio you are doing what Dennis said. The dog agrees.'}},
{id:'invite',label:'INVITE DENNIS TO A MATCH',sub:'Two tickets, one for the dog',fx:{fans:2,morale:1},t:'Dennis comes to the next home match with the dog. Both behave well until the first boundary.',
later:{m:6,t:'Dennis from the phone-in now comes to every home match with the dog. The club has given the dog a seat of its own.'}}
]},
{id:'bag',icon:'cap',title:'THE WRONG BUS',at:{lv:[2,4],age:[21,34],m:15},w:1,
when:function(p,X){return!!X.opp;},
text:'Your kit bag went on the wrong team bus, and it is now at the {opp} hotel. You have a borrowed shirt with the physio\'s name on the back. It is three sizes too big.',
auto:'call',
choices:[
{id:'wear',label:'PLAY IN THE PHYSIO\'S SHIRT',sub:'Sleeves rolled up',fx:{fol:0.04,fans:1},t:'You play all day with the physio\'s name on your back. The commentators call you by it twice. The physio is delighted.',
later:{m:7,t:'The photo of you in the physio\'s shirt is now on the physio\'s door. The physio signs it for anyone who asks.'}},
{id:'call',label:'RING THEIR HOTEL',sub:'Ask for it back',fx:{form:1,morale:1},t:'Their team manager drives your bag over before the toss. Inside is a note: "Nice bat. We all had a go with it."',
later:{m:10,t:'The {opp} team manager who drove your bag over sends a text whenever the two sides meet. It always asks after your bat.'}},
{id:'shop',label:'BUY NEW KIT',sub:'From the club shop',fx:{morale:2,money: -0.3},t:'The club shop has everything in your size except socks. You play in new kit and very old socks.',
later:{m:5,t:'The kit you bought in the club shop the day your bag went missing is now your lucky kit. You have bought new socks since.'}}
]},
{id:'oldcoach',icon:'whistle',title:'THE OLD COACH',at:{lv:[2,4],age:[22,34],m:30},w:1,
vars:function(p){var F=TC.ProFamily,K=null;try{K=F&&typeof F.cast==='function'?F.cast(p):null;}catch(e){K=null;}return{coach:K&&K.coach&&K.coach.n?K.coach.n:'Your first coach'};},
text:'{coach} is in the members\' stand at {ground} today, with a flask and a notebook. You have not seen that notebook since you were twelve. It is the same notebook.',
auto:'wave',
choices:[
{id:'wave',label:'WAVE FROM THE BOUNDARY',sub:'Between overs',fx:{morale:2,fans:1},t:'You wave between overs. {coach} lifts the flask. That is all either of you says, and it is enough.',
later:{m:9,t:'{coach} wrote to you after the day at {ground}. The letter is one line long. It says your feet are better.'}},
{id:'note',label:'ASK TO SEE THE NOTEBOOK',sub:'The page about you',fx:{form:2,morale: -1},t:'{coach} reads you one page at tea. It is about your feet. It is the same note you had at twelve, and it is still right.',
later:{m:6,t:'You took the note about your feet from {coach}. You read it before every match now, and your feet are doing what the notebook says.'}},
{id:'room',label:'INVITE THEM IN',sub:'The dressing room, after play',fx:{team:2,fans:1},t:'{coach} spends an hour in the dressing room after play, telling the squad about you at twelve. They listen to every word.',
later:{m:12,t:'Your team-mates still repeat the stories {coach} told in the dressing room. The one about your first pair of pads comes up every week.'}}
]},
{id:'greens',icon:'ball',title:'THE GREENEST OUTFIELD',at:{lv:[1,4],age:[21,32],m:12},w:1,
text:'The groundsmen at {ground} and at the ground across town have argued for eleven years about whose outfield is greener. Both have asked you to settle it. Both have sent you photographs of grass.',
auto:'both',
choices:[
{id:'this',label:'PICK THIS ONE',sub:'The one you play on',fx:{form:2,morale: -1},t:'You pick {ground}. Its groundsman gives you the best practice pitch for a month. At the other ground the gate is suddenly very slow to open.',
later:{m:8,t:'The groundsman at {ground} has painted your name on the heavy roller, because you picked that outfield. Across town, the argument goes on.'}},
{id:'other',label:'PICK THE OTHER ONE',sub:'The photos were better',fx:{fans:2,fol:0.02,team: -1},t:'You pick the ground across town. The local paper puts it on the back page. The groundsman at {ground} mows the outfield twice that afternoon, very fast.',
later:{m:11,t:'You picked the ground across town. The groundsman at {ground} has since won the regional outfield prize, and sent you a photo of the trophy.'}},
{id:'both',label:'SAY BOTH ARE GREEN',sub:'Very green',fx:{morale:1,team:1},t:'You say they are both very green. Neither groundsman is happy. For the first time in eleven years they agree on something: you are no help.',
later:{m:6,t:'The two groundsmen you would not choose between now play golf together every Monday. They still argue about grass, and they both say you are no help.'}}
]},
{id:'room',icon:'globe',title:'THE ROOM-MATE',at:{lv:[3,4],age:[20,33],m:20},w:1.5,
when:function(p,X){return!!X.abroad;},
vars:function(p,X){return{place:X.abroad||'the tour'};},
text:'On the trip to {place} you share a room with a team-mate who snores like a lawnmower and sets three alarms, ten minutes apart, every morning. You have slept four hours in two nights.',
auto:'plugs',
choices:[
{id:'plugs',label:'EARPLUGS',sub:'From the chemist',fx:{form:1,morale:1},t:'Foam earplugs from the chemist by the hotel. You sleep through the snoring and all three alarms, and miss breakfast.',
later:{m:6,t:'You still pack the foam earplugs from the trip to {place}. Two team-mates borrowed a pair on the next tour and have kept them.'}},
{id:'swap',label:'ASK FOR A NEW ROOM',sub:'The team manager decides',fx:{form:2,team: -1},t:'The team manager moves you to a room next to the lift. You sleep well. Your old room-mate takes it personally for a day, then forgets.',
later:{m:10,t:'You asked for a new room on the trip to {place}. The team manager now gives every snorer a room of their own, and calls it your rule.'}},
{id:'record',label:'RECORD IT',sub:'For the team meeting',fx:{team:2,morale: -1},t:'You record thirty seconds of the snoring and play it at the team meeting. Your room-mate laughs harder than anyone, and buys earplugs for you both.',
later:{m:8,t:'The snoring clip from {place} still gets played on the team bus. Your old room-mate now does the snore live, on request.'}}
]},
{id:'walkout',icon:'flag',title:'THE WALK-OUT',at:{lv:[4,4],age:[19,34],m:15},w:1,
text:'Before the anthems against {opp}, every player walks out holding hands with a child mascot. Yours is about seven. Halfway out, in front of the cameras, the child asks if you are any good.',
auto:'days',
choices:[
{id:'see',label:'WATCH AND SEE',sub:'Say it with a wink',fx:{selectors:1,fol:0.03},t:'You say "watch and see". The microphones pick it up. The clip is shown before every session for the rest of the series.',
later:{m:9,t:'The child mascot who asked if you were any good has written to the TV station. The letter says you were "quite good". It was read out on air.'}},
{id:'days',label:'SOME DAYS',sub:'The truth',fx:{fans:2,morale:1},t:'You say "some days". The child nods, as if that is the right answer. The crowd by the tunnel laughs, kindly.',
later:{m:6,t:'Your "some days" answer to the child mascot is on a T-shirt sold outside the ground. The child\'s family bought four.'}},
{id:'ask',label:'ASK WHO IS GOOD',sub:'Their pick',fx:{team:2,morale:1},t:'You ask who they think is good. The child picks your captain and explains why, in detail, until the anthem starts.',
later:{m:12,t:'The child mascot who picked your captain has been invited to the dressing room. The captain has kept the drawing the child brought.'}}
]},
{id:'netbowler',icon:'bat',title:'THE NET BOWLER',at:{lv:[2,4],age:[20,32],m:15},w:1,
when:function(p){return bats(p);},
vars:function(p,X){return{team:X.team||mainTeam(p)||'the club'};},
text:'A seventeen-year-old net bowler at {team} has bowled at you for two hours. Nets finished forty minutes ago. They keep asking for one more, and they keep getting you out.',
auto:'home',
choices:[
{id:'more',label:'ONE MORE HOUR',sub:'Under the lights',fx:{form:2,morale: -1},t:'Another hour, under the floodlights. You get out four more times, and you find something in your defence you had lost.',
later:{m:8,t:'You faced the net bowler for an extra hour under the lights. They still come to every session, and they still ask for one more.'}},
{id:'coach',label:'TELL THE COACH',sub:'This one is good',fx:{team:1,selectors:1},t:'You tell the coach the net bowler is the real thing. The coach watches one over and writes the name down.',
later:{m:11,t:'The net bowler you told the coach about made a debut for {team} this week. They took a wicket and looked for you first.'}},
{id:'home',label:'SIGN THE BALL AND GO HOME',sub:'Dinner is waiting',fx:{morale:2},t:'You sign the ball, shake hands and go home for dinner. The net bowler bowls at the stumps alone until the lights go off.',
later:{m:6,t:'The net bowler whose ball you signed keeps it on a shelf at home. They have used a new one ever since, to keep your name clean.'}}
]},
{id:'runup',icon:'ball',title:'THE RUN-UP MARK',at:{lv:[1,4],age:[20,33],m:12},w:1,
when:function(p){return bowls(p);},
text:'For four matches the twelfth man has been moving your run-up marker one step further back, as a joke. You found out today. You have been bowling quicker.',
auto:'back',
choices:[
{id:'keep',label:'KEEP THE LONGER RUN',sub:'It works',fx:{form:2,morale: -1},t:'You keep the four extra steps. Your legs complain about it. The speed gun does not.',
later:{m:9,t:'You kept the four extra steps the twelfth man gave you. Your run-up is now the longest in the side, and the twelfth man wants the credit.'}},
{id:'back',label:'MOVE IT BACK',sub:'Your own mark',fx:{morale:2},t:'You put the marker back where it belongs and tell the twelfth man well done. Your legs are grateful.',
later:{m:5,t:'You went back to your own run-up. The twelfth man has stopped moving markers and started hiding the spare balls instead.'}},
{id:'prank',label:'GET YOUR OWN BACK',sub:'Their cap, the pavilion roof',fx:{team:2,selectors: -1},t:'You put the twelfth man\'s cap on the pavilion roof. It takes a ladder and two groundsmen to get it down. The coach does not find it funny. The dressing room does.',
later:{m:12,t:'The twelfth man\'s cap from the pavilion roof is now framed in the dressing room. The twelfth man says the game is not over.'}}
]},
{id:'gloves',icon:'cap',title:'THE GLOVES',at:{lv:[1,4],age:[20,34],m:12},w:1.5,
when:function(p){return keeps(p);},
vars:function(p,X){return{team:X.team||mainTeam(p)||'the club'};},
text:'Your keeping gloves have a hole in the left palm the size of a coin. The kit company has sent a new pair. The new pair is as stiff as two roof tiles.',
auto:'old',
choices:[
{id:'old',label:'TAPE THE OLD ONES',sub:'They know your hands',fx:{form:2,morale: -1},t:'Two strips of tape over the hole. They still fit like your own hands. Your left palm stings by tea.',
later:{m:7,t:'The taped-up gloves are still in your kit bag. The tape has been changed nine times. The gloves have not.'}},
{id:'new',label:'WEAR IN THE NEW ONES',sub:'A week of catching',fx:{money:0.3,morale:1},t:'You catch five hundred balls in them in a week. By Friday they bend. The kit company sends a thank-you note and a cheque.',
later:{m:10,t:'The new gloves you wore in are soft now. The kit company has put a photo of you in them on the front of the box.'}},
{id:'odd',label:'ONE OF EACH',sub:'Old left, new right',fx:{fol:0.03,team:1},t:'You wear the old left glove and the new right one. They do not match. The commentators spend an over on it, and the catches still stick.',
later:{m:12,t:'You kept wicket in odd gloves, one old and one new. A junior keeper at {team} now wears odd gloves too, and says it is your style.'}}
]},
{id:'speedgun',icon:'up',title:'THE SPEED GUN',at:{lv:[2,4],age:[20,33],m:15},w:1.5,
when:function(p){return quick(p);},
text:'The new speed gun at {ground} puts every ball on the big screen. Today it said your fastest ball was eleven kilometres an hour slower than last season. The crowd read it out loud.',
auto:'same',
choices:[
{id:'check',label:'ASK FOR IT TO BE CHECKED',sub:'Politely',fx:{morale:2},t:'An engineer comes to look. The speed gun was set to the wrong distance. You are two kilometres an hour quicker than last season.',
later:{m:7,t:'Since you asked for the speed gun at {ground} to be checked, it is checked before every match. The engineer brings a flask now.'}},
{id:'flat',label:'BOWL FLAT OUT',sub:'For the screen',fx:{fans:2,form: -1},t:'You bowl the next spell as fast as you can. The screen shows your quickest ball for two seasons. Your shoulder aches by stumps.',
later:{m:10,t:'You bowled flat out at the speed gun at {ground}. The keeper still brings a spare pair of gloves for your spells.'}},
{id:'same',label:'IGNORE IT',sub:'Line and length',fx:{form:1,selectors:1},t:'You bowl at the same pace and hit the same spot all day. The screen loses interest before you do.',
later:{m:12,t:'You ignored the speed gun at {ground} and bowled line and length. The screen now shows your economy rate instead. The crowd reads that out too.'}}
]},
{id:'blister',icon:'heart',title:'THE SPINNING FINGER',at:{lv:[1,4],age:[20,34],m:12},w:1.5,
when:function(p){return spins(p);},
text:'Your spinning finger has a blister the size of a coin. The physio has a cream that smells of mint and a plaster that will not stay on. The next match is in three days.',
auto:'mint',
choices:[
{id:'glue',label:'SUPERGLUE',sub:'One drop, then bowl',fx:{form:2,morale: -1},t:'A drop of superglue over the blister. It stings for a minute and then it holds. The ball comes out as it should.',
later:{m:8,t:'You sealed your blister with superglue. The physio now keeps a tube in the medical bag, labelled FOR SPINNERS ONLY.'}},
{id:'rest',label:'REST IT',sub:'Three days, no bowling',fx:{morale:2},t:'Three days without a ball in your hand. You read a book about spin bowling instead. The finger heals, and you know a lot more about drift.',
later:{m:11,t:'The spin bowling book you read while your blister healed has gone round the whole squad. Your copy has notes in it from four team-mates.'}},
{id:'mint',label:'THE MINT CREAM',sub:'Twice a day',fx:{form:1,team:1},t:'Mint cream twice a day. The finger gets better. The whole dressing room smells like a packet of chewing gum.',
later:{m:6,t:'The dressing room still smells a little of the physio\'s mint cream. Your team-mates have stopped complaining about it and started asking for some.'}}
]},
{id:'badge',icon:'whistle',title:'THE COACHING BADGE',at:{lv:[1,4],age:[30,40],m:40},w:1,
vars:function(p){return{club0:startClub(p)||'Your first club'};},
text:'The board has offered you a place on its coaching course: six Monday evenings and a manual of three hundred pages. Half the manual is about cones.',
auto:'online',
choices:[
{id:'go',label:'TAKE THE COURSE',sub:'All six Mondays',fx:{team:2,morale: -1},t:'Six Mondays, three hundred pages and a great many cones. You pass. Your team-mates start asking you about their grip.',
later:{m:9,t:'Your coaching badge hangs in the hallway at home. The under-13s at {club0} have asked if you will take a session, and you have said yes.'}},
{id:'wait',label:'WHEN YOU STOP PLAYING',sub:'The cricket first',fx:{morale:2},t:'You say you will do the course when you stop playing. The board puts your name down for later and sends the manual anyway.',
later:{m:12,t:'The coaching manual the board sent you is on your bedside table. You have read the chapter on cones twice. It is still about cones.'}},
{id:'online',label:'DO IT ONLINE',sub:'Between matches',fx:{team:1,selectors:1},t:'You do the course online, at hotel desks between matches. You pass. The certificate comes by email, and you print it at the front desk.',
later:{m:6,t:'You passed the coaching course online. The hotel printout of your certificate is pinned up in the dressing room, a little crooked.'}}
]}
];

function oneSeason(p){
var c=p.contracts||{},s=p.season,out=false;
['franchise','domestic'].forEach(function(k){var x=c[k];if(x&&x.from===s&&num(x.until,99)===s)out=true;});
return out;
}

function classMate(p){
var C=p&&isObj(p.cls)&&Array.isArray(p.cls.m)?p.cls.m:[];
for(var i=0;i<C.length;i++){var x=C[i];if(x&&typeof x.n==='string'&&x.n&&x.f!=='pro')return x.n;}
return null;
}
var BY_ID={};
TALES.forEach(function(t){BY_ID[t.id]=t;});


function fresh(){return{v:VERSION,done:{},pend:null,last: -99,n:{},log:[],nick:null,due:[],eLast: -99};}
function ensure(p){
if(!p||typeof p!=='object')return null;
var T=p.tales;
if(!isObj(T)||T.v!==VERSION){T=p.tales=fresh();return T;}
if(!isObj(T.done))T.done={};
if(!isObj(T.n))T.n={};
if(!Array.isArray(T.log))T.log=[];
if(T.log.length>LOG)T.log.length=LOG;
T.last=num(T.last,-99);
if(T.pend!==null&&(!isObj(T.pend)|| !BY_ID[T.pend.id]||T.done[T.pend.id]))T.pend=null;
if(T.pend&& !isObj(T.pend.v))T.pend.v={};
if(T.nick!==null&&typeof T.nick!=='string')T.nick=null;

T.due=Array.isArray(T.due)?T.due.filter(function(d){return isObj(d)&&BY_ID[d.id]&&typeof d.t==='string'&&isFinite(d.at);}).slice(0,DUE):[];
T.eLast=num(T.eLast,-99);
return T;
}



function context(p,fm,c){
c=c||{};
var rep=c.report||{},fx=c.fx||{},St=p.stories||{},R=St.rival||null,lvl=levelOf(p);
var nx=p.cur&&Array.isArray(p.cur.queue)?p.cur.queue[0]||null:null;
var ev=rep.event||{},opp=ev.opponent&&ev.opponent.name?ev.opponent.name:teamName(p,fx.opp);
var team=ev.team&&ev.team.name?ev.team.name:mainTeam(p);

var log=St.ratings&&Array.isArray(St.ratings.log)?St.ratings.log:[],run=0;
for(var i=log.length-1;i>=0&&run<5;i--){if(num(log[i].r,0)>=7)run++;else break;}
var noRes= !!(fm&&fm.result&&fm.result.noResult)|| /no result|abandoned|washed out|rain/i.test(String(rep.result||''));
var fmt=fm&&fm.format?fm.format:fx.format;
var abroad=null;
if(nx&&nx.level==='international'&&nx.home===false){
var oi=null;
try{oi=Pro()&&Pro().teamInfo?Pro().teamInfo(nx.opp,p):null;}catch(e){oi=null;}
var vn=venue(p,nx),city=vn&&vn.indexOf(', ')>0?vn.slice(vn.lastIndexOf(', ')+2):null;
abroad=city||(oi&&oi.name)||null;
if(oi&&(oi.kind==='nat'||oi.kind==='natA')&&nationName(oi.id))abroad=city?city+', '+nationName(oi.id):nationName(oi.id);
}
var cs=p.contracts||{},newDeal= !!((cs.franchise&&cs.franchise.from===p.season&&lvl==='franchise')||(cs.domestic&&cs.domestic.from===p.season&&(lvl==='domestic'||lvl==='franchise')));
var comp='';
if(nx&&nx.ko==='final'){
var CP=PD()&&PD().COMPETITIONS?PD().COMPETITIONS[nx.compId]:null;
comp=CP?(CP.short||CP.name||''):'';
}
return{
lvl:lvl,L:LV[lvl]||1,age:num(p.age,20),m:p.stats?num(p.stats.matches,0):0,s:num(p.season,1),fol:followers(p),
goodRun:run,home:fx.home===true,ground:venue(p,fx),opp:opp||null,team:team||null,
press:St.press?num(St.press.held,0):0,rival:R&&R.id!==undefined?{id:R.id,name:R.name,short:R.short,g:R.g,kind:R.kind,heat:num(R.heat,0),stage:R.stage}:null,
wet:noRes||fmt==='TEST'||fmt==='ODI',nx:nx,nxFinal: !!(nx&&nx.ko==='final'),nxGround:nx?venue(p,nx):null,comp:comp,
abroad:abroad,newDeal:newDeal,last: !nx|| !!rep.seasonOver,

oneSeason:oneSeason(p),mate:classMate(p),retiring: !!(St.retire&&St.retire.plan)
};
}
function fits(p,T,X){
var a=T.at||{},lv=a.lv||[1,4],ag=a.age||[0,99];
if(X.L<lv[0]||X.L>lv[1]||X.age<ag[0]||X.age>ag[1]||X.m<num(a.m,0))return false;
try{return!T.when|| !!T.when(p,X);}catch(e){return false;}
}

function eligible(p,X){
var D=ensure(p).done;
return TALES.filter(function(T){return!D[T.id]&&fits(p,T,X);}).map(function(T){return T.id;});
}
function factsOf(p,T,X){
var v={};
var base={opp:X.opp||'the other lot',ground:X.ground||'the ground',team:X.team||'the club',comp:X.comp||'big'};
for(var k in base)v[k]=base[k];
if(T.vars){try{var o=T.vars(p,X)||{};for(var j in o)if(Object.prototype.hasOwnProperty.call(o,j))v[j]=o[j];}catch(e){}}
return v;
}





function hubBusy(p,m){
var R=isObj(p.xr)?p.xr:null,S=p.formState,k;
var now=function(x){return x&& !x.seen&&(x.match===m||x.m===m);};
if(R&&R.pend)return true;
if(R&&Array.isArray(R.moments)&&R.moments.some(function(x){return x&&(!x.seen||m-num(x.m,-99)<RULES.APART);}))return true;
if(R&&isObj(R.done))for(k in R.done)if(isObj(R.done[k])&&m-num(R.done[k].m,-99)<RULES.APART)return true;
if(Array.isArray(p.callups)&&p.callups.some(now))return true;
return!!(S&&Array.isArray(S.moments)&&S.moments.some(now));
}



function beatNow(p,m){
var R=isObj(p.xr)?p.xr:null,S=p.formState;
var now=function(x){return x&&(x.match===m||x.m===m);};
if(R&&R.pend&&num(R.pend.m,-99)===m)return true;
if(R&&Array.isArray(R.moments)&&R.moments.some(now))return true;
if(Array.isArray(p.callups)&&p.callups.some(now))return true;
return!!(S&&Array.isArray(S.moments)&&S.moments.some(now));
}


function afterMatch(p,fm,c){
var T0=ensure(p);
if(!T0||p.retired)return null;
var r=draw(p,fm,c,T0),m=p.stats?num(p.stats.matches,0):0;
if(!r&&T0.due.length&&m-T0.eLast>=RULES.ECHO&& !beatNow(p,m))dueLines(p,T0);
return r;
}
function draw(p,fm,c,T0){
if(T0.pend)return null;
var X=context(p,fm,c);
if(X.lvl==='school'||X.last||X.m<RULES.MIN||X.m-T0.last<RULES.GAP)return null;
if(num(T0.n[X.s],0)>=RULES.PER_SEASON)return null;
if(hubBusy(p,X.m))return null;
var rng=rngOf(hash(String(p.id)+':tale:'+X.m+':'+X.s));
if(rng()>=RULES.P)return null;
var ids=eligible(p,X);
if(!ids.length)return null;
var tot=0,i;
for(i=0;i<ids.length;i++)tot+=num(BY_ID[ids[i]].w,1);
var x=rng()*tot,id=ids[ids.length-1];
for(i=0;i<ids.length;i++){x-=num(BY_ID[ids[i]].w,1);if(x<0){id=ids[i];break;}}
T0.pend={id:id,s:X.s,m:X.m,v:factsOf(p,BY_ID[id],X)};
T0.last=X.m;
T0.n[X.s]=num(T0.n[X.s],0)+1;
return{tale:id};
}

function dueLines(p,T0){
var m=p.stats?num(p.stats.matches,0):0,i;
for(i=0;i<T0.due.length;i++){
if(T0.due[i].at>m)continue;
var d=T0.due.splice(i,1)[0],T=BY_ID[d.id],P2=Pro();
T0.eLast=m;
try{if(P2&&typeof P2.addNews==='function'){var nw=P2.addNews(p,'note',d.t,'tale');if(nw)nw.title=T.title;}}catch(e){}
return d;
}
return null;
}
function view(p,P){
var T=BY_ID[P.id],v=P.v||{};
return{id:T.id,key:T.id+':'+P.s+':'+P.m,kicker:'OFF THE FIELD',icon:T.icon||'star',title:fill(T.title,v,p),text:fill(T.text,v,p),
choices:T.choices.map(function(c){return{id:c.id,label:upper(fill(c.label,v,p)),sub:fill(c.sub||'',v,p)};}),season:P.s,match:P.m,auto:T.auto};
}
function pending(p){var T=ensure(p);return T&&T.pend?view(p,T.pend):null;}


var CHIP={form:'FORM',morale:'MORALE',fans:'FANS',team:'TEAM-MATES',selectors:'SELECTORS',heat:'RIVALRY'};
function relOf(p){
var Sx=TC.ProStories;
if((!p.stories|| !isObj(p.stories.rel))&&Sx&&typeof Sx.ensure==='function'){try{Sx.ensure(p);}catch(e){}}
return p.stories&&isObj(p.stories.rel)?p.stories.rel:null;
}
function stageOf(heat){return heat>=70?'bitter':heat>=35?'heated':'emerging';}

function applyFx(p,fx,why){
var out={},chips=[],rel=relOf(p),lvl=levelOf(p);
if(fx.form){var fb=num(p.form,50);p.form=clamp(fb+fx.form,0,100);out.form=p.form-fb;}
['morale','fans','team','selectors'].forEach(function(k){
if(!fx[k]|| !rel)return;
var b=num(rel[k],50);rel[k]=clamp(b+fx[k],0,100);out[k]=Math.round((rel[k]-b)*10)/10;
});
var R=p.stories&&p.stories.rival;
if(fx.heat&&R&&R.id!==undefined){
var hb=num(R.heat,0);R.heat=clamp(hb+fx.heat,0,100);
if(R.stage!=='settled')R.stage=stageOf(R.heat);
out.heat=R.heat-hb;
}
if(fx.fol){
var Fd=TC.ProFeed;
if(!isObj(p.feed)&&Fd&&typeof Fd.ensure==='function'){try{Fd.ensure(p);}catch(e){}}
if(isObj(p.feed)){var n=Math.max(3,Math.round(num(p.feed.followers,120)*fx.fol));p.feed.followers=Math.round(num(p.feed.followers,120)+n);out.fol=n;}
}
if(fx.money&&MONEY[lvl]){
var E=TC.ProEconomy,amt=Math.round(MONEY[lvl]*fx.money*(E&&E.TUNE&&E.TUNE.income?E.TUNE.income:1)/50)*50,moved=0;
try{moved=E&&typeof E.award==='function'?E.award(p,amt,why):0;}catch(e){moved=0;}
if(moved)out.money=moved;
}
['form','morale','fans','team','selectors','heat'].forEach(function(k){
var v=Math.round(num(out[k],0));
if(v)chips.push({k:k,v:v,up:k==='heat'?v<0:v>0,text:CHIP[k]+' '+(v>0?'+':'\u2212')+Math.abs(v)});
});
if(out.fol)chips.push({k:'fol',v:out.fol,up:true,text:'+'+commas(out.fol)+' FOLLOWERS'});
if(out.money)chips.push({k:'money',v:out.money,up:out.money>0,text:(out.money>0?'+':'\u2212')+moneyText(Math.abs(out.money))});
return{fx:out,chips:chips};
}

function choose(p,cid){
var T0=ensure(p);
if(!T0|| !T0.pend)return{error:'none'};
var P=T0.pend,T=BY_ID[P.id],c=null;
T.choices.forEach(function(x){if(x.id===cid)c=x;});
if(!c)return{error:'choice'};
var v=P.v||{},title=fill(T.title,v,p),text=fill(c.t,v,p),label=upper(fill(c.label,v,p));
var res=applyFx(p,c.fx||{},title.charAt(0)+title.slice(1).toLowerCase());
T0.done[T.id]={s:P.s,m:P.m,c:c.id};
T0.pend=null;
if(T.id==='nick'&&c.keep&&v.nick)T0.nick=String(v.nick);


if(c.later&&T0.due.length<DUE)T0.due.push({id:T.id,at:(p.stats?num(p.stats.matches,0):0)+num(c.later.m,6),t:fillLater(c.later.t,v,p)});
T0.log.unshift({id:T.id,s:P.s,m:P.m,c:c.id,t:text.slice(0,220)});
if(T0.log.length>LOG)T0.log.length=LOG;
var P2=Pro();
try{if(P2&&typeof P2.addNews==='function'){var nw=P2.addNews(p,'note',text,'tale');if(nw)nw.title=title;}}catch(e){}
return{ok:true,id:T.id,choice:c.id,label:label,title:title,text:text,fx:res.fx,chips:res.chips};
}
function auto(p){var T0=ensure(p);if(!T0|| !T0.pend)return null;var T=BY_ID[T0.pend.id];return choose(p,T.auto||T.choices[0].id);}

function afterSeason(p){var T0=ensure(p);return T0&&T0.pend?auto(p):null;}
function log(p){
var T0=ensure(p);
return T0?T0.log.map(function(e){var T=BY_ID[e.id];return{id:e.id,title:T?T.title:'',s:e.s,m:e.m,choice:e.c,text:e.t};}):[];
}
function nickname(p){var T0=p&&isObj(p.tales)?p.tales:null;return T0&&typeof T0.nick==='string'?T0.nick:null;}

function force(p,id,facts){
var T0=ensure(p),T=BY_ID[id];
if(!T0|| !T)return null;
delete T0.done[id];
var X=context(p,null,{});

if(!X.ground&&X.nxGround)X.ground=X.nxGround;
if(!X.opp&&X.nx)X.opp=teamName(p,X.nx.opp);
if(facts)for(var k in facts)if(Object.prototype.hasOwnProperty.call(facts,k))X[k]=facts[k];
T0.pend={id:id,s:num(p.season,1),m:p.stats?num(p.stats.matches,0):0,v:factsOf(p,T,X)};
return view(p,T0.pend);
}

TC.ProTales={
VERSION:VERSION,RULES:RULES,TALES:TALES,MONEY:MONEY,
ensure:ensure,afterMatch:afterMatch,_due:dueLines,_fillLater:fillLater,afterSeason:afterSeason,pending:pending,choose:choose,auto:auto,log:log,nickname:nickname,
eligible:eligible,context:context,_force:force,_fill:fill,_misspelt:misspelt,MENTORS:MENTORS,NICKS:NICKS,QUIZ:QUIZ,BRANDS:BRANDS
};
})(typeof window!=='undefined'?window:globalThis);
